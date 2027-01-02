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
 const fixture=fs.readFileSync('tests/crown-fixture.js','utf8');
 const setUp=async()=>ev(fixture+';hide();rivalCourt42();setView(false,3,false);openPane("room","chapel");');
 const shot=async(name)=>p.screenshot({path:'out/'+name+'42.jpg',quality:93,scale:'css'});
 const snap=()=>ev('encodeGame(chosen,view,atlasMode,paused)');
 const audit=async()=>{
  const dim=await ev(`(()=>{const r=document.querySelector('.charter42');return [r.children[0].scrollWidth-r.children[0].clientWidth,r.children[1].scrollWidth-r.children[1].clientWidth,r.children[0].scrollHeight-r.children[0].clientHeight,$('pane').scrollWidth-$('pane').clientWidth]})()`);
  console.log('dimensions',dim);assert(dim[0]<3&&dim[1]<3&&dim[3]<3)
 };
 for(const [width,height] of [[1000,472],[568,320],[380,840]]){
  await p.setViewportSize({width,height});await ev('resize()');await setUp();
  const before=await snap();await tap('succession3');await shot('demand'+width);await audit();
  assert.equal(await snap(),before);
  await tap('rule3');await tap('succession3');await tap('seeChurch3');assert.equal(await ev('activeRoom().dataset.key'),'chapel');
  await ev('hide();openPane("room","hall")');await tap('succession3');await audit();
  await ev('hide();s.parish.synod.case.due=st.t;synodMonth(s);openPane("succession3")');
  await shot('battle'+width);await audit();
  await tap('border3');await ev('render()');await shot('town'+width);
  await ev('while(clock()<40)worldTick();hide();setView(false,3,false);openPane("succession3")');
  await shot('won'+width);await audit();await p.locator('.pair42 button').last().tap();
  assert.equal(await ev('panelName'),'bio');
 }
 assert.deepEqual(errors,[]);console.log('OK',errors);
 }finally{await browser.close()}
})()
