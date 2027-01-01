const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  await p.evaluate(()=>{
   paused=true;acc=0;createWorld();
   while(clock()<1500&&!world.v.some(v=>v.alarm&&evacuee(v)))worldTick();
   const v=world.v.find(v=>v.alarm&&evacuee(v));setView(false,v.i,false);hud();render();
  });
  assert.equal(await p.locator('#watchRaid').textContent(),'피난');
  await p.locator('#watchRaid').tap();
  const report=await p.evaluate(()=>{
   const tracked=s.people.find(p=>p.id===focus);if(!tracked?.flight)throw Error('tracking');
   const frames=new Set();
   for(let i=0;i<12;i++){
    animateTick();follow();hud();render();
    frames.add(canvas.toDataURL())
   }
   while(clock()<s.alarm.closed+.1)animateTick();
   hud();render();return {count:frames.size,guest:refugeGuests(s,'hall').length,chapel:refugeGuests(s,'chapel').length}
  });
  assert(report.count>3);assert(report.guest+report.chapel>0);
  await p.locator('#watchRaid').tap();
  assert(await p.evaluate("activeRoom()&&$('roomList').textContent.includes('전시 피난처')"));
  assert.deepEqual(errors,[]);console.log('PASS mobile alarm, follow, refuge room and roster',report)
 }finally{await b.close()}
})()
