const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1.25,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e)});p.setDefaultTimeout(9000);
 const ev=x=>p.evaluate(x),tap=k=>p.locator(k[0]==='#'?k:'[data-do="'+k+'"]').first().tap(),shot=async n=>{
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,n+'.jpg'),quality:96});
  assert(!/undefined|NaN|object Object/.test(await p.locator('#content').innerText()));
  assert(await ev('[...document.querySelectorAll(".left45,.right45,.tabs45")].every(n=>n.scrollWidth<=n.clientWidth+1)'),n)
 };
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);await p.waitForFunction('ready');
 await ev('paused=true;director.enabled=false;createWorld();setView(true,0,false);flashUntil=0;hud();render()');

 await tap('#prayer');await tap('f45:tab:5');await shot('Quiet');
 await ev(`hide();createWorld();setView(true,3,false);
 window.vv=V(3);window.bb=book47(vv);bb.m=[92,81,74,78,16,95];bb.next=0;bb.cause="전란 · 교구 불만";
 gift45(vv.people[1].uid,'heal');vv.people[5].rival=vv.people[1].uid;
 window.xx=openCharge47(vv,true);xx.stage=2;xx.next=1;xx.suspicion=98;
 xx.heard.push({uid:vv.people[6].uid,name:vv.people[6].name,side:1,place:"시장"});
 investigate47(vv,xx,kin(vv,xx.uid));while(clock()<11)worldTick();setView(true,3,false);openPane("prayers",{tab:0,i:3})`);
 await shot('Petition');await tap('q47:open:3');await shot('Case');
 await ev('hide();setView(true,3,false);render()');
 const xy=await ev('(()=>{const a=prayerPins45.find(q=>q.i===3&&q.trial);return [a.x,a.y]})()');
 await shot('Map');await p.touchscreen.tap(...xy);assert(await ev('leaf45.i===3&&leaf45.tab===5&&!!panelName'));
 await tap('q47:prayer:3:0');await shot('Rites');
 await tap('q47:pray:3:1:comfort');await shot('Comfort');
 await tap('q47:log:3:0');await shot('Log');
 await tap('q47:hall:3');await shot('Hall');
 await ev('command("q47:open:3")');await tap('q47:cell:3');await shot('Cell');
 await ev('command("q47:open:3")');
 for(const width of [568,640,740,900,1050]){
  await p.setViewportSize({width,height:Math.round(width*.47)});
  for(const k of ['witness','prayer','log']){
   await tap('q47:'+k+':3:0');await shot(k+width)
  }
 }
 await ev('hide();while(clock()<80)worldTick();command("q47:open:3")');
 await shot('Final');await tap('q47:file:3:1');await shot('Record');
 assert.deepEqual(errs,[]);console.log('PASS inquest GUI')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
