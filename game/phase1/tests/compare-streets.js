const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const pages=await Promise.all([0,1].map(async ver=>{
  const p=await b.newPage({viewport:{width:800,height:528},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  p.on('pageerror',e=>console.log(e.message));
  await p.goto('file://'+path.resolve(ver?'index.html':process.argv[2]));await p.waitForFunction('ready');
  await p.evaluate(()=>{paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();currentScene=()=>null;focus=-1;window.oldGraze=grazing;window.oldAid=aidSite});return p
 }));
 const fast=!process.argv[3],dir=fast?'out/stills242':'out/take242';fs.mkdirSync(dir,{recursive:true});
 const shots=[['골목에서 마주친 주민',3],['집 모서리를 돌아가는 짐꾼',3],['숲길에서 나무 기둥 피하기',3],['같은 곳에 모이는 주민 여섯 명',3.5],['방목 중인 말과 지나가는 주민',3.5]];
 let seq=0;
 for(const [j,[title,duration]] of shots.entries()){
  const n=duration*20;
  for(let i=0;i<n;i++){
   await Promise.all(pages.map(async(p,v)=>{
    const data=await p.evaluate(({v,j,f,title})=>{
     if(f===0){
      createWorld();setView(false,0,false);groundId=-1;
      s.b.wall=1;s.people=s.people.slice(0,j===0?2:j===3?6:1);s.cows=0;s.stores[2]=j===4?1:0;s.stud=null;readyHerd(s);world.aid=[];
      sceneBooks.get(world).brewing=[];grazing=()=>({x:780,y:474,dir:1,move:false,low:.48+.45*sin(3*s.t)});
      for(const p of s.people)Object.assign(p,{job:9,phase:0,dir:1,outwork:null,mission:'',rescue:'',child:0,station:false})
     }
     s.t=10+3*f;zoom=4.8;
     for(const [i,p] of s.people.entries()){
      if(j===0){cx=780;cy=455;p.x=780+(i?-1:1)*(f-.5)*219;p.y=474;p.dir=i?-1:1}
      if(j===1){cx=644;cy=380;p.x=535+f*218;p.y=402;p.phase=2}
      if(j===2){cx=1375;cy=660;p.x=1288+f*218;p.y=682;p.phase=2}
      if(j===3){
       cx=780;cy=458;zoom=4.35;
       const a=i*2*Math.PI/6,r=110*(1-smooth(.02,.83,f));
       p.x=cx+cos(a)*r;p.y=479+sin(a)*r*.63;p.dir=cos(a)>0?-1:1;p.phase=f>.83?1:0
      }
      if(j===4){cx=780;cy=455;p.x=651+f*258;p.y=474;p.phase=2}
     }
     bound();localRender(1);
     ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#faf5eb';ctx.fillRect(0,0,800,69);ctx.fillRect(0,466,800,62);
     ctx.fillStyle=v?'#335c49':'#943c24';ctx.font='bold 24px sans-serif';ctx.textAlign='left';ctx.fillText(v?'수정 후   ·   0.24.2':'수정 전   ·   0.24.1',28,44);
     ctx.fillStyle='#524b42';ctx.font='21px sans-serif';ctx.textAlign='right';ctx.fillText(j<2?zoom.toFixed(2)+'배 확대':'트라이브 맵',772,44);
     ctx.fillStyle='#30291e';ctx.textAlign='left';ctx.font='bold 22px sans-serif';ctx.fillText(title,28,503);ctx.textAlign='right';ctx.font='19px sans-serif';ctx.fillText('재현 테스트    0'+(j+1)+' / 05',772,503);
     ctx.fillStyle='#ac9b80';ctx.fillRect(0,68,800,1);ctx.fillRect(0,466,800,1);ctx.fillRect(v?0:799,0,1,528);ctx.fillStyle=v?'#335c49':'#943c24';ctx.fillRect(0,524,800*f,4);ctx.restore();
     return canvas.toDataURL('image/jpeg',.95).split(',')[1]
    },{j,v,f:i/(n-1),title});
    if(!fast||Math.abs(i-n*.5)<.6||Math.abs(i-n*.9)<.6)fs.writeFileSync(dir+'/'+v+'-'+String(seq).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
   }));seq++
  }
  console.log(title,seq)
 }
 }finally{await b.close()}
})()
