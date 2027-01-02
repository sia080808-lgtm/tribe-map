const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const setup=async seed=>p.evaluate(seed=>{
   paused=true;acc=0;director.enabled=false;createWorld(seed);
   while(clock()<8)worldTick();
   const a=V(0),b=V(4);
   Object.assign(a,{wood:32,stone:20,gold:30,food:90});a.b.forge=1;b.b.fence=b.b.wall=1;
   const planner=SIM.plan;
   SIM.plan=(state,w)=>{
    w.plan={a:'storm',d:'hold',att:0,def:1,when:'day',gate:'main',battle:true,walls:1,delay:0,env:[],text:''};
    return {P:w.plan,fx:[]}
   };
   SIM.declare(st,st.lords[0],st.lords[4],'raid',4,'test');
   SIM.plan=planner;readEvents();dispatchPending();
   b.gold=47;b.food=165;b.b.barn=1;b.wood=70;b.stone=48;a.council.drill=8;b.council.drill=2;
   setView(false,4,false)
  },seed);
  const advance=t=>p.evaluate(t=>{
   if(panelName)hide();
   while(clock()<t)animateTick();
   if(mapWatch)panWar(true);
   hud();render();
   return [cx,cy,$('battleView').textContent,$('sceneCaption').textContent]
  },t);
  const motion=()=>p.evaluate(()=>{
   const frames=new Set(),save=encodeGame(chosen,view,atlasMode,paused);
   for(let i=0;i<8;i++){acc=i*.012;render();frames.add(canvas.toDataURL())}
   acc=0;return frames.size>=3&&save===encodeGame(chosen,view,atlasMode,paused)
  });
  await setup(24);await advance(74);
  await p.locator('#battleView').tap();assert(await motion());
  await p.locator('#watchRaid').tap();assert(await p.evaluate(()=>focus>=0&&!!s.people.find(q=>q.id===focus)?.flight));
  await advance(78);await p.locator('#battleView').tap();assert(await motion());
  const capture=await advance(99);
  assert.equal(capture[2],'점령');assert(capture[3].includes('붙잡'));
  assert(await p.evaluate(()=>!councilScene(clock()).present&&s.occupation.lord.fate==='captive'));
  await p.locator('#battleView').tap();assert(await motion());
  await advance(105);assert(await p.evaluate(()=>s.alarm.gold>0&&s.alarm.grain>0));
  await advance(111);await p.locator('#roomhall').first().tap();
  assert(await p.evaluate(()=>activeRoom()&&$('roomList').textContent.includes('생포')));
  await advance(115);assert(await motion());
  await advance(131);await p.locator('#battleView').tap();
  assert.equal(await p.locator('#battleView').textContent(),'복구');
  assert(await motion());await advance(175);assert(await motion());
  await p.evaluate(()=>{while(clock()<206&&!(s.lastSiege?.ransom&&!s.alarm&&!s.gap))animateTick();hud();render()});await p.locator('#home').first().tap();
  assert(await p.evaluate(()=>$('pane').textContent.includes('복구 완료')&&$('pane').textContent.includes('몸값')));
  await setup(4);await advance(97);
  assert(await p.evaluate(()=>s.occupation.lord.fate==='escape'&&!councilScene(clock()).present));
  await p.locator('#battleView').tap();assert(await motion());
  await advance(124);assert(await p.evaluate(()=>s.lordReturn&&!councilScene(clock()).present));
  await advance(135);assert(await p.evaluate(()=>!s.lordReturn&&!s.occupation));
  assert.deepEqual(errors,[]);console.log('PASS inner fight, follow, occupied keep, absent ruler, flight, recovery and read-only animation')
 }finally{await b.close()}
})()
