const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
const game=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',game+'\n;'+read('tests/frontier-fixture.js')+'\n;'+String.raw`
const until=t=>{while(clock()<t)worldTick()},saveNow=()=>encodeGame(4,0,0,true);
const home=()=>V(4),g=()=>home().marchland,court=()=>g().exile;
function check(refs){
 assert.equal(refs.length,new Set(refs.map(r=>r.uid)).size);
 for(const r of refs){
  const v=V(r.i),p=enlisted(r);
  assert(p&&p.station&&!p.rescue&&!p.flight&&ageOf(p,v.t)>=18,r.uid);
  assert(!servicePool(v,'relief').includes(p)&&!freePeople(v).includes(p));
  assert.equal(world.v.filter(q=>kin(q,r.uid)).length,1)
 }
}
function replay(t){
 const old=saveNow();until(t);const next=saveNow();
 assert(decodeGame(old));until(t);assert(next===saveNow(),'drift '+t)
}
frontierFixture(1,'victory');
const before=g().posts.slice();assert(before.length&&before.every(r=>r.i===0));
check([...before,...court().family,...court().escort]);
const guards=court().escort.map(r=>r.uid);
replay(39);assert.equal(court().stage,'hearing');
check([...g().posts,...court().family,...court().escort,...[court().reception].filter(Boolean)]);
replay(107);assert.equal(court().stage,'returning');
const army=court().army,posts=g().posts;
assert(army.some(r=>r.i===3)&&guards.every(id=>army.some(r=>r.uid===id)));
check([...posts,...army,...court().family]);
replay(112);
const units=home().rising.line.units;
for(const [key,refs] of [['post',posts],['return',army]]){
 assert.deepEqual(units.filter(u=>u.special===key).map(u=>u.uid),refs.map(r=>r.uid));
}
assert(units.every(u=>kin(V(u.i),u.uid)));assert.equal(units.length,new Set(units.map(u=>u.uid)).size);
const battle=saveNow();
replay(126);
assert(home().lastRising.won&&home().returnParade);
check([...home().returnParade.family,...home().returnParade.guards]);
assert(home().returnParade.guards.some(r=>guards.includes(r.uid)));
assert(army.some(r=>kin(V(r.i),r.uid)?.deeds?.wins));
replay(142);
assert(!home().returnParade);
for(const r of [...army,...posts])assert(!['post','restore','parade','escort'].includes(kin(V(r.i),r.uid)?.mission));
console.log('PASS patrol, asylum, muster, march, battle, victory, parade, awards, deterministic replay');
assert(decodeGame(battle));
endRising(home(),false,clock(),false);check([...g().posts,...court().escort,...court().family]);
assert.deepEqual(court().escort.map(r=>r.uid),guards);
assert(army.filter(r=>r.i===3).every(r=>!kin(V(r.i),r.uid).mission));
assert(g().posts.every(r=>enlisted(r).deeds.wins>=1));
console.log('PASS failed restoration, escort retained and supporting households released');
for(const special of ['post','return','rebel']){
 for(const killed of [false,true]){
  assert(decodeGame(battle));const z=home().rising;
  const u=z.line.units.find(q=>q.special===special),p=kin(V(u.i),u.uid);
  const a=z.line.units.find(q=>q.attack!==u.attack);
  rollLoss=()=>killed?0:1;
  z.line.shots.push({hit:clock(),uid:u.uid,source:a.uid,from:a.pt,to:u.pt,ranged:true,harm:1000});
  tickLine({war:z});assert(!u.hp);
  const e=world.aid.find(q=>q.uid===u.uid);assert(e&&e.home===u.i&&e.dead===killed,special+" killed="+killed);
  if(killed)assert(!kin(V(u.i),u.uid)&&V(u.i).past.some(q=>q.uid===u.uid));
  else assert(p.wounds&&p.rescue&&!p.mission&&!p.station);
  if(special==='post')assert(!g().posts.some(r=>r.uid===u.uid));
  assert(decodeGame(saveNow()));endRising(home(),false,clock(),false);
  assert(!court().escort.some(r=>r.uid===u.uid));until(148)
 }
}
console.log('PASS wounded and fallen for garrison, restoration army and rebels');
// Long assignments end on death, including the party shown on the map.
frontierFixture(1,'victory');
const retired=[g().posts[0],court().family[0],court().escort[0]];
const sizes=[g().post,court().kin,court().guards];
for(const ref of retired){
 const p=enlisted(ref);p.lifespan=ageOf(p,V(ref.i).t);
 home().raid={};assert(!timeToRest(V(ref.i),p,0)&&enlisted(ref));delete home().raid
}
for(const i of [0,4])atVillage(i,()=>seasonsOfLife(V(i),0));
function checkRetired(){
 assert.deepEqual([g().post,court().kin,court().guards],sizes.map(n=>n-1));
 const refs=[...g().posts,...court().family,...court().escort];
 check(refs);
 for(const r of retired){
  assert(!kin(V(r.i),r.uid)&&!refs.some(q=>q.uid===r.uid));
  assert.equal(V(r.i).past.filter(q=>q.uid===r.uid&&q.reason==='별세').length,1)
 }
}
checkRetired();assert(decodeGame(saveNow()));checkRetired();
frontierFixture(1,'victory');until(126);
const parade=home().returnParade,relative=enlisted(parade.family[0]),size=parade.kin;
relative.lifespan=ageOf(relative,home().t);
atVillage(4,()=>seasonsOfLife(home(),0));
assert.equal(parade.kin,size-1);assert.equal(parade.family.length,parade.kin);
assert(!parade.family.some(r=>r.uid===relative.uid));
console.log('PASS old age updates garrison, exile and welcome rosters, including after reload');
createWorld();
for(const p of V(0).people)p.rescue='busy';
const empty={seat:0,home:4,post:4};setGarrison(empty,4);assert.equal(empty.post,0);
const v=V(2);for(const p of v.people){if(able(p)){p.job=9;delete p.outwork}}
assignCivic(v);const ids=Object.values(v.offices);
assert(ids.length&&new Set(ids).size===ids.length);
const priest=office(v,'priest');dutyRef(v,priest,'post',3);assert(!office(v,'priest'));
console.log('PASS no imaginary soldiers when short, exclusive civic appointments');
`)(assert)
