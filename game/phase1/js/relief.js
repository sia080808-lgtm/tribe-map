// A deed stays with its family. A guest bed is a reservation, not a second home.
const refugeKey=k=>/^camp[0-9]+$/.test(k);
// A house key belongs to the current village. A migrant keeps the old uid.
const staying=(v,p)=>!p||p.home!=null&&p.home!==v.i?null:v.relief?.places?.[p.uid]||p.house;
const sleepersAt=(v,k)=>v.people.filter(p=>staying(v,p)===k);
const hallBeds=v=>v.lodging?8:v.b.wall?4:2;
const shelterSize=(v,k)=>k==='hall'?hallBeds(v):refugeKey(k)?6:working(v,k)?beds(v,k):0;
const camps=v=>[...new Set(Object.values(v.relief?.places||{}).filter(refugeKey))];
function tentSite(v,k){
 const d=estates[v.i],j=Number(k.slice(4))-1;
 return paths(d).snap(offset(d.square,48*(j%3-1),32+Math.floor(j/3)*33))
}
function rankOf(p){
 // The founding steward's household is minor nobility. Descent survives a move.
 const lineage=id=>/^[0-6]-[01]$/.test(id);
 if(p.noble||lineage(p.uid)||p.ancestors?.some(lineage))return 2;
 return p.renown>=16||p.notes>=6?1:0
}
function reliefVote(v){
 const q=v.council,seats=q.seats.slice(),needs=v.people.filter(p=>v.damage[p.house]&&(ageOf(p,v.t)<18||ageOf(p,v.t)>=60)).length;
 const votes=[
  !!(activeLaw(v,'bread')||activeLaw(v,'court')||[0,5].includes(v.i)&&!q.links.some(l=>l.party===0)),
  !q.links.some(l=>l.party===1)||needs>1,
  !v.raid&&!conflict(v.i)&&(needs>0||activeLaw(v,'bread')||v.order<48)
 ];
 const yes=seats.reduce((n,x,j)=>n+(votes[j]?x:0),0);
 const rule=yes>=5?'아이와 어르신 먼저':'귀족과 유공자 먼저';
 const vote={t:v.t,yes,seats,votes,rule};
 minute(v.i,'피난','아이와 어르신에게 먼저 자리를 줄까요? 찬성 '+yes+'표 · '+rule);
 return vote
}
function reliefPlan(v,force=false){
 const damaged=Object.keys(v.damage||{}).filter(k=>/^h\d+$/.test(k)).sort();
 const keys=damaged.filter(k=>occupants(v,k).length);
 const old=v.relief;
 if(!keys.length&&!old)return;
 // Reconsider on a new fire, not on every tick or every time a room opens.
 const stamp=[damaged.join(','),hallBeds(v),...homeKeys(v).map(k=>k+':'+beds(v,k)),...v.people.map(p=>p.uid+p.house)].join('|');
 if(old?.stamp===stamp&&!force)return;
 if(!keys.length){
  v.lastRelief={...old.vote,ended:v.t};
  delete v.relief
 }else{
  const vote=old&&keys.every(k=>old.keys.includes(k))?old.vote:reliefVote(v);
  const places={},available=['hall',...homeKeys(v).filter(k=>!keys.includes(k))];
  const left=Object.fromEntries(available.map(k=>[k,Math.max(0,shelterSize(v,k)-occupants(v,k).length)]));
  const priority=p=>{
   const age=ageOf(p,v.t),frail=age<18||age>=60;
   return (vote.yes>=5?(frail?1000:0):rankOf(p)*1000)+(frail?100:0)+rankOf(p)*20+Math.min(19,p.renown)
  };
  const displaced=v.people.filter(p=>keys.includes(p.house)).sort((a,b)=>priority(b)-priority(a)||a.id-b.id);
  const groups=[];
  // Keep dependent children with a parent or, failing that, a familiar adult.
  for(const p of displaced.filter(p=>ageOf(p,v.t)>=18))groups.push([p]);
  for(const child of displaced.filter(p=>ageOf(p,v.t)<18)){
   const home=groups.filter(g=>g[0].house===child.house&&g.length<6);
   const family=home.find(g=>child.parents.includes(g[0].uid))||home[0];
   if(family)family.push(child);else groups.push([child])
  }
  const score=g=>Math.max(...g.map(priority));
  groups.sort((a,b)=>score(b)-score(a));
  let n=0;
  for(const group of groups){
   let k=available.find(x=>left[x]>=group.length);
   if(!k){k='camp'+(++n);available.push(k);left[k]=6}
   for(const p of group)places[p.uid]=k;
   left[k]-=group.length
  }
  v.relief={stamp,keys,vote,places};
  if(old?.vote!==vote){
   const outdoors=Object.values(places).filter(refugeKey).length;
   if(outdoors)calm(v,-Math.min(6,outdoors));
   if(vote.yes<5&&displaced.some(p=>rankOf(p)===0&&places[p.uid]!=='hall')){
    calm(v,-2);v.council.anger[0]=Math.min(95,v.council.anger[0]+4)
   }
  }
 }
 for(const p of v.people){
  const before=old?.places[p.uid]||p.house,after=staying(v,p);
  if(before===after&&!force||p.rescue||p.mission||p.station)continue;
  if(p.job===15||p.job===11||p.job===9||after!==p.house&&v.damage?.[p.house]&&!v.damage[p.house].out&&p.job!==8){
   p.job=15;p.phase=0;p.task='';delete p.homeSince;walkTo(p,doorOf(v,p))
  }
 }
}
function repairCost(f){
 return f.burnt?[4,1,2]:[2,0,1]
}
function constructionNeed(v){
 const cost=[0,0,0];
 for(const f of [...Object.values(v.damage||{}),v.gap].filter(Boolean))if(!f.paid){
  const bill=repairCost(f);for(let i=0;i<3;i++)cost[i]+=bill[i]
 }
 return cost
}
function missingMaterial(v,g){
 const j=g===3?0:1;
 const need=constructionNeed(v)[j]+(!v.build&&v.goal&&!v.b[v.goal]?buildings[v.goal][3+j]:0);
 let incoming=0;
 for(const r of world.roads)if(r.trip?.b===v.i&&r.trip.g===g)incoming+=r.trip.n;
 return Math.max(0,need-stock(v,g)-incoming)
}
function payForRepair(v,f){
 if(f.paid)return true;
 const [wood,stone,gold]=repairCost(f);
 if(v.wood<wood||v.stone<stone||v.gold<gold)return false;
 v.wood-=wood;v.stone-=stone;v.gold-=gold;
 f.paid=true;f.bill=[wood,stone,gold];
 recordBuild(v,f.key,'수리',f.bill);
 return true
}
function recordBuild(v,key,kind,bill){
 const ledger=v.buildLedger??=[];
 ledger.unshift({t:v.t,key,kind,bill});ledger.length=Math.min(ledger.length,6)
}
