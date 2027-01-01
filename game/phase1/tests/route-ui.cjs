const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const result=await p.evaluate(()=>{
   paused=true;director.enabled=false;window.requestAnimationFrame=()=>0;acc=0;
   const check=(a,label)=>{if(!a)throw Error(label)};
   createWorld(18);setView(false,1,false,true);groundId=-1;
   const m=wallLayout(1,4);
   Object.assign(s.b,{wall:1,fence:1,tower:1,barn:1});estates[1]=m.from;
   s.food=130;s.stores[2]=2;readyHerd(s);
   s.build={key:'wall',upgrade:4,x:0,y:0,done:0,need:10,timber:6,boards:0};
   yardReady(s);
   for(const r of s.people){cancelTask(s,r);r.job=9;r.phase=1;r.until=32;r.task=''}
   const r=s.people[0];[r.x,r.y]=blockSite(s,0,'grade');startMason(s,r,0);
   const phases=new Set(),seen=new Set();let last,max=0,n=0;
   for(let i=0;i<440&&!s.build.yard.delivered;i++){
    previousStep.set(r,[r.x,r.y]);tick();V(0).t=s.t;
    const k=r.outwork?.action;if(k)seen.add(k);
    if(k==='grade')phases.add(benchPhases(estate())[0]);
    if(!r.outwork?.cargo)continue;
    for(const f of [0,.05]){
     acc=f;zoom=[1,2.6,4.3][Math.floor(i/5)%3];cx=r.x;cy=r.y;bound();localRender(1);
     const pt=streetFrames.get(s).points.get(r);
     check(pt,'lost cart');
     const pos=[pt.x,pt.y];
     check(!cliffAt(estate(),...pos,45),'cliff '+pos);
     if(last)max=Math.max(max,dist(pos,last));
     last=pos;n++
    }
    acc=0
   }
   check(max<20&&n>70,'cart motion '+[n,max]);
   check(s.build.yard.delivered>0&&seen.has('dress')&&seen.has('load')&&phases.size>8,'cutting and delivery '+[...seen]);
   return {samples:n,maxFrameTravel:max,excavation:phases.size,delivered:s.build.yard.delivered}
  });
  assert.deepEqual(errors,[]);console.log('PASS excavation and visual carriage route',result)
 }finally{await b.close()}
})()
