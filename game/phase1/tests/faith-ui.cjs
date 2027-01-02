const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:840,height:388},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e)});
  p.setDefaultTimeout(4800);
  const ev=x=>p.evaluate(x),tap=k=>p.locator(k[0]==='#'?k:'[data-do="'+k+'"]').first().tap();
  const shot=async name=>{
   if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:96});
   assert(!/undefined|NaN/.test(await p.locator('#content').innerText()));
   assert(await ev('[...document.querySelectorAll(".right45,.left45,.tabs45")].every(n=>n.scrollWidth<=n.clientWidth+1)'),name+' overflows')
  };
  const file=path.resolve(process.argv[2]||'index.html');
  const url='https://appassets.androidplatform.net/index.html';
  await p.route(url,r=>r.fulfill({path:file,contentType:'text/html; charset=utf-8'}));
  await p.goto(url);await p.waitForFunction('ready');await ev('paused=true;director.enabled=false;hud();render()');
  await p.touchscreen.tap(...await ev('[prayerPins45[0].x,prayerPins45[0].y]'));
  assert.equal(await ev('panelName'),'pray');
  await tap('#close');await tap('#continent');await tap('#prayer');
  await shot('New');await tap('hear3');const target=await ev('V(3).worship.requests[0].target');
  await tap('soul:'+target);await shot('Person');await tap('f45:pin');
  await tap('f45:tab:0');await p.locator('[data-do^="f45:answer:"]').first().tap();
  assert(await ev('world.grace.pool===3&&V(3).worship.requests.length===0'));
  await tap('f45:tab:1');await shot('Blessed');
  await p.locator('[data-do^="relative"]').first().tap();assert.equal(await ev('panelName'),'bio');
  await tap('soul:'+target);await tap('f45:tab:2');await shot('Church');
  await tap('f45:policy:reform');assert(await ev('world.grace.pool===1'));
  await tap('f45:tab:3');await shot('Ledger');
  await p.reload();await p.waitForFunction('ready');assert(await ev('world.grace.pool===1&&world.grace.pinned[0]==="'+target+'"'));
  await ev('while(clock()<25)worldTick();setView(true,0,false);openPane("prayers")');
  await shot('Prayer');
  for(const [width,height] of [[568,320],[768,354],[932,430],[1024,768]]){
   await p.setViewportSize({width,height});await ev('resize();fitInsets(20,0,0,0)');
   for(let k of [0,1,2,3,4]){await tap('f45:tab:'+k);await shot(width+'-'+k)}
  }
  await ev('setView(false,3,false);const cultId="f"+st.nextFaith++;st.faiths[cultId]={n:sectNames45[3],at:3,who:s.people[2].name};join45(s,cultId,2);syncCreed45(s);s.worship.pressure=67;s.worship.reason="굶주림 · 분쟁";openPane("pray",{i:3,tab:2})');
  await shot('Dissent');await tap('f45:policy:ban');assert(await ev('barred45(s)'));
  assert.deepEqual(errs,[]);console.log('PASS map pin, resident, favor, profile, reform, save, 4 screens, ban')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
