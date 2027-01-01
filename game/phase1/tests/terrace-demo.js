// Record actual motion from selected work orders, then visit a natural town.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve(process.argv[3]||'index.html'));await p.waitForFunction('ready');
 await p.evaluate(()=>{paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();focus=-1});
 const fast=!process.argv[2],dir=fast?'out/bench-stills':'out/terraces';fs.mkdirSync(dir,{recursive:true});
 const shots=[
 [1,'grade',3.7,2.35,'콜브룩','외성을 두를 자리를 먼저 깎아요'],
 [1,'dress',2,4.1,'콜브룩','갱도 아래에서 석재를 다듬어요'],
 [1,'load',1.3,4.1,'콜브룩','다듬은 돌을 수레에 실어요'],
 [1,'haul',7.1,2.56,'콜브룩','갱도와 산비탈을 돌아 공사장으로 가요'],
 [4,0,2.15,1.13,'',''],
 [4,10,2.15,1.13,'',''],
 [4,28,3.4,1.13,'','']
 ];
 let seq=0;
 for(const [j,[i,k,duration,z,place,title]] of shots.entries()){
  const n=Math.round(duration*20);
  const frames=fast?(k==='haul'?[0,28,50,77,103,123]:k==='grade'?[0,34,63]:[Math.floor(n*.57)]):Array.from({length:n},(_,i)=>i);
  for(const frame of frames){
   const data=await p.evaluate(({i,k,j,frame,n,z,place,title,first})=>{
    const staged=typeof k==='string';
    if(first){
     acc=0;focus=-1;
     if(staged){
      createWorld(18);setView(false,i,false,true);groundId=-1;
      const m=wallLayout(i,4);
      Object.assign(s.b,{wall:1,fence:1,tower:1,barn:1});estates[i]=m.from;
      s.food=130;s.stores[2]=2;readyHerd(s);
      s.build={key:'wall',upgrade:4,x:0,y:0,done:0,need:10,timber:6,boards:0};
      yardReady(s);const y=s.build.yard;
      y.lots[0].n=Math.max(0,m.steps.indexOf(k));y.lots[0].graded=k!=='grade';
      s.build.done=y.lots[0].n;refreshYard(s);
      for(const r of s.people){cancelTask(s,r);r.job=9;r.phase=1;r.until=25;r.task=''}
      const r=window.worker=s.people[0];
      [r.x,r.y]=blockSite(s,0,k==='haul'?'load':k);startMason(s,r,0)
     }else{
      if(!k)createWorld(9243);
      while(clock()<96*k)worldTick();
      setView(false,i,false,true);groundId=-1;
     }
    }
    const goal=.1+frame/20+(staged?0:96*k),r=window.worker;
    while(s.t+.001<goal){if(staged){previousStep.set(r,[r.x,r.y]);tick();V(0).t=s.t}else animateTick()}
    acc=Math.max(0,goal-s.t);zoom=z;
    if(staged){
     const track=interpolate(r);
     cx=track.x+8;cy=track.y-28;
     if(k==='grade'){cx=280;cy=274}
    }else{
     cx=800;cy=476;place=villages[i]+' · '+villageYear(s)+'년';
     title=townRanks[townRank(s)]+'     주민 '+count(s)+'명  ·  살림집 '+houseCount(s)+'채  ·  '+fortNames[fortLevel(s)]
    }
    bound();localRender(1);
    const c=ctx;
    c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=paper;c.fillRect(0,0,1280,78);
    c.fillStyle='#963c23';c.font='bold 24px "Noto Serif CJK KR",serif';
    c.fillText(place,38,49);
    c.fillStyle=ink;c.font='25px "Noto Serif CJK KR",serif';c.fillText(title,338,49);
    c.font='18px "Noto Serif CJK KR",serif';c.textAlign='right';c.fillText('트라이브 맵   /   0.27.0',1242,48);
    c.fillStyle='#c5baa7';c.fillRect(0,76,1280,2);c.fillStyle='#963c23';c.fillRect(0,76,1280*(j+frame/n)/7,2);c.restore();
    return canvas.toDataURL('image/jpeg',.93).split(',')[1]
   },{i,k,j,frame,n,z,place,title,first:frame===frames[0]});
   fs.writeFileSync(dir+'/'+String(seq++).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
  }
 }
 if(errors.length)throw Error(errors[0])
 }finally{await b.close()}
})()
