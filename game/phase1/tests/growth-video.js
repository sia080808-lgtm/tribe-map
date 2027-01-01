// Staged comparison. Recording changes only the demonstration world.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 p.on('pageerror',e=>console.error(e.message));
 await p.goto('file://'+path.resolve('index.html'));await p.waitForFunction('ready');
 await p.evaluate(()=>{paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();focus=-1});
 const fast=!process.argv[2],dir=fast?'out/stills':'out/frames';fs.mkdirSync(dir,{recursive:true});
 const shots=[
 [1,1,2.1,2.7,'작은 목조 영주관'],
 [1,2,2.2,1.82,'성문 양옆에 나무 감시탑을 세워요'],
 [1,3,2.1,2.35,'석조 성채와 성문을 지어요'],
 [1,4,2.4,1.28,'외성을 넓히고 옛 성문을 남겨요'],
 [1,5,2.8,1.12,'두 겹의 성벽과 마른 해자가 마을을 감싸요'],
 [2,5,2.1,1.08,'평야에는 넓은 성곽을 쌓아요'],
 [6,5,2.1,1.12,'산비탈을 따라 계단식으로 지어요'],
 [4,5,3.4,4.12,'적이 다가오면 도개교를 올려요',14.2],
 [4,5,2.6,2.83,'투석기가 닫힌 외성문을 노려요',43.6],
 [4,5,4.6,3.72,'외성이 뚫리면 내성문에서 다시 막아요',73.1],
 [4,5,2.4,4.3,'내성문 안쪽의 2차 방어선',78.3]
 ];
 let seq=0;
 for(const [j,[i,l,duration,z,title,start]] of shots.entries()){
  const n=Math.round(duration*20);
  for(const frame of fast?[0,Math.floor(n*.62)]:Array.from({length:n},(_,j)=>j)){
   const data=await p.evaluate(({i,l,j,frame,n,z,title,start})=>{
    const q=frame/n;
    if(frame===0){
     createWorld(18);setView(false,i,false,true);groundId=-1;
     while(clock()<8)animateTick();
     Object.assign(s.b,{h1:1,h2:1,h3:1,fence:l>=2?1:0,wall:l>=3?1:0,tower:l>=4?1:0});
     for(const key of Object.keys(s.b))if(!s.b[key])delete s.b[key];
     if(l>=4)s.fort={level:l,at:1};estates[i]=fortPlan(i,l);s.build=null;
     if(start){
      Object.assign(V(0),{wood:32,stone:20,gold:30,food:90});V(0).b.forge=1;
      const plan=SIM.plan;
      SIM.plan=(st,w)=>{w.plan={a:'storm',d:'hold',att:0,def:1,when:'day',gate:'main',battle:true,walls:1,delay:0,env:[],text:''};return {P:w.plan,fx:[]}};
      SIM.declare(st,st.lords[0],st.lords[4],'raid',4,'test');SIM.plan=plan;readEvents();dispatchPending()
     }
    }
    const now=(start||8)+frame/20;
    while(clock()+.001<now)animateTick();acc=Math.max(0,now-clock());
    const d=estate();zoom=z*(1+.045*q);cx=d.hall[0];cy=d.hall[1]-30;
    if(j===1){cx=548;cy=468}
    if(j>=3){cx=800;cy=450}
    if(start){cx=[351,268,380+q*33,463][j-7];cy=446}
    bound();localRender(1);
    const pen=ctx;
    pen.save();pen.setTransform(1,0,0,1,0,0);pen.fillStyle=paper;pen.fillRect(0,0,1280,72);
    pen.fillStyle='#963c23';pen.font='bold 25px "Noto Serif CJK KR",serif';
    pen.fillText((start?'공성전':l+'단계')+'  ·  '+villages[i],36,45);
    pen.fillStyle=ink;pen.font='25px "Noto Serif CJK KR",serif';pen.fillText(title,322,45);
    pen.font='18px "Noto Serif CJK KR",serif';pen.textAlign='right';pen.fillText('트라이브 맵   /   0.25.0',1242,44);
    pen.fillStyle='#c5baa7';pen.fillRect(0,70,1280,2);pen.fillStyle='#963c23';pen.fillRect(0,70,1280*(j+q)/11,2);pen.restore();
    return canvas.toDataURL('image/jpeg',.94).split(',')[1]
   },{i,l,j,frame,n,z,title,start});
   fs.writeFileSync(dir+'/'+String(seq++).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
  }
 }
 }finally{await b.close()}
})()
