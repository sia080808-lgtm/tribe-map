// A mug leaves the cask once. The levy is collected on cash receipts,
// including late payments, never on an unpaid promise.
const tapLaws={auto:'영주에게 맡김',normal:'보통 영업',early:'조기 마감',duty:'주세 인상',shut:'영업 정지'};
const hotHead=p=>p.charm%5===1||p.trait===1&&p.charm%3===0;
function tapPolicy(v){
 const a=v.ale;
 if(a?.rule&&a.rule!=='auto')return a.rule;
 if(a?.suspended>v.t||v.order<24)return 'shut';
 if(v.order<55||a?.lastFight>v.t-80)return 'early';
 return v.gold<5?'duty':'normal'
}
function aleNotice(v,text){
 const b=v.ale;if(!b)return;
 (b.news??=[]).unshift(text);b.news.length=Math.min(b.news.length,6);
 minute(v.i,'에일집',text,-1,true)
}
function aleCash(v,owner,n){
 const b=v.ale;
 for(let i=0;i<n;i++){
  owner.coins++;b.sales++;
  b.levy=(b.levy??((b.sales-1)%4))+(tapPolicy(v)==='duty'?2:1);
  if(b.levy>=4){owner.coins--;v.gold++;b.tax++;b.levy-=4}
  else if(pubStage(v)<4&&b.sales%2&&b.sales>=3&&(b.reserve||0)<4){
   b.reserve=(b.reserve||0)+1;owner.coins--
  }
 }
}
function settleTab(v,p){
 const d=p.tab;if(!d)return;
 const home=V(d.town),owner=world.v.map(q=>kin(q,d.from)).find(Boolean);
 if(p.coins<d.sum&&!p.soldTool&&d.late){
  const buyer=v.people.find(q=>q!==p&&ageOf(q,v.t)>=18&&q.coins>=5&&able(q));
  if(buyer){buyer.coins-=2;p.coins+=2;p.soldTool=true;noteLife(p,'밀린 술값을 마련하려고 연장을 팔았다.',v.t)}
 }
 const n=Math.min(p.coins,d.sum);p.coins-=n;d.sum-=n;
 if(owner&&home.ale?.owner===d.from)aleCash(home,owner,n);
 else if(owner)owner.coins+=n;
 else home.gold+=n;
 if(!d.sum){
  delete p.tab;noteLife(p,'밀린 술값을 모두 갚았다.',v.t);
  aleNotice(home,p.name+' · 외상 완납')
 }else{
  d.late=(d.late||0)+1;d.due=v.t+40;
  noteLife(p,'술값 독촉을 받았다. 갚을 때까지 출입할 수 없다.',v.t);
  if(d.late===1)aleNotice(home,p.name+' · 술값 연체로 출입 금지')
 }
}
function permitTab(v,p,owner){
 if(p.debt?.late||p.tab&&(p.tab.from!==owner.uid||p.tab.sum>=2||p.tab.due<=v.t||p.tab.late))return false;
 const trust=(owner.friend===p.uid||owner.spouse===p.uid?.45:0)+Math.min(.22,p.renown*.02);
 return burghRoll(v)<.55+trust-(owner.trait===3?.25:0)-(p.debt?.sum?.12:0)
}
function pourAle(v,p,order,owner){
 const a=v.ale;
 if(!a?.mugs||ageOf(p,v.t)<18||p===owner||p.tab?.late||tapPolicy(v)==='shut')return false;
 a.served??=a.sales;
 const guests=v.people.filter(q=>q!==p&&atAlehouse(q,v.t)&&q.errand.kind==='ale'&&q.errand.paid);
 const sponsor=guests.find(q=>q.trait===2&&q.coins>1&&!q.errand.treat);
 if(sponsor&&(!p.coins||burghRoll(v)<.25)){
  sponsor.coins--;sponsor.errand.treat=p.uid;aleCash(v,owner,1);
  order.toast=sponsor.name+' 한턱';noteLife(sponsor,p.name+'에게 한 잔을 샀다.',v.t)
 }else if(p.coins){
  p.coins--;aleCash(v,owner,1)
 }else if(permitTab(v,p,owner)){
  const tab=p.tab??={from:owner.uid,town:v.i,name:owner.name,sum:0,due:v.t+48};
  tab.sum++;order.toast='외상 '+tab.sum+'닢';
  noteLife(p,owner.name+'의 외상 장부에 술값 한 닢을 올렸다.',v.t)
 }else{
  order.refused=true;p.rescue='외상 거절';order.end=v.t+1.4;return false
 }
 if(!order.cups){
  const guests=a.customers??={};
  guests[p.uid]=(guests[p.uid]||0)+1
 }
 a.mugs--;a.served++;
 order.paid=true;order.cups=(order.cups||0)+1;order.poured=v.t;
 p.rescue=order.cups===1?'이야기 나누기':order.cups===2?'술기운이 오름':'만취';
 const other=guests[0];
 if(other&&order.cups===1&&p.rival!==other.uid&&other.rival!==p.uid){
  const familiar=p.friend===other.uid||other.friend===p.uid;
  for(const a of [p,other]){
   const old=kin(v,a.friend);
   if(old&&old.friend===a.uid)old.friend=null
  }
  p.friend=other.uid;other.friend=p.uid;calm(v,1);
  if(familiar&&!p.spouse&&!other.spouse&&!p.crush&&!other.crush&&p.sex!==other.sex&&
    !related(p,other)&&Math.abs(ageOf(p,v.t)-ageOf(other,v.t))<=17&&burghRoll(v)<.23){
   p.crush=other.uid;other.crush=p.uid;other.since=p.since=v.t;
   for(const q of [p,other])noteLife(q,'에일집에서 이야기를 나누다 서로에게 마음이 갔다.',v.t);
   aleNotice(v,p.name+' · '+other.name+' 서로의 마음을 확인했다.')
  }
 }
 const cap=p.trait===3?1:wayOfLife(p)==='한량'||hotHead(p)?4:3;
 const next=wayOfLife(p)==='한량'?.94:hotHead(p)?.85:p.trait===2?.78:.49;
 order.next=order.cups<cap&&burghRoll(v)<next?v.t+1.84:null;
 if(order.cups>=2&&other&&!a.fight&&v.t>=(a.cool||0)){
  const rival=other.uid===p.rival||other.rival===p.uid;
  const odds=(rival?.74:hotHead(p)?.37:.035)+(v.order<55?.16:0);
  if(burghRoll(v)<odds)aleFight(v,p,other)
 }
 return true
}
function aleFight(v,p,q){
 const b=v.ale,t=v.t;
 b.fights=(b.fights||0)+1;b.lastFight=t;b.cool=t+58;
 const f=b.fight={start:t,until:t+4.8,first:p.uid,second:q.uid};
 p.rival=q.uid;q.rival=p.uid;
 p.rescue='술에 취해 시비';q.rescue='술집에서 다툼';
 for(const r of [p,q])r.errand.next=null;
 calm(v,-3);aleNotice(v,p.name+' · '+q.name+' 술자리에서 다툼이 났다.');
 const guard=v.people.filter(g=>able(g)&&g.job===8&&ageOf(g,t)>=18).sort((a,b)=>dist([a.x,a.y],[p.x,p.y])-dist([b.x,b.y],[p.x,p.y]))[0];
 if(guard&&cellCount(v)<gaolBeds(v)&&sendErrand(v,guard,'peace')){
  f.guard=guard.uid;f.until=Math.max(f.until,guard.errand.at+1.1);guard.errand.end=f.until+1
 }
}
function settleFight(v){
 const b=v.ale,f=b?.fight;if(!f)return;
 const p=kin(v,f.first),q=kin(v,f.second),g=kin(v,f.guard);
 if(v.alarm||v.raid||v.hunger||!p?.errand||!q?.errand||!pubUsable(v)){
  if(g?.errand?.kind==='peace')endErrand(v,g);
  delete b.fight;return
 }
 if(v.t<f.until)return;
 delete b.fight;
 for(const person of [p,q]){
  noteLife(person,'술자리에서 다툼이 벌어졌다.',v.t);
  person.errand.end=v.t;person.errand.next=null
 }
 p.barred=v.t+80;
 if((b.fights%3)===0)b.suspended=v.t+48;
 if(g?.errand?.kind==='peace'&&g.errand.at<=v.t&&cellCount(v)<gaolBeds(v)){
  const e=bookLocal(v,v.i,'affray',p.name,'에일집 난동',[p.x,p.y],{uid:p.uid,proof:true});
  e.bailiff=g.uid;delete g.errand;g.rescue='난동 당사자 호송';
  delete p.errand;p.custody=e.id;p.rescue='구금 중';p.phase=0;p.job=9;p.path=[];
  aleNotice(v,p.name+' · 경비가 연행해 심리를 기다린다.')
 }else{
  if(g?.errand?.kind==='peace')endErrand(v,g);
  aleNotice(v,p.name+' · 이웃이 말리고 당분간 출입을 막았다.')
 }
}
function aleWalkHome(v,p,a){
 const t=v.t,route=footway(estates[v.i],[p.x,p.y],doorOf(v,p)),n=a.cups||0;
 a.back=true;a.route=route;a.start=t;a.at=t+Math.max(.65,route.total/((n>=3?42:n===2?58:73)*paceOf(p)));
 p.rescue=n>=2?'비틀거리며 귀가':'에일집에서 귀가';
 if(n<3)return;
 p.sleepIn=t-dayTime(t)+44;p.headache=p.sleepIn+12;
 noteLife(p,'과음으로 다음 날 아침까지 늦잠을 잤다.',t);
 const helper=v.people.find(q=>q!==p&&atAlehouse(q,t)&&q.errand.kind==='ale'&&q.trait===0&&q.errand.cups<=1);
 if(helper){
  a.guide=helper.uid;p.rescue='부축받아 귀가';
  const h=helper.errand;
  Object.assign(h,{back:true,guideFor:p.uid,start:t,at:a.at,route});
  helper.rescue=p.name+' 부축'
 }else if(n===4||burghRoll(v)<.42){
  a.sit=t+(a.at-t)*.49;a.rest=2.1
 }
}
function pubReturn(v,p,a){
 const t=v.t;
 if(a.sit){
  const q=limit(t-a.sit,0,a.rest);setFoot(p,tread(a.route,(t-a.start-q)/(a.at-a.start)));
  if(t>=a.sit)p.rescue=t<a.sit+a.rest?'길가에서 쉬는 중':'비틀거리며 귀가'
 }
 if(t<a.at+(a.rest||0))return;
 if(a.guideFor){
  const route=footway(estates[v.i],[p.x,p.y],doorOf(v,p));
  delete a.guideFor;Object.assign(a,{route,start:t,at:t+Math.max(.5,route.total/73)});p.rescue='친구를 데려다주고 귀가';return
 }
 delete p.errand;delete p.rescue;p.job=15;p.phase=1;p.path=[];p.homeSince=t;p.aim=[p.x,p.y]
}
