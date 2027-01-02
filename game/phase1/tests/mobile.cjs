const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});try{
const p=await b.newPage({viewport:{width:840,height:380},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(4700)
let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});p.on('console',m=>console.log(m.text().slice(0,120)))
let ev=x=>p.evaluate(x),tap=async x=>p.locator(x.startsWith('#')?x:'[data-do="'+x+'"]').tap(),town=async i=>ev('(()=>{let [x,y]=towns['+i+'];return [w/2+(x-aw/2)*sc*W/aw,h/2+(y-ah/2)*sc*H/ah]})()')
// Match MapActivity.loadDataWithBaseURL. Fulfil locally, even with no network.
// The optional file mode exercises Chromium's browser-specific file storage too.
const file=require('node:path').resolve(process.argv[2]||'index.html');
const raw=process.env.MOBILE_FILE==='1';
const url=raw?require('node:url').pathToFileURL(file).href:'https://appassets.androidplatform.net/index.html';
if(!raw)await p.route(url,route=>route.fulfill({path:file,contentType:'text/html; charset=utf-8'}));
await p.addInitScript(()=>{
 try{
  const before=localStorage.getItem('tribemap.realms04');
  window.initialSaveSize=before?.length||0;
  localStorage.setItem('tribemap.realms03','v3-save');
 }catch(e){window.storageFailure=e.name}
});
await p.goto(url);await p.waitForFunction('ready');
assert(!await ev('window.storageFailure'),'Storage unavailable on '+url);
await tap('#pause')
for(let i=0;i<7;i++){
 await p.touchscreen.tap(...(await town(i)))
 assert.equal(await ev('view'),0);assert.equal(await ev('chosen'),i)
 await tap('#continent');assert.equal(await ev('view'),1)
}
const cd=await p.context().newCDPSession(p);
async function pinch(x,y,start,end){
 for(let j=0;j<=6;j++){let q=start+(end-start)*j/6;await cd.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x:x-q,y,id:1},{x:x+q,y,id:2}]})}
 await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(490)
}
await pinch(...(await town(3)),28,79);assert.equal(await ev('chosen'),3);assert.equal(await ev('view'),0)
assert(await ev('zoom===1'))
await pinch(430,200,85,26);assert.equal(await ev('view'),1)
await pinch(...(await town(3)),28,79)
await pinch(430,200,40,80);assert(await ev('zoom>1'))
await pinch(430,200,85,26);assert(await ev('!view&&zoom===1'))
await pinch(430,200,80,69);assert.equal(await ev('view'),0)
await pinch(430,200,80,40);assert.equal(await ev('view'),1)
await tap('#atlasList');await tap('labels');assert.equal(await ev('atlasMode'),1)
await tap('#network');assert((await p.locator('#content').innerText()).includes('동맹과 통치'));
const ties=p.locator('#content details').first();
await ties.locator('summary').tap();assert(await ties.locator('.row').count()>0);
assert(!/undefined|NaN/.test(await ties.innerText()));
await ties.locator('summary').tap();
const stopped=await ev('st.t');await p.waitForTimeout(180);assert.equal(await ev('st.t'),stopped);await tap('#close')
await tap('#plus');await tap('#plus');assert(await ev('zoom>1'));await tap('#minus');
for(const [type,x,y] of [['touchStart',420,185],['touchMove',350,120],['touchEnd',0,0]]){
 await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
}
assert(await ev('cx>800&&cy>450&&!view'))
assert(await ev('zoom===1'))
for(const [type,x,y] of [['touchStart',300,120],['touchMove',520,250],['touchEnd',0,0]]){
 await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
}
assert(await ev('cx<800&&cy<450&&!view&&zoom===1'))
await tap('#minus');assert.equal(await ev('view'),1)
await tap('#speed');await tap('#speed');await tap('#pause');await p.waitForFunction('s.t>=25',null,{timeout:7500});await tap('#prayer');await tap('hear4');await p.locator('[data-do^=favor]').tap();assert(await ev('s.i===4&&s.pray===null'))
await tap('#continent')
await ev('paused=true;while(!world.roads.some(r=>r.war&&V(r.war.b).raid)&&clock()<2000)worldTick();save();hud();render()');
const hit=await ev(`(()=>{
 const r=world.roads.find(r=>r.war&&V(r.war.b).raid),[x,y]=journeyPoint(r);
 return {x:w/2+(x-aw/2)*sc*W/aw,y:h/2+(y-ah/2)*sc*H/ah,def:r.war.b,id:r.war.id,end:r.war.end,last:world.lastId};
})()`);
await p.touchscreen.tap(hit.x,hit.y);
assert(await ev("panelName==='inspect'&&inspection.list[0].z?.id==="+hit.id));
await tap('pick-track');
assert.equal(await ev('chosen'),hit.def);
assert(await ev('!!s.raid&&view===0'));
const beforeReload=await ev('[paused,clock(),chosen,s.raid.at,view]');
assert.equal(beforeReload[0],true);
for(let i=0;i<5;i++){
 const size=await ev("localStorage.getItem(saveKey)?.length||0");
 assert(size>0,'No saved game before reload on '+url);
 assert.deepEqual(await ev(`(()=>{const d=JSON.parse(localStorage.getItem(saveKey));const v=d.world.v[d.chosen];
 return [d.paused,v.t,d.chosen,v.raid?.at,d.view]})()`),beforeReload,'Saved state already differs before reload');
 await p.reload();await p.waitForFunction('ready');
 assert.equal(await ev('window.initialSaveSize'),size,'Storage changed before startup on '+url);
 assert.deepEqual(await ev('[paused,clock(),chosen,s.raid?.at,view]'),beforeReload,'Save found, but restoration failed on '+url);
 assert(await ev('!!s.raid&&view===0'));
}
assert.equal(await ev('world.lastId'),hit.last);
await p.evaluate(end=>{while(clock()<end+.1)worldTick();hud();render();save()},hit.end);
assert(await ev('world.fights===1&&s.raid===null'));
assert.equal(await p.evaluate(id=>world.news.filter(e=>e.warId===id&&e.kind==='강화').length,hit.id),1);
await tap('#home');await tap('folks');await tap('watch1');await tap('#continent');await p.setViewportSize({width:380,height:840});await p.waitForFunction('rot')
await tap('#atlasList');await tap('enter5');assert.equal(await ev('chosen'),5);await tap('#continent')
await tap('#network');
const trade=p.locator('#content details').filter({hasText:'교역 기록'});
assert.equal(await trade.count(),1);assert.equal(await trade.locator('.log').first().isVisible(),false);
await trade.locator('summary').tap();assert(await trade.locator('.log').first().isVisible());
await tap('#close');await tap('#atlasList');await tap('new');await tap('reset');assert(await ev('world.v.length===7&&s.t<4'))
assert.equal(await ev("localStorage.getItem('tribemap.realms03')"),'v3-save');
assert.deepEqual(errs,[]);console.log(raw?'file':'appassets','PASS: seven towns, pinch, prayer, cartography, battle, restore, rotation, independent saves');
}finally{await b.close()}})()
