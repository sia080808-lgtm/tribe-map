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
function put(p,j,k){
 const q=s.build.yard.lots[j],m=wallLayout(s.i,s.build.yard.level);
 q.graded=true;q.n=m.steps.indexOf(k);refreshYard(s);
 [p.x,p.y]=blockSite(s,j,k==='haul'?'load':k==='reuse'?'salvage':k);startMason(s,p,j)
}
// The saved orders alone reconstruct the collision plan.
for(let i=0;i<7;i++)for(let l=3;l<=5;l++){
 const y=yard(i,l),m=wallLayout(i,l);
 for(const k of ['base','middle','tower','strike']){
  for(const q of y.lots.slice(0,3))q.n=m.steps.indexOf(k);
  refreshYard(s);
  const d=estate(),nav=paths(d);
  for(const pt of [d.gate,d.hall,d.exit,d.square,...d.fields]){
   assert(dist(nav.snap(pt),pt)<78,'blocked '+[i,l,k,pt])
  }
  if(k!=='base')assert(masonryCover(s)>0);
  const saved=encodeGame(i,0,0);assert(decodeGame(saved));assert.deepEqual(estate().segments,d.segments);assert.deepEqual(estate().ditches,d.ditches);
  s.build.yard=y
 }
}
console.log('PASS 84 saved construction layouts on all 7 estates');
{
 const y=yard(1,4),p=s.people.find(able),q=y.lots[0];
 put(p,0,'haul');assert(mountFor(s,p));for(let t=0;t<12;t++)tick();
 assert(p.outwork.cargo);const pos=[p.x,p.y];
 startFlight(p,s.t);assert.deepEqual(q.park,pos);assert(!mountFor(s,p));
 const next=s.people.find(able);startMason(s,next,0);assert(next.outwork.collect);
 assert.deepEqual(next.aim,paths(estate()).snap(pos));
 const bill=s.stone;
 for(let t=0;t<450&&!y.delivered;t++)tick();
 assert(!q.park&&y.delivered===q.units);assert.equal(s.stone,bill);
 console.log('PASS flight, dropped load, new crew, single delivery')
}
{
 const y=yard(0,4),p=s.people.find(able);put(p,0,'middle');for(let j=0;j<9;j++)tick();
 const d=estate(),z=s.build,n=z.done,cover=masonryCover(s);
 assert(cover&&p.phase===1);const power=defense(null);
 s.build=null;assert.equal(power-defense(null),cover);s.build=z;
 s.alarm={id:55,at:s.t,closed:s.t+1,stock:100,blocked:0,gate:true,issued:0,short:0};
 for(let j=0;j<15;j++)tick();
 assert(s.people.every(p=>p.job!==4));assert.equal(n,z.done);assert(y.lots[0].saved>0);assert.equal(estate(),d);
 assert.equal(masonryCover(s),cover);
 const snap=encodeGame(0,0,0);assert(decodeGame(snap));
 assert.equal(s.build.yard.lots[0].saved,y.lots[0].saved);assert.equal(masonryCover(s),cover);
 console.log('PASS interrupted course, alarm, live defense contribution and save')
}
{
 const y=yard(2,3),p=s.people.find(able);put(p,0,'quarry');
 const snap=()=>encodeGame(2,0,0),seen=[];
 const run=()=>{for(let j=0;j<160;j++){worldTick();const k=V(2).people.find(r=>r.id===p.id).outwork?.action;if(k&&seen.at(-1)!==k)seen.push(k)}};
 const save=snap();run();const end=snap();assert(decodeGame(save));run();assert(snap()===end);
 assert(['quarry','dress','load','haul'].every(k=>seen.includes(k)));
 console.log('PASS deterministic mining, stone cutting, loading, transport')
}
{
 const y=yard(1,4);s.build={key:'wall',upgrade:4,x:3,y:2,timber:1,boards:3,done:5,need:9};
 const prior=[s.gold,s.wood,s.stone];yardReady(s);assert(s.build.done>0);assert.equal(s.build.done,s.build.yard.lots.reduce((n,q)=>n+q.n,0));
 assert.deepEqual(prior,[s.gold,s.wood,s.stone]);console.log('PASS old construction credit, no repeat charge')
}
`)(assert)
