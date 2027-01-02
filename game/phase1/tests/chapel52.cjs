const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
 await p.waitForFunction("ready");
 const data=await p.evaluate(async()=>{
  paused=true;acc=0;director.enabled=false;createWorld();flashUntil=0;
  await document.fonts.ready;
  const plate=document.createElement('canvas'),g=plate.getContext('2d');
  plate.width=1280;plate.height=1540;
  g.fillStyle='#fcf7e9';g.fillRect(0,0,1280,1540);g.strokeStyle='#a88750';g.lineWidth=2;g.strokeRect(16,16,1248,1508);g.lineWidth=1;g.strokeRect(22,22,1236,1496);
  const title=(text,x,y,sz,color='#732a21',align='left')=>{g.fillStyle=color;g.font='700 '+sz+'px Book, serif';g.textAlign=align;g.fillText(text,x,y)};
  const rule=y=>{g.fillStyle='#b89963';g.fillRect(49,y,1182,1.6)};
  title('밀밭과 왕관',56,86,40);title('엘름포드   ·   교회 성장 단계',1222,84,30,'#554537','right');rule(122);
  const orig=bellAt,rose=churchRose;let bells=0,roses=0;
  bellAt=(...args)=>{bells++;orig(...args)};
  churchRose=(...args)=>{roses++;rose(...args)};
  const entries=new Set();
  for(let i=0;i<7;i++){
   hide();setView(false,i,false);
   if(churchStage(s)!==1)throw Error('new parish');
   let last=0;
   for(let n=1;n<=4;n++){
    hide();s.parish.stage=n;bells=roses=0;
    const profile=profile51(i,n);
    if(profile.scale*profile.roof<=last)throw Error('height');last=profile.scale*profile.roof;
    openPane('room','chapel');const room=activeRoom();
    if(bells!==(i===0&&n===4?2:1)||roses!==Number(n>=3))throw Error([i,n,bells,roses].join(' '));
    if(!document.getElementById('stage41').textContent.includes(churchNames[n]))throw Error('stage');
    if(roomFaces.some(f=>f.X<0||f.Y<0||f.X>room.width||f.Y>room.height))throw Error('person outside');
    const ctx=room.getContext('2d');
    for(const y of [0,room.height-3])if(ctx.getImageData(0,y,room.width,3).data.some(v=>v))throw Error('roof edge '+[i,n,y]);
    entries.add(room.toDataURL());
    if(i)continue;
    const pic=document.createElement('canvas');pic.width=448;pic.height=504;
    sketch(pic,()=>local(112,236,2,()=>churchDrawing51(s,n,false)));
    const baseline=397+(n-1)*352;
    if(n>1)rule(baseline-299);
    title(n+'단계',58,baseline-175,26,'#927040');title(churchNames[n],57,baseline-121,32);
    title(['','초가지붕','목조 종루','석조 아치','쌍둥이 첨탑'][n],58,baseline-71,25,'#4c5744');
    g.drawImage(pic,352-112*2.06/2,baseline-118*2.06,112*2.06,126*2.06);
    g.drawImage(room,843-room.width*.52/2,baseline-(210+churchRise[n])*1.04,room.width*.52,room.height*.52)
   }
  }
  return {jpg:plate.toDataURL('image/jpeg',.97),layouts:entries.size}
 });
 if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,'Growth.jpg'),Buffer.from(data.jpg.split(',')[1],'base64'));
 assert.deepEqual(errors,[]);assert.equal(data.layouts,28);
 console.log('PASS 7 new parishes, 28 cross sections, bell count, rose windows, height, bounds')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
