// The taproom starts in a household. Commercial rooms never add family beds.
const innLots=[[790,530],[785,490],[725,495],[755,510],[735,445],[1100,475],[895,520]];
const tavernNames=['강나루','돌망치','흰말','참나무','닻','갈대','산양'];
const pubStage=v=>v.ale?(v.ale.stage||1):0;
const ownPub=v=>pubStage(v)>=3;
const publicRoom=v=>ownPub(v)?'inn':v.ale?.key;
const pubName=v=>ownPub(v)?tavernNames[v.i]+(pubStage(v)===4?' 여관':' 에일집'):homeName(v.ale.key)+' · 에일집';
const pubUsable=v=>v.ale&&kin(v,v.ale.owner)&&(ownPub(v)?!ruins.has(v):working(v,v.ale.key)&&!v.abandoned[v.ale.key]);
const innSiteUsed=d=>!!world?.v?.[d.i]?.ale?.plot;
const plotState=new WeakMap();
function syncInnLot(d){
 const on=innSiteUsed(d);
 if(!!plotState.get(d)===on)return;
 plotState.set(d,on);d.nav=null;cartGrids.delete(d);rampartInfo.delete(d);wardSites.delete(d)
}
function tapDoor(v){
 const d=estates[v.i],a=v.ale;
 return ownPub(v)?offset(innLots[v.i],-14,17):pubStage(v)===2?offset(d.sites[a.key],16,17):doorOf(v,kin(v,a.owner))
}
const tapSteps=[null,null,
 {name:'가게 문과 술통',paid:4,heads:14,wood:2,stone:0,price:1},
 {name:'독립 에일집과 양조장',paid:10,heads:16,wood:5,stone:2,price:3},
 {name:'여관과 위층 객실',paid:16,heads:18,wood:4,stone:2,price:2}];
