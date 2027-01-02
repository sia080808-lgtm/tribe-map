const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await b.newPage({viewport:{width:900,height:480}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 await p.waitForFunction('ready');
 const result=await p.evaluate(()=>{
  window.requestAnimationFrame=()=>0;paused=true;director.enabled=false;acc=0;createWorld();
  const check=(ok,why)=>{if(!ok)throw Error(estate().i+' at '+s.t+' '+why)};
  const groves=[],stats={actors:0,trees:0,wideChanges:0};
  function inspect(d){
   const walls=streetBlocks(d),last=streetFrames.get(s);
   const layer=()=>{};layer.actors=[];
   for(const p of figures())walkOnStreet(layer,p,()=>{});
   refugeArt(d,layer,()=>false);graze(d,layer,()=>false,s.t);
   resolveStreet(d,layer,()=>false);
   const points=streetFrames.get(s).points,seen=[];
   for(const [key,p] of points){
    stats.actors++;
    const l=p.x-p.left+.001,r=p.x+p.right-.001;
    for(const q of seen){
     const soft=p.pedestrian&&q.pedestrian&&(p.stride||q.stride);
     const gap=p.x<q.x?p.right+q.left:q.right+p.left;
     const depth=p.half+q.half;
     const gate=soft?Math.min(p.stride,q.stride)*Math.min(p.squeeze,q.squeeze):0;
     check(Math.abs(p.x-q.x)+.001>=(soft?Math.min(gap,16)*(1-gate):gap)||
      Math.abs(p.y-q.y)+.001>=(soft?Math.min(depth,25)*(1-gate):depth),'traffic')
    }
    check(!walls.some(q=>r>q.l&&l<q.r&&p.y+5>q.t&&p.y-6<q.b),'building');
    check(!stand.points.some(({x,y})=>r>x-3&&l<x+3&&Math.abs(p.y-y)<10),'trunk');
    const prev=last?.points.get(key);
    if(prev&&Math.hypot(prev.ax-p.ax,prev.ay-p.ay)<13&&Math.hypot(prev.x-p.x,prev.y-p.y)>25)stats.wideChanges++;
    seen.push(p)
   }
  }
  for(let i=0;i<7;i++){setView(false,i,false);groves.push(stand);stats.trees+=stand.points.length}
  for(let j=0;j<1150;j++){
   for(let i=0;i<7;i++){
    chosen=i;s=V(i);stand=groves[i];
    const before=j%100===0&&JSON.stringify(s);
    inspect(estate());
    if(before)check(before===JSON.stringify(s),'simulation mutated')
   }
   worldTick()
  }
  createWorld();setView(false,0,false);makeGround();s.cows=0;s.stores[2]=0;readyHerd(s);
  currentScene=()=>null;const citizens=s.people.slice(0,6);
  for(const n of [2,1,6]){
   streetFrames.delete(s);s.people=citizens.slice(0,n);
   for(let j=0;j<=70;j++){
    const f=j/70;s.t=10+3*f;
    for(const [i,resident] of s.people.entries()){
     const a=i*Math.PI/3,r=110*(1-smooth(.02,.83,f));
     let x=780+cos(a)*r,y=479+sin(a)*r*.63;
     if(n===1){x=1288+f*218;y=646-62*f}
     if(n===2){x=780+(i?-1:1)*(f-.5)*219;y=474}
     Object.assign(resident,{x,y,job:9,phase:n===1?2:0,dir:i?-1:1,outwork:null,mission:'',rescue:'',child:0,station:false})
    }
    const last=streetFrames.get(s);
    inspect(estate());
    for(const [k,p] of streetFrames.get(s).points){
     const prev=last?.points.get(k);
     if(prev)check(Math.hypot(prev.x-p.x,prev.y-p.y)<15,'jump '+n+' '+j)
    }
   }
   const before=Array.from(streetFrames.get(s).points.values(),p=>[p.x,p.y]);
   for(const z of [1,1.7,4.6,2,1]){
    zoom=z;localRender(1);
    const after=Array.from(streetFrames.get(s).points.values(),p=>[p.x,p.y]);
    check(JSON.stringify(before)===JSON.stringify(after),'unstable zoom')
   }
   if(n===2)check(shownResident(s.people[0]).x>860&&shownResident(s.people[1]).x<700,'blocked crossing');
   if(n===1)check(shownResident(s.people[0]).x>1490,'blocked woodland path')
  }
  return stats
 });
 assert.deepEqual(errors,[]);console.log('PASS',result)
 }finally{await b.close()}
})()
