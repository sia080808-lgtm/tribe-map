// Political parties decide. The observer may see a hidden shipment without
// telling the enemy. Every consequence is applied on a simulation tick.
const supportTitle={food:'식량',gold:'군자금',army:'정규군'};
function sovereign(i){return SIM.top(st,leader(i))}
function freeSupport(v){
 return !conflict(v.i)&&!v.rising&&!v.occupation&&!sealed(v)&&!ruins.has(v)&&
  !world.roads.some(r=>r.war?.appeal?.host===v.i&&['march','cargo','lift','joined'].includes(r.war.appeal.stage))
}
function supportPartner(x,z){
 if(!borderRoad(z.b,x.i,z.a))return false;
 const a=sovereign(z.a),b=sovereign(z.b),c=sovereign(x.i);
 if(a===c||SIM.hostile(st,c.id,b.id))return false;
 // Even a sympathetic neutral can quietly supply provisions. It cannot
 // dispatch regular troops unless bound to the defender.
 const interest=commonInterest57(x.i,z.a,z.b);
 return x.ally||x.liking+interest>=8&&x.liking+interest>(c.op[a.id]||0)&&!SIM.atWar(st,c)&&!SIM.allied(st,c.id,a.id)
}
function chooseCargo(h,z,r){
 const i=h.host,m=sovereign(i),a=sovereign(h.enemy),v=V(i),home=V(h.home),war=liveWar(z.id);
 if(!war||!freeSupport(v)||SIM.atWar(st,m)||SIM.warSide(st,war,m)||SIM.allied(st,m.id,a.id)||
    SIM.hostile(st,m.id,sovereign(h.home).id)||r.trust<1)return;
 const hungry=home.food<count(home)*1.5||home.alarm?.short>0;
 const poor=home.gold<7;
 const reluctant=h.neutral||r.risk>=r.trust+h.offer||SIM.truce(st,m.id,a.id)||v.food<count(v)+5;
 if(!reluctant&&!hungry&&!poor)return;
 const grain=Math.min(12,Math.floor(v.food-count(v)*1.4));
 const money=Math.min(9,Math.floor(v.gold-5));
 const kind=grain>=5&&(hungry||!poor&&money<4)?'food':money>=4?'gold':grain>=5?'food':'';
 if(!kind||z.end-clock()<h.trip.roads.length*5+4.6)return;
 const amount=kind==='food'?grain:money;
 const q=v.council,base=r.trust+h.offer-Math.ceil(r.risk*.42);
 const b=decision(q,[base+(hungry?7:0)-q.anger[0]/6,base-amount/2-q.anger[1]/7,base+(reluctant?6:0)-q.anger[2]/7]);
 r.kind=kind;r.amount=amount;r.ballot=b;r.cost='';
 r.motive=hungry&&kind==='food'?'피난민 식량 부족':poor&&kind==='gold'?'수비 자금 부족':h.neutral?'우호 영지의 비밀 지원':'공개 참전 부담'
}
function postAid(h,z,r,t){
 const v=V(h.host),w=liveWar(z.id),ally=sovereign(h.host);
 sendHome(h.messenger);delete h.messenger;
 h.kind=r.kind||'army';h.leak=!!(h.leak||r.leak);h.sent=t;
 if(h.kind!=='army'){
  h.carrier=volunteers(v,1,'supply',h.home)[0];
  if(!h.carrier)return closeAppeal(h,'보급품을 옮길 주민이 없어 지원을 중단했다.');
  h.amount=r.amount;v[h.kind]-=h.amount;
  if(r.interest)guild57(V(h.home)).aid++;
  h.trip=oppositeRoad(h.trip,t,5);h.stage='cargo';h.due=h.trip.end;
  h.inspect=t+(h.due-t)*.58;
  h.reason=supportTitle[h.kind]+' '+h.amount+(h.kind==='gold'?'닢':'포대')+' · 깃발을 내리고 우회로로 출발했어요.';
  minute(v.i,'비밀 지원',villages[h.home]+'에 '+h.reason,h.home,false);
  tally(h.kind==='food'?'grainRuns':'silverRuns');return
 }
 if(!w||SIM.warSide(st,w,ally)===1||SIM.hostile(st,ally.id,st.lords[w.d].id))return closeAppeal(h,'전선이 바뀌어 파병을 중단했다.');
 const big=v.council.drill>=6&&r.trust>=24&&v.food>count(v)+14&&v.gold>=6&&z.size>13;
 const recruits=servicePool(v,'relief').slice(0,big?4:2+Number(v.council.drill>=5));
 if(!recruits.length)return closeAppeal(h,'파병할 수 있는 주민이 없어 출병을 중단했다.');
 h.roster=recruits.map(p=>enlistResident(v,p,'relief',h.home,'원군'));
 h.troops=h.roster.length;
 const grain=big?9:5,gold=big?4:2;
 v.food-=grain;v.gold-=gold;
 if(r.interest)guild57(V(h.home)).aid++;
 h.trip=oppositeRoad(h.trip,t,3.2);h.due=h.trip.end+(h.leak?3:0);
 if(h.leak){h.trip.ambush=h.trip.end-1.5;h.trip.end=h.due}
 h.stage='march';h.reason='정규군 '+h.troops+'명 파병 · '+villages[z.a]+' 측과 교전'+(h.leak?' · 진군로 유출':'');
 enlistAid(z,h);
 SIM.like(leader(h.home),leader(h.host).id,8);
 tally('sentAid')
}
function enlistAid(z,h){
 const w=liveWar(z.id);if(!w||h.enlisted!=null)return;
 const ally=sovereign(h.host);
 if(SIM.warSide(st,w,ally)===1)return;
 if(!SIM.warSide(st,w,ally))w.dl.push(ally.id);
 h.enlisted=st.t;h.kind='army';
 h.priorAway=ally.awayUntil||0;
 ally.awayUntil=Math.max(ally.awayUntil||0,st.t+Math.max(1,Math.ceil((z.end-clock())/8)));
 const embargo=treaty(w.a,ally.id);if(embargo)embargo.pact=false;
 minute(h.host,'참전',villages[h.home]+' 수비에 정규군 '+h.troops+'명 파병 · '+villages[z.a]+' 측과 교전 개시',z.a,true);
 updateDiplomacy(new Set(),refreshLimits());
 recordIntervention(z,h,h.troops===4?31:18);
 tally('belligerents')
}
function examineConvoy(z,h){
 const v=V(h.host),enemy=V(h.enemy),a=sovereign(h.enemy),m=sovereign(h.host);
 const exposure=limit(18+7*h.trip.roads.length+watchStrength(enemy)*4+Number(!!reportAt(h.enemy,h.host))*24-
  Math.floor(watchStrength(v)*3)-(darkAt(clock())?14:0),5,88);
 h.exposure=exposure;h.checked=true;
 h.exposed=h.leak||!!sourceLink(h.enemy,h.host)||rollCourt()*100<exposure;
 if(!h.exposed){h.reason='검문을 피해 '+villages[h.home]+' 성벽에 접근해요.';return}
 h.observer=volunteers(enemy,1,'lookout',h.home)[0];
 h.reason='짐을 들켰어요. '+villages[h.enemy]+' 측이 '+villages[h.host]+'에 항의했어요.';
 minute(h.enemy,'외교 항의',villages[h.host]+'의 '+supportTitle[h.kind]+' 밀송을 확인했다.',h.host,true);
 recordIntervention(z,h,h.kind==='gold'?17:10);tally('uncovered');
 if(h.kind==='gold'){
  const tr=SIM.tr(st,a.id,m.id);
  if(!tr.embargo||tr.aidUntil){
   tr.embargo=true;tr.embargoBy=a.id;tr.aidAuthor=a.id;tr.aidUntil=st.t+18;tr.pact=false;
   h.ban=tr.aidUntil;minute(h.enemy,'교역 금지',villages[h.host]+'의 군자금 지원에 항의해 18개월간 교역을 끊었다.',h.host,true);
   updateDiplomacy(new Set(),refreshLimits())
  }
 }
}
function winchPlace(d){
 // Choose a real section of the curtain wall to the side of the gate.
 const [x,y]=d.out;
 let best,score=Infinity;
 for(const [a,b,u,v] of d.segments)for(const k of [.25,.5,.75]){
  const p=[a+(u-a)*k,b+(v-b)*k],dx=p[0]-d.gate[0],dy=p[1]-d.gate[1];
  if(Math.abs(dx*y-dy*x)<84)continue;
  const cost=Math.abs(Math.hypot(dx,dy)-145)+Math.abs(dx*x+dy*y);
  if(cost<score){score=cost;best=p}
 }
 return best||front(d,0,109)
}
function supplyTick(z,h,t){
 if(!h.checked&&t>=h.inspect)examineConvoy(z,h);
 if(t<h.due)return;
 if(h.stage==='cargo'){
  sendHome(h.observer);delete h.observer;
  h.handler=volunteers(V(h.home),1,'winch',h.home,true)[0];
  h.stage='lift';delete h.trip;h.drop=winchPlace(estates[z.b]);h.lift=t;h.due=t+4.2;
  h.reason='성벽 위에서 밧줄로 '+(h.kind==='food'?'곡식 포대를':'금화 궤짝을')+' 끌어올려요.';return
 }
 const v=V(h.home);
 const porter=enlisted(h.carrier);
 if(porter)noteLife(porter,villages[h.home]+'에 '+supportTitle[h.kind]+' 지원 물자를 전달했다.',t);
 v[h.kind]+=h.amount;h.delivered=t;h.stage='delivered';
 h.reason=supportTitle[h.kind]+' '+h.amount+(h.kind==='gold'?'닢':'포대')+' 인수 · '+(h.exposed?'지원국 발각':'비밀 유지');
 SIM.like(leader(h.home),leader(h.host).id,5);
 minute(h.home,'물자 인수',villages[h.host]+'에서 보낸 '+h.reason,h.host,h.exposed);
 tally('supplied')
}
function restoreCargo(h){
 if(!h.amount||h.delivered||h.refunded)return;
 h.refunded=clock();
 if(leader(h.host).house===h.hostHouse){
  V(h.host)[h.kind]+=h.amount;h.reason='운송 중 교섭이 끝나 짐을 회수했어요.'
 }else h.reason='운송 도중 지원 가문이 무너져 짐을 잃었어요.';
 minute(h.home,'운송 중단',h.reason,h.host,false)
}
// Ordinary diplomatic grudges fade quickly. Here the aggrieved dynasty
// remembers a specific intervention, even after an ordinary peace treaty.
function recordIntervention(z,h,points){
 const a=sovereign(z.a),b=sovereign(h.host);
 if(a===b)return;
 const list=world.wrongs??=[];
 let x=list.find(q=>!q.closed&&!q.war&&q.by===a.house&&q.against===b.house);
 if(!x){
  x={id:z.id,by:a.house,against:b.house,a:a.seat,b:b.seat,at:st.t,score:0,count:0};
  list.unshift(x)
 }
 x.source=z.id;x.home=h.home;x.kind=h.kind;x.last=st.t;x.count++;
 x.score=Math.min(90,x.score+points);x.peak=Math.max(x.peak||0,SIM.force(st,b));
 x.until=st.t+60+x.score*2;x.ready=st.t+9;
 x.reason='전쟁이 끝나기를 기다림';
 h.offence=x.id;
 SIM.grudge(st,a,b.id,points,villages[h.host]+'의 '+supportTitle[h.kind]+' 지원');
 tally('remembered')
}
function endIntervention(z){
 const h=z.appeal;if(!h)return;
 restoreCargo(h);
 if(h.enlisted==null)return;
 const host=sovereign(h.host);
 if(host.house===h.hostHouse&&host.awayUntil<=st.t+Math.ceil(Math.max(0,z.end-clock())/8)+1)host.awayUntil=Math.max(st.t,h.priorAway||0);
 const x=world.wrongs?.find(q=>q.id===h.offence);
 if(!x||x.source!==z.id)return;
 x.ready=st.t+6;x.reason='병력과 군량 회복 중';
 const live=z.line?.units.filter(u=>u.special==='relief'&&u.hp>0)||[];
 // Attribute a decisive defence only when the same line fails without aid.
 if(z.held&&live.length){
  const line={...z.line,units:z.line.units.filter(u=>u.special!=='relief')};
  const base=atVillage(z.b,defense)-live.length;
  if(!lineHolds({...z,line},base)){
   x.decisive=true;x.score=Math.min(100,x.score+28);x.until=st.t+192;
   SIM.grudge(st,sovereign(z.a),host.id,28,'원군이 성을 지켜냈다');
   minute(z.a,'원한',villages[h.host]+'의 참전으로 성을 놓쳤다. 가문이 이 일을 기억한다.',h.host,true);
   tally('decisive')
  }
 }
}
function vendettaReason(x,a,b){
 const v=V(a.seat),target=V(b.seat);
 if(st.t<x.ready||liveWar(x.source))return '전쟁과 재정비가 끝나기를 기다림';
 if(SIM.truce(st,a.id,b.id)||SIM.allied(st,a.id,b.id))return '휴전 또는 동맹 유지 중';
 if(a.regent||a.wex>35||SIM.atWar(st,a)||busyTown(v)||st.t<(a.cd.war||0))return '자국의 전쟁과 내정이 우선';
 if(v.food<count(v)+nArmy(v)||v.gold<4||freePeople(v).length<3||v.order<35)return '병력과 군량 회복 중';
 const path=SIM.path(st,a,a.seat,b.seat);
 if(!path?.length||path.slice(0,-1).some(i=>ruins.has(V(i))||sealed(V(i))))return '진군로가 막힘';
 const war=conflict(b.seat)?.war;
 if(target.rising||target.occupation||ruins.has(target)||war?.b===b.seat)return '목표 영지에서 교전 중';
 const away=SIM.away(st,b)||!!war;
 const hunger=!!target.hunger||target.food<count(target);
 const low=SIM.force(st,b)<x.peak*.8;
 const breach=!!target.gap;
 const unstable=target.order<40||b.regent||b.wex>=25;
 const signs=[away&&'타국 원정',hunger&&'식량난',low&&'전력 감소',breach&&'성문 파손',unstable&&'내정 불안'].filter(Boolean);
 if(!signs.length)return '상대의 전력이 건재함';
 if(war&&war.end-clock()>36)return '적의 원정이 길어져 출병 시점을 조율 중';
 const allies=st.lords.filter(l=>l.alive&&l!==a&&l!==b&&l.liege==null&&SIM.allied(st,b.id,l.id)&&!SIM.atWar(st,l));
 const estimate=reportAt(v.i,target.i)?SIM.force(st,b):SIM.est(st,a,b);
 const danger=estimate*Math.max(.42,1-.25*Number(away)-.18*Number(hunger)-.15*Number(unstable)-.16*Number(breach))+
  allies.reduce((sum,l)=>sum+.18*SIM.est(st,a,l),0)+Math.min(4,atVillage(target.i,()=>defense(null))*.22);
 x.odds=Math.round(100*SIM.force(st,a)/Math.max(1,danger));
 x.window=signs.join(' · ');
 if(x.odds<121-Math.min(32,Math.floor(x.score*.55))-a.v.yong*2)return x.window+' · 적의 연합 전력이 우세함';
 return ''
}
function reckonWrongs(){
 for(const tr of Object.values(st.tr))if(tr.aidUntil&&tr.aidUntil<=st.t){
  if(tr.embargoBy===tr.aidAuthor)tr.embargo=false;
  delete tr.aidUntil;delete tr.aidAuthor
 }
 if(!world.wrongs)return;
 for(const x of world.wrongs){
  if(x.closed)continue;
  if(x.war){
   const w=st.wars.find(w=>w.id===x.war);
   if(w&&!w.over)continue;
   x.closed=st.t;x.reason=w?.over==='att'?'보복군 승리':w?.over==='def'?'수비군 승리':'전쟁 종료';
   minute(x.a,'보복전',villages[x.b]+' 원정 종료 · '+x.reason,x.b,true);continue
  }
  const find=(house,i)=>sovereign(i).house===house?sovereign(i):st.lords.find(l=>l.alive&&l.house===house&&l.liege==null);
  const a=find(x.by,x.a),b=find(x.against,x.b);
  if(st.t>=x.until||!a||!b||a===b){
   x.closed=st.t;x.reason=st.t>=x.until?'원한이 잦아듦':'통치 가문 변경';continue
  }
  x.a=a.seat;x.b=b.seat;
  x.reason=vendettaReason(x,a,b);
  if(x.reason)continue;
  const cb=villages[x.home]+'에 '+supportTitle[x.kind]+' 지원 · '+x.window;
  const w=SIM.declare(st,a,b,'subjugate',b.seat,cb);
  if(!w)continue;
  x.war=w.id;x.started=st.t;x.reason='보복 원정 · '+x.window;
  w.reprisal=x.id;a.cd.war=st.t+30;
  minute(a.seat,'보복전',villages[x.home]+'에 '+supportTitle[x.kind]+' 지원을 보낸 '+villages[b.seat]+'에 보복한다. 출병 사유 · '+x.window,b.seat,true);
  tally('reprisals')
 }
 world.wrongs=world.wrongs.filter(x=>!x.closed||st.t-x.closed<36)
}
