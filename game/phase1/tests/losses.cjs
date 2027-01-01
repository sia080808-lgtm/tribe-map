const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld();
let snap,combat=false,kinPresent=false,healed=false,graves=false;
const injuries=new Set(),losses=new Set();
while(clock()<1400){
 worldTick();
 for(const r of world.roads){
  const l=r.war?.line;if(!l)continue;
  assert.equal(new Set(l.units.map(u=>u.uid)).size,l.units.length);
  if(l.shots.length&&l.units.some(u=>u.hp!==u.max))combat=true;
  for(const u of l.units)if(u.hp>0){
   const p=kin(V(u.i),u.uid);
   if(u.special==='post'){assert(V(r.war.b).marchland&&!u.attack&&u.pt.every(Number.isFinite));continue}
   if(u.special==='relief'){assert(r.war.appeal?.joined&&!u.attack&&u.pt.every(Number.isFinite));continue}
   assert(p&&(u.attack?p.mission==='army'&&p.station:p.rescue===(r.war.inner?'성 안 수비':'성문 수비')));
   assert(u.pt.every(Number.isFinite))
  }
 }
 for(const e of world.aid||[]){
  const v=V(e.home),p=kin(v,e.uid);
  if(e.dead){
   losses.add(e.uid);
   assert(!p);assert.equal(v.past.filter(q=>q.uid===e.uid&&q.reason==='전사').length,1);
   if(e.kin&&e.mourners.length){
    assert(e.mourners.every(m=>e.family.includes(m.uid)&&kin(v,m.uid)?.rescue==='장례 참석'));
    kinPresent=true;
    if(!snap)snap=encodeGame(0,0,0)
   }
  }else{
   injuries.add(e.uid);assert(p?.rescue&&!p.mission&&p.wounds>0);
   if(e.walkHome)healed=true
  }
 }
 for(const v of world.v){
  assert((v.graves||[]).length<=3);
  for(const g of v.graves||[]){assert(losses.has(g.uid));graves=true}
  for(const q of v.debris||[])assert(clock()-q.t<65)
 }
}
assert(combat&&kinPresent&&graves&&healed&&snap);
assert.equal(losses.size,world.v.reduce((n,v)=>n+(v.fallen||0),0));
const end=encodeGame(0,0,0);
assert(decodeGame(snap));
while(clock()<1400)worldTick();
assert(encodeGame(0,0,0)===end,'restore during funeral changed simulation');
console.log('PASS combat, wounded residents, casualties, next of kin, graves, restore',injuries.size,losses.size);
`)(assert)
