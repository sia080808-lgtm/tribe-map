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
 const fast=!process.argv[3],dir=fast?'out/stills241':'out/take241';fs.mkdirSync(dir,{recursive:true});
 const shots=[['확대할 때 나타나던 천막',3],['광장에 겹쳐 보이던 주민',3],['성벽 옆에서 풀을 뜯는 말',4],['들것을 내리고 부상자를 치료하는 자리',4.5],['성문을 지날 때 들것 방향 전환',4.5]];
 let seq=0;
 for(const [j,[title,duration]] of shots.entries()){
  const n=duration*20;
  for(let i=0;i<n;i+=fast?Math.floor(n*.45):1){
   await Promise.all(pages.map(async(p,v)=>{
    const data=await p.evaluate(({v,j,f,title})=>{
     if(f===0){
      const idx=j===2?6:j===4?2:0;
      setView(false,idx,false);groundId=-1;s.b.wall=1;s.people=[];s.cows=0;s.stores[2]=j===2?1:0;s.stud=null;readyHerd(s);s.t=10;world.aid=[];
      sceneBooks.get(world).brewing=j<2?[{k:j?'revolt':'return',at:idx,pct:74,from:2}]:[];
      if(j>=3){
       const pt=j===3?[990,453]:[800,870],bed=j===3?[1094,436]:[800,590];
       world.aid=[{uid:'probe',home:idx,b:idx,pt,bed,path:footway(estate(),pt,bed),attack:false,t:1,pickup:10,leave:14,arrive:14,start:14,nurseAt:14.6,dead:false,j:0}];
      }
     }
     const t=10+f*(j===3?6:4);s.t=t;V(0).t=t;const d=estate();
     if(j<2){[cx,cy]=scenePlaces(d)[j?'square':'road'];cy-=16;zoom=1.21+3*smooth(.08,.79,f)}
     if(j===2){
      grazing=()=>({x:1195,y:433,dir:1,move:false,low:smooth(.1,.44,f)-smooth(.68,.96,f)});
      cx=1177;cy=408;zoom=5.15
     }
     if(j===3){cx=1050;cy=405;zoom=4.6}
     if(j===4){cx=800;cy=708+90*(.5-f);zoom=2.85}
     bound();localRender(1);
     ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#faf5eb';ctx.fillRect(0,0,800,69);ctx.fillRect(0,466,800,62);
     ctx.fillStyle=v?'#335c49':'#943c24';ctx.font='bold 24px sans-serif';ctx.textAlign='left';ctx.fillText(v?'수정 후   ·   0.24.1':'수정 전   ·   0.24.0',28,44);
     ctx.fillStyle='#524b42';ctx.font='21px sans-serif';ctx.textAlign='right';ctx.fillText(j<2?zoom.toFixed(2)+'배 확대':'트라이브 맵',772,44);
     ctx.fillStyle='#30291e';ctx.textAlign='left';ctx.font='bold 22px sans-serif';ctx.fillText(title,28,503);ctx.textAlign='right';ctx.font='19px sans-serif';ctx.fillText('재현 테스트    0'+(j+1)+' / 05',772,503);
     ctx.fillStyle='#ac9b80';ctx.fillRect(0,68,800,1);ctx.fillRect(0,466,800,1);ctx.fillRect(v?0:799,0,1,528);ctx.fillStyle=v?'#335c49':'#943c24';ctx.fillRect(0,524,800*f,4);ctx.restore();
     return canvas.toDataURL('image/jpeg',.95).split(',')[1]
    },{j,v,f:i/(n-1),title});
    fs.writeFileSync(dir+'/'+v+'-'+String(seq).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
   }));seq++
  }
  console.log(title,seq)
 }
 }finally{await b.close()}
})()
