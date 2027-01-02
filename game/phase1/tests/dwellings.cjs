const {sources,read}=require('../pack.cjs');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld();chosen=4;s=V(4);
function until(time){while(clock()<time)worldTick()}
const original=housing(s);
// Wait for transitions rather than assuming that a job starts on a fixed day.
function awaitJob(test,end){while(clock()<end&&!test())worldTick();assert(test(),'missing transition by '+end)}
awaitJob(()=>s.build?.key==='h5',300);
const before=housing(s),phases=new Set();
while(s.build?.key==='h5'&&clock()<400){
 const worker=houseHand(s);
 if(worker)phases.add(worker.outwork.step*4+worker.phase);
 worldTick()
}
assert.equal(phases.size,16);assert.equal(housing(s),before+6);
awaitJob(()=>s.build?.change==='증축'&&houseHand(s)?.phase===2,2900);
const key=s.build.key,saved=encodeGame(chosen,0,0),slots=housing(s);
awaitJob(()=>dwelling(s,key).level===1,clock()+180);assert.equal(housing(s),slots);
const end=clock(),done=encodeGame(chosen,0,0);
assert(decodeGame(saved));until(end);assert.equal(encodeGame(chosen,0,0)===done,true);
const family54=occupants(s,key);assert(family54.length);
const owner=family54[0];owner.house='h2';assert.equal(dwelling(s,key).level,1);
// A separate fixture isolates eligibility, repair and payment.
createWorld();chosen=4;s=V(4);until(155);
for(const p of s.people)p.coins=0;
Object.assign(s,{build:null,lore:0,food:144,wood:48,stone:28,nextHouse:0,damage:{},risk:false,hunger:false});
const family=occupants(s,'h1'),adult=family[0],child=family[1];
adult.birth=-3200;child.birth=-500;child.coins=50;adult.coins=1;
s.lore=90;assert(!houseOffer(s,'h1').eligible);
adult.coins=20;s.lore=0;assert.equal(houseLimit(s),0);assert(!houseOffer(s,'h1').eligible);
s.b.market=1;s.lore=90;s.alarm={};improveHouse(s);assert(!s.build);
s.alarm=null;const gold=s.gold;
improveHouse(s);improveHouse(s);
assert.equal(s.build.key,'h1');assert.equal(s.build.target,1);
assert.deepEqual([s.wood,s.stone,s.gold,child.coins,adult.coins],[45,27,gold,50,16]);
finishHouse(s,s.build);assert.equal(dwelling(s,'h1').level,1);
const originalTime=s.t;const h=homeRecord(s,'h1');h.at=originalTime-96;
s.b.wall=1;const slotsBefore=beds(s,'h1');finishHouse(s,{key:'h1',change:'증축',target:2});
assert.equal(h.level,2);assert(beds(s,'h1')>slotsBefore);
for(const p of family)p.coins=0;
for(let y=0;y<3;y++){s.t+=96;dwellingYear(s)}
assert.equal(dwelling(s,'h1').wear,3);assert.equal(dwelling(s,'h1').level,2);
adult.coins=5;improveHouse(s);assert.equal(s.build.change,'보수');finishHouse(s,s.build);
assert.equal(dwelling(s,'h1').wear,0);assert.equal(dwelling(s,'h1').level,2);
console.log('PASS four building steps, hands, capacity, deterministic resume, adult funds, alarm, disrepair and repairs');
`)(require('node:assert/strict'))
