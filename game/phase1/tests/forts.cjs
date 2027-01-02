const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld();
for(let i=0;i<7;i++)for(let level of [4,5]){
 const d=fortPlan(i,level),nav=paths(d);
 assert(dist(d.gate,oldPlans[i].gate)>=40);
 assert(wardBays(d).length>30);
 for(let site of [d.gate,d.innerGate,...d.fields,d.exit,d.square]){
  assert(dist(site,nav.snap(site))<20,'unreachable '+i+' '+site);
  const road=footway(d,site,d.square);
  for(const [x,y] of road.nodes)assert(!moatAt(d,x,y))
 }
 for(let run of d.walls)for(let j=1;j<run.length;j++){
  const [x,y]=run[j-1],[u,v]=run[j];
  for(let q=0;q<=1;q+=.02){
   const a=x+(u-x)*q,b=y+(v-y)*q;
   assert(!waterAt(i,a,b));
   for(let [k,[l,t]] of Object.entries(d.sites)){
    if(!['tower','wall','fence'].includes(k))assert(Math.abs(a-l)>=46||b<=t-30||b>=t+12,'blocked '+i+' '+k)
   }
  }
 }
 const v=V(i);v.b.wall=1;v.fort={level,at:v.t};estates[i]=d;
 const save=encodeGame(i,0,0);createWorld();assert.strictEqual(estates[i],oldPlans[i]);
 assert(decodeGame(save));assert.equal(estate(),d);assert.equal(fortLevel(s),level)
}
console.log('PASS all 14 layouts, routes, hospital space, save and reset');
// The current resident muster holds the outer gate in world 18. Exercise
// both that outcome and an actual second-gate siege in world 2.
for(const seed of [18,2]){
 createWorld(seed);while(clock()<8)worldTick();
 const a=V(0),b=V(4);
 Object.assign(a,{wood:32,stone:20,gold:30,food:90});a.b.forge=1;b.b.fence=b.b.wall=1;b.fort={level:5,at:1};estates[4]=fortPlan(4,5);
 const planner=SIM.plan;
 SIM.plan=(state,w)=>{
  w.plan={a:'storm',d:'hold',att:0,def:1,when:'day',gate:'main',battle:true,walls:1,delay:0,env:[],text:''};
  return {P:w.plan,fx:[]}
 };
 const war=SIM.declare(st,st.lords[0],st.lords[4],'raid',4,'test');
 SIM.plan=planner;readEvents();dispatchPending();
 const z=conflict(4).war,f=z.field;
 while(!z.inner&&clock()<z.end)worldTick();
 if(seed===18){assert(!z.inner&&clock()>=z.end);console.log('PASS held outer gate');continue}
 assert(z.inner?.second===5);assert(!z.inner.entered);
 while(!z.inner.barHits&&clock()<z.end)worldTick();
 assert.equal(z.inner.barHits,1);
 const snap=encodeGame(4,0,0);
 while(clock()<z.end)worldTick();
 assert(z.inner.at<z.inner.opened&&z.inner.opened<=z.inner.entered);
 assert(z.inner.barHits===3&&z.inner.clashes>0);
 const after=encodeGame(4,0,0);assert(decodeGame(snap));
 while(clock()<z.end)worldTick();
 assert.equal(encodeGame(4,0,0)===after,true);
 console.log('PASS outer breach, inner gate, defense and deterministic reload',z.inner.clashes)
}
createWorld();
let last=0,stages=new Set(),pausedWorks=0;
// War and injuries can delay a valid build beyond 6000. Preserve the old
// checkpoint for diagnosis and require the full sequence within 100 years.
const deadline=100*96;
while(clock()<deadline){
 const v=V(4),active=world.v.filter(u=>u.build?.yard).map(u=>[u,u.build,u.build.done]);
 worldTick();
 const level=fortLevel(v);
 if(!stages.has(level)){stages.add(level);console.log('Saltwick',level,clock())}
 for(const [u,old,before] of active)if(old===u.build&&u.alarm&&before===old.done)pausedWorks++;
 if(level===5)break;
 if(clock()===6000)console.warn('Saltwick still at stage',level,'after 6000, continuing to',deadline)
}
assert.deepEqual([...stages],[1,2,3,4,5],'Saltwick must reach all five stages by '+deadline);assert(pausedWorks);
console.log('PASS natural growth with wartime interruptions',pausedWorks);
`)(assert)
