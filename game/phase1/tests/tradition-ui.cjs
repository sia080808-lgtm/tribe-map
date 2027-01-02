const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e)});p.setDefaultTimeout(9000);
 const ev=x=>p.evaluate(x),tap=k=>p.locator(k[0]==='#'?k:'[data-do="'+k+'"]').first().tap(),shot=async n=>{
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,n+'.jpg'),quality:96});
  assert(!/undefined|NaN|object Object/.test(await p.locator('#content').innerText()));
  assert(await ev('[...document.querySelectorAll(".left45,.right45,.tabs45")].every(n=>n.scrollWidth<=n.clientWidth+1)'),n)
 };
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);await p.waitForFunction('ready');
 await ev('paused=true;director.enabled=false;createWorld();setView(true,0,false);flashUntil=0;hud();render()');
 await tap('#prayer');await tap('f45:answer:1');await tap('f45:tab:4');
 await shot('FirstLegend');
 await ev('hide();while(clock()<26)worldTick();setView(false,0,false);if(s.pray)answer(s.pray.ask);openPane("pray",{i:0,tab:4})');
 await shot('Voices');assert(await ev('world.grace.book.tales.some(e=>e.places.length>1)'));
 await ev('hide();createWorld();setView(false,3,false);window.apostle=servicePool(s,"scout")[0];command("soul:"+apostle.uid)');
 await p.locator('.oracle46 summary').tap();await shot('Oracle');await tap('v46:dream:learn');await shot('Waiting');
 assert(await ev('world.grace.pool===3&&apostle.soul.dream.k==="learn"'));
 await ev('hide();while(clock()<85)worldTick();command("soul:"+apostle.uid)');await shot('Dream');
 await ev('hide();createWorld();setView(false,3,false);window.religion="f"+st.nextFaith++;st.faiths[religion]={n:sectNames45[3],at:3,t:0,who:s.people[0].name};join45(s,religion,Math.ceil(count(s)*.75));syncCreed45(s);leader(3).piety=19;dissent46(s);openPane("pray",{i:3,tab:2})');
 assert.equal(await ev('meeting45(s).tier'),3);
 await ev('for(let j=0;j<47;j++)gatheringWorks56(s,true)');
 assert.equal(await ev('meeting45(s).tier'),3);
 await ev('gatheringWorks56(s,true);openPane("pray",{i:3,tab:2})');
 assert.equal(await ev('meeting45(s).tier'),4);await shot('Temple');
 await tap('f45:street');await shot('TempleStreet');
 await ev('createWorld();setView(true,0,false);const q=V(0).people.find(x=>!x.mission);q.soul.saint=true;shrine46(V(0),q,false);leaveResident(V(0),q,"별세");pilgrim46(V(3),servicePool(V(3),"scout")[0]);while(clock()<6)worldTick();hud();render()');
 const xy=await ev('(()=>{let a=mapFaces.find(x=>x.role==="순례자");return [a.X,a.Y]})()');
 await shot('Journey');await p.touchscreen.tap(...xy);assert(await ev('panelName==="inspect"'));await shot('Pilgrim');
 await ev('hide();while(clock()<14)worldTick();setView(false,0,false);openPane("pray",{i:0,tab:4})');await shot('Shrine');
 await tap('v46:shrine');await shot('Grave');await tap('v46:history');assert(await ev('leaf45.tab===4'));
 assert.deepEqual(errs,[]);console.log('PASS legend, dream, new temple, pilgrim selection, grave and chapel')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
