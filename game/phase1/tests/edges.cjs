const {chromium}=require('playwright'),path=require('path'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
const p=await b.newPage({viewport:{width:768,height:354},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const failures=[];p.on('pageerror',e=>failures.push(e.message));
await p.addInitScript(()=>{window.samples=[];new MutationObserver(list=>{for(const e of list)if(e.target.id==='openingLeaf')window.samples.push(+e.target.dataset.progress)}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-progress']});window.TribeUpdates={coverReady(){window.coverAt=performance.now();fitInsets(60,0,0,0)}}});
await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
await p.waitForFunction('ready');
const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:95})};
const samples=await p.evaluate('window.samples');assert.deepEqual(samples,[0,20,55,80,100]);
console.log('startup samples',samples,'ms from native handoff',await p.evaluate('now-window.coverAt'));
await p.evaluate('paused=true;director.enabled=false;window.requestAnimationFrame=()=>0;flashUntil=0;');
for(const [width,height] of [[768,354],[920,384],[844,390],[1024,768]]){
 await p.setViewportSize({width,height});await p.evaluate('resize();void 0');
 for(const n of [0,1]){
  const z=await p.evaluate(n=>{
   fitInsets(w===768?60:0,w===920?60:0,0,0);
   acc=n?20:0;while(acc<50&&darkness(clock()+acc)<.98&&n)acc+=.1;
   hud();render();
   const plate=atlasPaper;
   const r=()=>[$('crest').getBoundingClientRect().left,$('stats').getBoundingClientRect().right];
   const dims=()=>[(aw+2*atlasPadX)*sc*W/aw,(ah+2*atlasPadY)*sc*H/ah];
   const q=encodeGame(chosen,view,atlasMode,paused);
   for(let i=0;i<4;i++)render();
   return [plate===atlasPaper,q===encodeGame(chosen,view,atlasMode,paused),...dims(),...r(),atlasPaper.width,atlasPaper.height]
  },n);
  assert(z[0]&&z[1]&&z[2]>width&&z[3]>height&&z[4]>=(width===768?30:0)&&z[5]<=width-(width===920?30:0)&&z[6]<=4096&&z[7]<=4096,JSON.stringify(z));
  if(width===768||width===920)await shot((n?'Night':'Day')+width);
 }
}
assert.deepEqual(failures,[]);console.log('4 aspect ratios, both cutouts, day and night, stable map cache PASS')
}finally{await b.close()}})()
