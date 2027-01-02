// The harbour road and the dock foreman share the same landing. The deck
// beyond the waterline is scenery, never a shortcut through the curtain.
const saltBerths=[[1220,350,1355],[1254,438,1375],[1120,596,1275]];
const landing=[saltBerths[0][0],saltBerths[0][1]];
const poorLaws={auto:'영주에게 맡김',alms:'곡물 구휼',works:'품삯을 주는 공사',patrol:'순찰 강화'};
const civilLabels={buy55:'외지 좌판에서 장보기',peace:'에일집 난동 제지',tab:'밀린 술값 정산',brew:'에일 빚기',host:'에일 따르기',ale:'에일집에 들르기',dock:'부두 하역',rest:'빈둥거리기',leisure:'장터 나들이',shop:'좌판 장사',loan:'생활비 빌리기',pay:'빚 갚기',pledge:'살림 도구 팔기',alms:'구호 곡식 받기',works:'길 보수',patrol:'야경 순찰',care:'이웃 돌봄',sick:'몸조리'};
function wayOfLife(p){
 if(p.trait===5&&p.charm%3===0)return '한량';
 return ['이웃 돌봄','자경 활동','씀씀이가 큼','부지런함','장사에 열심','느긋한 일꾼'][p.trait]
}
function commonFund(v){
 return v.commons??={policy:'auto',seed:(v.seed^v.i^4634221)>>>0,spent:0,aid:0,worked:0,docks:0}
}
function burghRoll(v){
 const b=commonFund(v);
 b.seed=(Math.imul(b.seed,1664525)+1013904223)>>>0;
 return b.seed/4294967296
}
function poorLaw(v){
 const b=v.commons;
 if(b?.policy&&b.policy!=='auto')return b.policy;
 if(v.hunger||v.people.some(p=>p.coins===0&&(ageOf(p,v.t)>=60||limitedWork(p))))return 'alms';
 if(v.order<54||v.theft)return 'patrol';
 return 'works'
}
function localCredit(v,p){
 const d=p.debt;
 if(!d)return;
 const lender=world.v.map(q=>kin(q,d.from)).find(Boolean);
 const due=Math.min(d.sum,p.coins);
 if(lender)lender.coins+=due;else V(d.town).gold+=due;
 p.coins-=due;d.sum-=due;d.due=v.t+40;
 if(d.sum===0){delete p.debt;noteLife(p,'빚을 모두 갚았다.',v.t)}
 else{d.late=(d.late||0)+1;noteLife(p,'갚지 못한 돈 '+d.sum+'닢의 기한을 미뤘다.',v.t)}
}
function settleErrand(v,p,a){
 const b=commonFund(v),t=v.t,k=a.kind;
 const record=txt=>noteLife(p,txt,t);
 if(k==='buy55')sellFair55(v,p,a);
 if(k==='tab')settleTab(v,p);
 if(k==='loan'&&!p.debt){
  const lender=v.people.filter(q=>q!==p&&ageOf(q,t)>=18&&!q.debt&&!q.custody&&q.coins>=6).sort((a,b)=>b.coins-a.coins)[0];
  if(!lender&&v.gold<5)return;
  if(lender)lender.coins-=3;else v.gold-=3;
  p.debt={sum:3,town:v.i,from:lender?.uid,name:lender?.name||'영주',due:t+64};p.coins+=3;
  record((lender?.name||'영주')+'에게 생활비 3닢을 빌렸다.')
 }
 if(k==='pledge'&&p.debt&&!p.soldTool){
  const buyer=v.people.find(q=>q!==p&&ageOf(q,t)>=18&&q.coins>=5&&!q.custody);
  if(buyer){buyer.coins-=2;p.coins+=2;p.soldTool=true;record('연장을 팔아 2닢을 마련했다.')}
 }
 if((k==='pay'||k==='pledge')&&p.debt)localCredit(v,p);
 if(k==='leisure'&&p.coins){const cost=Math.min(p.coins,p.trait===2?2:1);v.gold+=cost;p.coins-=cost}
 if(k==='care'){
  const q=kin(v,a.other);
  if(q&&p.coins>2){p.coins--;q.coins++;calm(v,1);record(q.name+'의 살림을 도왔다.')}
 }
 if(k==='shop'){
  if(!p.stall&&p.coins>=3){p.coins-=3;v.gold+=3;p.stall=true;record('장터에 작은 좌판을 열었다.')}
  const q=v.people.find(q=>q!==p&&able(q)&&ageOf(q,t)>=18&&q.coins>4);
  if(p.stall&&q){q.coins--;p.coins++;p.renown++}
 }
 if(k==='works'||k==='patrol'){
  if(!v.gold)return;
  v.gold--;b.spent++;p.coins++;calm(v,1);
  if(k==='patrol')b.watch=t+40;
  else{b.worked++;b.mended=t+40;record('마을 길을 고치고 품삯을 받았다.')}
 }
 if(k==='alms'&&v.food>0){
  v.food--;b.aid++;v.paidGrain=(v.paidGrain||0)+1;
  p.fedUntil=t+96;calm(v,1);record('영주의 곳간에서 한 끼를 받았다.')
 }
 if(k==='dock'){b.docks++;if(b.docks%3===0){change(v,4,1);p.coins++}}
}
function sendErrand(v,p,kind,other){
 const d=estates[v.i],t=v.t,market=working(v,'market')?offset(d.market,0,26):d.square;
 if(kind==='care'&&(!other||other.home!==v.i))return;
 const ale=['brew','ale','host'].includes(kind);
 const target=kind==='tab'?(v.i===p.tab.town&&v.ale?.owner===p.tab.from?tapDoor(v):market):ale||kind==='peace'?tapDoor(v):{dock:landing,alms:offset(working(v,'barn')?d.barn:d.hall,0,27),
  works:offset(d.square,39,11),rest:offset(d.square,-56,22),patrol:front(d,-39),
  care:kind==='care'&&other&&doorOf(v,other),sick:kind==='sick'&&doorOf(v,p)}[kind]||market;
 const route=footway(d,[p.x,p.y],target);
 if(route.nodes.length<2||dist(route.nodes.at(-1),target)>95)return;
 cancelTask(v,p);p.job=9;p.phase=0;p.task='';p.path=[];p.rescue=civilLabels[kind];
 const at=t+Math.max(.4,route.total/((kind==='patrol'?92:77)*paceOf(p)));
 p.errand={kind,ale,route,other:other?.uid,start:t,at,end:at+({brew:5,ale:7,host:12,rest:13,leisure:5,works:4,sick:12,shop:5,patrol:3}[kind]||2.1)};
 p.civicAt=t;return true
}
function endErrand(v,p){
 delete p.errand;releaseCrew(v,p)
}
function errandsStep(v,p){
 const a=p.errand,t=v.t;
 if(sealed(v)||v.raid||v.rising||v.occupation||v.build?.yard){endErrand(v,p);return}
 setFoot(p,tread(a.route,(t-a.start)/(a.at-a.start)));
 if(a.ale&&a.back)return pubReturn(v,p,a);
 if(a.ale)return aleStep(v,p,a);
 if(t<a.end)return;
 if(a.kind==='tapBuild'){completeTapWorks(v,p);return endErrand(v,p)}
 if(!a.back&&['dock','alms','patrol'].includes(a.kind)){
  if(a.kind!=='dock'){settleErrand(v,p,a);a.paid=true}
  a.back=true;a.start=t;a.route=footway(estates[v.i],[p.x,p.y],a.kind==='dock'?offset(estates[v.i].market,0,25):doorOf(v,p));
  a.at=t+Math.max(.4,a.route.total/(72*paceOf(p)));a.end=a.at+.8;return
 }
 if(!a.paid)settleErrand(v,p,a);
 endErrand(v,p)
}
function commonsTick(v){
 const t=v.t;
 lodgingTick(v);settleFight(v);
 for(const p of v.people)if(p.errand)errandsStep(v,p);
 aleTick(v);
 if(t%4||v.alarm||v.raid||v.risk||v.rising||v.occupation||v.incident||v.build?.yard||v.feud||v.ritual>t||ruins.has(v))return;
 const b=commonFund(v),policy=poorLaw(v),night=curfew(t);
 const idle=v.people.filter(p=>able(p)&&ageOf(p,t)>=18&&!p.outwork?.cargo&&!postOf(p)&&[0,1,2,3,9,12,15].includes(p.job)&&p.phase===0)
 .sort((a,b)=>(a.civicAt||0)-(b.civicAt||0)||a.coins-b.coins);
 const now=v.people.filter(p=>p.errand),free=k=>!now.some(q=>q.errand.kind===k);
 if(!idle.length||now.length>=Math.max(2,Math.floor(count(v)/9)))return;
 const veteran=idle.find(p=>limitedWork(p)&&p.coins<=1&&!(p.fedUntil>t));
 if(veteran&&!night&&policy==='alms'&&v.food>0&&free('alms'))return sendErrand(v,veteran,'alms');
 const poor=idle.find(p=>p.coins<=1||p.debt?.late),q=idle[0];
 if(!limitedWork(q)&&policy==='patrol'&&v.gold>=3&&!(b.watch>t)&&free('patrol')&&(night||v.order<50))
  return sendErrand(v,idle.find(p=>!limitedWork(p)&&p.trait===1)||q,'patrol');
 if(night)return;
 const tab=idle.find(p=>p.tab?.due<=t);
 if(tab)return sendErrand(v,tab,'tab');
 const due=idle.find(p=>p.debt?.due<=t);
 if(due)return sendErrand(v,due,due.coins<due.debt.sum&&!due.soldTool?'pledge':'pay');
 if(poor&&policy==='alms'&&v.food>0&&!(poor.fedUntil>t)&&free('alms'))return sendErrand(v,poor,'alms');
 if(poor&&!limitedWork(poor)&&policy==='works'&&v.gold>2&&ageOf(poor,t)<65&&free('works'))return sendErrand(v,poor,'works');
 if(!limitedWork(q)&&v.i===4&&free('dock')&&!(b.nextBoat>t)){if(sendErrand(v,q,'dock'))b.nextBoat=t+32;return}
 const needy=idle.find(p=>!p.debt&&p.coins<=(p.trait===2?1:0)&&!(p.fedUntil>t));
 if(needy)return sendErrand(v,needy,'loan');
 if((q.civicAt??-100)>t-39||count(v)<8)return;
 const needyKin=v.people.find(p=>p.coins===0&&p!==q&&ageOf(p,t)>=18);
 if((v.hunger||ageOf(q,t)>64)&&burghRoll(v)<.3)return sendErrand(v,q,'sick');
 if(q.trait===0&&needyKin&&q.coins>=3)return sendErrand(v,q,'care',needyKin);
 if((q.trait===4||q.shopOrigin55!=null)&&working(v,'market')&&(q.stall||q.coins>=3))return sendErrand(v,q,'shop');
 if(q.trait===2&&q.coins)return sendErrand(v,q,'leisure');
 if(q.trait===5)return sendErrand(v,q,wayOfLife(q)==='한량'?'rest':'leisure')
}

