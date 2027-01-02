createWorld();
assert.equal(st.scale,20);
assert.equal(st.ext,true);
assert.equal(new Set(villages).size,7);
assert.equal(new Set(houses.map(h=>h.device)).size,7);
for(const h of houses){
 assert.equal(st.prov[h.i].n,h.name);
 assert.equal(armsOf(h.i),h.i);
 assert.equal(leader(h.i).nm,h.names[0]);
 assert.equal(SIM.D.CULTURE[leader(h.i).cul].faith,'church');
}
assert.equal(SIM.D.ITEMS[7],'furs');
assert.deepEqual(st.edges.map(e=>[e.a,e.b]),routes);
assert.equal(decodeGame(JSON.stringify({world:{version:3}})),null);
for(const v of world.v){
 const input=villageInput(v);
 SIM.sync(st,v.i,input);
 assert.equal(SIM.pop(st.prov[v.i]),count(v)*20);
 assert.equal(leader(v.i).tre,v.gold*10);
 assert.equal(st.prov[v.i].food,input.foodMonths*(count(v)*20));
}
// New and expired treaties, marriage after expiry, and lord zero's embargo.
const tr=SIM.tr(st,0,1);
tr.ally=st.t+1;tr.embargo=0;
SIM.log(st,'ally','동맹',{lords:[0,1]});
st.log.at(-1).t=1;
readEvents();
assert(world.roads[0].ally&&blocked(world.roads[0]));
assert.equal(world.pacts,1);
st.t++;readEvents();
assert(!world.roads[0].ally);
assert.equal(world.news[0].kind,'외교');
tr.marriage=1;readEvents();assert(world.roads[0].ally);

const resolve=SIM.resolve;
let checkCart=false,checkBattle=false,checkLeg=false;
for(const seed of [9243,17,231]){
 createWorld(seed);
 const draws=new Set();
 const resolved=new Set(),restored=new Set();
 const restore=stage=>{
  if(restored.has(stage))return;
  restored.add(stage);
  const raw=encodeGame(chosen,1,0);
  assert(decodeGame(raw));
  readEvents();
  assert.equal(encodeGame(chosen,1,0)===raw,true,'reload must not replay '+stage);
 };
 SIM.resolve=(state,id,result)=>{
  assert.notEqual(liveWar(id)?.plan?.battle,false);
  assert(!resolved.has(id),'repeated war '+id);
  const out=resolve(state,id,result);
  assert(out.ok);
  if(result.win==='draw')draws.add(id);
  resolved.add(id);
  return out;
 };
 for(let i=0;i<60*960;i++){
  worldTick();
  if(i%80===79){
   assert.equal(st.t,(i+1)/80);
   assert.equal(world.lastId,st.nextEv-1);
   assert.equal(new Set(world.news.filter(e=>e.eventId).map(e=>e.eventId)).size,world.news.filter(e=>e.eventId).length);
   for(const v of world.v){
    assert.equal(v.t,clock());
    assert.equal(v.council.seats.reduce((n,x)=>n+x),9);assert(v.council.anger.every(x=>x>=0&&x<=100));assert(v.council.drill>=0&&v.council.drill<=9);assert(leader(v.i).alive);
    assert(v.food>=0&&v.gold>=0&&count(v)>=6);
    assert.equal(!!v.raid,!!world.roads.find(r=>r.war?.b===v.i&&clock()>=r.war.arrive));
    // Guards, envoys, guests and captives have their own assignment records.
    for(const p of v.people.filter(p=>p.mission==='army'||p.mission==='cart')){
     const r=world.roads[p.route];
     assert.equal((p.mission==='army'?r.war:r.trip)?.a,v.i);
    }
   }
  }
  if(world.pending.length){
   for(const e of world.pending){
    assert(validPath(e));
    if(e.roads.some(id=>world.roads[id].trip))checkCart=true;
   }
   restore('waiting');
  }
  for(const r of world.roads)if(r.war){
   const z=r.war;
   assert(liveWar(z.id));
   assert(z.roads.every(id=>!world.roads[id].trip&&blocked(world.roads[id])));
   if(z.roads.length>1){checkLeg=true;restore('multi')}
   if(clock()>=z.arrive){checkBattle=true;restore('clash')}
   else restore('march');
  }
  if(resolved.size)restore('peace');
 }
 // A war declared near the 60-year boundary can still be in progress.
 const active=st.wars.filter(w=>!w.over),open=active.map(w=>w.id);
 const marching=world.roads.filter(r=>r.war).map(r=>r.war.id);
 assert.deepEqual(open.slice().sort(),[...marching,...world.pending.map(e=>e.war)].sort());
 assert.equal(st.stat.war,resolved.size+open.length+(st.stat.moot||0));
 assert.equal(world.standoffs||0,draws.size);
 assert.equal(world.fights,resolved.size-draws.size);
 assert(world.trades>0&&world.pacts>0);

 console.log(JSON.stringify(world.politics.stats));console.log({seed,months:st.t,wars:resolved.size,draws:draws.size,trades:world.trades,pacts:world.pacts,open:open.length,restored:[...restored]});
 for(let step=0;step<1040&&active.some(w=>liveWar(w.id));step++)worldTick();
 assert(active.every(w=>!liveWar(w.id)), 'Every unfinished campaign should resolve within its deadline');
}
SIM.resolve=resolve;
assert(checkCart&&checkBattle&&checkLeg);
console.log('OK: monthly sync, treaties, carts, multi-leg wars, save/reload, once-only resolution');
