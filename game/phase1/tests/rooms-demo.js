// Capture the same Saltwick home in seed 18, skipping idle stretches between jobs.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:1120,height:518},deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+path.resolve(process.argv[2]||'index.html'));await p.waitForFunction('ready');
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
  await p.evaluate(()=>{
   paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld(18);setView(false,4,false);focus=-1;paused=false;
   window.recordFrame=({target,scene})=>{
    acc=0;
    while(clock()+.099999<target)animateTick();
    acc=target-clock();
    const map=scene==='map';
    if(!!view!==map)setView(map,4,false);
    if(scene==='home'){
     if(s.build?.key==='h3'||target>=2700){
      const expected=target<2785.2?4:target<3087?6:8;
      if(beds(s,'h3')!==expected)throw Error('unexpected bedding at '+target)
     }
     if(activeRoom()?.dataset.key!=='h3')openPane('room','h3');
     refreshRoom(activeRoom(),true)
    }else{
     if(panelName)hide();
     if(scene==='h5'||scene==='h3'){
      zoom=2.8;[cx,cy]=site(scene);cy-=9;bound()
     }else if(scene==='street'){
      zoom=2.1;[cx,cy]=site('h3');cx+=58;cy-=12;bound()
     }
     render();hud()
    }
   }
  });
  fs.mkdirSync('out/rooms30',{recursive:true});let n=0;
  const shots=[[1,3.7,'map',1],[1441,1443.5,'map',1],[2401,2403.5,'map',1],
   [2762,2765,'home',1],[2769.5,2775,'h3',1.55],[2781.4,2786,'h3',1.25],
   [2905,2909,'home',1],[3064.5,3067.5,'home',1],[3082.8,3087.8,'h3',1.2],
   [3105,3109,'home',1],[3111.8,3114.3,'home',1],[3361,3364,'map',1],[4161,4165.5,'map',1]];
  for(const [start,end,scene,pace] of shots){
   console.log('shot',scene,n,start);
   for(let i=0;i<(end-start)*15/pace;i++){
    await p.evaluate(opts=>window.recordFrame(opts),{target:start+i*pace/15,scene});
    await p.screenshot({type:'jpeg',quality:92,path:'out/rooms30/'+String(n++).padStart(4,'0')+'.jpg'});
    if(errors.length)throw Error(errors.join('\n'))
   }
  }
  console.log('frames',n)
 }finally{await b.close()}
})()
