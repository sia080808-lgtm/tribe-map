// Record real ticks at selected orders in a demonstration village.
// No recording hooks are included in the shipped game.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve(process.argv[3]||'index.html'));await p.waitForFunction('ready');
 await p.evaluate(()=>{paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();focus=-1});
 const fast=!process.argv[2],dir=fast?'out/yard-stills':'out/yard-video';fs.mkdirSync(dir,{recursive:true});
 const shots=[
 [4,'quarry',2.8,5.6,'바위를 쪼개 원석을 꺼내요'],
 [4,'dress',1.9,5.8,'끌과 망치로 모서리를 다듬어요'],
 [4,'load',1.2,5.5,'다듬은 돌을 실어요'],
 [4,'haul',3.8,3.65,'말이 끄는 수레로 공사장까지 옮겨요'],
 [4,'unload',1.1,4.4,'성벽을 쌓을 곳에 돌을 내려놓아요'],
 [4,'foot',1.6,4.45,'성벽을 받칠 땅을 다져요'],
 [4,'saw',1.6,4.8,'나무를 켜서 비계에 쓸 판자를 만들어요'],
 [4,'poles',1.8,4.5,'기둥과 발판을 엮어 비계를 세워요'],
 [4,'base',6.3,4.15,'돌을 한 단씩 올리고 여장을 쌓아요'],
 [4,'salvage',2,4.4,'외벽이 서면 옛 성벽의 돌을 거둬요'],
 [4,'reuse',2.2,3.7,'회수한 돌을 손수레로 나르며 다시 써요'],
 [4,'tower',2.35,4.45,'성문 옆에 수비용 탑을 쌓아요'],
 [4,'strike',1.6,4,'비계를 걷어내요'],
 [4,'gate',2.35,3.65,'새 외성문을 달아요'],
 [5,'dig',2.55,4.2,'외성 바깥에 해자를 파요'],
 [5,'bridge',3.1,3.9,'널판을 잇고 사슬을 걸어 도개교를 완성해요']
 ];
 let seq=0;
 for(const [j,[l,k,duration,z,title]] of shots.entries()){
  const n=Math.round(duration*20);
  const frames=fast?[Math.floor(n*.62)]:Array.from({length:n},(_,i)=>i);
  for(const frame of frames){
   const data=await p.evaluate(({l,k,j,frame,n,z,title,first})=>{
    if(first){
     createWorld(18);const i=1;setView(false,i,false,true);groundId=-1;
     const m=wallLayout(i,l),slot=m.last.includes(k)?3:0;
     Object.assign(s.b,{wall:1,fence:1,tower:1,barn:1});
     if(l===5)s.fort={level:4,at:0};estates[i]=m.from;
     s.food=130;s.stores[2]=k==='reuse'?0:2;readyHerd(s);
     s.build={key:'wall',upgrade:l,x:0,y:0,done:0,need:10,timber:6,boards:0};
     yardReady(s);const y=s.build.yard;
     for(const q of y.lots)q.graded=true;
     for(let b=0;b<3;b++)y.lots[b].n=slot===3?m.steps.length:b===slot?m.steps.indexOf(k):0;
     y.lots[3].n=slot===3?m.last.indexOf(k):0;
     s.build.done=y.lots.reduce((sum,q)=>sum+q.n,0);
     refreshYard(s);
     for(const r of s.people){cancelTask(s,r);r.job=9;r.phase=1;r.until=25;r.task=''}
     const r=window.worker=s.people[0];
     [r.x,r.y]=blockSite(s,slot,k==='haul'?'load':k==='reuse'?'salvage':k);
     startMason(s,r,slot);
     window.prevMan=[r.x,r.y];window.testShot=slot;
     const report=fortReport(s);if(!report.includes('석재 반입'))throw Error('missing progress');
    }
    const goal=.1+frame/20,r=window.worker;
    while(s.t+.001<goal){previousStep.set(r,[r.x,r.y]);tick();V(0).t=s.t}
    acc=Math.max(0,goal-s.t);
    const d=estate(),m=wallLayout(s.i,l),a=m.layout[0],track=interpolate(r);
    zoom=z;cx=track.x+8;cy=track.y-30;
    if(['foot','saw','poles','base','strike','unload'].includes(k)){cx=a.site[0];cy=a.site[1]-12}
    if(k==='tower'){cx=a.post[0];cy=a.post[1]-21}
    if(k==='dig'){cx=a.trench[0];cy=a.trench[1]-14}
    if(k==='bridge'||k==='gate'){cx=m.to.gate[0];cy=m.to.gate[1]-19}
    bound();localRender(1);
    const c=ctx;
    c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=paper;c.fillRect(0,0,1280,78);
    c.fillStyle='#963c23';c.font='bold 24px "Noto Serif CJK KR",serif';
    c.fillText(l+'단계  ·  '+(l===4?'외성 증축':'이중 성곽'),38,49);
    c.fillStyle=ink;c.font='26px "Noto Serif CJK KR",serif';c.fillText(title,308,49);
    c.font='18px "Noto Serif CJK KR",serif';c.textAlign='right';c.fillText('트라이브 맵   /   0.27.0',1242,48);
    c.fillStyle='#c5baa7';c.fillRect(0,76,1280,2);c.fillStyle='#963c23';c.fillRect(0,76,1280*(j+frame/n)/16,2);c.restore();
    return canvas.toDataURL('image/jpeg',.93).split(',')[1]
   },{l,k,j,frame,n,z,title,first:frame===frames[0]});
   fs.writeFileSync(dir+'/'+String(seq++).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
  }
 }
 if(errors.length)throw Error(errors[0])
 }finally{await b.close()}
})()
