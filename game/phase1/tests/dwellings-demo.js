// Capture only the default simulation, skipping idle stretches between jobs.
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
   window.recordFrame=({target,scene})=>{
    acc=0;
    while(clock()+.099999<target)animateTick();
    acc=target-clock();
    const map=scene==='map';
    if(!!view!==map)setView(map,4,false);
    if(scene==='home'){
     if(activeRoom()?.dataset.key!=='h3')openPane('room','h3');
     refreshRoom(activeRoom(),true)
    }else{
     if(panelName)hide();
     if(scene==='h5'||scene==='h3'){
      zoom=3.9;[cx,cy]=site(scene);cy-=9;bound()
     }else if(scene==='street'){
      zoom=2.1;[cx,cy]=site('h3');cx+=58;cy-=12;bound()
     }
     render();hud()
    }
   }
  });
  fs.mkdirSync('out/dwellings',{recursive:true});let n=0;
  const shots=[[1,3,'map',1],[23,25.6,'home',1],[216,220.5,'h5',1.45],
   [256,261.9,'h5',1.4],[281.6,285.6,'h5',1.6],[295.4,300.9,'h5',1.3],
   [333.6,339.1,'h3',1.6],[641.8,645.6,'h3',1.55],[655.05,660.3,'h3',1.3],
   [664.4,670.9,'home',1],[676.6,679.1,'street',1],[1920,1923.5,'map',1]];
  for(const [start,end,scene,pace] of shots){
   console.log('shot',scene,n,start);
   for(let i=0;i<(end-start)*15/pace;i++){
    await p.evaluate(opts=>window.recordFrame(opts),{target:start+i*pace/15,scene});
    await p.screenshot({type:'jpeg',quality:92,path:'out/dwellings/'+String(n++).padStart(4,'0')+'.jpg'});
    if(errors.length)throw Error(errors.join('\n'))
   }
  }
  console.log('frames',n)
 }finally{await b.close()}
})()
