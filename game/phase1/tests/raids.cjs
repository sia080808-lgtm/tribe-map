const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
const run=t=>{while(clock()<t)worldTick()};
createWorld();
run(26);
const raid=V(3).incident;assert.equal(raid.kind,'fire');
assert(V(3).damage.h1&&V(3).damage.h1.team.length===2);
const snapshot=encodeGame(0,1,0);
run(90);
const result=encodeGame(0,1,0);
assert(world.covert.stats.extinguished>=1&&world.covert.stats.rebuilt>=1);

assert(!V(3).damage.h1&&!V(3).damage.h4);
decodeGame(snapshot);run(90);assert(encodeGame(0,1,0)===result,'mid-fire restore');
// A second, independent incident is needed to observe a spreading fire.
createWorld(4);run(90);
assert(world.covert.stats.spread>=1&&world.covert.stats.rebuilt>=2);
for(const caught of [false,true]){
 createWorld();
 const v=V(2),u=V(1);assert(beginRaid({a:1,b:2,kind:'cattle',caught}));
 run(5);
 const held=v.incident.horses;
 assert(held>0);const old=stock(u,2);
 run(10.5);assert.equal(stock(u,2),old+(caught?0:held));
 assert.equal(world.covert.stats[caught?'rescued':'rustled'],1);
 createWorld();
 const r=world.roads[0],z=r.trip;
 assert(beginRaid({a:3,b:z.b,kind:'convoy',road:0,caught}));
 const stash=V(3).food;
 // Verify escrow without other production, war or trade changing balances.
 const v2=V(z.b),o=v2.incident;
 for(let i=1;i<=Math.ceil((o.hit+o.run+1.5)*10);i++){
  for(const u of world.v)u.t=i/10;
  if(v2.incident)raidTick(v2,o)
 }
 assert.equal(z.n+(z.stolen||0),bundle[z.g]);
 assert.equal(V(3).food,stash+z.stolen);
 assert.equal(z.stolen,caught?0:Math.ceil(bundle[z.g]/2));
 assert(!v2.people.some(p=>p.rescue));
}
createWorld();
const target=V(0);
target.b.forge=target.b.mill=1;
const strength=villageInput(target).attack;
beginRaid({a:1,b:0,key:'forge',kind:'wreck',caught:true,link:true});
run(9);assert(!working(target,'forge'));assert(villageInput(target).attack<strength);
assert.equal(world.covert.stats.inside,1);
run(110);assert(working(target,'forge'));
for(const sub of ['gate','rumor','cattle','granary']){
 createWorld();
 run(8);
 SIM.log(st,'sabotage','',{sub,prov:3,by:0,caught:true,lords:[3,0],fx:[{k:'order',at:3,n:-5}]});readEvents();
 const n=V(3).order;readEvents();assert.equal(V(3).order,n);
 assert.equal(world.covert.queue.length,1);
 run(21);assert.equal(V(3).incident.kind,sub);
}
console.log('PASS real arson, spread, buckets, repairs, reload, cargo, livestock, insiders and four engine orders')
`)(assert)
