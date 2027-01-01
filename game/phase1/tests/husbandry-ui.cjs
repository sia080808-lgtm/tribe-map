const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
 await p.waitForFunction('ready');
 await p.evaluate(()=>{paused=true;acc=0;director.enabled=false;createWorld();while(clock()<13)animateTick();setView(false,2,false)});
 const go=async key=>p.locator('[data-do="'+key+'"]:visible').first().tap({timeout:3000});
 await p.locator('#home').first().tap();await go('husbandry');
 assert((await p.locator('#pane').innerText()).includes('올가미'));
 await go('trail4');assert(await p.evaluate(()=>focus===4&&zoom>2));
 await p.evaluate(()=>{while(clock()<19.1)animateTick();follow();hud();render()});
 const status=await p.evaluate(()=>{
  const before=encodeGame(chosen,view,atlasMode,true),set=new Set();
  for(let i=0;i<5;i++){acc=i*.02;render();set.add(canvas.toDataURL())}
  return [set.size,before===encodeGame(chosen,view,atlasMode,true)]
 });
 assert(status[0]>2&&status[1]);await p.setViewportSize({width:390,height:844});await p.waitForFunction('rot');
 await p.evaluate(()=>{acc=0;while(clock()<41)animateTick();openPane('husbandry')});
 await go('relay2');assert(await p.evaluate(()=>view&&mountWatch==='relay2'));
 await p.evaluate(()=>{while(clock()<99)animateTick();setView(false,2,false);openPane('husbandry')});
 await go('wagon7');assert(await p.evaluate(()=>view&&mountWatch==='wagon7'));
 await p.evaluate(()=>{setView(false,2,false);openPane('husbandry')});
 await go('pasture');assert(await p.evaluate(()=>!view&&!panelName&&zoom>2));
 assert.deepEqual(errors,[]);console.log('PASS mobile follow, motion, stable, relay and wagon controls')
 }finally{await b.close()}
})()
