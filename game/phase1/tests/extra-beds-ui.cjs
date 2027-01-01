const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:900,height:420},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const counts=await p.evaluate(()=>{
   paused=true;director.enabled=false;window.requestAnimationFrame=()=>0;acc=0;createWorld();
   setView(false,4,false);s.b.h7=1;
   homeRecord(s,'h7').level=3;
   for(let i=0;i<2;i++)person();
   for(const a of s.people)Object.assign(a,{house:'h7',job:15,phase:1,homeSince:22});
   s.t=V(0).t=35;openPane('room','h7');
   if(!document.querySelector('#roomList').innerText.includes('12 / 12명'))throw Error('capacity display');
   if(s.people.some(q=>wakeAt(q)>=dayLength||wakeAt(q)<=riseFrom(q)))throw Error('missed dawn');
   const layout=homeLayout(12,12);
   const pts=s.people.map((_,j)=>layout.bed(j));
   for(const [x,y] of pts)if(x-32*layout.size<=106||x+32*layout.size>=320||y-27*layout.size<76)throw Error('outside sleeping room');
   if(new Set(pts.map(a=>a.join())).size!==12)throw Error('shared bed');
   if(roomLife('h7',35).people.filter(q=>q.act==='sleep').length!==12)throw Error('missing sleeper');
   hide();createWorld();setView(true,4,false);
   return world.v.map((v,i)=>{
    const designs=new Set();
    for(let level=1;level<=5;level++){
     if(level===2)v.b.fence=1;
     if(level===3)v.b.wall=1;
     v.fort={level};
     const plate=settlementPlate(v,atlasLotsFor(v),0);
     designs.add(plate.canvas.toDataURL());
     if(plate.mast>=149)throw Error('roof clipped');
     const [x,y]=mapCentres[i];
     if(townAt(x,y-plate.mast,true)!==i)throw Error('wrong seat '+i+' at level '+level)
    }
    return designs.size
   })
  });
  assert.deepEqual(counts,Array(7).fill(5));assert.deepEqual(errors,[]);
  console.log('PASS twelve individual beds, sleep, dawn, 35 map silhouettes and roof taps')
 }finally{await b.close()}
})()
