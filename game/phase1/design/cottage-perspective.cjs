const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:1000,height:472},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
 await p.waitForFunction("ready");
 const data=await p.evaluate(async()=>{
  paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;hide();createWorld();flashUntil=0;
  while(clock()<44)worldTick();
  setView(false,0,false,true);await document.fonts.ready;
  const images=[];
  let W,H,plate,g;
  const ink54='#463727',red='#782e22',pine='#435849';
  function txt(str,x,y,sz,col=ink54,align='left'){g.font='700 '+sz+'px Book,"Noto Serif CJK KR",serif';g.textAlign=align;g.fillStyle=col;g.fillText(str,x,y)}
  function rule(y){g.fillStyle='#bd9e69';g.fillRect(46,y,W-92,1.5)}
  function print(w,h,heading){
   W=w;H=h;plate=document.createElement('canvas');plate.width=1.5*W;plate.height=1.5*H;
   g=plate.getContext('2d');g.scale(1.5,1.5);g.lineJoin=g.lineCap='round';g.fillStyle='#fcf7e9';g.fillRect(0,0,W,H);g.strokeStyle='#967344';g.lineWidth=2;g.strokeRect(15,15,W-30,H-30);g.lineWidth=1;g.strokeRect(21,21,W-42,H-42);
   txt('밀밭과 왕관',56,84,44,red);txt(heading,W-55,82,35,ink54,'right');rule(115);
  }
  const put=(x,y,scale,fn)=>{const old=c;c=g;try{local(x,y,scale,fn)}finally{c=old}};
  const save=()=>images.push(plate.toDataURL('image/jpeg',.972));
  print(1360,1072,'엘름포드  ·  민가의 성장');
  const base=homeProfile(s,'h1');
  function draw(stage){
   if(stage===0)return homePrint({...base,band:2,level:0,high:false,loft:false,shop:false},0,0);
   if(stage===1){
    local(0,0,.86,()=>{
     inkshade(0,0,.84);
     path('M-32 0L-31 -19L-16 -43L31 -21L32 -3L-2 1Z',2.1,paper);
     path('M-2 1L-3 -18L31 -22L32 -3Z',1.6,'#eee4d0');
     path('M-31 -17L-16 -38L-3 -17M-29 -17L-30 -1M-4 -16L-3 0M-31 -2L-4 0L31 -4',1.74);
     path('M-23 0L-22 -12Q-16 -20 -10 -13V0Z',1.8,ink);
     path('M9 -7L8 -14L15 -15L16 -8Z',1.3,ink);
     path('M20 -5L23 -9L21 -11M25 -7L28 -7M2 -4L7 -5M-29 -5L-25 -5',1.05,'','#8e7656');
     shadeRoof('M-16 -43Q2 -43 14 -46L38 -22L32 -21L27 -22L20 -19L11 -20L-2 -17Z',-19,-45,40,-17,'#e7d5af');
     path('M-37 -16L-16 -44L2 -17L-3 -16L-16 -37L-33 -15Z',1.6,ink);
     path('M-14 -42L14 -45M-2 -18L20 -20L36 -22',1.3);
     for(let k=1;k<35;k+=3.4)line([k,-19-k*.1,k-1,-15-k*.11-(k%3)],1.25,'#735432');
     tuft(-37,1,.49);tuft(36,-4,.52)
    });return
   }
   const level=stage-1,eave=[0,25,34,46][level];
   homePrint({...base,level,band:level,high:level===3,loft:level>=2,eave,cap:eave+base.pitch,shop:false,wear:false},0,0)
  }
  const ctr=(t,x,y,sz=29,col=ink54)=>txt(t,x,y,sz,col,'center');
  const pair=[['기존 민가',0],['초기 민가 시안',1],['초기 영주관',-1]];
  pair.forEach(([name,k],i)=>{
   const x=252+i*425;
   put(x,362,2.88,()=>k<0?hallElevation53(0,1,3):draw(k));
   ctr(name,x,428,31,i===1?red:pine)
  });
  rule(465);
  txt('살림이 나아지는 과정',58,528,33,red);
  ['작은 초가집','골조 보강','다락과 돌 화덕','위층과 별실'].forEach((name,i)=>{
   const x=201+i*320;
   put(x,786,2.46,()=>draw(i+1));ctr(name,x,850,29);
   if(i<3)ctr('›',x+156,740,40,'#a58c5c')
  });
  rule(896);
  put(210,1011,1.05,()=>draw(1));put(396,995,1.05,()=>draw(2));put(556,1019,1.05,()=>draw(1));put(735,1008,1.05,()=>draw(4));put(943,1000,1.05,()=>draw(3));put(1132,1013,1.05,()=>draw(1));
  for(const x of [120,310,446,612,850,996,1215])put(x,1005+(x%19),.8,()=>tuft(0,0));
  save();return images
 });assert.deepEqual(errors,[]);
 fs.writeFileSync('/tmp/Houses54.jpg',Buffer.from(data[0].split(',')[1],'base64'))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
