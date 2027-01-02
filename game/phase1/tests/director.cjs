const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await browser.newPage({viewport:{width:840,height:380},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve('index.html')).href);await p.waitForFunction('ready');
  const ev=x=>p.evaluate(x);
  const mark=await ev(`(()=>{
   paused=true;acc=0;createWorld(1);V(3).safeUntil=40;
   for(let j=0;j<80;j++)animateTick();
   SIM.log(st,'revolt','딘우드에 사람들이 모인다.',{sub:'won',prov:3,big:1,lords:[3]});readEvents();
   for(let j=0;j<190;j++)animateTick();
   setView(true,0,false);
   const {x,y}=spotMarks().find(m=>m.spot.at===3);
   return [w/2+(x-aw/2)*sc*W/aw,h/2+(y-ah/2)*sc*H/ah]
  })()`);
  await p.touchscreen.tap(...mark);
  assert.deepEqual(await ev('[chosen,view,zoom,currentScene()?.beat.k]'),[3,0,2.16,'murmur']);
  const result=await ev(`(()=>{
   setView(true,0,false);paused=false;director.last=0;
   directorUpdate(19990);const early=!!director.origin;
   for(let j=0;j<34;j++)directorUpdate(20000+j*40);
   trans=null;director.until=0;paused=true;render();save();
   const file=JSON.parse(localStorage.getItem(saveKey));
   return [early,chosen,zoom>=1.8,$('sceneCaption').textContent,$('directorOff').hidden,
     getComputedStyle($('event')).visibility,file.chosen,file.view]
  })()`);
  assert.deepEqual(result,[false,3,true,'밤마다 우물가에 사람이 모인다',false,'hidden',0,1]);
  const here=await ev('[chosen,view,zoom,cx,cy]');
  await p.touchscreen.tap(420,190);
  assert.deepEqual(await ev('[chosen,view,zoom,cx,cy]'),here);
  assert(await ev("!director.origin&&!panelName&&$('directorOff').hidden"));
  await ev('paused=false;director.last=0;directorUpdate(22222);paused=true;render()');
  await p.locator('#directorOff').tap();
  assert(await ev('!director.enabled&&!director.origin'));
  await p.reload();await p.waitForFunction('ready');
  await ev('paused=true;setView(true,0,false)');
  assert(await ev('!director.enabled'));
  await p.locator('#atlasList').tap();await p.locator('#directorToggle').tap();
  assert(await ev('director.enabled&&!panelName'));
  const flags=await ev(`(()=>{
   const spots=[{at:0,k:'war'},{at:2,k:'war'},{at:3,k:'revolt'}];
   director.recent.set('war/0',55555);director.run=0;
   const skip=selectSpot(spots,32000).at;
   director.kind='war';director.run=2;
   const cap=selectSpot(spots,32000).at;
   director.run=0;director.recent.clear();
   createWorld(17);setView(false,3,false);acc=0;
   const book=sceneBooks.get(world),start=encodeGame(3,0,0);
   let drawings=0;
   for(const [k,at] of Object.entries({cart:'gate',mourn:'church',murmur:'square',ladder:'back',ram:'gate',camp:'road',kneel:'hall',banner:'hall'})){
    for(const z of [1.59,1.7,2.2]){
     zoom=z;[cx,cy]=scenePlaces(estate())[at];bound();
     const staged=[];
     stageActors(estate(),{kind:'war',from:1,beat:{k,at,who:'a'},q:.54},(y,f)=>staged.push(f),1,null);
     for(const f of staged)f();
     if(staged.length)drawings++
    }
   }
   for(const k of ['revolt','hunger','war','succession','creed','default','return','league']){
    book.brewing=[{k,at:3,pct:88}];
    [cx,cy]=scenePlaces(estate())[warningSite(k)];bound();
    if(stageHint(estate())?.k!==k)throw Error('missing warning caption');
    for(const z of [1,1.59,1.65,1.82,3.8]){
     zoom=z;
     stageActors(estate(),null,()=>{throw Error('phantom '+k+' at '+z)},1,null)
    }
   }
   return [skip,cap,drawings,encodeGame(3,0,0)===start];
  })()`);
  assert.deepEqual(flags,[2,3,24,true]);
  const run=await ev(`(()=>{
   createWorld(1);V(3).safeUntil=40;acc=0;setView(true,0,false);
   for(let i=0;i<80;i++)animateTick();
   SIM.log(st,'revolt','마을이 술렁인다.',{prov:3,sub:'won',big:1,lords:[3]});readEvents();
   for(let i=0;i<180;i++)animateTick();
   const file=encodeGame(0,1,0);
   for(let i=0;i<140;i++)worldTick();
   const plain=encodeGame(0,1,0);
   decodeGame(file);setView(true,0,false);
   director.last=0;director.recent.clear();paused=false;
   const beats=[];
   for(let i=0;i<140;i++){
    animateTick();directorUpdate(25000+i*100);
    if(i%20===8){render();if(i<100)beats.push(currentScene()?.beat.k)}
   }
   paused=true;render();
   return [beats,plain===encodeGame(0,1,0),!$('sceneCaption').textContent.includes('세금과 부역'),director.shot?.spot?.k!=='revolt']
  })()`);
  assert.deepEqual(run,[['murmur','gather','march','yield','cheer'],true,true,true]);
  const phases=await ev(`(()=>{
   stopDirector();director.recent.clear();director.run=0;
   acc=0;createWorld(17);setView(true,0,false);
   for(let j=0;j<80;j++)animateTick();
   const planner=SIM.plan;
   SIM.plan=(_,w)=>{
    w.plan={a:'ruse',ok:true,d:'hold',att:0,def:1,when:'dawn',gate:'back',battle:true,walls:0,delay:0,env:[],text:''};
    return {P:w.plan,fx:[]}
   };
   SIM.declare(st,st.lords[0],st.lords[4],'raid',4,'test');
   SIM.plan=planner;readEvents();dispatchPending();
   const shots=[];
   speed=3;paused=false;director.last=0;
   for(let j=0;j<600;j++){
    animateTick();directorUpdate(30000+j*100/3);
    const part=currentScene();
    if(part&&!(part.action&&shots.at(-1)?.[1]==='terms')&&shots.at(-1)?.[1]!==part.ph){shots.push([chosen,part.ph]);render()}
   }
   paused=true;return shots
  })()`);
  assert.deepEqual(phases,[[0,'go'],[4,'plan'],[4,'fight'],[4,'end'],[4,'terms']]);
  assert.deepEqual(errors,[]);
  console.log('PASS markers, idle, captions, handoff, off/on, rotation of stories, 8 actions, 8 warnings and identical history');
 }finally{await browser.close()}
})()
