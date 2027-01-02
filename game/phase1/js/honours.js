// Only actual participants can earn deeds. Rank of birth and reputation stay separate.
function commend(v,p,k,other,place=v.i){
 if(!p)return;
 if(k==='wins'||k==='works'||k==='care')trainCraft(p,k==='wins'?7:k==='works'?9:8,5,v.t);
 const a=p.deeds??={arms:0,wins:0,care:0,works:0};
 a[k]=(a[k]||0)+1;
 if(a[k]===1&&['orders','arms','wins'].includes(k)){
  const first=a.first??={};
  first[k]={at:v.t,place}
 }
 if(other&&other!==p)a.witness=other.uid;
 if(k!=='wins')p.renown=Math.min(40,p.renown+(k==='works'?1:k==='orders'?2:3));
 if(a.hero==null&&p.renown>=12&&a.arms+a.wins+a.care+a.works+(a.orders||0)>=4){
  a.hero=v.t;a.heroHome=v.i;noteLife(p,'이웃들이 마을의 영웅이라 부르기 시작했다.',v.t);
  atVillage(v.i,()=>add(p.name+' · 마을의 영웅으로 이름을 알렸다.','명예'))
 }
}
function serviceBand(v,p){
 return v.retinues?.find(b=>b.liege===holder(v.i)&&kin(v,b.head)&&(b.head===p.uid||b.ids.includes(p.uid)))
}
function honourSeason(v){
 const rank=townRank(v),liege=holder(v.i),prior=v.retinues||[];
 const bands=prior.filter(b=>b.liege===liege&&kin(v,b.head));
 if(bands.length!==prior.length){
  v.retinues=bands;add('주군이 바뀌거나 단장을 잃어 기사 수행단이 흩어졌다.','명예')
 }
 // A campaign freezes the roster until the next peacetime muster.
 if(!courtSafe(v)||v.festival||v.inauguration)return;
 if(rank<1||v.hunger||v.food<count(v)*1.5){
  if(bands.length){v.retinues=[];add('식량을 아끼기 위해 수행단을 해산했다.','명예')}
  return
 }
 const ready=p=>able(p)&&!p.flight&&!p.custody&&ageOf(p,v.t)>=18&&canEnlist(v,p);
 const list=v.people.filter(ready).sort((p,q)=>q.renown-p.renown||aptitude(q,7,v.t)-aptitude(p,7,v.t));
 const leaders=list.filter(p=>p.deeds?.knight&&p.deeds.hero);
 const teams=[],taken=new Set();
 if(rank>=3)for(const captain of leaders){
  const old=bands.find(b=>b.head===captain.uid);
  const willing=list.filter(q=>!taken.has(q.uid)&&!q.deeds?.knight&&(q.friend===captain.uid||q.job===8||q.deeds?.arms||q.deeds?.wins));
  const tie=p=>Number(p.friend===captain.uid)*2+Number(!!old?.ids.includes(p.uid));
  willing.sort((p,q)=>tie(q)-tie(p));
  const team=willing.slice(0,Math.min(rank-1,Math.max(0,v.gold-16))),fee=team.length;
  if(!fee)continue;
  teams.push({head:captain.uid,ids:team.map(p=>p.uid),liege});
  v.gold-=fee;
  for(const p of team){
   taken.add(p.uid);p.coins++;
   if(!old?.ids.includes(p.uid))noteLife(p,captain.name+' 기사 수행단에 들었다.',v.t)
  }
  if(!old)add(captain.name+' 기사 수행단 결성 · '+fee+'명','명예')
 }
 if(bands.some(b=>!teams.some(t=>t.head===b.head)))add('급료나 인원이 부족해 수행단을 해산했다.','명예');
 if(bands.length||teams.length)v.retinues=teams;
 if(v.gold<18||leader(v.i).seat!==v.i||!leader(v.i).alive)return;
 for(const p of list){
  const a=p.deeds;
  if(!a||a.knight||p.sex!=='남'||!a.arms||p.renown<6)continue;
  if(!a.squire){
   a.squire=v.t;noteLife(p,'영주의 무장 종사로 발탁됐다.',v.t);add(p.name+' · 무장 종사 발탁','명예');return
  }
  if(rank>=2&&v.t-a.squire>=48&&a.wins&&a.arms+a.wins>=3&&p.renown>=12&&v.gold>=26){
   for(const b of teams)b.ids=b.ids.filter(id=>id!==p.uid);
   if(teams.length)v.retinues=teams.filter(b=>b.ids.length);
   v.gold-=6;a.knight=v.t;a.patron=leader(v.i).nm;
   noteLife(p,a.patron+'에게 기사 서임을 받았다.',v.t);
   startFestival(v,p.name+' 기사 서임식','knight',0,6);v.festival.uid=p.uid;return
  }
 }
}
