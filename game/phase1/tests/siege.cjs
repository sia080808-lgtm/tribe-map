const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld();
for(const v of world.v){
 v.b.wall=1;
 for(const climb of [true,false]){
  const z={b:v.i,id:v.i+Number(climb),arrive:8,end:16,kind:'strike'};
  planApproach(z);
  assert.equal(z.entry,climb?'climb':'cloak');
  assert(darkAt(z.end));
  assert(z.lens.every((q,j)=>Number.isFinite(q)&&(!j||q>=z.lens[j-1])));
  if(climb){
   assert(dist(z.crest,estates[v.i].gate)>60);
   assert.equal(z.approach[z.step+1],z.crest)
  }
 }
}
for(const [money,expected] of [[1,'light'],[3,'ram'],[12,'stone']]){
 const u=V(1),v=V(2);u.b.forge=1;u.gold=money;u.wood=u.stone=16;
 const kit=outfit(u,v,{a:'storm',walls:1},false,true);
 assert.equal(kit.engine,expected);
 assert.deepEqual([16-u.wood,16-u.stone,money-u.gold],kit.price)
}
createWorld(17);
for(let n=0;n<80;n++)worldTick();
const a=V(0),b=V(4);
Object.assign(a,{wood:32,stone:20,gold:30,food:90});a.b.forge=1;b.b.fence=b.b.wall=1;
const planner=SIM.plan;
SIM.plan=(state,w)=>{
 w.plan={a:'storm',d:'hold',att:0,def:1,when:'day',gate:'main',battle:true,walls:1,delay:0,env:[],text:''};
 return {P:w.plan,fx:[]}
};
const war=SIM.declare(st,st.lords[0],st.lords[4],'raid',4,'test');
SIM.plan=planner;readEvents();dispatchPending();
const z=conflict(4).war,f=z.field;
assert(f.camp&&f.sortie&&f.engine==='stone');assert.equal(f.strikes.length,4);
assert(z.end<=(war.start+12)*8);
while(clock()<f.strikes[2]+.1){
 worldTick();
 if(clock()>=f.start){
  assert(b.alarm.gate&&b.alarm.closed<=clock());
  for(const u of z.line.units)if(u.attack&&u.hp&&Math.abs(u.pt[1]-estates[4].gate[1])<=52)
   assert(u.pt[0]<=estates[4].gate[0]-12)
 }
}
assert.equal(f.hits,3);assert(!b.gap);assert(f.supplied);
const save=encodeGame(4,0,0);
function checkFinish(){
 while(clock()<f.strikes[3]+.1)worldTick();
 const v=V(4);
 assert(v.gap&&v.raid);assert.equal(villageInput(v).fort,0);
 while(clock()<z.end+.1)worldTick();
 assert.equal(world.fights,1);assert(!liveWar(war.id));
 assert(v.gap);
 while(clock()<z.end+110&&v.gap)worldTick();
 assert(!v.gap);assert(villageInput(v).fort>=3);
 assert.equal(v.buildLedger.filter(a=>a.key==='wall'&&a.kind==='수리').length,1);
 return encodeGame(4,0,0)
}
const result=checkFinish();assert(decodeGame(save));assert.equal(result===checkFinish(),true);
// A wooden fence gives way sooner. Cancel subsequent launches and skip
// siege gear entirely if the next expedition finds the opening unrepaired.
for(const engine of ['ram','stone']){
 createWorld();
 const f={wall:1,engine,hits:0,breach:0,strikes:[.1,.2,.3,.4,.5]};
 const z={field:f,a:0,b:4};
 for(let j=0;j<6;j++){worldTick();pressure(z)}
 assert(f.breach&&V(4).gap);
 assert.equal(f.hits,engine==='ram'?3:2);assert.equal(f.strikes.length,f.hits);
 assert.equal(outfit(V(0),V(4),{a:'storm',walls:1},false,true).wall,0)
}
console.log('PASS seven covert routes, tiers, night raid, stone impacts, paid repair, single result and save replay');
`)(assert)