function regulars(a){return Object.values(a.customers||{}).filter(n=>n>1).length}
function tapNeeds(v){
 const a=v.ale,stage=pubStage(v)+1,b=tapSteps[stage],missing=[];
 if(!b)return [];
 const since=a.expanded??a.since56;
 if(since!=null&&v.t-since<96*(stage-1))missing.push('영업 '+Math.floor((v.t-since)/8)+' / '+12*(stage-1)+'개월');
 if(a.sales<b.paid)missing.push('술값 수입 '+a.sales+'/'+b.paid+'닢');
 if(count(v)<b.heads)missing.push('주민 '+b.heads+'명');
 if(stage>=3&&!regulars(a))missing.push('단골 한 명');
 if(stage===3&&(!working(v,'book')||v.lore<23))missing.push('기록관과 물길 내기');
 if(stage===4&&(a.calls||0)<3)missing.push('방문 상인 '+(a.calls||0)+'/3명');
 if(!working(v,'market'))missing.push('장터');
 if(v.wood<b.wood+2||v.stone<b.stone)missing.push('목재 '+(b.wood+2)+' · 석재 '+b.stone);
 if((kin(v,a.owner)?.coins||0)+(a.reserve||0)<b.price)missing.push('공사비 '+b.price+'닢');
 return missing
}
function inheritTap(v){
 const a=v.ale,old=kin(v,a.owner);
 if(old){
  if(!ownPub(v)&&old.house!==a.key&&dwellingKey(old.house)&&working(v,old.house)&&!a.project&&!v.people.some(p=>p.errand?.ale))a.key=old.house;
  return
 }
 const next=v.people.filter(p=>ageOf(p,v.t)>=18&&dwellingKey(p.house)&&working(v,p.house)&&!p.custody&&!p.mission)
  .sort((p,q)=>Number(q.house===a.key)-Number(p.house===a.key)||q.coins-p.coins)[0];
 if(!next)return;
 for(const w of world.v)for(const p of w.people)if(p.tab?.from===a.owner&&p.tab.town===v.i){
  p.tab.from=next.uid;p.tab.name=next.name
 }
 a.owner=next.uid;a.key=next.house;
 aleNotice(v,next.name+' · 가게와 외상 장부를 물려받았다.')
}
function beginTapWorks(v){
 const a=v.ale,stage=pubStage(v)+1,rule=tapSteps[stage];
 if(!rule||v.incident||v.gap||world.aid?.some(e=>e.home===v.i||e.b===v.i)||v.hunger||!working(v,'market')||v.food<=count(v)||v.build?.key===a.key||v.build?.yard||a.fight||v.people.some(p=>p.errand?.ale||p.errand?.kind==='tapBuild'))return;
 if(!a.project&&tapNeeds(v).length)return;
 const hands=v.people.filter(p=>able(p)&&ageOf(p,v.t)>=18&&!p.outwork&&!postOf(p)&&!limitedWork(p)&&p.uid!==a.owner&&p.job!==8);
 if(!hands.length)return;
 if(stage===3&&!a.plot){
  const [x,y]=innLots[v.i];
  if(v.people.some(p=>!p.station&&Math.abs(p.x-x)<54&&p.y>y-54&&p.y<y+13)||v.people.some(p=>p.errand?.route.nodes.some(([u,w])=>Math.abs(u-x)<54&&w>y-54&&w<y+13)))return;
  a.plot=true;const d=estates[v.i];syncInnLot(d);
  for(const p of v.people)if(!p.rescue&&!p.station&&p.path?.length)walkTo(p,p.aim)
 }
 const target=stage===2?offset(estates[v.i].sites[a.key],23,18):offset(innLots[v.i],18,19);
 const p=hands.sort((a,b)=>dist([a.x,a.y],target)-dist([b.x,b.y],target))[0];
 const road=footway(estates[v.i],[p.x,p.y],target);
 if(road.nodes.length<2||dist(road.nodes.at(-1),target)>45)return;
 if(!a.project){
  const owner=kin(v,a.owner),saved=Math.min(a.reserve||0,rule.price);
  a.reserve=(a.reserve||0)-saved;owner.coins-=rule.price-saved;
  v.wood-=rule.wood;v.stone-=rule.stone;a.project={stage,price:rule.price}
 }
 assignHand(v,p,'에일집 증축');
 const at=v.t+Math.max(.65,road.total/63);
 p.errand={kind:'tapBuild',start:v.t,at,end:at+(stage===2?4:8),route:road}
}
function completeTapWorks(v,p){
 const a=v.ale,z=a?.project;if(!z)return;
 a.stage=z.stage;if(a.stage===4&&a.reserve){(kin(v,a.owner)||p).coins+=a.reserve;a.reserve=0}a.expanded=v.t;p.coins+=z.price;p.work++;
 delete a.project;
 aleNotice(v,tapSteps[a.stage].name+' 공사를 마쳤다.');
 noteLife(p,pubName(v)+' 공사를 마쳤다.',v.t)
}
// A visiting merchant keeps the UID and census of the exporting village.
// One night is paid out of that shipment's proceeds on arrival at the door.
function offerBed(r,guest=null){
 const trip=r.trip,u=V(guest?guest.h.from:trip.a),v=V(guest?guest.to:trip.b),a=v.ale,t=v.t;
 if(shunned57(v)||!ownPub(v)||!pubUsable(v)||v.alarm||v.occupation||v.hunger||tapPolicy(v)==='shut')return;
 a.calls=(a.calls||0)+1;
 if(pubStage(v)<4||v.food<=count(v)||u.gold<1||v.build?.yard||a.project)return;
 const p=guest?.p||u.people.find(q=>q.id===trip.worker&&q.mission==='cart'&&q.route===r.id);
 if(!p||ageOf(p,t)<18)return;
 const visitors=a.visitors??=[],slot=[0,1].find(j=>!visitors.some(g=>g.slot===j));
 if(slot==null)return;
 const d=estates[v.i],route=footway(d,guest?.pos||d.exit,tapDoor(v));
 if(route.nodes.length<2||dist(route.nodes.at(-1),tapDoor(v))>46)return;
 const at=t+Math.max(1,route.total/81),leave=at+(dayTime(at)>32?75:35)-dayTime(at);
 u.gold--;p.mission='lodging';p.station=true;p.route=v.i;p.path=[];
 visitors.push({uid:p.uid,from:u.i,slot,start:t,route,at,leave,extra:!!guest&&p.custom55?.[v.i]>=2});return true
}
function lodgingTick(v){
 const a=v.ale;if(!a?.visitors?.length)return;
 const t=v.t;
 for(const g of [...a.visitors]){
  const u=V(g.from),p=kin(u,g.uid);
  if(!p||p.mission!=='lodging'){
   if(!g.paid)u.gold++;
   a.visitors.splice(a.visitors.indexOf(g),1);continue
  }
  if(v.alarm||v.raid||v.occupation||v.rising){
   if(!g.pause)g.pause=t;
   continue
  }
  if(g.pause){
   const delay=t-g.pause;g.start+=delay;g.at+=delay;g.leave+=delay;
   if(g.end)g.end+=delay;delete g.pause
  }
  if(t>=g.at&&!g.paid){
   const keeper=kin(v,a.owner);
   if(!keeper){u.gold++;g.paid=true;g.leave=t;continue}
   g.paid=true;a.nights=(a.nights||0)+1;
   if(a.nights%4===0){v.gold++;a.roomTax=(a.roomTax||0)+1}else keeper.coins++;
   if(v.food>0)v.food--;
   noteLife(p,villages[v.i]+'의 '+pubName(v)+'에 묵었다.',t)
  }
  if(t>=g.leave&&!g.end&&g.extra){
   g.extra=false;
   const keeper=kin(v,a.owner);
   if(keeper&&p.coins>1&&v.food>count(v)&&fairSafe55(v)&&tapPolicy(v)!=='shut'){
    p.coins--;keeper.coins++;a.nights++;v.food--;g.leave+=dayLength;
    noteLife(p,pubName(v)+'에 하루 더 묵었다.',t)
   }
  }
  if(t>=g.leave&&!g.end){
   g.back=footway(estates[v.i],tapDoor(v),estates[v.i].exit);
   g.end=t+Math.max(1,g.back.total/81)
  }
  if(t>=g.end){
   a.visitors.splice(a.visitors.indexOf(g),1);
   p.mission='';p.station=false;p.phase=0;p.job=9;
   setFoot(p,estates[g.from].exit);
   if(sealed(u))startFlight(p,t);else walkTo(p,u.b.market?offset(estates[u.i].market,0,20):estates[u.i].square)
  }
 }
}
