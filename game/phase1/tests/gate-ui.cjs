const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const runs=await p.evaluate(()=>{
   paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();
   const original=path,frame=fallenFrame,resolve=resolveStreet;
   let events=[],count=0;
   path=(shape,...args)=>{
    if(shape==='M-7 -4L2 -7L8 -2L6 4L-6 4Z')events.push('stone');
    if(shape.startsWith('M-18 0V-36H17V0M-18'))events.push('repair');
    original(shape,...args)
   };
   fallenFrame=()=>{events.push('ruin');frame()};
   resolveStreet=(d,layer,visible)=>{
    resolve(d,layer,visible);
    for(const offset of [-16,0,16]){
     const [x,y]=front(d,offset);
     layer(y,()=>{events.push('foot');local(x,y,1,()=>fieldSoldier(d.i,false,clock(),1,true,false,false))})
    }
   };
   for(let i=0;i<7;i++){
    setView(false,i,false,true);
    for(let l=2;l<=5;l++){
     s.b.fence=1;s.b.wall=Number(l>=3);s.fort={level:l};
     const d=estates[i]=fortPlan(i,l);
     for(const work of [0,.35,null]){
      if(work===null)delete s.gap;else s.gap={key:l===2?'fence':'wall',work,at:0};
      for(const scale of [1,2.8,4.3]){
       zoom=scale;[cx,cy]=d.gate;bound();events=[];
       const before=encodeGame(chosen,view,atlasMode,paused);
       localRender(1);
       const n=k=>events.filter(x=>x===k).length;
       if(n('stone')!==(work===null?0:9)||n('repair')!==Number(!!work)||n('foot')!==3||
          Math.max(events.lastIndexOf('stone'),events.lastIndexOf('ruin'))>=events.indexOf('foot'))
        throw Error([i,l,work,scale,events].join(' '));
       if(before!==encodeGame(chosen,view,atlasMode,paused))throw Error('state mutation');
       count++
      }
     }
    }
   }
   return count
  });
  assert.equal(runs,252);assert.deepEqual(errors,[]);console.log('PASS gate order, repairs and restoration',runs)
 }finally{await b.close()}
})()
