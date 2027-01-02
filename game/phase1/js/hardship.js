// 굶주림과 이주로 마을을 떠나는 사람들. 한 사람이 아니라 한 집이 함께 움직인다.
// 규칙 설명과 앞뒤 수치는 docs/FIX_0.56.4_HUNGER.md.
const hungerFloor=6;
// 함께 움직이는 한 집: 어른 하나와 그 배우자, 그리고 둘 가운데 누구의 자식이든 아직 어른이 아닌 아이.
function household(v,p){
 const mate=kin(v,p.spouse),heads=mate?[p,mate]:[p];
 return [...heads,...v.people.filter(q=>q.child>v.t&&q.parents.some(id=>heads.some(h=>h.uid===id)))]
}
const tiedDown=p=>!!(p.mission||p.rescue||p.station||p.custody||p.call);
// 밭과 숲에서 일할 수 있는 어른. 몸이 불편한 어른은 일손으로 세지 않는다.
const workingHand=(v,p)=>p.child<=v.t&&!limitedWork(p);
const workingHands=v=>v.people.filter(p=>workingHand(v,p)).length;
// 떠날 집을 고른다. 제 일손으로 제 식구를 먹이기 가장 어려운 집(입에 견준 일손이 가장 적은 집)이 먼저다.
// 같으면 가진 돈이 적은 집, 그다음은 나중에 온 집이다.
// 영주 집안, 임무나 치료에 묶인 식구가 있는 집, 떠나면 마을이 여섯 아래로 줄어드는 집은 남는다.
function leavingHousehold(v,room=count(v)-hungerFloor,infirm=true){
 const seen=new Set(),groups=[];
 for(const p of v.people){
  if(p.child>v.t||seen.has(p.uid))continue;
  const group=household(v,p);
  for(const q of group)seen.add(q.uid);
  if(group.length>room||group.some(q=>tiedDown(q)||rankOf(q)===2))continue;
  if(infirm||group.some(q=>workingHand(v,q)))groups.push(group)
 }
 const hands=g=>g.filter(q=>workingHand(v,q)).length/g.length,purse=g=>g.reduce((n,q)=>n+(q.coins||0),0)/g.length;
 return groups.sort((a,b)=>hands(a)-hands(b)||purse(a)-purse(b)||b[0].id-a[0].id)[0]
}
// 한 집을 명단에서 내린다. 아이를 먼저 내리고 부부는 함께 떠나므로 서로에게 작별 기록을 남기지 않는다.
function leaveTogether(v,group){
 const heads=group.filter(p=>p.child<=v.t),kids=group.filter(p=>p.child>v.t);
 if(heads.length===2){heads[0].leftWith=heads[1].uid;heads[1].leftWith=heads[0].uid;heads[0].spouse=heads[1].spouse=null}
 return [...kids,...heads].map(p=>leaveResident(v,p,'이주')).filter(Boolean)
}
// 떠난 사람들을 새 마을 명단에 올린다. 부부의 인연을 잇고 한 집 식구는 한 지붕 아래에 둔다.
function arriveTogether(i,movers){
 return atVillage(i,()=>{
  const v=V(i),made=movers.map(p=>person(false,p));
  movers.forEach((p,k)=>{if(p.leftWith&&movers.some(q=>q.uid===p.leftWith))made[k].spouse=p.leftWith});
  const placed=new Set();
  for(const p of made){
   if(p.child>v.t||placed.has(p.uid))continue;
   const group=household(v,p).filter(q=>made.includes(q));
   for(const q of group)placed.add(q.uid);
   if(group.every(q=>q.house===p.house))continue;
   const fits=k=>freeBeds(v,k)+group.filter(q=>q.house===k).length>=group.length;
   const key=[...homeKeys(v),...(v.lodging?['hall']:[])].filter(fits).sort((a,b)=>freeBeds(v,a)-freeBeds(v,b))[0];
   if(key)for(const q of group)if(q.house!==key)setAddress(v,q,key)
  }
  return made
 })
}
// 길이 열려 있고 곡식이 넉넉하며 온 식구가 한 지붕 아래 들 수 있는 이웃 마을. 없으면 지도 밖으로 떠난다.
function refugeFor(v,size){
 return world.roads.filter(r=>involved(r,v.i)&&!blocked(r)).map(r=>V(partner(r,v.i)))
  .filter(q=>!q.raid&&!sealed(q)&&!q.occupation&&!q.rising&&!ruins.has(q)&&!q.hunger&&
   q.food>=(count(q)+size)*1.3&&count(q)+size<=capacity(q)&&freeHome(q,size))
  .sort((a,b)=>settlementScore(b)-settlementScore(a))[0]
}
// 두 철을 내리 굶으면 한 집이 떠난다. 식구 수만큼 철을 쉬어, 떠나는 사람 수는 철마다 한 명꼴로 둔다.
// 포위된 마을에서는 아무도 나가지 못한다. 일할 수 있는 어른이 없는 집은 받아 줄 이웃 마을이 있을 때만 옮긴다.
function hungerExodus(v){
 if(v.hunger<2||count(v)<=hungerFloor||sealed(v)||v.t<(v.exodusAfter||0))return 0;
 let group=leavingHousehold(v);
 if(!group)return 0;
 let dest=refugeFor(v,group.length);
 if(!dest&&!group.some(p=>workingHand(v,p))){
  group=leavingHousehold(v,count(v)-hungerFloor,false);
  if(!group)return 0;
  dest=refugeFor(v,group.length)
 }
 const who=group[0].name+(group.length>1?' 가족 '+group.length+'명':' 주민');
 const movers=leaveTogether(v,group);
 v.exodusAfter=v.t+24*(movers.length-1);
 if(dest){
  arriveTogether(dest.i,movers);
  broadcast(SIM.josa(who+'이(가) 먹을 것을 찾아 '+villages[dest.i]+'(으)로 떠났다.'),'이주',v.i,dest.i)
 }else atVillage(v.i,()=>add(SIM.josa(who+'이(가) 먹을 것을 찾아 떠났다.'),'이주'));
 return movers.length
}
// 여섯 아래로 줄어든 마을에는 철마다 한 사람씩 빈 일자리를 찾아 들어온다.
// 재판관에게 넘겨지거나 추방되거나 싸움에서 죽어 줄어든 마을이 그대로 멈추지 않게 한다.
function refillVillage(v){
 if(count(v)>=hungerFloor||v.raid||sealed(v)||v.rising||ruins.has(v))return;
 if(!freeHome(v)&&!v.lodging&&freeBeds(v,'hall')>0)v.lodging=true;
 if(!freeHome(v))return;
 const helper=person();add(helper.name+' · 빈 일자리를 찾아 이사 왔다.','이주')
}

