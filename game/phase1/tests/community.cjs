const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
createWorld();
for(const lv of [1,2,3,4,5]){
 const d=fortPlan(4,lv);
 for(const [x,y,r] of saltBerths){
  for(let a=x;a<=r;a+=2){
   assert(!touchesCurtain(d,a,y,0,0,21,24,3),'deck vs wall '+lv);
   assert(!insideRing(d,[a,y]));
  }
  assert(!waterAt(4,x,y)&&waterAt(4,r,y))
 }
 const route=footway(d,d.market,landing);
 assert(dist(route.nodes.at(-1),landing)<5);
 for(let i=1;i<route.nodes.length;i++)assert(!wallCrossing(d,...route.nodes[i-1],...route.nodes[i]));
 assert(route.nodes.some(q=>q[0]>=1080&&q[0]<=1220&&Math.abs(q[1]-350)<8))
}
for(let i=0;i<7;i++){
 const base=fortPlan(i,3),outer=fortPlan(i,4),double=fortPlan(i,5);
 assert.equal(outer.inner,null);
 assert.equal(outer.segments.length,outer.walls.flat().length-outer.walls.length);
 assert.equal(double.segments.length,outer.segments.length+base.segments.length);
 assert.equal(wallLayout(i,4).layout.flatMap(e=>e.removed).length,base.segments.length)
}
console.log('PASS three piers, porter route, all seven outer and inner circuits');
{
 const q=V(0),p=q.people[1];p.coins=0;
 const sum=()=>q.gold+q.people.reduce((n,x)=>n+x.coins,0);
 const before=sum();settleErrand(q,p,{kind:'loan'});
 assert.equal(p.debt.sum,3);assert.equal(before,sum());
 settleErrand(q,p,{kind:'pay'});assert(!p.debt);assert.equal(before,sum());
 const food=q.food;settleErrand(q,p,{kind:'alms'});assert.equal(q.food,food-1);
 settleRations(q,5);assert.equal(q.food,food-5);
 const cash=q.gold;settleErrand(q,p,{kind:'works'});assert.equal(q.gold,cash-1);assert.equal(p.coins,1);
 const prior=watchStrength(q);settleErrand(q,p,{kind:'patrol'});assert(watchStrength(q)>prior)
}
createWorld();
{
 const v=V(4);v.food=210;v.wood=65;v.b.market=v.b.h5=1;
 atVillage(4,()=>{while(count(v)<15)person()});
 while(clock()<24)worldTick();
 const saved=encodeGame(4,0,0);
 while(clock()<80)worldTick();
 const b=v.ale;assert(b.batches&&b.sales>=4);assert.equal(b.mugs,b.batches*6-b.served);assert.equal(b.served,b.sales+world.v.flatMap(w=>w.people).filter(p=>p.tab?.from===b.owner).reduce((n,p)=>n+p.tab.sum,0));
 assert.equal(b.cost,b.batches);assert.equal(b.tax,Math.floor(b.sales/4));
 const expected=encodeGame(4,0,0);assert(decodeGame(saved));
 while(clock()<80)worldTick();assert.equal(expected===encodeGame(4,0,0),true)
}
console.log('PASS relief, wages, debt, watch, ale stocks, tax and exact replay');
createWorld();
{
 const v=V(0),p=v.people.find(q=>able(q)&&ageOf(q)>=18);
 p.trait=4;v.b.wall=1;const z=startTheft(v,p);assert(z.fraud&&p.rescue);
 const rolls=theftRoll;theftRoll=()=>0;theftStep(v,z,z.hit);theftRoll=rolls;
 assert(p.custody);const e=custody(v)[0];assert.equal(e.uid,p.uid);assert.equal(e.proof,true);
 gaolVerdict(v,e,true);assert(e.proved);
 while(clock()<30)worldTick();assert(!p.custody)
}
console.log('PASS local fraud, apprehension, hearing and release');
createWorld();
{
 const v=V(0),d=estates[0],people=v.people.filter(able),[parent,child]=people;
 child.birth=-96*9;child.child=96*9;child.parents=[parent.uid];child.ancestors=child.parents.slice();
 for(const p of people){setFoot(p,paths(d).snap(d.square));startFlight(p,0)}
 setFoot(parent,[644,530]);setFoot(child,[351,530]);
 const z={id:901,field:{wall:2,start:8,camp:true},line:{units:[1,-1].map(k=>({pt:front(d,140,k*50),attack:true,hp:10,enter:0})),shots:[],camps:[]}};
 beginAlarm(v,z);const seen=new Set();
 for(let j=0;j<520;j++){
  alarmTick(v,z);v.t=Math.round((v.t+.1)*10)/10;
  if(j===0)assert.equal(parent.flight.duty.peer,child.uid);
  for(const p of people)if(p.flight.duty){
   const a=p.flight.duty;seen.add(a.kind);
   if(v.alarm.full&&['field','wood'].includes(a.kind))assert(a.back)
  }
 }
 assert(v.alarm.rescued===1&&v.alarm.full&&v.alarm.milled>0);
 for(const k of ['wait','find','escort','field','wood','mill'])assert(seen.has(k),k);
 console.log('PASS family rescue, partial and full cordon',Array.from(seen))
}
`)(assert)
