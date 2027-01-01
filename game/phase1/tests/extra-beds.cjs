const {sources,read}=require('../pack.cjs');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld();
for(const key of ['h4','h1','h5','h7']){
 const base=capacities[key];
 assert.deepEqual([0,1,2,3].map(i=>fittedBeds(key,i)),[base,base,base+2,base+4])
}
const h=homeRecord(s,'h1'),v=s;
landLimits.set(v,13);
const work={key:'h1',change:'증축',target:2};
h.level=1;v.build=work;
assert.equal(housing(v),12);assert.equal(freeBeds(v,'h1'),0);
finishHouse(v,work);
assert.equal(housing(v),14);assert.equal(capacity(v),13);
assert.equal(freeBeds(v,'h1'),2);
const [a,b]=[v.people[2],v.people[7]];
assert(pairUp(v,a,b));assert.equal(b.house,'h1');assert.equal(freeBeds(v,'h1'),1);
Object.assign(a,{lastBirth:-300});Object.assign(b,{lastBirth:-300});
v.people[4].lastBirth=v.t;
assert(!cradle(v,true));
finishHouse(v,{...work,target:3});assert.equal(beds(v,'h1'),8);
assert(cradle(v,true));
const kid=v.people.at(-1);
assert.equal(kid.house,a.house);assert(kid.parents.includes(a.uid)&&kid.parents.includes(b.uid));
assert(!cradle(v,true));
v.damage={h1:{key:'h1',out:true}};assert.equal(freeBeds(v,'h1'),0);assert.equal(shelterSize(v,'h1'),0);
delete v.damage;assert.equal(freeBeds(v,'h1'),2);
const score=settlementScore(v);landLimits.set(v,40);assert(settlementScore(v)>score);
h.level=2;v.b.h4=1;v.b.market=1;
const group=branchFamily(v,a.uid);
assert.deepEqual(group.map(p=>p.uid),[a.uid,b.uid,kid.uid]);
assert(!moveBranch(v,'h4',group));v.alarm={};assert(!branchFamily(v,a.uid));delete v.alarm;
v.b.h5=1;settleBranch(v);
assert(group.every(p=>p.house==='h5'));assert.equal(v.branches,1);assert.equal(housing(v),22);
assert.equal(dwelling(v,'h1').level,2);
assert.equal(beds(v,'h5'),6);
const saved=encodeGame(0,0,0);assert(decodeGame(saved));assert.equal(beds(s,'h1'),6);assert.equal(s.branches,1);
createWorld();s.build=null;
Object.assign(s,{t:240,lore:60,wood:48,stone:25,gold:40,food:120});
Object.assign(s.b,{barn:1,market:1,h4:1,h5:1,h6:1});
while(count(s)<housing(s)-1)person();
homeRecord(s,'h1').level=1;
for(const p of occupants(s,'h1'))p.coins=30;
landLimits.set(s,48);plan();assert.equal(s.build.change,'증축');assert.equal(s.build.key,'h1');
assert.equal(s.build.target,2);assert(!s.b.h7);
console.log('PASS completion, limits, marriage, birth, fire, migration, family move, priority and restore');
`)(require('node:assert/strict'))
