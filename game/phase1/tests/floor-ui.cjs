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
   setView(false,6,false);s.build=null;
   for(const [j,p] of s.people.entries())Object.assign(p,{house:j<4?'h3':'h1',coins:4,job:15,phase:1,homeSince:21,mission:'',rescue:'',station:false});
   const el=document.createElement('canvas');el.width=880;el.height=448;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   for(let n=1;n<=8;n++){
    let right=110;
    for(let i=0;i<n;i++){
     const {x,y,size}=groundSlot(n,i);
     check(y===206&&x-22*size>right&&x+22*size<326,'unsupported or overlapping mat '+n);
     right=x+22*size
    }
   }
   const mattress=restingBed,mat=layBedding,guest=walkingGuest,frame=timberLoft;
   let level,lofts,bunks,mats;
   restingBed=(x,y,...args)=>{check(y<=loftFloor,'low bunk');bunks++;mattress(x,y,...args)};
   layBedding=(a,...args)=>{check(!mats.has(a.p.id),'duplicate');mats.add(a.p.id);mat(a,...args)};
   walkingGuest=(p,x,y,...args)=>{if(level<2)check(y===206,'walking above ground');guest(p,x,y,...args)};
   timberLoft=(...args)=>{lofts++;frame(...args)};
   const report=[],images=new Set();
   for(const [l,t,n] of [[0,25,0],[1,25,0],[1,31.4,4],[1,34,4],[1,35.9,4],[2,34,0],[3,34,0]]){
    level=l;homeRecord(s,'h3').level=l;s.t=V(0).t=t;
    lofts=bunks=0;mats=new Set();
    const save=()=>encodeGame(chosen,view,atlasMode,paused),before=save(),f=roomLife('h3',t);
    sketch(el,()=>housePlate('h3',t,f));images.add(el.toDataURL());
    check(before===save(),'render changed save');
    check(f.people.length===4&&mats.size===n,'sleepers at '+t+' '+mats.size+' of '+f.people.length);
    check(lofts===Number(l>=2)&&bunks===[0,0,6,8][l],'bed support '+l+' '+bunks);
    if(t===34)check(f.asleep,'still awake');
    report.push([l,t,bunks,mats.size])
   }
   check(images.size===report.length,'identical scenes');return report
  });
  assert.deepEqual(errors,[]);console.log('PASS floor and loft',counts)
 }finally{await b.close()}
})()
