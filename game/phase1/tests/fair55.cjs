const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
createWorld();
let v=V(4);v.imported=80;v.b.market=1;v.food=90;
let m=openFair55(v);
assert.equal(workshopStage54(v,'market'),1);
m.trades=21;v.t=95;fairClock55(v);assert.equal(workshopStage54(v,'market'),1);
v.t=100;v.hunger=1;fairClock55(v);assert.equal(m.days,95);v.hunger=0;
v.t=101;fairClock55(v);assert.equal(workshopStage54(v,'market'),2);
v.t=295;fairClock55(v);assert.equal(workshopStage54(v,'market'),2);
v.b.h4=v.b.h5=v.b.h6=1;
atVillage(4,()=>{while(count(v)<20)person()});fairClock55(v);
assert.equal(workshopStage54(v,'market'),3);v.hunger=1;assert.equal(workshopStage54(v,'market'),3);
v.hunger=0;rebuildFair55(v);assert.equal(workshopStage54(v,'market'),1);
delete v.fair55;v.wards54.stage.market=3;v.log=[{kind:'건축',text:'장터 완공 · 장사',t:v.t-2}];
openFair55(v,true);assert.equal(workshopStage54(v,'market'),1);
delete v.fair55;v.wards54.stage.market=3;v.log=[];openFair55(v,true);assert.equal(workshopStage54(v,'market'),3);
function startTest(){
 createWorld();let v=V(4),r=world.roads[8],u=V(r.a);
 v.b.market=1;v.food=100;v.order=85;v.wood=25;v.hunger=0;
 let m=openFair55(v);v.wards54.stage.market=3;
 const p=u.people.find(p=>p.id===r.trip.worker);
 const price0=visitPrice55(v,{ally:true,trust:0},3);assert.equal(price0.toll,0);
 const wood=v.wood,n=r.trip.n;arrive(r);
 const h=m.guest;assert(h);assert.equal(h.uid,p.uid);assert.equal(v.wood,wood+n-1);
 assert.equal(p.mission,'fair55');return {u,v,r,m,h,p}
}
{
 const {u,v,r,m,h,p}=startTest();const qty=v.wood;
 r.embargo=true;visitingTick55(v);assert.equal(v.wood,qty+1);
 visitingTick55(v);assert.equal(v.wood,qty+1);assert.equal(m.sales,0);
 if(h.back){v.t=h.end+1;visitingTick55(v)}assert(!p.mission&&!m.guest);
}
for(const settle of [false,true]){
 const {u,v,r,m,h,p}=startTest();
 const buyer=v.people[4];buyer.coins=12;h.buyer=buyer.uid;m.sales=2;
 p.coins=19;p.custom55={4:2};v.t=Math.ceil(h.at);if(curfew(v.t))v.t+=37-dayTime(v.t);
 const bill={visit:h.start,other:h.uid};
 const sum=v.gold+buyer.coins+p.coins;
 sellFair55(v,buyer,bill);sellFair55(v,buyer,bill);
 assert.equal(m.sales,3);assert.equal(m.dues,1);assert.equal(h.sold,true);
 assert.equal(v.gold+buyer.coins+p.coins,sum);
 if(settle){
  if(p.spouse){kin(u,p.spouse).spouse=null;p.spouse=null}
  for(const q of u.people)if(q.parents.includes(p.uid))q.birth=-2100;
  u.b.h5=1;atVillage(u.i,()=>person());v.b.h5=1;landLimits.set(v,30);
  const total=count(u)+count(v),uid=p.uid,coins=p.coins;
  v.t+=3;visitingTick55(v);
  assert(!kin(u,uid));assert(kin(v,uid)?.stall);assert.equal(count(u)+count(v),total);
  assert.equal(kin(v,uid).coins,coins-3);assert.equal(m.moved,1);
 }else{
  v.ale={owner:v.people[1].uid,key:'h1',stage:4,plot:true};
  v.t+=3;visitingTick55(v);assert.equal(p.mission,'lodging');assert(!m.guest);
  const g=v.ale.visitors[0];v.t=g.at;lodgingTick(v);const leave=g.leave;
  v.t=leave;lodgingTick(v);assert.equal(g.leave,leave+dayLength);assert.equal(v.ale.nights,2);
  v.t=g.leave;lodgingTick(v);v.t=g.end;lodgingTick(v);assert(!p.mission)
 }
}
console.log('PASS opening, famine, migration, embargo, escrow, single settlement, taxes, two nights and return')
`)(assert);
