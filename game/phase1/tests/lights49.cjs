const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:1080,height:700}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const {count,grid}=await p.evaluate(()=>{
   paused=true;acc=0;director.enabled=false;createWorld();
   const original=pane49,canvas=document.createElement('canvas');
   canvas.width=1080;canvas.height=700;
   const context=canvas.getContext('2d');context.fillStyle=paper;context.fillRect(0,0,1080,700);
   const scratch=document.createElement('canvas').getContext('2d');
   let list=[],count=0;
   pane49=(x,y,w,h)=>{
    if(!original(x,y,w,h))return;
    const pt=new DOMPoint(x,y).matrixTransform(c.getTransform());
    list.push([pt.x,pt.y])
   };
   const time=t=>world.v.forEach(v=>v.t=t);
   function inspect(fn,key,exact){
    const probe=t=>{
     time(t);list=[];const old=c;
     try{c=scratch;fn()}finally{c=old}
     return list
    };
    const day=probe(10),night=probe(27),late=probe(32);
    if(day.length||!night.length||exact&&night.length!==exact||JSON.stringify(late)!==JSON.stringify(night)||night.some(([x,y])=>!Number.isFinite(x+y)||Math.abs(x)>102||y>=0||y< -230))throw Error(key+' '+JSON.stringify([day,night,late]));
    count++;return night
   }
   for(let i=0;i<7;i++){
    setView(false,i,false,true);
    for(let l=1;l<=5;l++){
     s.b.fence=l>=2;s.b.wall=l>=3;s.fort={level:l,at:1};
     const [x,y]=estate().hall;
     const draw=()=>local(-x,-y,1,()=>townCenter(i));
     inspect(draw,'town '+i+'/'+l);
     inspect(()=>atlasSeat(s,l),'atlas '+i+'/'+l);
     const old=c;c=context;
     local(77+154*i,137+137*(l-1),.73,draw);c=old
    }
    for(let n=1;n<=4;n++){
     s.parish.stage=n;
     const pts=inspect(()=>parishFront(s),'church '+i+'/'+n,n<3?n:4);
     const z=[0,.82,.9,.95,1.06][n],gap=(20+3*n)/(n+1);
     const expected=n===1?[[14.5,-10]]:n===2?[[11,-11.69],[23,-11.69]]:n===4?[[-25,-15.58],[25,-15.58],[-12,-13.25],[12,-13.25]]:
      Array.from({length:n+1},(_,j)=>[6+(j+.5)*gap,-6-7*Math.min(gap/9.8,.88)]);
     if(pts.some(([x,y],j)=>Math.hypot(x-z*expected[j][0],y-z*expected[j][1])>.001))throw Error('lancet '+i+'/'+n);
     s.dwellings??={};s.dwellings.h1={level:n-1,wear:0};
     const h=homeProfile(s,'h1');h.light49=2;h.shop=false;
     const windows=inspect(()=>homePrint(h,0,0),'home '+i+'/'+n,n>=3?2:1);
     const [x,y]=windows.at(-1);
     if(Math.abs(x-(i===2?4:12)*h.scale*h.wide)>.001||Math.abs(y+(i===5?17:13)*h.scale)>.001)throw Error('house');
    }
    time(10);const plate=()=>settlementPlate(s,atlasLotsFor(s),clock());
    const a=plate();time(30);const d=plate();
    if(a===d||plate()!==d)throw Error('cache');
    s.abandoned.h1=true;if(litHome49(s,'h1',30))throw Error('empty');
    delete s.abandoned.h1;s.damage??={};s.damage.h1={key:'h1'};if(litHome49(s,'h1',30))throw Error('fire');
    delete s.damage.h1
   }
   pane49=original;
   const old=c;c=context;twilight(true,()=>true);c=old;
   return {count,grid:canvas.toDataURL('image/jpeg',.92)}
  });
  if(process.env.SHOTS)require('node:fs').writeFileSync(path.join(process.env.SHOTS,'Lights.jpg'),Buffer.from(grid.split(',')[1],'base64'));
  assert.equal(count,126);assert.deepEqual(errors,[]);console.log('PASS 126 building stages × day/night/late night, 7 cache transitions')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
