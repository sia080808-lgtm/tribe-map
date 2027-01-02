// Same paths in the shipped renderer and the candidate. Run with the previous
// index as an optional second argument to check protected pairs frame by frame.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:900,height:480}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  async function run(file){
   await page.goto(require('url').pathToFileURL(path.resolve(file)).href);await page.waitForFunction('ready');
   return page.evaluate(()=>{
    paused=true;director.enabled=false;window.requestAnimationFrame=()=>0;acc=0;
    createWorld(9243);setView(false,0,false);makeGround();
    const pts=s.people.slice(0,2),d=estate(),result={};
    for(const kind of ['walk','idle','cart','mount','guard','call','load','battle','raid','litter','cross','stop','errand']){
     streetFrames.delete(s);
     const trace=[];let max=0,closest=999,jump=0,prior,crossed=false;
     for(let j=0;j<=116;j++){
      const layer=()=>{};layer.actors=[];s.t=10+j/30;
      const travel=(kind==='idle'?0:kind==='stop'?Math.min(j,45):Math.min(j,90));
      for(let i=0;i<2;i++){
       const dir=i?-1:1,pt=pts[i];
       const x=780+dir*(travel-45)*2.15,y=474;
       Object.assign(pt,{x,y,job:9,phase:kind==='idle'||kind==='stop'&&j>=45?1:0,dir,outwork:null,mission:'',rescue:'',child:0,station:false,call:null,mounted:false,flight:null});
       if(i&&kind==='cross'){pt.x=780;pt.y=474+(travel-45)*1.3}
       if(i&&kind==='cart')pt.job=5;
       if(i&&kind==='mount')pt.mounted=true;
       if(i&&kind==='guard')pt.job=8;
       if(i&&kind==='call')pt.call={};
       if(i&&kind==='load')pt.outwork={kind:'mason',cargo:true};
       if(i&&kind==='litter')onStreet(layer,pt,x,y,()=>{},{left:52,right:52,half:24,priority:0,stretcher:true});
       else if(kind==='errand')onStreet(layer,pt,x,y,()=>{},{pedestrian:true,striding:true,left:12,right:26});
       else walkOnStreet(layer,pt,()=>{})
      }
      s.raid=kind==='raid'?{}:null;
      resolveStreet(d,layer,()=>false,kind==='battle');
      const [a,b]=pts.map(p=>streetFrames.get(s).points.get(p));
      if(!a||!b)throw Error('lost resident');
      if(j===45)crossed=[a.x,a.y,b.x,b.y];
      closest=Math.min(closest,Math.hypot(a.x-b.x,a.y-b.y));
      if(prior)jump=Math.max(jump,Math.hypot(a.x-prior.x,a.y-prior.y),Math.hypot(b.x-prior.u,b.y-prior.v));
      prior={x:a.x,y:a.y,u:b.x,v:b.y};
      max=Math.max(max,Math.abs(a.y-474),Math.abs(b.y-474));
      trace.push([a.x,a.y,b.x,b.y]);
     }
     result[kind]={max,jump,closest,end:prior,crossed,trace};
    }
    return result
   })
  }
  const now=await run(process.argv[2]||'index.html');
  const gate=await page.evaluate(()=>{
   const person={x:780,y:474,pedestrian:true,striding:true,left:15,right:15,half:21};
   const gates=[{x:780,y:474,ax:1,ay:0,span:60}];
   const a={...person},b={...person},idle={...person,striding:false};
   for(const q of [a,b,idle])stride562(q,null,0,gates);
   return [trafficBox562(a,b),trafficBox562(a,idle),trafficBox562(idle,idle),trafficBox562(a,{...b,pedestrian:false,right:39})]
  });
  assert.deepEqual(gate,[[780,474,780,474],[764,449,796,499],[750,432,810,516],[750,432,834,516]]);
  const old=process.argv[3]?await run(process.argv[3]):null;
  for(const [name,o] of Object.entries(now)){
   console.log(name,...[o.max,o.closest,o.jump].map(x=>x.toFixed(2)),old?old[name].max.toFixed(2):'');
   if(old&&!['walk','cross','stop','errand'].includes(name))assert.deepEqual(o.trace,old[name].trace,name)
  }
  for(const name of ['walk','errand']){
   const o=now[name];assert(o.max<18&&o.closest>=15.99&&o.closest<30);
   assert(o.end.x>860&&o.end.u<700&&o.jump<10)
  }
  const e=now.stop.end;assert(Math.abs(e.x-e.u)>=29.999||Math.abs(e.y-e.v)>=41.999);
  assert(now.stop.jump<12);assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
