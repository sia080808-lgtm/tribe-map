const {chromium}=require("playwright"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:850,height:390},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const addr='https://appassets.androidplatform.net/index.html';
 let file=path.resolve(process.argv[2]||'index.html');
 await p.route(addr,r=>r.fulfill({path:file,contentType:'text/html; charset=utf-8'}));
 const boot=async()=>{await p.goto(addr);await p.waitForFunction('ready');await p.evaluate('paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;hide()')};
 await boot();const prior=await p.evaluate(()=>{
  createWorld(9243);setView(false,0,false,true);while(clock()<83)worldTick();save();return [clock(),...world.v.map(v=>v.people.map(p=>p.uid))]
 });
 file=path.resolve(process.argv[3]||'index.html');await boot();
 assert.deepEqual(await p.evaluate('[clock(),...world.v.map(v=>v.people.map(p=>p.uid))]'),prior);
 const prior2=await p.evaluate(()=>{
  while(clock()<97)worldTick();save();return [clock(),...world.v.map(v=>[v.wards54,v.people.map(p=>p.uid)])]
 });await boot();
 assert.deepEqual(await p.evaluate('[clock(),...world.v.map(v=>[v.wards54,v.people.map(p=>p.uid)])]'),prior2);
 const data=await p.evaluate(async()=>{
  await document.fonts.ready;
  const W=1520,H=1730,board=document.createElement('canvas');
  board.width=W*1.5;board.height=H*1.5;
  const g=board.getContext('2d');g.scale(1.5,1.5);g.lineJoin=g.lineCap='round';g.fillStyle='#fcf7e9';g.fillRect(0,0,W,H);g.strokeStyle='#a58450';g.lineWidth=2;g.strokeRect(16,16,W-32,H-32);g.lineWidth=1;g.strokeRect(22,22,W-44,H-44);
  const text=(str,x,y,sz,color='#742f21',align='left')=>{g.font='700 '+sz+'px Book,serif';g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y)};
  const rule=y=>{g.fillStyle='#b89963';g.fillRect(46,y,W-92,1.6)};
  text('밀밭과 왕관',59,86,45);text('민가와 일터  ·  건물과 내부',1462,82,35,'#564436','right');rule(116);
  const keys=['home','market','barn','forge','mill','mill','book'];
  for(const [tx,x] of [['영지와 건물',152],['초기',381],['성장',632],['완성',890],['완성 단계 내부',1250]])text(tx,x,176,30,'#445442','center');
  rule(203);
  let count=0;const water=[],dupes=[],scenery=[];
  for(let i=0;i<7;i++){
   setView(false,i,false,true);s.b.fence=s.b.wall=1;s.fort={level:5};resetFortPlans(world.v);
   for(const k of shops)s.b[k]=1;
   developSites54(s);if(hasMillRace54(s))water.push(i);
   const d=estate(),testlayer=(y,f)=>{scenery.push(i);f()};testlayer.ground=[];
   s.wards54.stable=s.wards54.yard=3;estateTrades54(d,testlayer,()=>true,s.t);
   for(const k of shops){
    const pics=new Set(),sections=new Set();
    for(let n=1;n<=3;n++){
     s.wards54.stage[k]=n;
     const f=workshopLife(k,s.t),z=document.createElement('canvas');z.width=880;z.height=448;
     const old=encodeGame(chosen,view,atlasMode,paused);
     sketch(z,()=>local(218,208,1.7,()=>yardFront54(s,k,n,s.t)));
     pics.add(z.toDataURL());
     sketch(z,()=>workshopPlate(s.t,f));sections.add(z.toDataURL());
     if(old!==encodeGame(chosen,view,atlasMode,paused))throw Error('paint mutated save '+[i,k,n]);
     count++
    }
    if(pics.size!==3||sections.size!==3)dupes.push([i,k,pics.size,sections.size])
   }
   for(const t of [5,32]){s.t=t;zoom=1;bound();render();localRender(1);atlasDistricts()}
  }
  const regions=[0,4,2,1,5,6,3];
  for(let r=0;r<keys.length;r++){
   const i=regions[r],k=keys[r];hide();setView(false,i,false,true);s.t=9;
   const y=207+r*212;
   if(r)rule(y);
   text(villages[i],61,y+87,25,'#564436');
   text(k==='home'?'민가':k==='mill'?(hasMillRace54(s)?'물레방아':'풍차'):roomNames[k],60,y+136,35);
   for(const n of [1,2,3]){
    const x=130+n*252;
    const old=c;c=g;
    try{
     if(k==='home'){
      homeRecord(s,'h1').level=[0,0,2,3][n];
      homePrint(homeProfile(s,'h1'),x,y+164,1.64)
     }else{
      s.wards54.stage[k]=n;
      local(x,y+165,1.62,()=>yardFront54(s,k,n,9))
     }
    }finally{c=old}
   }
   hide();openPane('room',k==='home'?'h1':k);const el=activeRoom();if(!el)throw Error('missing room '+k);
   g.drawImage(el,1050,y+5,389,199);
   if(k!=='home'&&shopHit(offset(shopSite(s,k),0,-16))!==k)throw Error('touch '+k)
  }
  hide();
  return {jpg:board.toDataURL('image/jpeg',.971),count,water,dupes,scenery}
 });
 if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,'Settlements54.jpg'),Buffer.from(data.jpg.split(',')[1],'base64'));
 delete data.jpg;console.log(data,errors.map(e=>e.message));assert.deepEqual(errors,[]);assert.equal(data.count,126);assert.deepEqual(data.dupes,[]);assert(data.water.includes(5));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
