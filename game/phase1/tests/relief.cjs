const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
function check(v){
 const addresses=new Set();
 for(const key of ['hall',...homeKeys(v),...camps(v)]){
  const list=sleepersAt(v,key);
  assert(list.length<=shelterSize(v,key),key);
  for(const p of list){
   assert(!addresses.has(p.uid));addresses.add(p.uid);
   assert(doorOf(v,p).every(Number.isFinite))
  }
 }
 assert.equal(addresses.size,v.people.length)
}
for(const protect of [true,false]){
 createWorld();
 const v=V(3),deeds=v.people.map(p=>p.house);
 v.council.seats=protect?[2,5,2]:[5,2,2];v.council.law='';v.council.links=[];
 v.people[6].birth=-8*96;v.people[6].parents=[v.people[4].uid];
 ignite(v,'h1');ignite(v,'h2');ignite(v,'h3');
 check(v);assert(camps(v).length);assert.equal(v.relief.vote.yes>=5,protect);
 assert.equal(staying(v,v.people[6]),staying(v,v.people[4]));
 assert.equal(staying(v,v.people[6])==='hall',protect);
 if(!protect)assert(sleepersAt(v,'hall').every(p=>rankOf(p)===2));
 const vote=v.relief.vote;
 assert.equal(hallBeds(v),2);
 v.b.wall=1;reliefPlan(v);check(v);assert.equal(hallBeds(v),4);
 v.lodging=true;reliefPlan(v);check(v);assert.equal(hallBeds(v),8);
 assert.equal(vote,v.relief.vote);
 v.b.h4=1;ignite(v,'h4');assert.equal(vote,v.relief.vote);check(v);
 v.damage={};reliefPlan(v);check(v);
 assert(!v.relief);assert.deepEqual(v.people.map(p=>staying(v,p)),deeds)
}
createWorld();
const r=world.roads.find(o=>!o.trip&&!blocked(o)),u=V(r.a),v=V(r.b);
u.wood=30;v.wood=0;v.stone=0;v.gold=20;
const f={key:'h1',burnt:true};v.damage={h1:f};
assert(!payForRepair(v,f));assert.equal(v.gold,20);
assert(missingMaterial(v,3)>0);
assert(dispatch(r,r.a,r.b,3));assert.equal(u.wood,24);assert.equal(v.wood,0);
const paid=20-r.trip.fee;assert.equal(v.gold,paid);arrive(r);
assert.equal(v.wood,6);assert(!payForRepair(v,f));
v.stone=1;assert(payForRepair(v,f));assert(payForRepair(v,f));
assert.deepEqual([v.wood,v.stone,v.gold],[2,0,paid-2]);
v.damage={};v.wood=5;v.stone=1;v.gold=2;v.build=null;
atVillage(v.i,()=>{plan();assert(!v.build);v.t=32;person();plan();plan()});
assert.equal(v.build.key,'h4');assert.deepEqual([v.wood,v.stone,v.gold],[0,0,0]);
createWorld();while(clock()<26)worldTick();
check(V(3));assert.equal(Object.keys(V(3).relief.places).length,4);
// The first fire cannot spread to a fourth dwelling before it exists.
const fire=V(3);
if(Object.keys(fire.damage).length===1)ignite(fire,['h1','h2','h3'].find(k=>!fire.damage[k]),true);
assert.equal(Object.keys(fire.damage).length,2);
const snap=encodeGame(3,0,0);
const replayRelief=()=>{while(clock()<130){worldTick();check(V(3))}
 assert(!V(3).relief);assert.equal(V(3).buildLedger.filter(q=>q.kind==='수리').length,2);
 return encodeGame(3,0,0)};
const out=replayRelief();assert(decodeGame(snap));assert.equal(replayRelief()===out,true);
console.log('PASS refuge priorities, family beds, overflow, supplies, payments, restoration and replay');
`)(assert);
