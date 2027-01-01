const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
function yard(i,l){
 createWorld();chosen=i;s=V(i);const m=wallLayout(i,l);estates[i]=m.from;
 s.b.fence=1;if(l>3)s.b.wall=s.b.tower=1;
 if(l===5)s.fort={level:4,at:0};
 s.food=150;s.stores[2]=2;readyHerd(s);
 s.build={key:'wall',upgrade:l>3?l:undefined,timber:7,boards:0,x:1,y:1,done:0,need:10};
 yardReady(s);assert(s.build.yard);
 for(const p of s.people){cancelTask(s,p);p.job=9;p.phase=1;p.until=40}
 return s.build.yard
}
let routesTested=0,checks=0;
for(let i=0;i<7;i++)for(let l=3;l<=5;l++){
 const y=yard(i,l);
 if(i===0||l!==4)assert.equal(wallJob(s,0),'quarry');
 if(l===4)for(let j=0;j<3;j++)if(needsGrade(y,i,j)){
  assert.equal(wallJob(s,j),'grade');
  assert(!roadRock(estate(),...blockSite(s,j,'grade')))
 }
 for(const q of y.lots)q.graded=true;
 refreshYard(s);
 const d=estate(),nav=freightRoad(d);
 for(let j=0;j<3;j++){
  const start=blockSite(s,j,'load'),end=blockSite(s,j,'haul'),line=nav.pathFrom(start,end);
  assert(dist(end,wallLayout(i,l).layout[j].site)<80);
  let prev=start;
  for(const pt of line){
   const len=dist(prev,pt);
   assert(!cartRock(d,...pt));
   for(let k=0;k<len;k+=2){
    const x=prev[0]+(pt[0]-prev[0])*k/len,b=prev[1]+(pt[1]-prev[1])*k/len;
    assert(!cliffAt(d,x,b,45)&&!waterAt(i,x,b)&&!moatAt(d,x,b),[i,l,j,x,b].join(','));
    checks++
   }
   prev=pt
  }
  assert.deepEqual(end,prev);routesTested++
 }
}
console.log('PASS',routesTested,'cart routes at',checks,'points');
{
 const y=yard(1,4),worker=s.people.find(able),id=worker.id;
 const cliff=ridge(estate()).toe[117];
 [worker.x,worker.y]=blockSite(s,0,'grade');startMason(s,worker,0);
 const go=n=>{for(let i=0;i<n;i++)worldTick()};
 go(15);assert(!y.lots[0].graded);assert.equal(worker.outwork.action,'grade');
 const save=()=>encodeGame(1,0,0),before=save(),bill=s.stone;
 go(24);const after=save();
 assert(y.lots[0].graded);assert(ridge(estates[1]).toe[117]<cliff);
 assert.equal(bill,V(1).stone);
 assert(decodeGame(before));go(24);assert(after===save());
 assert.equal(V(1).people.find(p=>p.id===id).outwork.action,'quarry');
 console.log('PASS excavation, lock before completion, save continuity and no duplicate stone cost');
}
{
 const y=yard(1,4);delete world.topography;
 const p=s.people.find(able);[p.x,p.y]=[289,285];p.phase=0;p.path=[[289,288]];p.aim=[293,312];
 adoptGround();assert(y.lots.every(q=>q.graded));
 assert(!roadRock(estate(),p.x,p.y));assert(p.path.every(pt=>!roadRock(estate(),...pt)));
 console.log('PASS legacy cart route migration')
}
`)(assert)
