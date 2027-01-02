const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:900,height:408},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const ev=s=>page.evaluate(s),tap=s=>page.locator(s).first().tap(),url='https://appassets.androidplatform.net/index.html';
  const shot=async name=>{if(process.env.SHOTS){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await page.screenshot({path:path.join(process.env.SHOTS,name+'.png'),animations:'disabled'})}};
  const html=path.resolve(process.argv[2]||'index.html');
  let source=process.argv[3]?path.resolve(process.argv[3]):html;
  await page.route(url,r=>r.fulfill({path:source,contentType:'text/html; charset=utf-8'}));
  await page.addInitScript(()=>{window.TribeUpdates={coverReady(){window.plate=document.querySelector('#openingLeaf .harvest')?.getAttribute('aria-label')},check(){window.tribeUpdateResult('current','0.53.0')}}});
  page.setDefaultTimeout(12000);
  if(source!==html){
   await page.goto(url);await page.waitForFunction('ready');
   await ev('paused=true;director.enabled=false;setView(false,3,false);for(let j=0;j<27;j++)worldTick();save()');
   const before=await ev('[chosen,clock(),view,paused,s.people.map(p=>p.uid),s.food,s.gold,s.log.length]');
   source=html;await page.reload();await page.waitForFunction('ready');
   assert.deepEqual(await ev('[chosen,clock(),view,paused,s.people.map(p=>p.uid),s.food,s.gold,s.log.length]'),before);
   const next=await ev('worldTick();save();clock()');assert(next>before[1]);await page.reload();await page.waitForFunction('ready');
   assert.equal(await ev('clock()'),next);console.log('previous save, advance, reload PASS');
   await ev('setView(true,3,false);save()');
  }
  await page.goto(url);await page.waitForFunction('ready');
  assert.equal(await ev('window.plate'),'밀밭과 왕관 · WHEAT & CROWN');
  assert.equal(await page.locator('#openingLeaf').count(),0);
  await ev('paused=true;director.enabled=false;flashUntil=0;hud()');
  assert.equal(await page.title(),'밀밭과 왕관');
  assert.equal(await ev('$("crest").querySelector("strong").textContent'),'밀밭과 왕관');
  await shot('World');await tap('#network');await shot('Records');
  assert(await ev('document.querySelector("#content h2").textContent==="일곱 마을 소식"'));
  await tap('[data-do=updates]');await shot('Update');
  assert(await ev('$("pane").textContent.includes("밀밭과 왕관")&&updateView41==="current"'));
  await tap('#close');
  for(const [width,height] of [[900,408],[640,360],[568,320],[740,360],[1024,600],[380,840]]){
   await page.setViewportSize({width,height});await ev('resize()');
   for(const atlas of [true,false]){
    await ev('setView('+atlas+',2,false);hud()');
    assert(await ev('!!document.querySelector(view?"#crest .royalMark":"#crest svg")'));
    const gap=await ev('[$("date").offsetLeft-$("date").offsetWidth/2-$("crest").offsetLeft-$("crest").offsetWidth,$("event").offsetLeft-$("tools").offsetLeft-$("tools").offsetWidth]');
    console.log(width,atlas,gap);assert(gap.every(x=>x>=0));
    assert(await ev('(()=>{const b=$(view?"network":"log");return b.textContent==="기록"&&!!b.querySelector("svg")})()'));
    await tap(atlas?'#network':'#log');
    assert(await ev('document.querySelector("#content h2").textContent===(view?"일곱 마을 소식":"마을 기록")&&!document.querySelector(".chronicleTitle,.bookMark")'));
    if(!atlas&&width===900)await shot('Town');
    if(atlas&&width===568)await shot('Small');
    await tap('#close');
   }
  }
  assert.deepEqual(errors,[]);console.log('A title, heraldry, classic records, update menu PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
