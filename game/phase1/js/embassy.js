// A route is saved at departure. The map follows the same ordered road ids.
function borderRoad(a,b,enemy=-1){
 const queue=[{route:[a],roads:[]}],seen=new Set([a]);
 for(const leg of queue){
  const i=leg.route.at(-1);
  if(i===b)return leg;
  for(const r of world.roads){
   if(!involved(r,i)||r.closed)continue;
   const next=partner(r,i);
   if(seen.has(next)||next===enemy||next!==b&&(V(next).occupation||V(next).rising||ruins.has(V(next))))continue;
   seen.add(next);queue.push({route:[...leg.route,next],roads:[...leg.roads,r.id]})
  }
 }
 return null
}
function envoyRoad(a,b,enemy,at,pace){
 const path=borderRoad(a,b,enemy);if(!path||!path.roads.length)return;
 return {...path,a,b,at,end:at+path.roads.length*pace}
}
const oppositeRoad=(trip,t,pace)=>({a:trip.b,b:trip.a,at:t,end:t+pace*trip.roads.length,route:trip.route.slice().reverse(),roads:trip.roads.slice().reverse()});
function peers(i,enemy,extra=[]){
 const lord=leader(i),rival=leader(enemy);
 return world.v.filter(v=>v.i!==i&&v.i!==enemy&&leader(v.i).seat===v.i&&leader(v.i)!==lord&&leader(v.i)!==rival)
 .map(v=>{
  const h=leader(v.i),pact=treaty(lord.id,h.id);
  const ally=extra.includes(v.i)||pact&&bonded(pact)||SIM.top(st,h)===SIM.top(st,lord);
  const liking=h.op[lord.id]||0;
  return {i:v.i,house:h.house,ally:!!ally,liking,score:liking+Number(!!ally)*120}
 }).sort((x,y)=>y.score-x.score)
}
function embassyNote(v,msg,other=-1,kind='구원 교섭'){
 minute(v.i,kind,msg,other,true)
}
function decision(q,values){
 const votes=values.map(x=>x>=0),seats=q.seats.slice();
 return {votes,seats,yes:seats.reduce((sum,n,i)=>sum+(votes[i]?n:0),0)}
}
function voteText(i,b){
 return b.votes.map((ok,j)=>estatesOfPower[i][j]+' '+b.seats[j]+'석 '+(ok?'찬성':'반대')).join(' · ')
}
function meddle(home,enemy,ballot,caseFile){
 const link=sourceLink(enemy,home);
 if(!link)return;
 const v=V(home),q=v.council;
 const caught=activeLaw(v,'court')||watchStrength(v)>=5||reportAt(home,enemy)&&watchStrength(v)>=3;
 const name=estatesOfPower[home][link.party];
 if(caught){
  q.links=q.links.filter(o=>o!==link);
  q.alarm=st.t+8;
  caseFile.spy=name+' 내통 적발 · 밀서 회수';
  arrestContact(v,link);
  tally('unmasked')
 }else{
  if(ballot.votes[link.party])ballot.yes-=ballot.seats[link.party];
  ballot.votes[link.party]=false;
  caseFile.spy=name+' 내통 · 반대표와 진군로 유출';
  caseFile.leak=true;tally('leaks')
 }
 minute(home,'내통',caseFile.spy,enemy,true)
}
function callForHelp(z,t){
 const v=V(z.b),war=liveWar(z.id);
 const candidates=peers(z.b,z.a,(war?.dl||[]).map(id=>st.lords[id].seat))
  .filter(x=>supportPartner(x,z));
 const q=v.council,f=z.field;
 const power=atVillage(z.b,defense);
 if(!candidates.length||z.size+2*f.hits<power&&z.n<=nArmy(v)&&v.food>=count(v)&&f.hits<2)return;
 const need=Math.max(1,z.size-power+2*f.hits),price=Math.min(12,4+Math.ceil(need/3));
 const h=z.appeal={war:z.id,home:z.b,enemy:z.a,house:leader(z.b).house,opponent:leader(z.a).house,
  candidates,at:t,offer:price,next:0,stage:'council',due:t+1.8,reason:'원군 요청 심의',answers:[]};
 const b=h.ballot=decision(q,[need+4-q.anger[0]/10, v.gold+need-price*1.5-q.anger[1]/8,need+8-q.anger[2]/10]);
 meddle(z.b,z.a,b,h);
 embassyNote(v,'지원 요청 '+b.yes+'/9석 · '+voteText(z.b,b));
 tally('appeals')
}
function closeAppeal(h,text){
 reliefSettle(h);releaseSupport(h);
 h.stage='done';h.reason=text;h.closed=clock();delete h.trip;
 V(h.home).lastAppeal=h;
 embassyNote(V(h.home),text,h.host??-1)
}
function sendLetter(z,h,t){
 const pick=h.candidates[h.next++];
 if(!pick||z.end-t<9)return closeAppeal(h,'협상 종료 · 출병 가능한 동맹이 없어요.');
 h.neutral=!pick.ally;h.host=pick.i;h.hostHouse=pick.house;
 h.trip=envoyRoad(h.home,h.host,h.enemy,t,2.3);
 if(!h.trip)return sendLetter(z,h,t);
 if(!appointCourier(h))return closeAppeal(h,'사절을 보낼 수 없어 구원 요청을 중단했다.');
 h.stage='letter';h.due=h.trip.end;h.reason='밀사 출발 · 전후 금화 '+h.offer+'닢 약속';
 embassyNote(V(h.home),villages[h.host]+'에 밀사를 보냈다. 전후 금화 '+h.offer+'닢을 제안했다.',h.host)
}
function weighRequest(h,z){
 const {host:i,home,enemy}=h,v=V(i),m=leader(i),friend=leader(home),foe=leader(enemy),q=v.council;
 const power=SIM.force(st,m),threat=SIM.est(st,m,foe);
 const risk=Math.min(36,Math.round(13*threat/Math.max(1,power)))+Math.max(0,Math.round((m.op[foe.id]||0)/5));
 const interest=commonInterest57(i,enemy,home);
 const trust=Math.round((m.op[friend.id]||0)*.38)+m.v.sin*2+interest;
 const stores=v.food-count(v),burden=stores<5?12:stores<12?5:0;
 const w=liveWar(z.id),side=w?SIM.warSide(st,w,sovereign(i)):0;
 const cost=side===1?'공격군에 참전 중':h.neutral?'비밀 지원만 검토':!freeSupport(v)||!side&&SIM.atWar(st,sovereign(i))?'자국 방어 중':v.food<5||v.gold<2?'군량이나 군비 부족':
  SIM.allied(st,sovereign(i).id,sovereign(enemy).id)?'공격국과 동맹':SIM.truce(st,sovereign(i).id,sovereign(enemy).id)?'공격국과 휴전 중':
  z.end-clock()<h.trip.roads.length*3.2+2?'제때 도착할 수 없음':'';
 const base=trust+h.offer*2-risk-burden;
 const ballot=decision(q,[base+3-q.anger[0]/7,base+h.offer-6-q.anger[1]/6,base+q.drill+4-q.anger[2]/6]);
 const reply={i,risk,trust,interest,stores,offer:h.offer,ballot,cost,t:clock()};
 chooseCargo(h,z,reply);
 meddle(i,enemy,reply.ballot,reply);
 const yes=reply.ballot.yes>=5&&!reply.cost;
 reply.result=yes?'수락':reply.cost||reply.kind||h.counter||base< -13||reply.leak?'거절':'증액 요구';
 reply.detail=reply.cost||(interest?'세력 견제 +'+interest+' · ':'')+(reply.motive?reply.motive+' · ':'')+'보복 위험 '+risk+' · 신뢰 '+trust+' · 여유 식량 '+stores+' · '+reply.ballot.yes+'/9석';
 return reply
}
function hiredUnit(i,uid,attack,j,pt,kind,t,health=16){
 health+=combatBonus(kin(V(i),uid),t);
 return {uid,i,attack,j,special:kind,armour:kind==='rebel'?0:1,max:health,hp:health,
  pt,prev:pt,stand:pt,goal:pt,enter:t,next:t+.7,face:attack?-1:1,mounted:false,ranged:false}
}
function joinRelief(z,h,t){
 const d=estates[z.b],l=z.line;
 const count=Math.min(h.roster?.length||0,h.leak?1:h.troops);
 for(let j=0;j<count;j++){
  const u=hiredUnit(h.host,h.roster[j],false,6+j,formationSite(d,dist(d.gate,d.exit)-12,17*j),'relief',t,19);
  const member=kin(V(h.host),u.uid);
  if(member)noteLife(member,villages[z.b]+' 수비대에 합류했다.',t);
  u.stand=formationSite(d,75,35-j*22);u.goal=formationSite(d,41,22-j*29);
  if(z.inner){
   u.through=true;u.phase='inner';u.goal=offset(z.inner.rally,j*19,15);
   marchPath(d,u,front(d,-29,j*11),92,t);l.units.push(u);continue
  }
  u.phase='flank';marchPath(d,u,u.stand,91,t);l.units.push(u)
 }
 z.extra+=count;
 if(V(z.b).raid)V(z.b).raid.extra=z.extra;
 sendHome(h.ambusher);delete h.ambusher;
 h.stage='joined';h.joined=t;delete h.trip;
 h.reason=villages[h.host]+' 구원군 '+count+'명 도착'+(h.leak?' · 내통으로 매복 피해':'');
 embassyNote(V(h.home),h.reason,h.host);
 tally('reinforced')
}
function appealTick(z){
 const t=clock(),f=z.field;
 if(!f?.wall||!z.line||z.end<=t)return;
 if(!z.appeal&&!f.breach&&t>=f.start+.5&&Number.isInteger(t))callForHelp(z,t);
 const h=z.appeal;
 if(!h)return;
 if(h.enlisted==null&&['march','joined'].includes(h.stage)&&leader(h.host).house===h.hostHouse)enlistAid(z,h);
 if(h.stage==='delivered'&&t>=h.lift+5.7)releaseSupport(h);
 if(['done','joined','delivered'].includes(h.stage))return;
 if(h.stage==='cargo'||h.stage==='lift'){
  if(leader(h.host).house!==h.hostHouse||leader(h.home).house!==h.house||leader(h.enemy).house!==h.opponent){
   restoreCargo(h);releaseSupport(h);h.stage='done';delete h.trip;return
  }
  return supplyTick(z,h,t)
 }
 if(h.trip?.ambush&&t>=h.trip.ambush&&!h.intercepted){
  h.ambusher=volunteers(V(h.enemy),1,'intercept',h.home)[0];
  h.intercepted=true;h.reason='진군로가 새어 구원군이 매복에 걸렸어요.';
  embassyNote(V(h.home),h.reason,h.host)
 }
 if(t<h.due)return;
 if(h.stage==='council'){
  if(h.ballot.yes<5)return closeAppeal(h,'평의회가 출병 요청을 부결했다. 찬성 '+h.ballot.yes+'/9석');
  return sendLetter(z,h,t)
 }
 const i=h.host,v=V(i);
 if(leader(i).house!==h.hostHouse||leader(h.home).house!==h.house||leader(h.enemy).house!==h.opponent)return closeAppeal(h,'통치 가문이 바뀌어 교섭을 중단했다.');
 if(h.stage==='letter'||h.stage==='counter'){
  const r=weighRequest(h,z);h.answers.push(r);
  h.reason=villages[i]+' '+r.result+' · '+r.detail;
  minute(i,'구원 교섭',villages[h.home]+' 지원 '+r.result+' · '+r.detail,h.home,!r.kind);
  if(r.result==='거절'){
   tally('refused');h.stage='retry';h.due=t+1.6;delete h.trip;return
  }
  if(r.result==='증액 요구'){
   h.counter=true;h.stage='counter';h.due=t+2.6;h.offer+=4;
   if(V(h.home).gold+count(V(h.home))<h.offer){
    h.stage='retry';h.reason='요구한 금화 '+h.offer+'닢을 마련하지 못했어요.'
   }
   return
  }
  return postAid(h,z,r,t)
 }
 if(h.stage==='retry'){sendHome(h.messenger);delete h.messenger;delete h.counter;h.offer=h.answers[0].offer;return sendLetter(z,h,t)}
 if(h.stage==='march')joinRelief(z,h,t)
}
function settleAppeal(z){
 const h=z.appeal;if(!h)return;
 const v=V(h.home);
 releaseSupport(h);endIntervention(z);reliefSettle(h,z);
 if((h.joined||h.delivered)&&!h.promised){
  h.promised=true;
  (world.dues??=[]).push({from:h.home,to:h.host,debtor:h.house,creditor:h.hostHouse,amount:h.offer,due:clock()+24,war:h.war});
  h.reason='지원 완료 · 전후 금화 '+h.offer+'닢 지급 약속'
 }else if(!h.refunded&&h.stage!=='done')h.reason='전투가 끝나 지원을 중단했어요.';
 delete h.trip;h.closed=clock();v.lastAppeal=h
}
function settleDues(t){
 if(!world.dues?.length)return;
 world.dues=world.dues.filter(d=>{
  if(t<d.due)return true;
  const a=V(d.from),b=V(d.to),debtor=leader(d.from),creditor=leader(d.to);
  const valid=debtor.house===d.debtor&&creditor.house===d.creditor;
  const n=valid?Math.min(d.amount,a.gold):0;
  a.gold-=n;b.gold+=n;
  if(valid&&n===d.amount)SIM.like(creditor,debtor.id,15);
  else if(valid)SIM.grudge(st,creditor,debtor.id,22,'지원 약속을 지키지 않았다');
  const text=valid?'구원 대가 '+d.amount+'닢 중 '+n+'닢 지급 · '+(n===d.amount?'신뢰 상승':'약속 불이행으로 관계 악화'):'가문 교체로 금화 지급 약속이 무산됐다.';
  if(a.lastAppeal?.war===d.war)a.lastAppeal.payment=text;
  embassyNote(a,text,b.i,'전후 약속');return false
 })
}
