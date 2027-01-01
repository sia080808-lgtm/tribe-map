const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:1120,height:518},deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+path.resolve(process.argv[2]||'index.html'));await p.waitForFunction('ready');
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
  // Follow one unmodified household in the mountain village from dusk to dawn.
  await p.evaluate(async()=>{
   await document.fonts.ready;
   paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;
   createWorld();setView(false,6,false);focus=-1;paused=false;
   window.recordFrame=target=>{
    acc=0;
    while(clock()+.099999<target)animateTick();
    acc=target-clock();
    if(activeRoom()?.dataset.key!=='h3')openPane('room','h3');
    refreshRoom(activeRoom(),true);
    if(homeProfile(s,'h3').level!==1)throw Error('unexpected house');
    if(target===674&&roomLife('h3',target).people.length!==4)throw Error('incomplete household')
   }
  });
  fs.mkdirSync('out/floor',{recursive:true});let n=0;
  for(const [start,end,pace] of [[658,661,1.5],[661,669,1.25],[669,673,.6],[673,675,1],[675,679,.65]]){
   for(let i=0;i<(end-start)*15/pace;i++){
    await p.evaluate(t=>window.recordFrame(t),start+i*pace/15);
    await p.screenshot({type:'jpeg',quality:92,path:'out/floor/'+String(n++).padStart(4,'0')+'.jpg'});
    if(errors.length)throw Error(errors.join('\n'))
   }
  }
  console.log('frames',n)
 }finally{await b.close()}
})()
