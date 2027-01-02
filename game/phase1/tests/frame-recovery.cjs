// Check actual in-game destinations and the browser's next-frame callback together.
const {chromium}=require('playwright');
const path=require('node:path'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:804,height:385},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url='https://appassets.androidplatform.net/index.html';
  await page.route(url,r=>r.fulfill({path:path.resolve(process.argv[2]||'index.html'),contentType:'text/html; charset=utf-8'}));
  await page.goto(url);
  await page.waitForFunction('ready');
  const result=await page.evaluate(()=>{
   const visits=[];
   for(const v of world.v){
    const d=estates[v.i],dx=v.i===3?-22:-16;
    const visitor={uid:((v.i+1)%7)+'-99',house:'h9999'};
    const home=Object.keys(d.sites)[0];
    const matches=(k,point)=>JSON.stringify(doorOf(v,{...visitor,house:k}))===JSON.stringify(offset(point,dx,16));
    visits.push(matches(visitor.house,d.square)&&matches(home,d.sites[home])&&matches('hall',d.hall)&&visitor.house==='h9999');
   }
   const queued=[],raf=window.requestAnimationFrame,realTick=animateTick;
   const injected=new Error('one tick failed');
   let surfaced=false;
   try{
    window.requestAnimationFrame=fn=>queued.push(fn);
    paused=false;speed=1;acc=0;hide();
    const step=()=>{if(queued.length!==1||queued[0]!==loop)throw Error('unexpected loop count '+queued.length);return queued.shift()};
    animateTick=()=>{throw injected};
    const before=s.t;
    try{loop(now+120)}catch(e){if(e!==injected)throw e;surfaced=true}
    animateTick=realTick;
    step()(now+120);
    const advanced=s.t>before;
    step()(now+1);
    step();
    return {visits,surfaced,advanced};
   }finally{animateTick=realTick;window.requestAnimationFrame=raf}
  });
  assert.deepEqual(result,{visits:Array(7).fill(true),surfaced:true,advanced:true});
  assert.deepEqual(errors,[]);
  console.log('PASS 7 estates, missing and valid homes, one queued frame after failure, clock resumes, throttled frame');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
