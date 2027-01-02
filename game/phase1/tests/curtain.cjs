const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
createWorld();
let plans=0;
for(let i=0;i<7;i++){
 const v=V(i);
 for(const level of [3,4,5]){
  const m=wallLayout(i,level);
  for(let mask=0;mask<9;mask++){
   const lots=Array.from({length:4},(_,j)=>({graded:true,n:j<3&&mask&(1<<j)?m.steps.length:0}));
   v.build={key:'wall',yard:{level,lots}};
   const d=mask===8?m.to:masonryPlan(v),nav=paths(d),shape=rampartShape(d);
   assert.equal(d.hunt,m.to.hunt);plans++;
   for(let j=0;j<3;j++)for(let t=0;t<20;t+=.5){
    const [x,y]=herdPoint(d,j,t);
    assert(!insideRing(d,[x,y])&&!insideRing(m.to,[x,y]),'herd inside '+[i,level,mask,j]);
    assert(!touchesCurtain(d,x,y,23,23,42,38,16),'herd on wall '+[i,level,mask,j]);
    for(const u of [x-22,x,x+22])assert(!waterAt(i,u,y)&&!moatAt(d,u,y)&&!cliffAt(d,u,y),'wet or cliff '+[i,level,j])
   }
   for(let j=0;j<6;j++){
    const p=stalkPoint(d,j),path=nav.pathFrom(d.square,p);
    assert(!dist(p,nav.snap(p))&&path.length,'hunter '+[i,level,mask,j]);
    for(let step=0;step<=105;step+=5){
     const [x,y]=offset(p,j%2?-step:step,0);
     assert(!insideRing(m.to,[x,y])&&!waterAt(i,x,y)&&!moatAt(d,x,y)&&!cliffAt(d,x,y),'shot '+[i,level,mask,j,step]);
    }
   }
   const piles=barnPiles(d);
   assert(piles.some(p=>p.key==='grain'));
   for(const p of piles)assert(clearProp(d,p.x,p.y,p.w,p.up,p.down,d.barn));
   if(d.district){
    for(const p of [d.ore,d.wood,...d.fields])assert(!insideRing(m.to,p));
    if(i!==2)assert.equal(rangeCells(d).length,6)
   }
   if(level===4&&mask<8&&i===2){
    const west=mask&1,east=mask&4,north=mask&2;
    assert.equal(d.ties.length,Number(!west!==!north)+Number(!east!==!north));
    for(const [x,y] of [[west?311.5:408,west?440:444.5],[east?1230:1143,east?432.5:430]]){
     assert(shape.doors.some(g=>Math.hypot(g.x-x,g.y-y)<1),'missing side door '+mask);
     assert(!dist(nav.snap([Math.round(x/10)*10,Math.round(y/10)*10]),[Math.round(x/10)*10,Math.round(y/10)*10]))
    }
    assert(nav.pathFrom(d.square,pasture(d)).length)
   }
  }
  v.build=null
 }
}
console.log('PASS',plans,'plans, clearings, hunting lanes, grazing access and temporary ties')
`)(assert)
