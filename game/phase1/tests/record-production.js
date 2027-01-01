const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await b.newPage({viewport:{width:960,height:540},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});await p.goto('file://'+process.cwd()+'/index.html');await p.waitForFunction('ready');
 const fast=!process.argv[2],dir=fast?'out/check24':'out/movie24';fs.mkdirSync(dir,{recursive:true});let num=0;
 await p.evaluate(()=>{paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld()})
 const shots=[
 [0,1,.2,3,4.8,'봄밭에 고랑을 내고 씨를 뿌린다'],
 [5,9,.1,3.6,4.6,'바위에 금이 가고 석재가 떨어진다'],
 [1,4,2.8,2.24,5,'목수는 공사에 쓸 판재를 켠다'],
 [3,6,5,4.2,4.5,'나무를 베어 통나무를 나른다'],
 [4,6,5.3,4.1,4.8,'염판을 긁고 소금을 자루에 담는다'],
 [0,2,50.3,4,4.7,'밀을 베어 단으로 묶는다'],
 [2,3,3.9,3.85,4.1,'사슴이 화살을 피해 달아난다'],
 [5,3,6.1,4.6,4.2,'사냥에 성공하면 사냥감을 가져간다'],
 [5,3,14.6,2.35,4,'고기와 가죽을 분리해 입고한다'],
 [2,4,12.2,3.7,4.3,'브린웰   ·   올가미로 야생마를 잡는다'],
 [2,4,15.9,3.1,4,'고삐를 잡고 목장으로 돌아간다'],
 [2,4,19,5.6,4.4,'먹이 주기부터 첫 기승까지'],
 [2,1,16.8,3.5,4.3,'농경마   ·   쟁기를 끌어 밭을 간다'],
 [2,9,21.5,3.8,3.8,'운송마   ·   석재 수레를 끈다'],
 [2,-2,24,4.7,4.2,'종마와 암말이 짝을 이룬다'],
 [2,-3,112,4.2,4.1,'망아지가 태어나 첫걸음을 뗀다'],
 [2,2,215.8,5.6,4.3,'한 살을 넘긴 망아지가 조련을 받는다'],
 [2,-4,40.2,5.6,4.2,'역마   ·   밀사가 말을 타고 국경을 넘는다'],
 [2,-5,98.2,4.2,3.8,'운송마   ·   교역품을 이웃 영지로 옮긴다'],
 [0,-6,316,5.4,3.8,'군마   ·   브린웰의 기병이 전투에 합류한다'],
 [4,-7,1004.5,6,1,'방앗간에서 수확한 밀을 빻아 자루에 담는다']
 ];
 fs.writeFileSync(dir+'/shots.json',JSON.stringify(shots));
 for(const [j,[home,id,from,len,zoom,title]] of shots.entries()){
 const n=Math.round(len*20);
 for(let i=0;i<n;i+=fast?Math.floor(n*.43):1){
 const info=await p.evaluate(({home,id,t,first,z,title})=>{
  if(clock()>t+.001){createWorld();groundId=-1}
  if(first)setView(id===-4||id===-5,home,false);
  while(clock()+.09999<=t)animateTick();
  acc=Math.max(0,t-clock());const d=estate(),q=s.people.find(p=>p.id===id);
  zoom=z;focus=-1;if(id===-4)mountWatch='relay2';if(id===-5)mountWatch='wagon7';
  if(q){const pp=interpolate(q);cx=pp.x+(pp.phase===1&&pp.outwork?pp.outwork.dir*25:0);cy=pp.y-25}
  else if(id===-2){cx=221;cy=405}
  else if(id===-3){cx=193;cy=445}
  else if(id===-6){const u=conflict(0)?.war?.line?.units.find(u=>u.mounted);if(!u)throw Error('no horse at '+t);cx=u.pt[0];cy=u.pt[1]-26}
  else if(id===-4){const a=world.politics.agents.find(a=>a.id===2);[cx,cy]=agentPoint(a);cy-=32}
  else if(id===-5){const u=travelers(world.roads[7])[0];cx=u.x;cy=u.y-16}
  bound();render();
  if(id===-7){
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=paper;ctx.fillRect(0,0,960,540);
    ctx.translate(38,20);ctx.scale(2,2);c=ctx;workshopPlate(t,workshopLife('mill',t));ctx.restore()
  }
  ctx.save();ctx.setTransform(1,0,0,1,0,0);c=ctx;ctx.fillStyle='#fcf8f0f7';ctx.fillRect(0,472,960,68);line([32,472,925,472],1.1,'#9d8968');ctx.textAlign='left';ctx.font='bold 22px serif';ctx.fillStyle=ink;ctx.fillText(title,33,515);
  ctx.fillStyle=verm;ctx.textAlign='right';ctx.font='18px serif';ctx.fillText('트라이브 맵    /    0.24.0',923,514);ctx.restore();
  return [canvas.toDataURL('image/jpeg',.946).split(',')[1],q?.outwork?.kind,q?.phase]
 },{home,id,t:from+i/20,first:!i,z:zoom,title});
 if(!i||fast)console.log(num,j,info.slice(1));
 if(errors.length)throw Error(errors[0]);
 fs.writeFileSync(dir+'/'+String(num++).padStart(4,'0')+'.jpg',Buffer.from(info[0],'base64'))
 }
 }
 console.log('PASS',num)
 }finally{await b.close()}
})()
