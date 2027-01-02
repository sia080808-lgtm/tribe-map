// One compressed vignette per five simulation months. Keep the economic
// clock, harvests and diplomacy in the original units, including older saves.
const dayLength=40,dayTime=t=>t%dayLength;
function hourName(t){
 const a=dayTime(t);
 return a<20?'낮':a<26?'해질녘':a<36?'밤':'새벽'
}
function darkAt(t){const a=dayTime(t);return a>=26&&a<36}
const curfew=t=>dayTime(t)>=21&&dayTime(t)<37;
function darkness(t){
 const a=dayTime(t),x=limit(Math.min((a-20)/6,(40-a)/4),0,1);
 return x*x*(3-2*x)
}
function setWatch(){
 if(world.dusk)return;
 world.dusk={records:[],last:-1,seed:(world.seed^3853123)>>>0};
 // Migrate paths from the previous grid, retaining all orders and cargo.
 for(const v of world.v){
  const nav=paths(estates[v.i]);
  for(const p of v.people){
   [p.x,p.y]=nav.snap([p.x,p.y]);walkTo(p,p.aim||estates[v.i].square)
  }
 }
 for(const z of world.politics.agents)planApproach(z)
}
function planApproach(z){
 const d=estates[z.b],nav=paths(d),start=nav.snap(d.exit);
 z.approach=z.kind==='strike'?secretWay(z,d,nav,start):[start,...nav.pathFrom(start,offset(d.hall,0,38))];
 if(z.entry)z.end=Math.max(z.end,z.arrive+12);
 z.lens=[0];
 for(let j=1;j<z.approach.length;j++)z.lens.push(z.lens[j-1]+dist(z.approach[j-1],z.approach[j]));
 if(z.entry){
  const delay=z.entry==='climb'?150:74;
  for(let j=z.step+1;j<z.lens.length;j++)z.lens[j]+=delay*(z.entry==='climb'&&j===z.step+1?.5:1)
 }
 if(z.kind==='strike'&&!darkAt(z.end))z.end+=((32-dayTime(z.end))+dayLength)%dayLength
}
function nightRand(){
 const n=world.dusk;n.seed=(Math.imul(n.seed,1664525)+1013904223)>>>0;
 return n.seed/4294967296
}
// Finishing the walk home means being indoors. Supper and conversation
// occupy the first part of that same rest shift, with no extra food charge.
function returned(p){return p.job===15&&p.phase===1&&!p.mission}
function restTime(p,t){
 const hour=dayTime(t),start=t-hour;
 const arrival=p.homeSince>=start?p.homeSince-start:25;
 const bed=Math.min(34.35,Math.max(31.6,arrival+4.6))+(p.id%4)*.19;
 return {arrival,bed,hour}
}
function riseFrom(p){
 const v=V(p.home),slot=occupants(v,p.house).indexOf(p);
 return 35.05+Math.max(0,slot)*.28+(p.house==='hall'?0:Number(p.house.slice(1))%4)*.16
}
function sleeping(p){
 if(!returned(p))return false;
 const {bed,hour}=restTime(p,V(p.home).t);
 return p.sleepIn>V(p.home).t||hour>=bed&&hour<riseFrom(p)
}
function doorOf(v,p){
 const d=estates[v.i],k=staying(v,p);
 if(refugeKey(k))return tentSite(v,k);
 const base=k==='hall'?d.hall:d.sites[k]||d.square;
 return offset(base,v.i===3?-22:-16,16)
}
function wakeAt(p){
 const residents=occupants(s,p.house),slot=residents.indexOf(p);
 return 36+(p.house==='hall'?0:Number(p.house.slice(1))%4)*.23+slot*(residents.length>8?3.05/(residents.length-1):.42)
}
function nightShift(p){
 const a=dayTime(s.t),d=estate();
 if(s.raid||s.raidAt-s.t<6||p.mission)return false;
 if(a<21+(p.id%7)*.37||a>=wakeAt(p))return false;
 // Finish bringing the harvest home before going indoors.
 if(p.phase===2&&p.path.length&&[0,1,2,3].includes(p.job))return false;
 const quota=Math.max(1,s.council?.guards||0);
 if(canEnlist(s,p)&&p.child<=s.t&&(p.job===8?num(8)<=quota:num(8)<quota)){
  p.job=8;p.phase=0;p.task='';
  p.round=(p.round||0)+1;
  walkTo(p,front(d,-23-(p.id%2)*14,(p.round%2?1:-1)*20));
  return true
 }
 if(drawForHome(s,p))return true;
 p.job=15;p.phase=0;p.task='';
 walkTo(p,doorOf(s,p));return true
}
function watchTick(p,a){
 if(p.mission)return false;
 if(p.outwork?.kind==='mason'&&(p.outwork.cargo||p.outwork.action==='unload'))return false;
 if(p.outwork&&p.job===p.outwork.job&&p.phase>0)return false;
 if(p.job===15){
  if(p.sleepIn>s.t&&!s.raid&&!s.damage?.[p.house])return returned(p);
  if(s.damage?.[p.house]&&!s.damage[p.house].out)return returned(p);
  if(s.raid||s.raidAt-s.t<6||a<19||a>=wakeAt(p)){assign(p);return true}
  return returned(p)
 }
 if(a>=21&&a<36&&p.job!==8&&a>=21+(p.id%7)*.37){
  if(p.phase===1&&p.until<=s.t&&[0,1,2,3,4,6,14].includes(p.job))return false;
  if(nightShift(p))return true
 }
 return false
}
function nightRecord(v,kind,text,pt){
 const e={t:clock(),i:v.i,kind,text,pt};
 const a=world.dusk.records;
 a.unshift(e);if(a.length>36)a.pop();
}
function nightNotice(v,kind,text,pt){
 nightRecord(v,kind,text,pt);
 broadcast(villages[v.i]+' · '+text,'야간',v.i);
}
function nightEvent(){
 const cycle=Math.floor(clock()/dayLength),n=world.dusk;
 if(n.last===cycle||dayTime(clock())!==30)return;
 n.last=cycle;
 // Leave quiet nights, especially when an assassin has already arrived.
 if(cycle&& (nightRand()<.24||n.records[0]?.t>clock()-6))return;
 const last=n.records[0]?.i,choices=world.v.filter(v=>v.i!==last&&!v.raid&&!conflict(v.i));
 if(!choices.length)return;
 const v=choices[Math.floor(nightRand()*choices.length)],d=estates[v.i];
 const q=v.council,watch=watchStrength(v),luck=nightRand();
 const guarded=nightRand()<Math.min(.94,.14+watch*.20);
 if(luck<.34&&v.food>=5){
  if(guarded){calm(v,3);nightNotice(v,'야경','순찰대가 곡물 도둑을 쫓아냈다. 평온 +3',v.b.barn?d.barn:d.hall)}
  else{v.food-=5;calm(v,-4);q.alarm=st.t+5;nightNotice(v,'도난','밤사이 밀 다섯 자루가 사라졌다. 경계 강화',v.b.barn?d.barn:d.hall)}
 }else if(luck<.54&&v.wood>=3){
  if(guarded){v.wood--;nightNotice(v,'불씨','경비병이 지붕에 튄 불씨를 껐다. 목재 −1',d.homes[0])}
  else{v.wood-=3;calm(v,-4);if(!v.damage?.h1)beginRaid({kind:'kitchen',a:-1,b:v.i,key:'h1'});nightNotice(v,'화재','부엌 불이 번져 땔감을 잃었다. 목재 −3',d.homes[0])}
 }else if(luck<.8&&v.gold>=2&&v.food<count(v)*2.5){
  v.gold-=2;v.food+=7;nightNotice(v,'야시장','늦게 도착한 행상에게 밀을 샀다. 금화 −2 · 식량 +7',d.gate)
 }else if(v.i===5&&stock(v,5)>0){
  change(v,5,-1);calm(v,7);nightNotice(v,'간병','약초상이 밤새 환자를 돌봤다. 약초 −1 · 평온 +7',d.shrine)
 }else if(q.links.length){
  const x=q.links[0];q.alarm=st.t+4;
  if(guarded){q.cases.push({a:x.a,source:x.source,target:holder(v.i),kind:'fund',name:'외국 밀사',party:x.party,crime:'비밀 후원',due:st.t+2});
   nightNotice(v,'밀서',villages[x.a]+'의 밀서가 경비대 손에 들어갔다. 두 달 뒤 심리',d.gate)}
  else{q.anger[x.party]=Math.min(100,q.anger[x.party]+10);nightNotice(v,'밀회',estatesOfPower[v.i][x.party]+'의 비밀 모임이 열렸다. 불만 +10',d.hall)}
 }else{
  v.faith=Math.min(9,v.faith+1);calm(v,3);nightNotice(v,'밤기도','예배당의 밤기도로 마을이 안정을 되찾았다.',d.shrine)
 }
}
