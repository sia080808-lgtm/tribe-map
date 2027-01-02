const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:890,height:409},deviceScaleFactor:1.7,isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const ev=s=>p.evaluate(s),tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(13000);
  await ev(`paused=true;director.enabled=false;createWorld();setView(true,0,false);flashUntil=0;
    window.home50=V(3).people.find(p=>ageOf(p,V(3).t)>=18&&!p.mission&&!civicOf(V(3),p)&&!p.station);
    openPane('prayers',{i:0,tab:0})`);
  await tap('key50:list:0');assert.equal(await p.locator('.empty50').count(),1);
  await tap('f45:tab:1');await ev("command('soul:'+home50.uid)");
  await tap('f45:pin');await tap('key50:list:0');await tap('key50:watch:'+await ev('home50.uid'));
  assert(await ev("chosen===3&&!view&&focus===home50.id"));
  await ev(`hide();window.team50=world.v.map(v=>v.people.find(p=>!p.mission&&ageOf(p,v.t)>=18&&!civicOf(v,p)));
    team50[0]=kin(V(0),V(0).worship.requests[0].target);
    gift45(team50[1].uid,'study');
    team50[2].job=8;team50[3].job=13;team50[3].mission='army';team50[4].rescue='부상';
    world.grace.pinned=team50.map(p=>p.uid);
    openPane('pray',{i:0,tab:6,filter:0})`);
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,'Wheat-and-Crown-0.50.0-Favorites.jpg'),quality:96});
  for(let n=1;n<5;n++){await tap('key50:list:'+n);assert((await p.locator('.fav50').count())>0)}
  await tap('key50:list:0');
  await p.locator('.see50').nth(2).tap();assert(await ev('leaf40.p.uid===team50[2].uid'));
  await tap('tab40-attire');assert(await ev("document.querySelector('.labels49').textContent.includes('기병창')"));
  assert.deepEqual(errors,[]);console.log('PASS empty list, pin, follow across villages, all filters, direct folio, duty label')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
