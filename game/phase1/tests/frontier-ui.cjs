const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:740,height:360},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(process.argv[2]||process.cwd()+'/index.html').href);
  await p.waitForFunction('ready');
  await p.evaluate(code=>{paused=true;acc=0;eval(code+';frontierFixture(1,"victory");');setView(true,4,false)},fs.readFileSync('tests/frontier-fixture.js','utf8'));
  await p.locator('#affairs').tap();
  await p.locator('[data-do=frontier]').tap();
  await p.locator('[data-do=border4]').tap();
  for(const [at,map,i,caption] of [[15,0,4,'호위병'],[26,1,4,'가족'],[39,0,3,'심의'],[43,0,3,'망명'],[98,0,3,'탈환군'],[109,1,4,'탈환'],[116,0,4,'주둔군'],[125,0,4,'통치']]){
   const out=await p.evaluate(at=>{
    while(clock()<at)animateTick();
    panWar(true);hud();render();
    const snapshot=encodeGame(chosen,view,atlasMode,paused),frames=new Set();
    for(let j=0;j<5;j++){acc=j*.019;panWar();render();frames.add(canvas.toDataURL())}
    acc=0;
    return [view,chosen,$('sceneCaption').textContent,frames.size,snapshot===encodeGame(chosen,view,atlasMode,paused)]
   },at);
   console.log(at,out[2]);assert.equal(out[0],map);assert.equal(out[1],i);assert(out[2].includes(caption),out[2]);assert(out[3]>1);assert(out[4])
  }
  assert.deepEqual(errors,[]);console.log('PASS touch path, travel, host, return, combat, restoration, motion without state changes')
 }finally{await b.close()}
})()
