// 굶주림과 이주: 한 집이 함께 떠나고, 줄어든 마을에는 새 사람이 온다 (js/hardship.js).
const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
const baby=(v,mother,father)=>atVillage(v.i,()=>{const c=person(true);inheritKin(c,mother,father);c.house=mother.house;return c});
const withParent=v=>v.people.filter(p=>p.child>v.t).every(p=>p.parents.some(id=>kin(v,id)?.house===p.house));

createWorld(9243);
let v=V(0),mother=kin(v,'0-4'),father=kin(v,'0-5'),child=baby(v,mother,father);
assert.equal(count(v),11);assert.deepEqual(household(v,father).map(p=>p.uid),['0-5','0-4',child.uid]);
for(const p of v.people)p.coins=40;
mother.coins=father.coins=0;
for(let i=2;i<7;i++)V(i).hunger=1;
V(1).b.h4=1;V(1).b.h5=1;V(1).food=200;
v.hunger=1;assert.equal(atVillage(0,()=>hungerExodus(v)),0);
v.hunger=2;v.alarm={};assert.equal(atVillage(0,()=>hungerExodus(v)),0,'nobody leaves a sealed village');
delete v.alarm;
assert.equal(atVillage(0,()=>hungerExodus(v)),3);
assert.equal(count(v),8);assert(!['0-4','0-5',child.uid].some(id=>kin(v,id)));
const there=['0-4','0-5',child.uid].map(id=>kin(V(1),id));
assert(there.every(Boolean));assert.equal(count(V(1)),13);
assert.equal(there[0].spouse,'0-5');assert.equal(there[1].spouse,'0-4');
assert(there.every(p=>p.house===there[0].house));assert(withParent(V(1)));
assert(there[2].child>V(1).t&&there[2].parents.includes('0-4'));
assert(!there[0].memories.some(m=>m.text?.includes('헤어졌다')));
assert(V(1).log.some(e=>e.kind==='이주'&&e.text.includes('가족 3명')&&e.text.includes(villages[1])));
assert.equal(v.exodusAfter,v.t+48);
assert.equal(atVillage(0,()=>hungerExodus(v)),0,'a family of three is followed by two quiet seasons');
console.log('PASS a hungry household leaves together for a fed neighbour');

// A family that does not fit the remaining room stays whole. A single adult goes instead.
mother=kin(v,'0-6');father=kin(v,'0-7');mother.spouse=father.uid;father.spouse=mother.uid;father.house=mother.house;
child=baby(v,mother,father);mother.coins=father.coins=0;
assert.equal(leavingHousehold(v,3).length,3);
const single=leavingHousehold(v,2);
assert.equal(single.length,1);assert(!['0-6','0-7'].includes(single[0].uid));
assert.equal(leavingHousehold(v,0),undefined);
// The household least able to feed itself goes first. The steward's line and people on duty stay.
for(const p of v.people)p.coins=40;
const lame=kin(v,'0-8');lame.disability={leg:true};
assert.deepEqual(leavingHousehold(v),[lame]);
assert.equal(leavingHousehold(v,3,false).length,3);
assert(v.people.some(p=>rankOf(p)===2)&&!leavingHousehold(v,9).some(p=>rankOf(p)===2));
lame.mission='cart';assert(!leavingHousehold(v).includes(lame));lame.mission='';
// The infirm move only when a neighbour can take them in.
v.exodusAfter=0;assert.equal(atVillage(0,()=>hungerExodus(v)),1);
assert(kin(V(1),'0-8')?.disability.leg&&!kin(v,'0-8'));assert.equal(count(v),8);
V(1).hunger=1;
const weak=kin(v,'0-9');weak.disability={weak:true};
assert.equal(atVillage(0,()=>hungerExodus(v)),0);assert(kin(v,'0-9'));
delete weak.disability;
// With no refuge the able leave the map. A family that would take the village below six stays whole.
let left=0;
for(let k=0;k<12;k++){v.exodusAfter=0;const n=atVillage(0,()=>hungerExodus(v));left+=n;assert(withParent(v))}
assert.equal(count(v),7);assert.equal(left,1);assert.equal(household(v,kin(v,'0-6')).length,3);
assert(v.log.some(e=>e.kind==='이주'&&e.text.includes('먹을 것을 찾아 떠났다')));
assert.equal(count(V(1)),14);
console.log('PASS children stay with a parent and the floor of six holds');

// Engine migration uses the same households.
createWorld(17);
v=V(2);mother=v.people.find(p=>p.sex==='여'&&p.spouse&&rankOf(p)<2);father=kin(v,mother.spouse);child=baby(v,mother,father);
for(const p of v.people)p.coins=40;
mother.coins=father.coins=0;V(3).b.h4=1;V(3).b.h5=1;
const ids=[mother.uid,father.uid,child.uid],before=count(V(3));
settlePeople(3,3,2);
assert.equal(count(V(3)),before+3);assert(ids.every(id=>kin(V(3),id)&&!kin(v,id)));
assert.equal(kin(V(3),ids[0]).spouse,ids[1]);assert(ids.every(id=>kin(V(3),id).house===kin(V(3),ids[0]).house));
assert(withParent(V(3))&&withParent(v));
const caravan=[];assert.equal(depart(v,1,caravan),1);assert(caravan[0].child<=v.t);
console.log('PASS migrants travel and settle as households');

// A village below six draws one settler a season. Only working hands count as labour.
createWorld(17);
v=V(3);
while(count(v)>5)leaveResident(v,v.people.findLast(p=>rankOf(p)<2&&!p.mission),'재판관 인계');
atVillage(3,()=>refillVillage(v));assert.equal(count(v),6);
atVillage(3,()=>refillVillage(v));assert.equal(count(v),6);
leaveResident(v,v.people.findLast(p=>rankOf(p)<2&&!p.mission),'추방');v.raid={};
atVillage(3,()=>refillVillage(v));assert.equal(count(v),5,'no one moves in during a raid');
delete v.raid;v.t+=24;atVillage(3,()=>seasonsOfLife(v,1));assert(count(v)>=6);
const hands=workingHands(v);v.people.at(-1).disability={arm:true};assert.equal(workingHands(v),hands-1);
v.exodusAfter=v.t+72;
const save=encodeGame(3,0,0);createWorld(17);assert(decodeGame(save));assert.equal(V(3).exodusAfter,v.exodusAfter);
console.log('PASS short-handed villages recover and the pause survives a save');

// 사람이 줄어든 마을: 한 사람 앞의 땅이 넓어 텃밭 몫이 늘고, 다툼에 일손을 뺏기지 않는다.
createWorld(9243);v=V(2);v.t=400;v.alarm=null;delete v.raid;v.factor=1;
const full=spareLandYield(v),room=landLimit(v);
while(count(v)>6)leaveResident(v,v.people.findLast(p=>rankOf(p)<2&&!p.mission),'추방');
assert(room>count(v),'the land still feeds more than six');assert(spareLand(v)>0&&spareLand(v)<=2);
assert(spareLandYield(v)>full,'fewer people on the same land gather more each');
v.food=0;v.harvest=0;atVillage(2,()=>farmReserve(v,1));
assert(v.food>=spareLandYield(v)&&v.food>0);
v.hunger=0;assert(tooFewToFeud(v),'six people do not leave the fields to feud');
createWorld(9243);v=V(4);v.hunger=0;assert(count(v)>8&&!tooFewToFeud(v));v.hunger=2;assert(tooFewToFeud(v));
v.order=80;assert(!restless(v));
console.log('PASS a thinned village gleans more land and does not feud');
`)(assert)
