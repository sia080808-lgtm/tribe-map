const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld(9243);
const old=V(0).people.map(p=>p.house);
assert.deepEqual(old.map((_,i)=>V(0).people[i].house),old);
V(0).b.h4=1;assert.deepEqual(V(0).people.map(p=>p.house),old);
assert.equal(housing(V(0)),14);
assert(related(V(0).people[2],V(0).people[3]));
const frontDoor=V(0).people.map(p=>doorOf(V(0),p));
V(0).b.h5=1;assert.deepEqual(V(0).people.map(p=>doorOf(V(0),p)),frontDoor);
assert.equal(housing(V(0)),20);
createWorld(9243);
let last;
for(let t=1;t<=57600;t++){
 worldTick();
 if(t%80)continue;
 const all=world.v.flatMap(v=>v.people);
 assert.equal(all.length,new Set(all.map(p=>p.uid)).size);
 for(const v of world.v){
  const keys=homeKeys(v).concat(v.lodging?['hall']:[]);
  for(const k of keys)assert(freeBeds(v,k)>=0);
  for(const p of v.people){
   assert(keys.includes(p.house)&&!v.abandoned[p.house]);
   if(ageOf(p,v.t)<18)assert(!p.mission&&!p.crush&&!p.spouse);
   if(p.spouse){
    const mate=kin(v,p.spouse);
    assert.equal(mate.spouse,p.uid);assert.equal(mate.house,p.house);
    assert(!related(p,mate));assert.notEqual(mate.sex,p.sex)
   }
   if(p.crush)assert(kin(v,p.crush)&&!related(p,kin(v,p.crush)));
   if(p.friend)assert.equal(kin(v,p.friend)?.friend,p.uid)
  }
 }
 if(t%9600===0){
  const bytes=encodeGame(0,1,0);
  assert(decodeGame(bytes));assert.equal(encodeGame(0,1,0),bytes);
  last=bytes.length
 }
}
const stats=['births','weddings','deaths'].map(k=>world.v.reduce((n,v)=>n+v[k],0));
assert(stats.every(n=>n>0));assert(world.v.every(v=>v.trends.length>=4));
const generation=Math.max(...world.v.flatMap(v=>v.people.map(p=>p.generation)));
assert(generation>=3);
console.log('PASS 60 years, 7 villages, 6 reloads, beds, reciprocal ties, kinship, adulthood, trends',stats,generation,last);
`)(assert)
