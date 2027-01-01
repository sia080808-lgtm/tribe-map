const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:1120,height:518},deviceScaleFactor:1});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+path.resolve(process.argv[2]||'index.html'));await p.waitForFunction('ready');
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
  // Default simulation, cuts between the three crossings. No changes to parties.
  await p.evaluate(async()=>{
   await document.fonts.ready;
   paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;
   createWorld();setView(true,0,false);focus=-1;paused=false;
   window.recordFrame=({target,road,bridge})=>{
    acc=0;while(clock()+.099999<target)animateTick();acc=target-clock();
    mountWatch='';mapWatch=null;
    if(road!==null){
     const r=world.roads[road];
     if(!r.trip&&!r.war)throw Error('No traffic at '+target);
     const [x,y]=journeyPoint(r);
     if(Math.abs(x-crossings[bridge][0])<9&&Math.abs(y-crossings[bridge][1])>6)throw Error('off deck');
     if(r.war)mapWatch={revenge:r.war.id};else mountWatch='wagon'+road
    }
    render();hud()
   }
  });
  fs.mkdirSync('out/atlas',{recursive:true});let n=0;
  for(const [start,end,road,bridge] of [[2,4.6,null],[10,15.6,9,2],[161.6,166.6,6,0],[426.4,431.6,2,1],[1551,1554,null]]){
   for(let i=0;i<Math.round((end-start)*15);i++){
    await p.evaluate(v=>window.recordFrame(v),{target:start+i/15,road,bridge});
    await p.screenshot({type:'jpeg',quality:92,path:'out/atlas/'+String(n++).padStart(4,'0')+'.jpg'});
    if(errors.length)throw Error(errors.join('\n'))
   }
  }
  console.log('frames',n)
 }finally{await b.close()}
})()
