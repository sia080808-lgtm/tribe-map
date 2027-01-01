const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
 await p.waitForFunction('ready');
 const n=await p.evaluate(()=>{
  paused=true;director.enabled=false;acc=0;let draws=0;
  createWorld();let chiefDraws=0;const draw=lordFigure;lordFigure=(...args)=>{chiefDraws++;draw(...args)};
  for(let i=0;i<7;i++){
   setView(false,i,false,true);
   for(let l=1;l<=5;l++){
    if(l>=2)s.b.fence=1;if(l>=3)s.b.wall=1;
    if(l>=4){s.b.tower=1;s.fort={level:l,at:1}}
    const d=estates[i]=fortPlan(i,l);
    const initial=encodeGame(chosen,view,atlasMode,paused);
    for(const [z,pt] of [[1,d.square],[2,d.hall],[4.3,d.gate]]){
     zoom=z;[cx,cy]=pt;bound();chiefDraws=0;localRender(1);
     if(chiefDraws||stand.d!==d)throw Error('stale town '+i+'/'+l);
     draws++;
    }
    if(!fortReport(s).includes(l+'단계'))throw Error('report');
    if(initial!==encodeGame(chosen,view,atlasMode,paused))throw Error('render changed world');
    if(l===5){
     const test={alarm:{closed:3,gate:true}};
     if(bridgeLift(test,1)!==0||bridgeLift(test,2)!==.5||bridgeLift(test,3)!==1)throw Error('bridge');
     test.gap={};if(bridgeLift(test,4)!==0)throw Error('breached');
     openPane('room','hall');refreshRoom(activeRoom(),true);
     if(!$('roomList').innerText.includes('이중 성곽'))throw Error('hall report');hide()
    }
   }
  }
  return draws
 });
 assert.deepEqual(errors,[]);assert.equal(n,105);
 console.log('PASS fort artwork, gate states, indoor status and purity at 3 zoom levels:',n)
 }finally{await browser.close()}
})()
