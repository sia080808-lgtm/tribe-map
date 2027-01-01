const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});try{
const p=await b.newPage({viewport:{width:840,height:380},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(4700)
let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});p.on('console',m=>console.log(m.text().slice(0,120)))
let ev=x=>p.evaluate(x),tap=async x=>p.locator(x.startsWith('#')?x:'[data-do="'+x+'"]').tap(),town=async i=>ev('(()=>{let [x,y]=towns['+i+'];return [w/2+(x-aw/2)*sc*W/aw,h/2+(y-ah/2)*sc*H/ah]})()')
await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);await p.waitForFunction('ready');await tap('#pause')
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
await pinch(430,200,85,26);assert.equal(await ev('view'),1)
await tap('#atlasList');await tap('labels');assert.equal(await ev('atlasMode'),1)
await tap('#network');await tap('#close')
await tap('#plus');await tap('#plus');assert(await ev('zoom>1'));await tap('#minus');await tap('#minus');assert.equal(await ev('view'),1)
await tap('#speed');await tap('#speed');await tap('#pause');await p.waitForFunction('s.t>=25',null,{timeout:7500});await tap('#prayer');await tap('hear4');await p.locator('[data-do^=favor]').tap();assert(await ev('s.i===4&&s.pray===null'))
await tap('#continent')
await ev('paused=true;while(s.t<80)worldTick();save();hud();render()')
assert(await ev('world.roads.some(r=>r.war)'));let def=await ev('world.roads.find(r=>r.war).war.b');
await tap('#atlasList');await tap('enter'+def);assert(await ev('!!s.raid'))
await p.reload();await p.waitForFunction('ready');assert(await ev('!!s.raid&&view===0'))
await ev('paused=true;while(s.t<98)worldTick();hud();render()')
assert(await ev('world.fights===1&&s.raid===null'))
await tap('#home');await tap('folks');await tap('watch1');await tap('#continent');await p.setViewportSize({width:380,height:840});await p.waitForFunction('rot')
await tap('#atlasList');await tap('enter5');assert.equal(await ev('chosen'),5);await tap('#continent')
await tap('#atlasList');await tap('new');await tap('reset');assert(await ev('world.v.length===7&&s.t<4'))
await ev("localStorage.removeItem(saveKey);let old=JSON.parse(JSON.stringify(V(0)));old.gold=150;old.t=265;localStorage.setItem('tribemap.hearth01',JSON.stringify(old));init()")
assert(await ev('world.v.every(v=>v.t===265)&&V(0).gold===150'))
assert.deepEqual(errs,[]);console.log('PASS')
}finally{await b.close()}})()
