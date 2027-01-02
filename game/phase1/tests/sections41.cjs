const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1000,height:472},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(3500);
  const ev=x=>p.evaluate(x),tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  await ev('paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld();setView(false,0,false);flashUntil=0;');
  await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
  await ev('document.fonts.ready');
 const cd=await p.context().newCDPSession(p);
 async function swipe(a,b,c,d){
  const box=await p.locator('#pan41').boundingBox();
  const rot=await ev('rot');
  for(let j=0;j<=9;j++){
   const x=a+(c-a)*j/9,y=b+(d-b)*j/9;
   await cd.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x:box.x+box.width*(rot?1-y:x),y:box.y+box.height*(rot?x:y)}]});
  }
  await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 for(const [width,height] of [[1000,472],[380,840],[568,320]]){
  await p.setViewportSize({width,height});
  for(const level of [1,5]){
   await ev('hide();resize();createWorld();setView(false,0,false);s.b.wall=s.b.fence='+Number(level===5)+';s.fort={level:'+level+',at:1};openPane("room","hall");window.keepEl41=activeRoom()');
   const check=async key=>assert(await ev('window.keepEl41===activeRoom()&&keepEl41.dataset.key==="'+key+'"&&$("pan41").dataset.floor==="'+key+'"&&$("roomList").innerText.includes("'+(key==='hall'?'성 안의 하루':'구금과 재판')+'")'),width+' '+level+' '+key);
   await check('hall');
   for(let j=0;j<2;j++)await swipe(.53,.9,.53,.09);
   await check('gaol');
   for(let j=0;j<2;j++)await swipe(.53,.09,.53,.9);
   await check('hall');
   if(level===5){
    const prev=await ev('$("pan41").scrollLeft');
    await swipe(.8,.52,.1,.52); assert(await ev('$("pan41").scrollLeft')>prev);
   }
   await tap('downGaol');await check('gaol');await tap('upHall');await check('hall');
   const pt=await ev(`(()=>{const b=keepEl41.getBoundingClientRect(),q=roomFaces.find(x=>x.lord&&!x.heir);
    if(!q)return null;
    return [b.left+(rot?1-q.Y/keepEl41.height:q.X/keepEl41.width)*b.width,b.top+(rot?q.X/keepEl41.width:q.Y/keepEl41.height)*b.height]})()`);
   assert(pt);await p.touchscreen.tap(...pt);assert.equal(await ev('panelName'),'inspect');
   console.log('swipe, jumps, lord tap',width,level)
  }
  await ev('hide();s.parish.stage=4;openPane("room","chapel")');
  assert(await ev('$("pan41").scrollHeight<=$("pan41").clientHeight+1'));
  await swipe(.9,.5,.1,.5);assert(await ev('$("pan41").scrollLeft>0'));
 }
 await ev('hide();window.downloads=0;window.TribeUpdates={check(){window.tribeUpdateResult("ready","0.43.0")},download(){window.downloads++;window.tribeUpdateResult("opened","0.43.0")}};command("updates")');
 await ev('window.storeGame=save;save=()=>false');await tap('downloadAPK');assert.equal(await ev('updateView41'),'blocked');assert.equal(await ev('window.downloads'),0);
 await ev('save=window.storeGame;localStorage.removeItem(saveKey)');await tap('downloadAPK');assert(await ev('window.downloads===1&&!!localStorage.getItem(saveKey)&&updateView41==="opened"'));
 assert.deepEqual(errors,[]);console.log('download bridge, save guard OK');
 } finally { await browser.close() }
})()
