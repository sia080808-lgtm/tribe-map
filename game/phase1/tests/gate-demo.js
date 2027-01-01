const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:1120,height:518},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0});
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
  await setup(18);
  const fs=require('node:fs');fs.mkdirSync('out/gate',{recursive:true});let n=0;
  // Real siege timeline in the Saltwick test world. Pause on the posterns,
  // then follow the initial assault and two withdrawals at reduced speed.
  for(const [start,duration,rate,shot] of [[15,2.5,1,'rear'],[71.8,8,.65,'gate'],[117.25,4,.5,'gate'],[122,4,.5,'gate'],[0,3.3,0,'book']]){
   for(let i=0;i<Math.round(duration*15);i++){
    await p.evaluate(({shot,t})=>{
     if(shot==='book'){
      if(!activeRoom()){createWorld();setView(false,5,false);s.b.fence=1;openPane('room','hall');refreshRoom(activeRoom(),true)}
      return
     }
     acc=0;while(clock()+.099999<t)animateTick();acc=t-clock();
     const d=estate();zoom=shot==='rear'?3.15:4.5;[cx,cy]=shot==='rear'?[858,235]:d.gate;cy-=15;
     bound();hud();render()
    },{shot,t:start+i*rate/15});
    if(errors.length)throw Error(errors.join('\n'));
    await p.screenshot({type:'jpeg',quality:92,path:'out/gate/'+String(n++).padStart(4,'0')+'.jpg'});
   }
  }
  console.log('frames',n)
 }finally{await b.close()}
})()
