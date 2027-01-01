// Capture the shipped game. Stage a stone fortress and a successful watch
// roll at Saltwick's first theft. Inventory, motion and trial use worldTick.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:1120,height:518},deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+path.resolve(process.argv[2]||'index.html'));await p.waitForFunction('ready');
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
  await p.evaluate(()=>{
   paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();setView(false,4,false);focus=-1;paused=false;
   window.recordFrame=({target,room})=>{
    acc=0;
    while(clock()+.099999<target){
     animateTick();
     if(clock()===26){
      s.b.fence=s.b.wall=s.b.tower=1;
      const roll=theftRoll;theftRoll=()=>{theftRoll=roll;return 0}
     }
    }
    acc=target-clock();
    if(room){
     if(activeRoom()?.dataset.key!==room)openPane('room',room);
     refreshRoom(activeRoom(),true)
    }else{
     if(panelName)hide();
     zoom=3.3;
     const a=justiceScene(s,target);
     [cx,cy]=a?a.pt:saltYard(estate());cy-=a?26:0;bound();render();hud();
     if(a)$('sceneCaption').textContent=a.beat.say
    }
   }
  });
  fs.mkdirSync('out/justice',{recursive:true});let n=0;
  for(const [start,end,room,pace] of [[5.8,9.2,'',1],[9.2,11.67,'salt',1],[28.4,38.55,'',1.4],[38.6,48.9,'gaol',1.15],[52.9,56,'gaol',1],[56,60,'',1.3]]){
   for(let i=0;i<(end-start)*15/pace;i++){
    await p.evaluate(opts=>window.recordFrame(opts),{target:start+i*pace/15,room});
    await p.screenshot({type:'jpeg',quality:92,path:'out/justice/'+String(n++).padStart(4,'0')+'.jpg'});
    if(errors.length)throw Error(errors.join('\n'))
   }
  }
  console.log('frames',n)
 }finally{await b.close()}
})()
