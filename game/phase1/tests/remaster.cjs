const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1000,height:472},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(3500);
  const ev=x=>p.evaluate(x),tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  await ev('paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld();setView(false,0,false);flashUntil=0;');
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
  await ev("document.fonts.ready");
  const dir='out/remaster/';fs.mkdirSync(dir,{recursive:true});
  let n=0;
  const frame=async(count=1,name='')=>{
   if(name)await p.screenshot({path:dir+name+'.png'});
   const b=await p.screenshot({type:'jpeg',quality:94,scale:'css'});
   while(count--)fs.writeFileSync(dir+String(n++).padStart(4,'0')+'.jpg',b)
  };
  const touch=async k=>{
   const button=p.locator('[data-do="'+k+'"]').first();await button.scrollIntoViewIfNeeded();
   const r=await button.boundingBox();
   await p.evaluate(r=>{
    const e=document.createElement('div');e.id='touchHint';e.style.cssText='position:fixed;pointer-events:none;z-index:9000;border:2px solid #a6572f;box-shadow:0 0 0 2px #fcf8e2b0;background:#c97c4030;border-radius:50%;width:36px;height:36px;left:'+(r.x+r.width/2-18)+'px;top:'+(r.y+r.height/2-18)+'px';
    document.body.appendChild(e)
   },r);
   await frame(3);await ev('$("touchHint").remove()');await button.tap()
  };
  const go=async(x,len,name)=>{await ev(x);await frame(len,name)};
  const play=async steps=>{for(let j=0;j<steps;j++){await ev('animateTick();hud();render();if(activeRoom())refreshRoom(activeRoom(),true)');await frame()}};
  await go('setView(true,0,false);hud();render()',7,'Map');await play(13);
  await go('setView(false,0,false);hud();render()',6,'Town');await play(12);
  await go('command("folks")',9);
  await touch('sort40-2');await frame(16,'Roll');await touch('bio9');await frame(27,'Profile');
  await touch('detail40-1');await frame(13);await touch('tab40-skills');await frame(16,'Skills');
  await touch('tab40-kin');await frame(15,'Kin');await touch('tab40-peer');await frame(10);
  await touch('compare40-1');await frame(29,'Compare');
  await touch('tab40-top');await frame(9);
  await go('hide();openPane("room","hall");refreshRoom(activeRoom(),true)',8,'Hall');await play(13);
  await go('hide();openPane("room","barn");refreshRoom(activeRoom(),true)',15,'Barn');
  await go('hide();while(clock()<28)animateTick();setView(false,0,false);hud();render()',7,'Night');await play(10);
  await go('command("bio9")',20,'Candle');
  await ev('hide();createWorld();setView(true,0,false);while(!world.roads.some(r=>r.war?.line?.units.some(u=>u.attack&&u.hp&&u.enter<clock()-2))&&clock()<2600)worldTick();hud();render()');
  const pt=await ev('(()=>{const a=mapFaces.find(q=>q.u?.attack&&q.X>30&&q.Y>52&&q.X<w-30&&q.Y<h-52);return a&&[a.X,a.Y]})()');
  if(pt){
   await p.touchscreen.tap(...pt);await tap('pick-track');await ev('zoom=1.95;bound();hud();render()');await frame(8,'Battle');
   const q=await ev('(()=>{const a=mapFaces.find(q=>q.u&&q.X>30&&q.Y>52&&q.X<w-30&&q.Y<h-52);return a&&[a.X,a.Y]})()');
   if(q){await p.touchscreen.tap(...q);await frame(19,'Soldier');await touch('pick-life');await frame(23,'Service')}
  }
  console.log('Frames',n);assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
