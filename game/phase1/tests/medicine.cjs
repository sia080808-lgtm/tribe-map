const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
function hospital(){
 createWorld();const v=V(0);
 v.food=100;v.wood=v.stone=v.gold=35;v.lore=52;
 v.b.book=v.b.market=v.b.h4=v.b.h5=1;
 while(count(v)<16)person();
 const n=count(v);
 medicalRoster(v);assert.equal(v.clinic.level,1);assert.equal(careBeds(v),2);
 // Test the two-year operating requirement without ageing the wounded fixture.
 v.clinic.opened56=v.t-191;medicalRoster(v);assert.equal(careBeds(v),2);
 v.clinic.opened56--;medicalRoster(v);assert.equal(v.clinic.level,2);
 assert.equal(careBeds(v),4);assert.equal(count(v),n);
 assert.deepEqual(Object.values(v.clinic.team).sort(),['deacon','student','surgeon']);
 change(v,5,4);return v
}
function injure(v,part,overrides={}){
 const p=v.people.find(q=>able(q)&&!medicalRole(v,q)&&ageOf(q)>=18);
 casualty({id:987,b:v.i,field:{camp:false},line:{loss:[0,0]},at:v.t},{uid:p.uid,i:v.i,pt:[1000,532],attack:false,armour:12,j:1},v.t);
 const e=world.aid.at(-1);assert(!e.dead);
 Object.assign(e.injury,{grade:2,part,scar:0,infection:1,fatal:1,...overrides});
 return [p,e]
}
function step(v,t){
 while(v.t<t){v.t=Math.round((v.t+.1)*10)/10;aidTick()}
}
{
 const v=hospital(),[p,e]=injure(v,'leg'),n=count(v),a=e.injury;
 const surgeon=v.people.find(q=>medicalRole(v,q)==='surgeon');
 const student=v.people.find(q=>medicalRole(v,q)==='student');
 student.practice=2;p.coins=0;
 const gold=v.gold,charge=surgeon.coins;
 aidTick();step(v,e.arrive);
 assert(a.bedded&&a.doctor&&a.student);assert.equal(v.gold,gold);
 assert.equal(a.doctor.uid,surgeon.uid);
 assert.equal(new Set([p.uid,e.helper,surgeon.uid,student.uid]).size,4);
 step(v,a.doctor.at+.3);assert.equal(v.gold,gold-1);assert.equal(surgeon.coins,charge+1);
 step(v,a.doctor.end);assert.equal(surgeon.practice,1);assert.equal(student.practice,3);
 assert.equal(v.clinic.fees,1);medicalRoster(v);assert.equal(medicalRole(v,student),'surgeon');
 step(v,e.recovered+.2);assert(p.disability.cane);assert(paceOf(p)<.6);assert(e.walkHome);
 step(v,e.end);assert(!p.rescue);assert.equal(count(v),n);
 assert(!guardRoster(v,{n:12},v.t).includes(p));assert(!canEnlist(v,p));
 v.t=81;assign(p);assert([6,19,9].includes(p.job));
}
{
 const v=hospital(),[p,e]=injure(v,'leg');
 while(clock()<80&&!e.injury.doctor?.seen)worldTick();
 assert(e.injury.doctor?.seen);const mid=encodeGame(0,0,0);
 while(clock()<90)worldTick();
 const end=encodeGame(0,0,0);
 assert(kin(V(0),p.uid).disability.cane);
 assert(decodeGame(mid));while(clock()<90)worldTick();
 assert(encodeGame(0,0,0)===end,'resume during care');
 assert(decodeGame(end));assert(kin(V(0),p.uid).disability.cane)
}
{
 const v=hospital(),[p,e]=injure(v,'body',{infection:0,fatal:0}),n=count(v);
 v.hunger=1;v.food=0;
 aidTick();step(v,e.arrive);const before=e.recovered;
 step(v,e.injury.exam);assert(e.injury.infected&&e.recovered>before);
 step(v,e.recovered);assert(e.dead);assert.equal(count(v),n-1);assert.equal(v.clinic.lost,1);
 step(v,v.t+48);assert(v.graves.some(g=>g.uid===p.uid));
 assert.equal(v.past.filter(q=>q.uid===p.uid).length,1);assert.equal(v.fallen,1)
}
{
 const v=hospital(),[p,e]=injure(v,'arm',{scar:1,grade:1});
 aidTick();step(v,e.arrive);step(v,e.recovered+.1);assert(p.convalescent);
 step(v,e.end);v.t+=60;healthTick(v);assert(!limitedWork(p));
 const [q,f]=injure(v,'arm');aidTick();step(v,f.arrive);
 step(v,f.recovered+.1);assert(q.disability.arm);assert.equal(paceOf(q),1);
 assert(!canEnlist(v,q));assert.equal(v.clinic.saved,2)
}
{
 createWorld();const v=V(0);medicalRoster(v);
 const list=['leg','arm','head'].map((part,j)=>injure(v,part,{grade:j})[1]);
 list.forEach(e=>e.start=1);triage(v);
 assert.deepEqual(list.map(e=>e.injury.bedded),[false,false,true])
}
console.log('PASS real staffing, payment, teaching, triage, infection, burial, cane, arm, recovery, save')
`)(assert)
