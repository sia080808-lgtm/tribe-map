// Residents carry their coins with them. Completed work stays on the lot.
// Temporary guests, including victims of a fire, never pay the host's bill.
const dwellingKey=k=>/^h\d+$/.test(k);
const craftStyle=['강변 흙벽집','광산촌 돌기단집','목축 농가','참나무 골조집','항구 민가','둑 위의 갈대집','산비탈 돌집'];
const extensionsOfHome=['단층 살림집','나무 골조 보강','다락과 돌 화덕','위층과 별실'];
const buildingSteps=['기단 놓기','기둥과 들보 세우기','벽 메우기','지붕 잇기'];
const beamCost=[[0,0,0],[3,1,4],[4,3,8],[6,4,13]];
const houseStep=z=>z.steps?.[z.done]??[0,1,3][z.done]??3;
const wealthyPurse542=13;
function houseMoney(v,k){
 const family=occupants(v,k),adults=family.filter(p=>ageOf(p,v.t)>=18);
 const total=family.reduce((n,p)=>n+p.coins,0),purse=adults.reduce((n,p)=>n+p.coins,0);
 const spare=adults.reduce((n,p)=>n+Math.max(0,p.coins-1),0);
 const worth=total/Math.max(1,Math.sqrt(family.length));
 return {family,adults,total,purse,spare,band:worth>=wealthyPurse542?3:worth>=6?2:worth>=3?1:0}
}
function houseLimit(v){
 const rank=townRank(v);
 return rank>=3&&v.lore>=56?3:rank>=2&&v.lore>=23?2:rank>=1&&v.lore>=5?1:0
}
function dwelling(v,k){
 return v.dwellings?.[k]||{level:0,wear:0,at:0}
}
function dwellingYear(v){
 for(const key of homeKeys(v)){
  if(v.abandoned[key]||v.build?.key===key||v.damage?.[key])continue;
  const h=homeRecord(v,key),money=houseMoney(v,key);
  const poor=!money.family.length||money.band===0||v.hunger||v.occupation;
  h.wear=limit(h.wear+(poor?1:h.wear>=3?0:-1),0,6)
 }
}
function homeRecord(v,k){
 const lots=v.dwellings??={};
 return lots[k]??={level:0,wear:0,at:0}
}
function houseOpen(v){
 return !v.alarm&&!v.raid&&!v.rising&&!v.occupation&&!ruins.has(v)&&!v.gap&&!v.damage?.[v.build?.key]
}
function houseOffer(v,key){
 const h=dwelling(v,key),m=houseMoney(v,key);
 const fix=h.wear>=3,target=h.level+(fix?0:1);
 const bill=fix?[2,0,2]:beamCost[target];
 if(!bill)return null;
 const eligible=!v.abandoned[key]&&!v.damage?.[key]&&m.spare>=bill[2]&&
  (fix||houseLimit(v)>=target&&m.band>=target)&&v.t-h.at>=96;
 return {key,h,m,target,bill,fix,eligible}
}
function improveHouse(v,urgent=false){
 if(v.t<144||v.t<(v.nextHouse||0)||v.build||!houseOpen(v)||v.hunger||v.food<count(v)||v.risk||v.damage&&Object.keys(v.damage).length)return;
 const pick=homeKeys(v).map(k=>houseOffer(v,k)).filter(q=>q?.eligible&&(!urgent||!q.fix&&q.target>=2&&freeBeds(v,q.key)<=1)&&v.wood>=q.bill[0]+5&&v.stone>=q.bill[1]+2)
  .sort((a,b)=>Number(a.fix)-Number(b.fix)||b.target-a.target||a.h.at-b.h.at||b.m.spare-a.m.spare)[0];
 if(!pick)return;
 const {key,h,m,target,bill,fix}=pick,[w,r,fee]=bill;
 // Pay for the materials once, from a household's adult purses. The
 // marketplace is the seller, not a second draw from the village treasury.
 for(let j=0;j<fee;j++){
  const owner=m.adults.reduce((a,b)=>a.coins>=b.coins?a:b);owner.coins--
 }
 v.wood-=w;v.stone-=r;
 const [x,y]=estates[v.i].sites[key],steps=fix?[2,3]:target===1?[0,1,2]:[0,1,2,3];
 v.build={key,x,y,timber:w,boards:0,done:0,need:steps.length,steps,change:fix?'보수':'증축',target,bill};
 v.nextHouse=v.t+96;
 recordBuild(v,key,'가구 부담 '+v.build.change,bill);
 add(homeName(key)+' · 식구들이 금화 '+fee+'닢을 모아 '+v.build.change+' 공사를 시작했다.','건축')
}
function finishHouse(v,z){
 restWorks56(v);
 const h=homeRecord(v,z.key),before=beds(v,z.key);
 h.level=z.target??0;h.wear=0;h.at=v.t;
 if(z.change){
  const after=beds(v,z.key);
  add(homeName(z.key)+' '+z.change+' 완료 · '+extensionsOfHome[h.level]+(after>before?' · 정원 '+before+'명 → '+after+'명':''),'건축');
  for(const p of occupants(v,z.key))noteLife(p,'살던 집의 '+z.change+' 공사를 마쳤다.',v.t)
 }else{
  v.b[z.key]=1;delete v.abandoned[z.key];delete v.emptySince[z.key];
  if(z.settler)moveBranch(v,z.key,branchFamily(v,z.settler));
  v.order=Math.min(100,v.order+4);add(homeName(z.key)+' 완공 · 이제 '+capacity(v)+'명까지 살 수 있다.','건축')
 }
 v.build=null
}
function houseHand(v){
 return v.people.find(p=>p.outwork?.kind==='house'&&p.job===4&&p.task===v.build?.key&&!p.rescue&&!p.mission)
}
function startHouseHand(v,p){
 const d=estates[v.i],z=v.build,step=houseStep(z),lane=step%2?1:-1;
 const goal=paths(d).snap([z.x+lane*22,z.y+17]);
 // A small roadside stack holds the resources already reserved at project start.
 const nav=paths(d),stack=z.stack||[[-83,28],[83,27],[0,85],[-58,56],[58,56]]
  .map(([u,w])=>nav.snap([z.x+u,z.y+w]))
  .filter(q=>dist(q,goal)>38)
  .sort((a,b)=>footway(d,a,goal).total-footway(d,b,goal).total)[0]||d.square;
 z.stack=stack;
 p.job=4;p.phase=0;p.task=z.key;
 p.outwork={kind:'house',job:4,step,goal};
 walkTo(p,stack)
}
function houseWork(p){
 const a=p.outwork,z=s.build;
 if(p.job!==4||!z||p.task!==z.key||a.step!==houseStep(z)||!houseOpen(s)){
  cancelTask(s,p);assign(p);return
 }
 if(p.phase===1){
  if(s.t>=p.until){p.phase=2;walkTo(p,a.goal)}
  return
 }
 if(p.phase===3){
  if(s.t<p.until)return;
  p.work++;trainCraft(p,3,1.6,s.t);
  if(z.timber>0&&a.step!==0){
   const cut=a.step===1||z.done===z.need-1?z.timber:Math.ceil(z.timber/2);
   z.timber-=cut;z.boards+=cut;s.stud.boards=(s.stud.boards||0)+cut
  }
  z.done++;delete z.stack;
  if(z.done>=z.need)finishHouse(s,z);
  cancelTask(s,p);assign(p);return
 }
 const [x,y]=p.path[0]||p.aim,r=Math.hypot(p.x-x,p.y-y),speed=p.phase===2?7.7:9;
 if(Math.abs(x-p.x)>.01)p.dir=x<p.x?-1:1;
 if(r>speed){p.x+=(x-p.x)*speed/r;p.y+=(y-p.y)*speed/r;return}
 p.x=x;p.y=y;p.path.shift();if(p.path.length)return;
 p.phase++;a.at=s.t;
 a.dir=p.phase===1?(z.x>p.x?1:-1):(z.x>=p.x?1:-1);
 a.span=p.phase===1?(a.step===1?1.9:.72):[2.1,2.6,2.15,2.5][a.step];
 p.until=s.t+a.span;p.sawAt=s.t
}
function handTask(p){
 const a=p.outwork;
 return ['자재 더미로 이동',a.step===1?'판재 켜기':'자재 싣기',['기단석 운반','들보 운반','벽재 운반','지붕재 운반'][a.step],buildingSteps[a.step]][p.phase]
}
