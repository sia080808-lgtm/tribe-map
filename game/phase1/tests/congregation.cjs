const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:864,height:398},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e)});p.setDefaultTimeout(4800);
 const ev=x=>p.evaluate(x),tap=k=>p.locator(k[0]==='#'?k:'[data-do="'+k+'"]').first().tap(),shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,n+'.jpg'),quality:96})};
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);await p.waitForFunction('ready');
 await ev('paused=true;director.enabled=false;createWorld();setView(false,3,false);flashUntil=0;hud();render()');
 await ev('window.id45="f"+st.nextFaith++;st.faiths[id45]={at:3,n:sectNames45[3],t:0,who:s.people[0].name,uid:s.people[0].uid};s.people[0].soul.sect=id45;syncCreed45(s);openPane("pray",{i:3,tab:2})');
 const church=()=>ev('openPane("pray",{i:3,tab:2})');
 assert.equal(await ev('meeting45(s).tier'),1);await shot('SmallSect');
 await ev('join45(s,id45,4);syncCreed45(s);s.worship.pressure=59;s.worship.reason="굶주림 · 분쟁";openPane("pray",{i:3,tab:2})');
 assert.equal(await ev('meeting45(s).tier'),3);await shot('Sect');
 await tap('f45:street');assert(await ev('!panelName&&zoom>2&&chosen===3'));await shot('Gathering');
 await church();await tap('f45:inside');assert(await ev('activeRoom().dataset.key===meeting45(s).key'));await shot('Assembly');
 await tap('f45:church');await tap('f45:policy:ban');assert.equal(await ev('meeting45(s).tier'),0);
 await tap('f45:street');await shot('Hidden');
 await ev('setView(true,3,false);render()');
 await ev('for(let i=0;i<7;i++){createWorld();setView(false,i,false);const key="f"+st.nextFaith++;st.faiths[key]={at:i,n:sectNames45[i],who:s.people[0].name};for(let tier of [1,2,4]){join45(s,key,tier);syncCreed45(s);render();openPane("pray",{i,tab:2});hide();openPane("room",meeting45(s).key);hide()}setView(true,i,false);render()}');
 assert.deepEqual(errs,[]);console.log('PASS seven district emblems, developing facades, banners, room, public and hidden states')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
