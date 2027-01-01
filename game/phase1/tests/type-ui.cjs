const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const chars=fs.readFileSync('fonts/glyphs.txt','utf8').trimEnd();
  await p.evaluate(text=>{
   paused=true;director.enabled=false;window.requestAnimationFrame=()=>0;
   createWorld();setView(false,5,false);openPane('room','hall');refreshRoom(activeRoom(),true);
   for(const weight of [400,600,700]){
    const item=document.createElement('div');
    item.style.cssText='position:fixed;top:0;left:0;white-space:pre;font:'+weight+' 20px Book,serif';
    item.textContent=text;item.id='type'+weight;document.body.append(item)
   }
  },chars);
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  const session=await p.context().newCDPSession(p);
  await session.send('DOM.enable');await session.send('CSS.enable');
  const {root}=await session.send('DOM.getDocument');
  const fonts=async selector=>{
   const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector});
   const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId});
   assert.equal(fonts.length,1,JSON.stringify({selector,fonts}));
   assert(fonts[0].isCustomFont,selector);
   return fonts[0]
  };
  for(const weight of [400,600,700]){
   const f=await fonts('#type'+weight);assert.equal(f.glyphCount,[...chars].length);
   assert.match(f.postScriptName,weight===400?/Regular/:/Bold/);console.log(weight,f.postScriptName,f.glyphCount)
  }
  assert.match(await p.locator('#roomList h3').first().innerText(),/잠자리/);
  assert.match((await fonts('#roomList h3')).postScriptName,/Bold/);
  assert.deepEqual(errors,[]);console.log('PASS Westfen room and embedded glyphs')
 }finally{await b.close()}
})()
