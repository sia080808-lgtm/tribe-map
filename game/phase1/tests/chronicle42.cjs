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
 const dir='out/oath42/',base=(process.env.OUTPUT_DIR||'out')+'/TribeMap-0.42.0';
 fs.mkdirSync(dir,{recursive:true});let n=0;
 const frame=async(count=1,name='')=>{
  if(name)await p.screenshot({path:base+'-'+name+'.png'});
  const b=await p.screenshot({type:'jpeg',quality:94,scale:'css'});
  while(count--)fs.writeFileSync(dir+String(n++).padStart(4,'0')+'.jpg',b)
 };
 const raw=process.argv[3]&&fs.readFileSync(process.argv[3],'utf8');
 await p.addScriptTag({path:require('node:path').resolve(__dirname,'crown-fixture.js')});
 const expected=await p.evaluate(raw=>{
  if(raw){if(!decodeGame(raw))throw Error('invalid save')}
  else{const {v,x}=rivalCourt42(2,1);x.due=st.t;synodMonth(v)}
  setView(false,2,false);paused=true;acc=0;director.enabled=false;
  if(!s.rising?.civil)throw Error('expected the civil war at Brynwell');
  openPane('succession2');return {name:synod(s).case.candidate.name,t:clock()}
 },raw);
 console.log(await ev('s.parish.synod.history.slice(0,4)'));
 await frame(32,'Council');await ev('document.querySelector(".charter42 article details").open=true');await frame(16);
 await tap('border2');
 for(let j=0;j<112;j++){
  await ev('worldTick();panWar();hud();render()');
  if(j===25){
   await ev('window.actor42=mapFaces.find(a=>a.z?.civil&&a.u.hp&&a.X>90&&a.X<w-90&&a.Y>80&&a.Y<h-70);if(window.actor42)inspectFaces([window.actor42])');
   if(await ev('panelName==="inspect"')){await frame(18);await ev('hide();render()')}
  }
  await frame(1)
 }
 console.log(await ev('s.parish.synod.history.slice(0,2)'));
 assert.equal(await ev('leader(2).nm'),expected.name);
 await ev('openPane("succession2")');await frame(29,'Accession');
 await ev('document.querySelector(".charter42 article").scrollTop=205');await frame(20);
 await ev('hide();openPane("room","hall")');await frame(14);
 for(let j=0;j<22;j++){await ev('worldTick();refreshRoom(activeRoom(),true)');await frame()}
 await ev('hide();while(clock()<'+(expected.t+56)+')worldTick();setView(false,2,false);openPane("succession2")');
 await frame(26,'Patronage');
 console.log(n,errors);assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
