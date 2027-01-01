const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const page=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url='https://appassets.androidplatform.net/index.html';
 let file=path.resolve(process.argv[2]||'index.html');
 await page.route(url,r=>r.fulfill({path:file,contentType:'text/html; charset=utf-8'}));
 await page.goto(url);await page.waitForFunction('ready');
 const old=await page.evaluate(()=>{
  paused=true;director.enabled=false;createWorld();
  let v;
  while(clock()<4000&&!(v=world.v.find(t=>t.build?.key==='wall'&&t.build.done>=2&&!t.alarm)))worldTick();
  if(!v)throw Error('no stonework');
  setView(false,v.i,false);save();
  return {i:v.i,at:v.t,n:v.build.done,need:v.build.need,bill:v.buildLedger.length}
 });
 file=path.resolve(process.argv[3]||'index.html');
 await page.reload();await page.waitForFunction('ready');
 const check=await page.evaluate(old=>{
  paused=true;acc=0;director.enabled=false;
  if(chosen!==old.i||s.t!==old.at||s.build.done!==old.n)throw Error('changed on load');
  while(clock()<old.at+500&&!s.build?.yard)worldTick();
  if(!s.build?.yard||s.build.done<Math.floor(old.n/old.need*s.build.need))throw Error('missing credit');
  let p;
  while(clock()<old.at+650&&!(p=s.people.find(r=>r.job===4&&r.outwork?.kind==='mason')))worldTick();
  if(!p)throw Error('no new crew');
  const save=encodeGame(chosen,view,atlasMode,paused);
  for(const z of [1,2.25,4.5]){
   zoom=z;for(const q of [estate().ore,estate().gate,[p.x,p.y],...wallLayout(s.i,s.build.yard.level).layout.map(b=>b.site)]){
    [cx,cy]=q;bound();localRender(1)
   }
  }
  openPane('home');
  if(!document.getElementById('content').innerText.includes('석재 반입'))throw Error('report');
  if(encodeGame(chosen,view,atlasMode,paused)!==save)throw Error('view wrote to simulation');
  return {id:p.id,k:p.outwork.action,n:s.build.done,need:s.build.need}
 },old);
 await page.locator('#content [data-do="trail'+check.id+'"]').first().tap({timeout:4000});
 assert(await page.evaluate(i=>focus===i&&zoom>=2.5&&!panelName,check.id));
 assert.deepEqual(errors,[]);console.log('PASS old work, section status, zoom and touch tracking',old,check)
 }finally{await b.close()}
})()
