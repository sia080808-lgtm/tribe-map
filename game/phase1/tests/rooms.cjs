const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:760,height:360},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve('index.html')).href);await p.waitForFunction('ready');
  const ev=js=>p.evaluate(js);
  await ev('paused=true;acc=0;createWorld(17);setView(false,0,false)');
  for(let i=0;i<7;i++){
   const plan=await p.evaluate(i=>{
    setView(false,i,false);
    return [estate().homes[0],estate().hall].map(([x,y],j)=>[w/2+(x-cx)*sc,h/2+(y-(j?54:29)-cy)*sc])
   },i);
   for(const [j,point] of plan.entries()){
    await p.touchscreen.tap(...point);
    assert.equal(await ev("$('roomPlate')?.dataset.key"),j?'hall':'h1');
    await p.locator('#close').tap()
   }
  }
  const raw=await ev("encodeGame(chosen,view,atlasMode)");
  await ev("command('roomh1')");
  await p.locator('[data-do="bio0"]').first().tap();
  assert(await ev("$('portrait')&&$('content').innerText.includes('배우자')"));
  await p.locator('[data-do="bio2"]').first().tap();
  assert(await ev("$('content').innerText.includes('부모')"));
  await p.locator('[data-do="folks"]').tap();
  await p.locator('[data-do="fashion"]').tap();
  assert(await ev("!!$('stylesPlate')"));
  await p.locator('#close').tap();assert.equal(await ev('encodeGame(chosen,view,atlasMode)'),raw);
  for(const size of [[568,320],[380,840],[1024,768]]){
   await p.setViewportSize({width:size[0],height:size[1]});
   const overflow=await ev(`(()=>{
    resize(); const bad=[];
    for(const action of ['roomhall','roomh2','folks','bio1','fashion']){
     command(action);
     if($('pane').scrollWidth>$('pane').clientWidth+1)bad.push(action)
    }
    hide();return bad
   })()`);
   assert.deepEqual(overflow,[]);
  }
  const trace=await ev(`(()=>{
   const seen=new Set();createWorld(9243);
   for(let i=0;i<10000;i++){
    animateTick();if(i%240!==23)continue;
    for(const v of world.v){
     const e=v.familyScene;
     if(!e||e.t<v.t-8||seen.has(e.kind))continue;
     setView(false,v.i,false);const part=currentScene();
     if(!part?.family)continue;
     zoom=2.2;[cx,cy]=part.pt;bound();render();
     if(!$('sceneCaption').textContent||/undefined|NaN|이\\(가\\)|과\\(와\\)/.test($('sceneCaption').textContent))throw Error(e.text);
     seen.add(e.kind)
    }
   }
   return [...seen]
  })()`);
  assert(trace.includes('birth')&&trace.includes('wedding')&&trace.includes('walk'),JSON.stringify(trace));
  assert.deepEqual(errors,[]);console.log('PASS homes, halls, profiles, kin, fashion, screen rotation and scenes',trace)
 }finally{await b.close()}
})()
