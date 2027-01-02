const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
function trial(seed,outcome){
 createWorld(seed);while(clock()<8)worldTick();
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
 // Isolate reconstruction from a second siege in this recovery fixture.
 for(const l of st.lords)l.cd.war=100;
 if(outcome!=='held'){
  b.gold=47;b.food=165;b.b.barn=1;b.wood=70;b.stone=48;a.council.drill=8;b.council.drill=2
 }
 const saved=[],snap=()=>encodeGame(0,0,0),recorded=new Set();
 let fleeing=false,paid=0,loaded=0,wet=false,crew=false,gate=false,returned=false,charged=false;
 // Let a replacement builder complete a delayed last course after curfew.
 while(clock()<210||b.gap&&clock()<250){
  const coins=a.gold,grain=a.food;
  if(outcome==='yield'&&clock()+.1>=z.end-.001&&clock()<z.end){b.council.law='bread';b.council.drill=0;b.gold=0;b.b.tower=0}
  worldTick();
  if(!z.inner)continue;
  assert(f.breach<=clock());
  if(clock()<z.end){
   if(b.people.some(p=>p.flight?.moved&&!p.flight.inside&&p.flight.steps>0))fleeing=true;
   for(const shot of z.line.shots)assert(z.line.units.some(u=>u.uid===shot.uid));
   for(const u of z.line.units)if(u.hp)assert(kin(V(u.i),u.uid));
  }
  if(b.occupation){
   assert(!conflict(b.i)&&sealed(b));assert(!b.raid);
   const o=b.occupation;
   for(const m of o.squad){
    const p=kin(a,m.uid);
    assert(p.rescue&&!p.mission&&!p.station);assert(!world.returning?.some(r=>r.uid===m.uid));
    assert(occupierPose(m,clock()).pt.every(Number.isFinite))
   }
   assert(b.people.every(p=>p.mission||p.rescue||p.station));
   if(b.alarm.looted&&!loaded){
    loaded++;assert.equal(a.gold-coins,b.alarm.gold);assert.equal(a.food-grain,b.alarm.grain)
   }
   if(o.lord?.released&&!paid){paid++;if(!o.lord.paid)assert.equal(a.gold-coins,b.alarm.ransom)}
   assert(!b.gap.work);
   if(b.alarm.fire)assert.equal(b.damage[b.alarm.fire].team.length,0)
  }
  if(b.lordReturn)returned=true;
  if(b.lastSiege?.id===z.id){
   const f=b.damage?.[b.lastSiege.fire];
   if(f?.water)wet=true;
   if(f?.builder&&f.work>0)crew=true;
   if(b.gap?.builder&&b.gap.work>0)gate=true;
   if(f?.paid)charged=true;
   if(b.lastSiege.clear+5<clock()&&(!b.alarm||b.alarm.id===z.id))assert(!b.people.some(p=>p.flight||p.call));
  }
  if(outcome==='captive'&&[75,79,100,106,115,118,131,175].includes(clock()))saved.push(snap())
 }
 assert(z.inner.clashes>0&&fleeing&&z.resolved);
 assert.equal(world.fights,1);assert.equal(b.lastSiege.fate,outcome);
 assert.equal(!!z.held,outcome==='held');assert(!b.gap&&!b.lordReturn&&!b.occupation);
 assert.equal(b.buildLedger.filter(x=>x.key==='wall'&&x.kind==='수리').length,1);
 assert(gate);
 if(outcome!=='held'){
  assert(wet&&crew&&charged);assert.equal(loaded,1);assert.equal(returned,outcome==='escape');
  assert(!b.damage[b.lastSiege.fire]);
  assert.equal(b.buildLedger.filter(x=>x.key===b.lastSiege.fire&&x.kind==='수리').length,1);
  assert.equal(paid,Number(outcome==='captive'))
 }
 const expected=snap(),through=clock();
 for(const raw of saved){
  assert(decodeGame(raw));const time=clock();
  while(clock()<through)worldTick();
  assert(expected===snap(),'different result after reload at '+time)
 }
 console.log('PASS',outcome,'inner strikes',z.inner.clashes,'evacuated again',b.lastSiege.moves,'restores',saved.length)
}
trial(24,'captive');trial(4,'escape');trial(24,'yield');trial(17,'held');
`)(assert)
