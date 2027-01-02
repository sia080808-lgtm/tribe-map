const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
createWorld();
for(const v of world.v){
 const i=v.i;
 v.ale={stage:4,plot:true,key:'h1',owner:v.people[1].uid};
 for(let level=3;level<=5;level++){
  const d=estates[i]=fortPlan(i,level),door=tapDoor(v);
  const [x,y]=innLots[i];
  assert(insideRing(d,[x,y]));
  assert(!touchesCurtain(d,x,y,45,45,55,12,4));
  assert(!waterAt(i,x,y));
  assert(dist(paths(d).snap([x,y]),[x,y])>8);
  for(const from of [d.exit,d.square,d.market,...d.homes]){
   const route=footway(d,from,door);
   assert(dist(route.nodes.at(-1),door)<=10,'unreachable inn '+i+' '+level)
  }
 }
}
createWorld();
const v=V(4),u=V(3),r=world.roads[8],trader=u.people.find(p=>p.id===r.trip.worker);
setUp();
function setUp(){
 atVillage(4,()=>{v.b.book=v.b.market=v.b.h4=v.b.h5=1;while(count(v)<18)person()});
 v.food=90;v.lore=40;v.gold=70;v.wood=30;v.stone=20
}
const owner=v.people[1],guest=v.people[4],key=owner.house;
const a=v.ale={owner:owner.uid,key,batches:3,mugs:7,cost:3,served:11,sales:10,tax:2};
guest.tab={town:4,from:owner.uid,name:owner.name,sum:1,due:98};
owner.coins=12;
const capBefore=housing(v);
function grow(stage){
 if(stage>2){assert(tapNeeds(v).some(x=>x.includes("영업")));v.t=a.expanded+96*(stage-1)}
 beginTapWorks(v);const p=v.people.find(q=>q.errand?.kind==='tapBuild');
 assert(p&&p!==owner);assert.equal(a.project.stage,stage);assert.equal(pubStage(v),stage-1);
 v.t=p.errand.end;atVillage(4,()=>errandsStep(v,p));
 assert.equal(pubStage(v),stage);assert(!p.errand);assert.equal(housing(v),capBefore);
 assert.equal(a.owner,owner.uid);assert.equal(a.key,key);assert.equal(guest.tab.sum,1)
}
assert(pubName(v).includes('에일집'));assert.equal(publicRoom(v),key);
grow(2);assert.notDeepEqual(tapDoor(v),doorOf(v,owner));assert(tapNeeds(v).length);
a.customers={[guest.uid]:2};a.sales=16;
for(const q of v.people)if(!q.rescue&&!q.mission)setFoot(q,[880,462]);
grow(3);
assert.equal(publicRoom(v),'inn');assert(tapNeeds(v).length);a.calls=3;grow(4);
assert.equal(a.sales,16);assert.equal(a.mugs,7);
const total=count(v)+count(u);
arrive(r);
assert.equal(a.visitors.length,1);assert.equal(trader.mission,'lodging');
const g=a.visitors[0];assert.equal(g.uid,trader.uid);assert.equal(count(v)+count(u),total);
assert(!kin(v,g.uid));assert(kin(u,g.uid));
const money=owner.coins;v.t=g.at;lodgingTick(v);lodgingTick(v);
assert.equal(a.nights,1);assert.equal(owner.coins,money+1);
v.alarm={};v.t+=1;lodgingTick(v);v.t=g.leave+8;lodgingTick(v);assert(!g.end);
delete v.alarm;lodgingTick(v);v.t=g.leave;lodgingTick(v);v.t=g.end;lodgingTick(v);
assert.equal(a.visitors.length,0);assert(!trader.mission&&!trader.station);assert.equal(count(v)+count(u),total);
assert.equal(a.nights,1);
console.log('PASS 21 estate layouts, works, beds, tabs, paying guest, siege, return');
`)(assert)