// A house with an ale stake is still a home. Only visiting adults occupy
// temporary seats. The sales duty here is a game balance setting per four mugs.
const atAlehouse=(p,t)=>p.errand?.ale&&t>=p.errand.at&&!p.errand.back;
function aleTick(v){
 const t=v.t,h=dayTime(t),day=Math.floor(t/40);
 if(v.ale&&t%1===0)inheritTap(v);
 if(t%1||v.alarm||v.raid||v.risk||v.occupation||v.rising||v.feud||v.build?.yard||ruins.has(v))return;
 if(!v.ale&&working(v,'market')&&count(v)>=14&&v.food>count(v)*2&&v.wood>3){
  const pool=v.people.filter(p=>able(p)&&ageOf(p,t)>=18&&p.coins>=2&&/^h\d+$/.test(p.house)&&working(v,p.house));
  const score=p=>(p.trait===4?5:p.trait===2?4:0)+(p.sex==='여'?2:0);
  const p=pool.sort((a,b)=>score(b)-score(a))[0];
  if(!p)return;
  v.ale={since56:v.t,owner:p.uid,key:p.house,mugs:0,sales:0,tax:0,cost:0,batches:0};
  noteLife(p,'집 앞에 가지를 내걸고 에일을 팔기 시작했다.',t);
  minute(v.i,'장사',p.name+'의 집에서 에일을 빚기 시작했다.',-1,true)
 }
 const a=v.ale;if(!a||a.fight||tapPolicy(v)==='shut'||!pubUsable(v)||v.hunger||v.food<=count(v)||(!ownPub(v)&&v.build?.key===a.key))return;
 if(h>=1&&h<=10&&pubStage(v)<4)beginTapWorks(v);
 if(a.project)return;
 const owner=kin(v,a.owner),ready=p=>able(p)&&!postOf(p)&&![4,8,10].includes(p.job)&&!p.outwork?.cargo&&p.phase!==2;
 if(h>=5&&h<=11&&a.mugs<(ownPub(v)?6:3)&&(owner.coins>=1||v.gold>=5)&&v.wood>1&&v.food>count(v)*2&&ready(owner)&&a.brewDay!==day){
  if(sendErrand(v,owner,'brew')){
   if(!owner.coins){v.gold--;owner.coins++;aleNotice(v,'영지가 양조 재료비 한 닢을 보탰다.')}
   a.brewDay=day
  }
 }
 if(h>=14&&h<=19&&a.mugs&&a.openDay!==day&&ready(owner)){
  if(sendErrand(v,owner,'host'))a.openDay=day
 }
 if(h>=16&&h<(tapPolicy(v)==='early'?19:23)&&owner.errand?.kind==='host'&&a.mugs){
  const guests=v.people.filter(p=>p.errand?.kind==='ale'&&!p.errand.back);
  if(guests.length>=Math.min(ownPub(v)?4:3,a.mugs))return;
  const q=v.people.filter(p=>ready(p)&&p!==owner&&ageOf(p,t)>=18&&!(p.barred>t)&&!p.tab?.late&&!(p.tab?.due<=t)&&p.aleDay!==day&&dist([p.x,p.y],tapDoor(v))<485)
   .sort((a,b)=>((a.aleDay??-2)-(a.trait===2||wayOfLife(a)==='한량'?2:0))-((b.aleDay??-2)-(b.trait===2||wayOfLife(b)==='한량'?2:0)))[0];
  if(q&&sendErrand(v,q,'ale'))q.aleDay=day
 }
}
function aleStep(v,p,a){
 const b=v.ale,owner=b&&kin(v,b.owner);
 if(!owner||!pubUsable(v)||!ownPub(v)&&v.build?.key===b.key||v.hunger||v.food<=count(v))return endErrand(v,p);
 if(b.fight&&[b.fight.first,b.fight.second,b.owner].includes(p.uid))return;
 const law=tapPolicy(v),closed=law==='shut'||law==='early'&&dayTime(v.t)>=22;
 if(v.t<a.at)return;
 if(a.kind==='brew'&&law==='shut')return endErrand(v,p);
 if(a.kind==='brew'&&v.t>=a.end){
  if(v.food>count(v)*2&&v.wood>1&&p.coins){
   const lots=ownPub(v)&&v.food>=count(v)*2+4&&v.wood>=3&&p.coins>=2?2:1;
   v.food-=2*lots;v.wood-=lots;p.coins-=lots;v.gold+=lots;b.cost+=lots;b.batches+=lots;b.mugs+=6*lots
  }
  return endErrand(v,p)
 }
 if(a.kind==='ale'){
  const open=atAlehouse(owner,v.t)&&owner.errand.kind==='host';
  if(open&&!closed&&!b.fight&&b.mugs&&(!a.paid&&!a.refused||a.next&&a.next<=v.t)){
   a.next=null;pourAle(v,p,a,owner)
  }
  if(!b.fight&&(closed||v.t>=a.end||!open&&owner.errand?.kind!=='host'||!b.mugs&&!a.paid))aleWalkHome(v,p,a)
 }else if(a.kind==='host'&&(closed||v.t>=a.end))endErrand(v,p)
}
