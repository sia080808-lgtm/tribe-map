const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1.5,isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const ev=s=>p.evaluate(s),url='https://appassets.androidplatform.net/index.html';
  const target=path.resolve(process.argv[2]||'index.html');let file=process.argv[3]?path.resolve(process.argv[3]):target;
  await p.route(url,r=>r.fulfill({path:file,contentType:'text/html; charset=utf-8'}));
  await p.goto(url);await p.waitForFunction('ready');
  const prior=await ev(`(()=>{
   paused=true;acc=0;director.enabled=false;createWorld();setView(false,0,false);
   const p=s.people[0];cancelTask(s,p);
   const e=bookLocal(s,0,'affray',p.name,'다툼',[p.x,p.y],{uid:p.uid,proof:true});
   p.rescue='구금 중';p.custody=e.id;p.job=9;p.path=[];p.phase=0;
   while(clock()<9)worldTick();save();return [p.uid,e.id,clock(),e.due]
  })()`);
  file=target;await p.reload();await p.waitForFunction('ready');
  assert.deepEqual(await ev('(()=>{const e=custody(s)[0];return [e.uid,e.id,clock(),e.due]})()'),prior);
  const found=await ev(`(()=>{
   openPane('room','gaol');const yes=activeRoom().height===780&&roomFaces.some(x=>x.docket&&x.docket.uid===${JSON.stringify(prior[0])});
   hide();while(clock()<43)worldTick();return [yes,!!kin(s,${JSON.stringify(prior[0])}),!!kin(s,${JSON.stringify(prior[0])}).custody]
  })()`);assert.deepEqual(found,[true,true,false]);console.log('PASS old docket, selection, hearing and return');
  const info=await ev(`(()=>{
   paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;hide();createWorld();
   const faces=new Set(),rooms=new Set(),heights=[];
   for(let i=0;i<7;i++){
    setView(false,i,false,true);
    let last=0;
    for(let n=1;n<=5;n++){
     hide();s.b.fence=n>1;s.b.wall=n>2;s.fort={level:n,at:1};resetFortPlans(world.v);
     const d=estate(),{mast,wide}=hallDims53(i,n);
     if(!hallHit53(d,offset(d.hall,0,-mast))||!hallHit53(d,offset(d.hall,0,-5))||hallHit53(d,offset(d.hall,wide+18,-5)))throw Error('touch bounds');
     const pic=document.createElement('canvas');pic.width=464;pic.height=456;
     sketch(pic,()=>local(116,212,1,()=>hallElevation53(i,n,3)));faces.add(pic.toDataURL());
     const px=pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data;
     let top=px.findIndex((v,k)=>k%4===3&&v>0),h=212-Math.floor(top/(pic.width*4))/2;
     if(h<=last||h>208)throw Error('roof '+[i,n,h,last]);last=h;
     openPane('room','hall');const plate=activeRoom();rooms.add(plate.toDataURL());
     if(!plate||!document.querySelector('.hall53')||roomFaces.some(f=>f.X<0||f.Y<0||f.X>plate.width||f.Y>plate.height))throw Error('face');
     const ctx=plate.getContext('2d');
     for(const y of [0,plate.height-2])if(ctx.getImageData(0,y,plate.width,2).data.some(v=>v))throw Error('section clipped');
    }
    heights.push(last);hide()
   }
   return [faces.size,rooms.size,heights.length]
  })()`);assert.deepEqual(info,[35,35,7]);
  for(const [width,height] of [[568,320],[844,390],[380,840]]){
   await p.setViewportSize({width,height});await ev('hide();resize();openPane("room","hall");document.querySelector(".hall53").open=true');
   await p.waitForSelector('.hall53[data-ready]',{state:'attached',timeout:4000});
   assert(await ev('document.querySelectorAll("[data-keep]").length===5&&document.querySelector(".hall53 .now51 canvas").dataset.keep==="5"&&document.querySelector(".hall53").scrollWidth<=document.querySelector(".hall53").clientWidth+1'));
   if(process.env.SHOTS&&width===844)await p.screenshot({path:process.env.SHOTS+'/Book.jpg',quality:92})
  }
  assert.deepEqual(errors,[]);console.log('PASS 35 exterior and 35 interior drawings, increasing height, 3 widths, 5-stage register')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
