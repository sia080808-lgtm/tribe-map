const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict'),vm=require('node:vm');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
vm.runInNewContext(code+'\n;\n'+`
createWorld(9243);
for(let t=0;t<11520;t++){
 worldTick();
 if(t%80===79){
  const stats=world.politics.stats;
  for(const v of world.v){
   assert(v.council.seats.reduce((a,b)=>a+b)===9);
   assert(!v.council.cases.some(x=>x.due<=st.t));
  }
  if(stats.killed&&stats.allyPlots&&stats.motions&&stats.convicted){
   console.log('First 12 years',st.t,JSON.stringify(stats));
   console.log(world.politics.history.filter(e=>['밀약','암살','권력 이양','내분'].includes(e.kind)).slice(0,10));
   break;
  }
 }
}
createWorld(17);
// Save during an active operation and a pending trial. Both must play out once.
for(let t=0;t<14400&&!(world.politics.agents.length&&world.v.some(v=>v.council.cases.length));t++)worldTick();
assert(world.politics.agents.length&&world.v.some(v=>v.council.cases.length));
const snap=encodeGame(0,1,0);
for(let t=0;t<600;t++)worldTick();
const result=encodeGame(0,1,0);
assert(decodeGame(snap));
for(let t=0;t<600;t++)worldTick();
assert.equal(result===encodeGame(0,1,0),true,'reload changed the timeline');
// Force a verdict on an allied sponsor. Nothing may happen before the hearing.
createWorld();
const key=SIM.tr(st,0,1);key.ally=56;
let z={a:0,b:1,kind:'fund',party:1,name:'제임스',source:holder(0),target:holder(1)};
detain(z,'파벌 후원');
st.t=1;hearCases(V(1));assert.equal(key.ally,56);
const normal=rollCourt;rollCourt=()=>0;
st.t=2;hearCases(V(1));assert(!key.ally);assert.equal(world.politics.stats.rupture,1);
hearCases(V(1));assert.equal(world.politics.stats.convicted,1);
// An ally can lose power on succession. A changing mandate cancels stale missions.
createWorld();
z={...z,a:1,b:0,source:holder(1),target:holder(0),kind:'strike'};
V(1).council.intel[0]={source:z.source,target:z.target,until:30};
V(0).council.links=[{a:1,source:z.source,party:1,until:18}];
const rolls=[.999,.1];rollCourt=()=>rolls.shift()??.1;
resolveAgent(z);assert.equal(leader(0).age,12);assert.equal(leader(0).regent,4);
assert.equal(world.politics.stats.killed,1);
assert.equal(world.politics.stats.backed,1);assert.equal(reportAt(1,0),null);
resolveAgent(z);assert.equal(world.politics.stats.killed,1);
rollCourt=normal;
console.log('PASS politics, replay, verdict, regency, patronage and stale mission');
`,{assert,console})
