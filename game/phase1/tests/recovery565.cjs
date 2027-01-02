// The same origin, saved world and back action used by the Android WebView.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const read=file=>file.endsWith('.apk')?execFileSync('unzip',['-p',file,'assets/index.html'],{maxBuffer:8<<20}):fs.readFileSync(file);
const back=fs.readFileSync('../android/MapActivity.java','utf8').match(/onBackPressed\(\)[\s\S]*?evaluateJavascript\("([^"]+)"/)[1];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const url='https://appassets.androidplatform.net/index.html',errors=[];
  const p=await browser.newPage({viewport:{width:760,height:360},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(45000);
  p.on('pageerror',e=>errors.push(e.message));
  let body=read(process.argv[2]||'../../downloads/TribeMap-0.56.4.apk');
  await p.route(url,r=>r.fulfill({body,contentType:'text/html; charset=utf-8'}));
  const open=async()=>{await p.goto(url);await p.waitForFunction('ready')};
  const ev=s=>p.evaluate(s);
  const tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  await open();
  const saved=await ev(`(()=>{paused=true;createWorld(17);setView(false,3,false);atlasMode=2;
   for(let i=0;i<50;i++)worldTick();save();return localStorage.getItem(saveKey)})()`);
  body=read(process.argv[3]||'index.html');
  await open();
  assert(await ev('!saveProtected&&paused&&!view&&chosen===3&&atlasMode===2&&clock()===5'));
  await ev('worldTick();save()');await open();
  assert(await ev('clock()===5.1&&paused&&chosen===3'));
  // Run the actual Java expression. The first press must not change the underlying view.
  for(const map of [true,false]){
   await ev('setView('+map+',3,false);sampleSiege()');
   assert.equal(await ev(back),true);
   assert(await ev('!fieldWatch&&$("fieldView").hidden&&!$("hud").hidden&&!!view==='+map));
  }
  await ev("command('eye')");await p.keyboard.press('Escape');assert(await ev('!bare&&!view'));
  await ev("openPane('room','hall')");assert(await ev(back));assert(await ev('!panelName&&!view'));
  await ev("openPane('room','hall');inspectFaces([{person:s.people[0]}],'hall');pickCommand('life')");
  for(const pane of ['inspect','room','']){
   assert(await ev(back));assert.equal(await ev('panelName'),pane)
  }
  assert(await ev(back));assert.equal(await ev(back),false);
  await ev('trans=null;sampleSiege()');await p.keyboard.press('Escape');assert(await ev('!fieldWatch&&view'));
  assert(await ev(`(()=>{
   for(const v of world.v){
    const p=V((v.i+1)%7).people[0],d=estates[v.i],dx=v.i===3?-22:-16;
    const local={...p,home:v.i,house:'h1'};
    if(staying(v,p)!==null||dist(doorOf(v,p),offset(d.square,dx,16))>0)return false;
    if(dist(doorOf(v,local),offset(d.sites.h1,dx,16))>0)return false;
    if(sendErrand(v,v.people[0],'care',p))return false;
   }
   const capture=canvas.setPointerCapture;
   try{
    canvas.setPointerCapture=()=>{};
    const down=i=>canvas.onpointerdown({pointerId:i,clientX:310,clientY:200});
    down(31);window.dispatchEvent(new Event('blur'));down(32);
    if(!drag)return false;
    canvas.onpointerup({pointerId:31,clientX:310,clientY:200});
    if(!drag)return false;
    window.dispatchEvent(new Event('resize'));down(33);
    if(!drag)return false;
    canvas.onpointercancel({pointerId:33});return !drag
   }finally{canvas.setPointerCapture=capture}
  })()`));
  // Place a broken or incompatible record between launches, without a final outgoing save.
  const seed=raw=>p.evaluate(x=>{window.onpagehide=document.onvisibilitychange=null;localStorage.setItem(saveKey,x)},raw);
  const incomplete=JSON.parse(saved);delete incomplete.world.news;
  for(const raw of ['{"world":', '{"world":{"version":99}}',JSON.stringify(incomplete)]){
   await seed(raw);await open();assert(await ev("saveProtected&&panelName==='restoreSave'&&paused"));
   assert(await ev("window.TribeUpdates={download(){window.opened=true}};download41();window.opened"));
   await tap('dismiss');await ev('worldTick();save();setView(false,2,false);document.onvisibilitychange();window.onpagehide()');
   assert(await p.evaluate(x=>localStorage.getItem(saveKey)===x,raw));
   await ev("command('latest')");await tap('retrySave');await tap('new');await tap('restoreSave');
   assert(await p.evaluate(x=>localStorage.getItem(saveKey)===x,raw));
   await p.evaluate(x=>localStorage.setItem(saveKey,x),saved);await tap('retrySave');
   assert(await ev('!saveProtected&&paused&&!view&&clock()===5&&chosen===3&&atlasMode===2'));
  }
  await seed('bad');await open();await tap('new');
  assert(await ev(back));assert(await ev("panelName==='restoreSave'"));await tap('new');
  await ev('window.originalStore=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error("full")}');
  await tap('reset');assert(await ev("saveProtected&&localStorage.getItem(saveKey)==='bad'"));
  await ev('Storage.prototype.setItem=window.originalStore');await tap('new');await tap('reset');
  assert(await ev('!saveProtected&&JSON.parse(localStorage.getItem(saveKey)).world.v.length===7'));
  await open();assert(await ev('!saveProtected&&view&&chosen===0'));
  assert.deepEqual(errors,[]);
  console.log('PASS previous APK save, reload, WebView back, interrupted touches, visitor doors, protected restore, retry, failed and confirmed reset');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
