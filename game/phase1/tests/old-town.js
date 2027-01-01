const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const url='https://appassets.androidplatform.net/index.html';
  let file=require('node:path').resolve(process.argv[2]);
  await p.route(url,r=>r.fulfill({path:file,contentType:'text/html; charset=utf-8'}));
  await p.goto(url);await p.waitForFunction('ready');
  const from=await p.evaluate(()=>{
   paused=true;director.enabled=false;createWorld(9243);
   while(clock()<96*37+64)worldTick();
   setView(false,1,false,true);save();
   return [clock(),world.v.map(count),world.v.map(fortLevel),world.v.map(v=>v.gold)]
  });
  file=require('node:path').resolve(process.argv[3]||'index.html');
  await p.reload();await p.waitForFunction('ready');
  assert.deepEqual(await p.evaluate(()=>[clock(),world.v.map(count),world.v.map(fortLevel),world.v.map(v=>v.gold)]),from);
  const after=await p.evaluate(()=>{
   paused=true;director.enabled=false;worldTick();
   if(!world.topography)throw Error('missing terrain');
   for(let j=0;j<9600;j++)worldTick();
   for(let i=0;i<7;i++){setView(false,i,false,true);zoom=2.5;localRender(1)}
   const data=encodeGame(chosen,view,atlasMode,paused);
   if(!decodeGame(data)||encodeGame(chosen,view,atlasMode,paused)!==data)throw Error('save after migration');
   return [clock(),world.v.map(count),world.v.map(fortLevel)]
  });
  assert.deepEqual(errors,[]);console.log('PASS late town upgrade and 10 years of play',from,after)
 }finally{await b.close()}
})()
