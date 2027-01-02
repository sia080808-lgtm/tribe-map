const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1000,height:472},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(3500);
  const ev=x=>p.evaluate(x),tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  await ev('paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld();setView(false,0,false);flashUntil=0;');
  await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
  await ev('document.fonts.ready');
 const base=(process.env.OUTPUT_DIR||'out')+'/TribeMap-0.41.0';
 const exportBoard=async(church)=>{
 const png=await p.evaluate(church=>{
  const board=document.createElement('canvas'),g=board.getContext('2d');
  board.width=1560;board.height=church?1850:814;
  const W=board.width,H=board.height;
  g.fillStyle='#fbf4e2';g.fillRect(0,0,W,H);
  g.strokeStyle='#a9864f';g.lineWidth=2;
  g.strokeRect(14,14,W-28,H-28);
  g.lineWidth=1;g.strokeRect(20,20,W-40,H-40);
  function label(str,x,y,size,color='#782e23',align='center'){
    g.textAlign=align;g.font='700 '+size+'px Book,serif';g.fillStyle=color;g.fillText(str,x,y)
  }
  function divider(y){g.fillStyle='#ae8b56';g.fillRect(55,y,W-110,1.5)}
  label(church?'일곱 영지의 교회':'영주성과 지하 감옥',58,93,43,'#782e23','left');
  label('TRIBE MAP     /     0.41.0',W-58,90,24,'#736046','right');
  divider(125);
  hide();createWorld();while(clock()<44)worldTick();
  for(let j=0;j<(church?8:2);j++){
   const i=church?Math.max(0,j-1):0;
   hide();setView(false,i,false);
   const level=church?(j?4:1):(j?5:1);
   if(church)s.parish.stage=level;
   else{s.b.fence=s.b.wall=Number(level>2);s.fort={level,at:1}}
   openPane('room',church?'chapel':'hall');
   const el=activeRoom(),x=church?(408+744*(j%2)):(j?1074:328),y=church?(178+420*Math.floor(j/2)):186;
   const z=church?.528:.655;
   label(church?villages[i]+'   ·   '+(j===0?churchNames[1]:churchStyles[i]):level+'단계   ·   '+fortNames[level],x,y,church?27:30,j===0?'#1e5c55':'#7f3225');
   g.drawImage(el,x-el.width*z/2,y+(church?348:604)-el.height*z,el.width*z,el.height*z);
   if(church&&j%2===1&&j!==7)divider(y+372);
  }
  return board.toDataURL()
 },church);
 fs.writeFileSync(base+(church?'-Churches':'-Castle')+'.png',Buffer.from(png.split(',')[1],'base64'))
 };
 await exportBoard(true);await exportBoard(false);
 if(process.env.STILLS_ONLY)return;
 const dir='out/film41/';fs.mkdirSync(dir,{recursive:true});
 let n=0;
 const frame=async(count=1,x='')=>{
  if(x)await ev(x);
  const b=await p.screenshot({type:'jpeg',quality:95,scale:'css'});
  while(count--)fs.writeFileSync(dir+String(n++).padStart(4,'0')+'.jpg',b)
 };
 const pan=async(dx,dy,steps=13)=>{for(let j=0;j<steps;j++)await frame(1,'move41('+dx+','+dy+')')};
 await frame(15,'hide();createWorld();setView(false,0,false);openPane("room","hall")');
 await frame(14,'hide();s.b.fence=s.b.wall=1;s.fort={level:5,at:1};openPane("room","hall")');
 await pan(0,-7,10);await pan(-12,0,12);await frame(6);
 await pan(12,0,12);await pan(0,15,22);await frame(17);
 await frame(10,'command("upHall")');
 await ev('hide();createWorld();while(clock()<44)worldTick();setView(false,0,false)');
 for(let j=1;j<=4;j++)await frame(14,'hide();s.parish.stage='+j+';openPane("room","chapel")');
 await pan(9,0);await frame(9);
 for(let i=1;i<7;i++)await frame(11,'hide();setView(false,'+i+',false);s.parish.stage=4;openPane("room","chapel")');
 await ev('hide();createWorld();while(clock()<328)worldTick();setView(false,1,false);openPane("room","chapel");$("roomList").parentElement.scrollTop=$("roomList").querySelectorAll("h3")[1].offsetTop-$("roomList").offsetTop-6');
 console.log(await ev('s.parish.appeal'));await frame(42);
 await p.screenshot({path:'out/vote41.jpg',quality:92,scale:'css'});
 assert.deepEqual(errors,[]);console.log(n,'frames')
 }finally{await browser.close()}
})()
