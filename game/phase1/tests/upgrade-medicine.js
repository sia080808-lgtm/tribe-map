const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const url='https://appassets.androidplatform.net/index.html';
 let path=require('node:path').resolve(process.argv[2]);
 await p.route(url,route=>route.fulfill({path,contentType:'text/html; charset=utf-8'}));
 await p.goto(url);await p.waitForFunction('ready');
 const previous=await p.evaluate(()=>{
  paused=true;createWorld();while(clock()<2000&&!world.roads.some(r=>r.war?.line&&r.war.line.shots.length))animateTick();
  const z=world.roads.find(r=>r.war?.line&&r.war.line.shots.length).war;setView(false,z.b,false);save();return encodeGame(chosen,view,atlasMode,paused)
 });
 path=require('node:path').resolve(process.argv[3]||'index.html');await p.reload();await p.waitForFunction('ready');
 const next=await p.evaluate(()=>{const data=JSON.parse(encodeGame(chosen,view,atlasMode,paused));for(const v of data.world.v){if(!v.stud||v.stud.adults.length!==v.stores[2])throw Error("migration failed");}return JSON.stringify(data)});
 assert(previous===next,'restored state mismatch');
 console.log('PASS 0.32.0 to 0.33.0 mid battle exact restore');
 console.log(await p.evaluate(()=>{
  const z=world.roads.find(r=>r.war?.line&&r.war.line.shots.length).war,v=V(z.b);
  animateTick();if(!v.alarm)throw Error('alarm');
  const n=v.people.filter(p=>p.flight).length;
  while(clock()<z.end+6)animateTick();
  // The same town can be attacked again before its evacuation ends.
  const nextWar=conflict(v.i)?.war;
  if(nextWar?.b===v.i&&nextWar.id!==z.id){
   if(v.alarm?.id!==nextWar.id)throw Error('alarm from previous attack');
   while(clock()<nextWar.end+6)animateTick()
  }
  if(v.people.some(p=>p.flight||p.call))throw Error('stuck');
  return {evacuated:n,time:clock()}
 }))
 }finally{await browser.close()}
})()