// ── 사람이 줄어든 마을이 다시 일어서는 규칙 ──
// 마을의 땅은 그대로인데 사람만 줄었으면, 남은 사람은 좋은 밭과 가까운 개울, 넓은 숲을 골라 쓴다.
// 그래서 한 사람 앞에 돌아가는 텃밭·이삭·고기잡이 몫이 는다. 마을이 다시 차면 이 덤은 저절로 사라진다.
function spareLand(v){
 const n=count(v),room=landLimit(v);
 return n&&isFinite(room)?limit(room/n-1,0,2):0
}
function spareLandYield(v){
 const spare=spareLand(v);if(!spare)return 0;
 // 심부름이나 병구완으로 잠시 자리를 비운 사람도 제 텃밭은 돌본다. 먼 길을 떠난 사람은 세지 않는다.
 const folk=v.people.filter(p=>p.child<=v.t&&!p.mission).length;
 return Math.floor(folk*.4*spare*limit(v.factor,.6,1.24))
}
// 굶는 마을과 주민이 8명 이하인 마을에서는 다툼이 나도 밭을 비우고 광장에 나와 맞서지 않는다.
const tooFewToFeud=v=>!!v.hunger||count(v)<=8;
// 평온이 낮다고 다툼이 계속 이어지지는 않는다. 다툼이 날 때가 돌아와도 두 번에 한 번은 그냥 넘어간다.
// (전에는 평온이 45 아래면 어김없이 다투어 평온이 14씩 더 깎였고, 굶는 마을은 거기서 헤어나지 못했다.)
const restless=v=>v.order<45&&random()<.5;

// ── 임무 중에도 사람은 늙는다 ──
// 전에는 봄에 한 번 수명을 보면서 임무 중이거나 잠시 묶인 사람을 그냥 건너뛰었다.
// 수비대와 같이 몇 해씩 이어지는 임무에 나간 사람은 그래서 끝없이 살았다.
const farPosting=new Set(['post','household','escort']);
function timeToRest(v,p,f){
 // 봄에는 모두를 본다. 다른 철에는 지난봄에 이미 때가 됐는데 늦어진 사람만 본다.
 if(ageOf(p,v.t-24*f)<p.lifespan)return false;
 // 치료, 대피, 장례같이 잠시 묶인 일과 짧은 임무는 끝나기를 기다린다. 한 해가 아니라 다음 철에 다시 본다.
 if(p.rescue)return false;
 if(!p.mission)return true;
 if(!farPosting.has(p.mission))return false;
 // 몇 해씩 머무는 임지에서는 그 자리에서 눈을 감는다. 싸움이 한창이면 끝나기를 기다린다.
 const at=V(p.route);
 if(at&&(at.raid||conflict(at.i)))return false;
 if(at){
  if(p.mission==='post')removeGarrison(at,p);
  else removeCourtMember(at,p)
 }
 noteLife(p,(at?villages[at.i]+'의 ':'')+'임지에서 숨을 거뒀다.',v.t);
 p.mission='';p.station=false;delete p.route;
 return true
}
