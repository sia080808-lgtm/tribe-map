const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:880,height:400},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve('index.html')).href);
  await p.waitForFunction('ready');
  const ev=x=>p.evaluate(x);
  await ev('paused=true;createWorld();setView(true,0,false)');
  for(const [width,height] of [[880,400],[740,360],[640,320],[568,320],[1024,768]]){
   await p.setViewportSize({width,height});await p.waitForFunction(x=>w===x,width);
   const boxes=await ev(`(()=>{hud();render();return ['crest','date','stats','tools','event','tempo'].map(id=>{const {left,right,top,bottom}=$(id).getBoundingClientRect();return [left,right,top,bottom]})})()`);
   for(const j of [0,1,3,4])assert(boxes[j][1]<=boxes[j+1][0]+1,JSON.stringify({width,j,boxes}));
   assert(boxes[0][3]<height*.16)
  }
  await p.setViewportSize({width:880,height:400});
  const result=await ev(`(()=>{
   createWorld();const start=encodeGame(0,1,0);
   for(let j=0;j<1300;j++)worldTick();
   const a=encodeGame(0,1,0);decodeGame(start);
   for(let j=0;j<1300;j++){
    animateTick();
    if(j%103===0){setView(j%2,j%7,false);render()}
   }
   const same=a===encodeGame(0,1,0);
   setView(false,0,false);while(!world.roads.some(r=>r.war&&V(r.war.b).raid)&&clock()<2000)animateTick();
   const z=world.roads.find(r=>r.war&&V(r.war.b).raid).war;
   setView(false,z.b,false);
   while(clock()<z.end-4)animateTick();render();
   const saved=encodeGame(chosen,0,0);decodeGame(saved);render();
   const lanes=gateStage(estate()).lanes.length;
   while(clock()<z.end+.5)animateTick();render();
   const rout=gateStage(estate())?.r;
   while(clock()<z.end+3)animateTick();render();
   return {same,lanes,rout:!!rout,ended:!gateStage(estate())}
  })()`);
  assert(result.same&&result.lanes&&result.rout&&result.ended,JSON.stringify(result));
  await ev('while(!darkAt(clock()))animateTick();setView(false,0,false)');
  await p.locator('#sundial').tap();assert.equal(await p.locator('.nightEntry').count(),3);
  await p.locator('[data-do="older"]').tap();assert(await p.locator('.nightEntry').count()>3);
  await p.locator('#close').tap();assert.equal(await ev('cx'),800);
  assert.deepEqual(errors,[]);console.log('PASS margins, same simulation with graphics, night book, battle reload and retreat');
 }finally{await b.close()}
})()
