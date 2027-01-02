const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
createWorld();
{
 const v=V(0),[owner,p,q,helper,guard]=[1,4,7,8,5].map(i=>v.people[i]);
 const b=v.ale={owner:owner.uid,key:owner.house,rule:'duty',sales:0,served:0,mugs:8,tax:0};
 v.t=17;v.food=120;
 const coins=owner.coins,gold=v.gold;
 p.coins=0;owner.friend=p.uid;burghRoll=()=>0;
 assert(sendErrand(v,p,'ale'));const a=p.errand;a.at=16;
 assert(pourAle(v,p,a,owner));assert(pourAle(v,p,a,owner));assert(!pourAle(v,p,a,owner));
 assert.equal(p.tab.sum,2);assert.equal(b.mugs,6);assert.equal(b.sales,0);assert.equal(owner.coins,coins);
 settleTab(v,p);assert.equal(p.tab.late,1);assert(!pourAle(v,p,a,owner));
 p.coins=2;settleTab(v,p);assert(!p.tab);assert.equal(v.gold,gold+1);assert.equal(b.tax,1);assert.equal(owner.coins,coins+1);
 assert(sendErrand(v,helper,'ale'));helper.trait=0;helper.errand.at=16;helper.errand.cups=1;
 a.cups=4;setFoot(p,doorOf(v,owner));aleWalkHome(v,p,a);
 assert.equal(a.guide,helper.uid);assert.equal(p.sleepIn,44);assert.equal(p.headache,56);
 assert.equal(helper.errand.guideFor,p.uid);
 assert(sendErrand(v,q,'ale'));q.errand.at=16;guard.job=8;
 assert(sendErrand(v,owner,'host'));owner.errand.at=16;
 assert(sendErrand(v,p,'ale'));p.errand.at=16;
 aleFight(v,p,q);assert.equal(b.fight.guard,guard.uid);
 v.t=b.fight.until;errandsStep(v,guard);settleFight(v);assert(p.custody);assert(!b.fight);
 b.rule='shut';assert(!pourAle(v,q,q.errand,owner))
}
for(const legacy of [false,true]){
 createWorld();
 const v=V(0),p=v.people[4],population=count(v),pt=[1010,535];
 casualty({id:900,b:0,field:{camp:false},line:{loss:[0,0]}},{uid:p.uid,i:0,pt,attack:false,armour:12,j:1},0);
 const e=world.aid[0];assert(!e.dead);assert.equal(count(v),population);
 if(legacy){
  delete e.waiting;v.t=e.pickup+.7;
  const before=aidSite(e,v.t).slice(0,2);aidTick();assert.deepEqual(e.pt,before)
 }else{
  const busy=v.people.filter(q=>able(q)).slice(1);
  for(const q of busy)q.mission='away';
  aidTick();assert(e.waiting);assert(!e.crew);
  for(const q of busy)delete q.mission;
  v.t=1.1;aidTick()
 }
 assert.equal(e.crew.length,2);assert.equal(new Set(e.crew.map(m=>m.uid).concat(p.uid)).size,3);
 for(const m of e.crew){assert(kin(v,m.uid).rescue);assert(m.ready<e.lift)}
 assert.deepEqual(aidSite(e,e.pickup-.01),e.pt);
 v.t=e.arrive;aidTick();assert(e.delivered);assert(kin(v,e.helper));assert(e.nurseAt>v.t);
 assert.equal(count(v),population);
 v.t=e.recovered+.1;aidTick();v.t=e.end+.1;aidTick();assert(!p.rescue);assert.equal(count(v),population)
}
console.log('PASS tab, levy, escort, hangover, guard, real carriers, legacy carry, recovery')
`)(assert)
