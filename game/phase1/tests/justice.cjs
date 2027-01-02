const {sources,read}=require('../pack.cjs');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
const until=t=>{while(clock()<t)worldTick()};
function resumed(t){
 const start=encodeGame(chosen,0,0);until(t);
 const end=encodeGame(chosen,0,0);
 assert(decodeGame(start));until(t);assert(encodeGame(chosen,0,0)===end,'custody replay diverged')
}
const realRoll=theftRoll;
for(const mode of ['caught','lost','released','solved','aborted']){
 createWorld();chosen=4;s=V(4);s.b.wall=s.b.fence=s.b.tower=1;
 const rolls=[0,0,mode==='caught'?0:.99,.99,mode==='lost'?.99:0,mode==='solved'?0:.99];
 const n=stock(s,4);theftRoll=()=>rolls.shift()??.99;
 const z=startTheft(s);assert.equal(z.goods,'소금');theftStep(s,z,z.hit);
 if(mode!=='caught'){
  assert.equal(stock(s,4),n-2);theftStep(s,z,z.hit+.1);assert.equal(stock(s,4),n-2);
  if(mode==='aborted')s.alarm={};
  for(let i=1;i<=3&&s.theft;i++)theftStep(s,z,z.gone+i*5);
  if(mode==='aborted')delete s.alarm
 }
 assert.equal(stock(s,4),n-2+(['caught','solved'].includes(mode)?2:0));
 assert.equal(s.thefts.length,1);assert(!s.theft);
 const cold=mode==='lost'||mode==='aborted';
 if(cold){assert.equal(cellCount(s),0);assert(!s.thefts[0].name);assert.match(s.thefts[0].outcome,/미제/)}
 else{
  const e=custody(s)[0];assert(e&&e.due*8>=e.inside+7.5);
  assert.equal(e.proof,mode!=='released');theftRoll=realRoll;
  resumed(24);
  assert.equal(s.gaol.ledger.filter(a=>a.kind==='판결').length,1);
  assert.match(s.thefts[0].outcome,mode==='released'?/증거 부족/:/벌금/);
  resumed(48);assert(!custody(s).some(q=>q.id===e.id))
 }
 theftRoll=realRoll;console.log('PASS',mode)
}
// The first estate to be targeted varies with guards and household spending.
createWorld();until(30);const target=world.v.find(a=>a.theft);assert(target);
resumed(37);resumed(56);assert(V(target.i).thefts?.length===1);
createWorld();
while(clock()<1600&&!world.v.some(a=>a.council.cases.length===1))worldTick();
const v=world.v.find(a=>a.council.cases.length===1);
assert(v);const c=v.council.cases[0];delete v.gaol;delete c.writ;
gaolTick(v);gaolTick(v);assert.equal(custody(v).length,1);resumed(clock()+35);
assert.equal(V(v.i).gaol.ledger.filter(a=>a.kind==='판결').length,1);
console.log('PASS live search, pending spy case migration, replay');
createWorld();s.b.wall=1;const p=s.people[0];cancelTask(s,p);
const e=bookLocal(s,0,'affray',p.name,'다툼',[p.x,p.y],{uid:p.uid,proof:true});
p.rescue='구금 중';p.custody=e.id;p.job=9;p.path=[];p.phase=0;
resumed(9);assert(kin(s,p.uid).custody);resumed(43);assert(!kin(s,p.uid).custody&&!kin(s,p.uid).rescue);
console.log('PASS resident identity after release');
for(const level of [3,4,5]){
 const d=fortPlan(4,level),yard=saltYard(d),blocks=foundations(d);
 for(const nav of [paths(d),freightRoad(d)])for(const target of [yard,...saltCasks(d),d.square,d.barn]){
  let a=nav.snap(d.fields[0]);
  for(const b of nav.pathFrom(a,target)){
   for(let i=0;i<=100;i++){
    const x=a[0]+(b[0]-a[0])*i/100,y=a[1]+(b[1]-a[1])*i/100;
    assert(Math.abs(x-yard[0])>44||y<yard[1]-42||y>yard[1]+5);
    for(const [u,v] of saltCasks(d))assert(Math.abs(x-u)>13||y<v-27||y>v+3)
   }
   a=b
  }
 }
}
console.log('PASS pedestrians and freight around yard and barrels, before and after expansion');
`)(require('node:assert/strict'))
