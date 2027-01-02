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
   // A campaign now draws the saved army line, never a second generic gate duel.
   const live=mapSiege(clock());
   if(live?.id!==z.id||gateStage(estate())||!live.line.units.every(u=>u.uid))throw Error('invalid battle roster');
   const lanes=live.line.units.length;
   while(clock()<z.end+.5)animateTick();render();
   const rout=mapSiege(clock());
   while(clock()<z.end+4.1)animateTick();render();
   return {same,lanes,rout:rout?.id===z.id,ended:!mapSiege(clock())}
  })()`);
  assert(result.same&&result.lanes&&result.rout&&result.ended,JSON.stringify(result));
  await ev('while(!darkAt(clock()))animateTick();setView(false,0,false)');
  await p.locator('#sundial').tap();assert.equal(await p.locator('.nightEntry').count(),3);
  await p.locator('[data-do="older"]').tap();assert(await p.locator('.nightEntry').count()>3);
  await p.locator('#close').tap();assert.equal(await ev('cx'),800);
  const stages=await ev(`(()=>{
   const places=estates.map(d=>Object.values(scenePlaces(d)));
   const dry=places.every((points,i)=>points.length===15&&points.every(([x,y])=>
    x>=0&&x<W&&y>=0&&y<H&&!waterAt(i,x,y)&&!foundations(estates[i]).some(([l,t,r,b])=>x>l&&x<r&&y>t&&y<b)));
   createWorld(1);acc=0;V(3).safeUntil=40;
   for(let i=0;i<80;i++)worldTick();
   SIM.log(st,'revolt','',{prov:3,sub:'won',big:1,lords:[3]});readEvents();
   const start=encodeGame(3,0,0);
   for(let i=0;i<320;i++)worldTick();
   const plain=encodeGame(3,0,0);
   decodeGame(start);setView(false,3,false);zoom=1.6;cx=820;cy=450;
   const levels=[sceneLevel(3,[cx,cy]),sceneLevel(2,[cx,cy]),sceneLevel(3,[0,0])];
   zoom=1.59;levels.push(sceneLevel(3,[cx,cy]));
   const steps=[];
   // A daylight report waits until night for the first gathering.
   for(let j=0;j<180;j++){
    if(currentScene()?.kind==='revolt')throw Error('Daylight gathering');
    animateTick()
   }
   if(!darkAt(clock()))throw Error('Expected night');
   for(let i=0;i<140;i++){
    animateTick();
    if(i%20===9&&i<100){
     zoom=2.1;const part=currentScene();steps.push(part?.beat.k);
     if(part)[cx,cy]=scenePlaces(estate())[part.beat.at];
     bound();render();
    }
   }
   const unchanged=plain===encodeGame(3,0,0);
   setView(true,3,false);levels.push(sceneLevel(3,[cx,cy]));
   return {dry,levels,steps,unchanged,far:currentScene()===null};
  })()`);
  assert(stages.dry&&stages.far,JSON.stringify(stages));
  assert.deepEqual(stages.levels,[2,0,0,1,0]);
  assert.deepEqual(stages.steps,['murmur','gather','march','yield','cheer']);
  assert(stages.unchanged,'Watching a scene must not change the history of the same seed');
  assert.deepEqual(errors,[]);console.log('PASS 105 sites, zoom, uprising, unchanged history, margins, same simulation with graphics, night book, battle reload and retreat');
 }finally{await b.close()}
})()
