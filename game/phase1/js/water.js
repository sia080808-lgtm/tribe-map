// Fixed within the original enclosure, even when the outer bailey is extended.
// Supply in buckets delivered, not an estimate of the population's consumption.
const waterPlaces=[
 [[700,470],'마을 돌우물','강가의 나루에서 조금 떨어진 곳에 우물을 팠어요. 가로대에 밧줄을 감아 물동이를 끌어올려요.'],
 [[660,470],'산비탈 돌샘','산비탈에서 솟는 물을 돌로 두른 샘에 받아요. 광석을 씻는 물과 따로 써요.'],
 [[670,400],'목장 샘터','사람은 위쪽 샘에서 물을 길어요. 넘친 물은 나무 홈을 따라 아래쪽 말구유에 흘러들어요.'],
 [[840,460],'참나무 지붕 우물','나뭇잎이 떨어지지 않게 나무판을 겹쳐 지붕을 얹었어요. 두 기둥 사이에 두레박을 매달았어요.'],
 [[830,370],'항구의 민물 수조','바닷물이 드나드는 하구를 피해 언덕의 샘물을 관으로 끌어와요. 염전에서 쓰는 짠물과 분리해요.'],
 [[930,570],'둑 위의 우물','둑 안쪽의 마른 땅에 자리를 잡았어요. 비가 올 때 흙탕물이 넘쳐들지 않게 돌 테두리를 높였어요.'],
 [[760,470],'성안의 저수조','비탈의 샘에서 내려오는 물을 돌로 쌓은 수조에 모아요. 성문이 닫히면 안에 남은 물을 써요.']
];
function waterSite(d){return waterPlaces[d.i][0]}
function waterLog(){return {trips:0,fire:0,last:null,run:null}}
function prepareWater(v){
 if(v.water)return;
 v.water=waterLog();
 // Old fires used the square. Keep the crew and water already delivered.
 for(const f of Object.values(v.damage||{})){
  if(f.out)continue;
  f.well=waterSite(estates[v.i]);
  for(const [i,b] of f.team.entries()){
   const p=kin(v,b.uid);if(!p)continue;
   Object.assign(b,bucketRoute(v,p,f,i));delete b.done
  }
 }
}
function bucketRoute(v,p,f,i){
 const d=estates[v.i],nav=paths(d),draw=nav.snap(offset(f.well,i?30:-30,10));
 const spot=nav.snap(offset(f.door,i?24:-24,0));
 const fetch=footway(d,[p.x,p.y],draw),carry=footway(d,draw,spot);
 return {uid:p.uid,begin:v.t+i*.32,fetch,carry,leg:Math.max(.8,carry.total/126)}
}
function waterHand(v){
 const b=v.water?.run,p=b&&kin(v,b.uid);
 return p&&!p.mission&&!p.custody&&!p.flight&&!p.station&&p.rescue===b.label?p:null
}
function cancelWater(v){
 if(!v.water?.run)return;
 const p=waterHand(v);v.water.run=null;
 if(!p)return;
 delete p.rescue;
 p.job=15;p.phase=0;walkTo(p,doorOf(v,p))
}
function drawForHome(v,p){
 const w=v.water,t=v.t,d=estates[v.i],well=waterSite(d);
 if(!w||w.run||w.next>t||dayTime(t)>=27||sealed(v)||v.occupation||v.raid||v.rising||ruins.has(v)||
    v.incident||Object.values(v.damage||{}).some(f=>!f.out)||!able(p)||p.call||p.custody||p.errand||
    p.flight||p.outwork?.cargo||p.sleepIn>t||ageOf(p,t)<18||limitedWork(p)||p.uid===v.festival?.uid)return false;
 const home=staying(v,p),door=doorOf(v,p),draw=offset(well,p.x<well[0]?-30:30,10);
 const fetch=footway(d,[p.x,p.y],draw),carry=footway(d,draw,door);
 if(dist(fetch.nodes.at(-1),draw)>12||dist(carry.nodes.at(-1),door)>28||fetch.total+carry.total>930)return false;
 const label='물 길러 가는 중';
 assignHand(v,p,label);
 w.run={uid:p.uid,label,home,begin:t,fetch,carry,out:Math.max(.45,fetch.total/90),back:Math.max(.55,carry.total/75)};
 w.next=t+12;
 return true
}
function waterPose(b,t){
 const dt=t-b.begin-b.out;
 if(dt<0)return {pt:tread(b.fetch,1+dt/b.out),act:'run',label:'물 길러 가는 중'};
 if(dt<1.6)return {pt:tread(b.fetch,1),act:'dip',q:dt/1.6,label:'물 긷는 중'};
 if(dt<1.6+b.back)return {pt:tread(b.carry,(dt-1.6)/b.back),act:'carry',label:'집으로 물 나르는 중'};
 return {pt:tread(b.carry,1),act:'pour',q:Math.min(1,dt-1.6-b.back),label:'물독 채우는 중'}
}
function waterTick(v){
 const w=v.water,b=w.run;if(!b)return;
 const p=waterHand(v);
 if(!p||sealed(v)||v.raid||v.occupation||v.rising||ruins.has(v)||staying(v,p)!==b.home)return cancelWater(v);
 const a=waterPose(b,v.t);setFoot(p,a.pt);p.rescue=b.label=a.label;
 if(a.act==='pour'&&a.q>=1){
  trainCraft(p,17,1.4,v.t);w.trips++;w.last={uid:p.uid,name:p.name,home:b.home,t:v.t};
  w.run=null;delete p.rescue;
  p.job=15;p.phase=1;p.homeSince=v.t;p.until=v.t;
  if(!curfew(v.t))assign(p)
 }
}
