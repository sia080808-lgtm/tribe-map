// Keep the pre-conquest family and allies. SIM may retire the old lord,
// discard their treaties or reuse their seat for a puppet during settlement.
function oldCourt(z){
 const l=leader(z.b);
 return {house:l.house,id:l.id,nm:l.nm,title:SIM.nm(l),cul:l.cul,arm:armsOf(z.b),age:l.age,faith:l.faith,
  gen:l.gen,heir:l.heir?JSON.parse(JSON.stringify(l.heir)):null,virt:{...l.v},seat:l.seat,
  friends:peers(z.b,z.a,(liveWar(z.id)?.dl||[]).map(x=>st.lords[x].seat))}
}
function borderNote(v,kind,msg,other=-1){
 const f=v.marchland;
 if(f){f.news=msg;f.notice=clock()}
 minute(v.i,kind,msg,other,true)
}
function prepareProvince(z,old){
 const v=V(z.b),l=leader(z.b),p=st.prov[z.b];
 if(l.house===old.house||ruins.has(v))return;
 const prior=v.marchland?.exile;
 if(v.marchland)dismissAll(v.marchland.posts);
 const keep=old.seat!==v.i||st.lords.some(x=>x.alive&&x.house===old.house&&x.seat!==v.i);
 if(!keep||prior?.house===l.house)detachCourt(prior);
 endParade(v);
 const occupier=SIM.top(st,l),home=z.b,t=clock();
 const g=v.marchland={home,war:z.id,house:l.house,arm:nameOfRuler(occupier),seat:occupier.seat,
  at:t,post:2+Number(!!working(v,'tower'))+Number(v.council.guards>=2),anger:25,next:t+16,cool:t+43,round:0};
 setGarrison(g,g.post);
 g.patrol=footway(estates[home],front(estates[home],-42),estates[home].square);
 borderNote(v,'주둔',villages[g.seat]+' 깃발을 세우고 '+g.post+'명을 배치했다.',z.a);
 // A landholder who still has another seat goes there, not into exile.
 if(keep){
  if(prior&&prior.house!==l.house){g.exile=prior;prior.enemy=z.a}
  return
 }
 // The living party now owns its return. Remove the abstract yearly roll
 // for this family so it cannot also teleport home during the journey.
 st.exiles=st.exiles.filter(x=>x.home!==home||x.house!==old.house);
 const e=g.exile={...old,home,enemy:z.a,stage:'wait',at:t,tries:[],index:0,here:home,ready:t+1,
  guards:2,kin:old.heir?2:1};
 enrolCourt(v,e);
 e.friends=e.friends.filter(x=>x.ally||x.liking>=0);
 if(v.occupation?.lord?.fate==='escape')e.hide=v.occupation.lord.route.nodes.at(-1);
 borderNote(v,'망명',old.title+' 일가가 피신할 곳을 찾는다. 호위병 '+e.guards+'명');
 tally('exiles')
}
function legalHost(g,e,i){
 const l=leader(i);
 return i!==e.home&&l.seat===i&&l.house!==g.house&&SIM.top(st,l).seat!==g.seat&&!ruins.has(V(i))
}
function familyWalk(e,from,to,at,speed){
 e.road=footway(estates[e.here],from,to);
 e.start=at;e.walkEnd=e.until=at+Math.max(1.5,e.road.total/speed)+1.58
}
function seekCourt(v,t){
 const g=v.marchland,e=g.exile,d=estates[e.here];
 while(e.index<e.friends.length){
  const pick=e.friends[e.index++];
  if(!legalHost(g,e,pick.i)||e.here===pick.i||pick.house!==leader(pick.i).house)continue;
  const route=borderRoad(e.here,pick.i,g.seat);if(!route?.roads.length)continue;
  e.candidate=pick;e.stage='leave';
  const start=e.here===v.i?e.hide||offset(d.hall,0,22):offset(d.hall,0,32);
  familyWalk(e,start,d.exit,t,81);
  e.trip={...route,a:e.here,b:pick.i,at:e.until,end:e.until+6*route.roads.length};
  borderNote(v,'망명',e.title+' 일가와 호위병이 '+villages[pick.i]+(pick.ally?' 동맹에':' 영지에')+' 보호를 청하러 떠났다.',pick.i);
  return
 }
 e.stage='camp';e.host=-1;e.ready=t+90;e.start=t;delete e.trip;
 familyWalk(e,e.here===v.i?e.hide||offset(d.hall,0,22):offset(d.hall,0,32),front(d,dist(d.gate,d.exit)*.76),t,79);
 borderNote(v,'망명','피난처를 얻지 못해 변방에서 지지자를 모은다.')
}
function courtVerdict(v,e,t){
 sendHome(e.reception);delete e.reception;
 const g=v.marchland,i=e.here,h=V(i),l=leader(i),foe=leader(g.seat),pick=e.candidate;
 const risk=Math.min(45,Math.round(14*SIM.est(st,l,foe)/Math.max(1,SIM.force(st,l))))+Number(bonded(treaty(l.id,foe.id)||{}))*23;
 const tie=(pick.ally?24:0)+Math.round(pick.liking*.45)+l.v.in*2+commonInterest57(i,g.seat,v.i);
 const shortage=h.food-count(h);
 const hard=!legalHost(g,e,i)||l.house!==pick.house?'통치 가문 교체':sealed(h)||conflict(i)?'전쟁 중':h.food<6||h.gold<2?'식량·금화 부족':'';
 const b=decision(h.council,[tie-risk+Math.min(8,shortage),tie-risk+Math.min(6,h.gold-12),tie-risk+h.council.drill*2-8]);
 const record={i,at:t,ballot:b,risk,tie};
 meddle(i,g.seat,b,record);
 const yes=!hard&&b.yes>=5;
 record.yes=yes;record.reason=hard||'보복 위험 '+risk+' · 우호 '+tie+' · 찬성 '+b.yes+'/9석';
 e.tries.push(record);
 borderNote(v,'망명',villages[i]+' 망명 '+(yes?'수락':'거절')+' · '+record.reason,i);
 tally(yes?'asylum':'turnedAway');
 if(yes){
  h.food-=5;h.gold-=2;e.host=i;e.hostHouse=l.house;e.stage='shelter';e.ready=t+51;
  SIM.grudge(st,foe,l.id,9,'망명 가문을 받아들였다');
  e.start=t;familyWalk(e,offset(estates[i].hall,0,32),offset(estates[i].shrine,0,32),t,66)
 }else{e.stage='denied';e.until=t+3}
}
function diasporaTick(v,g,t){
 const e=g.exile;if(!e||v.rising)return;
 const d=estates[e.here];
 if(e.stage==='wait'){
  if(!v.occupation&&!v.alarm&&t>=e.ready)seekCourt(v,t);return
 }
 if(e.stage==='leave'&&t>=e.until){e.stage='journey';return}
 if(e.stage==='journey'&&t>=e.trip.end){
  e.here=e.trip.b;e.stage='arrive';delete e.trip;
  const dest=estates[e.here];familyWalk(e,dest.exit,offset(dest.hall,0,32),t,76);return
 }
 if(e.stage==='arrive'&&t>=e.until){e.reception=volunteers(V(e.here),1,'envoy',v.i)[0];e.stage='hearing';e.until=t+3.4;return}
 if(e.stage==='hearing'&&t>=e.until){courtVerdict(v,e,t);return}
 if(e.stage==='denied'&&t>=e.until){seekCourt(v,t);return}
 if(e.stage==='shelter'&&(!legalHost(g,e,e.host)||leader(e.host).house!==e.hostHouse)){
  e.stage='denied';e.until=t+1;e.host=-1;
  borderNote(v,'망명','보호해 주던 가문이 바뀌어 다시 길을 떠난다.');return
 }
 if(e.stage==='muster'&&t>=e.until){
  e.stage='returning';e.trip=envoyRoad(e.here,v.i,g.seat,t,5.4);
  if(!e.trip){standDown(e);e.stage='camp';e.ready=t+32;return}
 }
 if(e.stage==='returning'&&t>=e.trip.end&&!busyTown(v)){
  delete e.trip;e.stage='fight';startRising(v,true,t)
 }
}
function busyTown(v){
 return !!(v.occupation||v.alarm||v.incident||v.rising||conflict(v.i)||ruins.has(v))
}
function provinceMonth(v,g,t){
 const p=st.prov[v.i],base=V(g.seat),q=v.council;
 const provision=base.food>=g.post+3&&base.gold>=2;
 setGarrison(g,provision?Math.min(4,g.post+1):Math.max(0,g.post-1));
 if(provision&&g.post){base.food-=g.post;base.gold--;
  const paid=g.posts[Math.floor(t/24)%g.post];enlisted(paid).coins++
 }
 const link=q.links.find(x=>x.until>st.t&&leader(x.a)!==leader(v.i));
 const want=Number(v.food<count(v))+Number(!!v.hunger);
 const anger=Math.round(Math.max(...q.anger)/24);
 const change=4+want*6+anger+Math.round((55-v.order)/7)+Math.floor(p.unrest/12)+
  (link?7:0)+(provision?0:6)-(activeLaw(v,'bread')?7:0)-g.post;
 g.anger=limit(g.anger+change,0,100);g.paid=provision;g.backer=link?.a??-1;
 g.next=t+24
}
function prepareReturn(v,g,e,t){
 const host=e.host>=0?V(e.host):null;
 if(host&&(busyTown(host)||host.food<5||host.gold<3))return false;
 if(e.here!==v.i&&!borderRoad(e.here,v.i,g.seat))return false;
 if(!equipReturn(v,e,2+(host?2:0)+Number(g.anger>72)+Number(!!host&&commonInterest57(host.i,g.seat,v.i)>0&&SIM.realmProv(st,sovereign(g.seat)).length>=3)))return false;
 if(host){host.food-=5;host.gold-=3;SIM.grudge(st,leader(g.seat),leader(e.host).id,18,'탈환군을 지원했다')}
 e.stage='muster';
 const d=estates[e.here];
 familyWalk(e,e.road.nodes.at(-1),d.exit,t,83);
 if(e.here===v.i){e.stage='fight';startRising(v,true,t)}
 borderNote(v,'탈환전',e.title+' 가문이 탈환군 '+e.troops+'명을 모았다.',e.host);return true
}
function borderTick(v,t){
 const g=v.marchland;if(!g)return;
 const ruler=leader(v.i),top=SIM.top(st,ruler);
 if(ruler.house!==g.house&&top.seat===g.seat&&ruler!==top&&ruler.house!==g.exile?.house)g.house=ruler.house;
 if(ruler.house!==g.house||top.seat!==g.seat||ruins.has(v)){
  if(v.rising)endRising(v,false,t,true);
  dismissAll(g.posts);detachCourt(g.exile);delete v.marchland;return
 }
 if(v.rising){tickRising(v,t);return}
 diasporaTick(v,g,t);
 if(t<g.next||v.rising||conflict(v.i)?.war?.b===v.i)return;
 provinceMonth(v,g,t);
 const e=g.exile;
 if(t<g.cool||busyTown(v))return;
 if(e&&['muster','returning','fight'].includes(e.stage))return;
 if(e&&['shelter','camp'].includes(e.stage)&&t>=e.ready&&(g.anger>=40||g.post<=2||t-e.ready>=96)){
  if(prepareReturn(v,g,e,t))return
 }
 if(g.anger>=72)startRising(v,false,t)
}
function startRising(v,restore,t){
 const g=v.marchland,e=g.exile,d=estates[v.i],nav=paths(d);
 const locals=v.people.filter(p=>able(p)&&canEnlist(v,p)&&ageOf(p,t)>=18&&p.job!==7)
  .sort((a,b)=>b.renown-a.renown).slice(0,Math.min(5,Math.floor(g.anger/22)+(restore?0:1)));
 if(!restore&&!locals.length)return;
 const id='district/'+v.i+'/'+g.war+'/'+(++g.round);
 const z=v.rising={id,b:v.i,a:restore?e.host:g.backer,restore,at:t,end:t+27,local:locals.length,
  line:{units:[],shots:[],loss:[0,0],started:t},field:{wall:0,start:t,advance:t,sortie:0,strikes:[],hits:0,engine:'foot'}};
 const troops=z.line.units;
 for(const [j,p] of locals.entries()){
  cancelTask(v,p);p.rescue='주민 봉기';p.job=9;p.phase=0;p.path=[];
  const u=hiredUnit(v.i,p.uid,true,j,[p.x,p.y],'rebel',t,12);
  u.goal=nav.snap(offset(d.square,23,j*17-28));troops.push(u)
 }
 if(restore)for(let j=0;j<e.troops;j++){
  const member=e.army[j];
  const u=hiredUnit(member.i,member.uid,true,j,formationSite(d,dist(d.exit,d.gate)-j*18,0),'return',t,16);
  u.goal=nav.snap(offset(d.square,-29,20*j-42));troops.push(u)
 }
 for(let j=0;j<g.post;j++){
  const pt=tread(g.patrol,((j+.5)/g.post)).slice(0,2);
  const member=g.posts[j];
  const u=hiredUnit(member.i,member.uid,false,j,pt,'post',t,18+Number(g.paid)*2);
  u.goal=nav.snap(offset(d.square,-10,j*22-38));troops.push(u)
 }
 beginAlarm(v,z);
 for(const p of v.people)if(able(p))startFlight(p,t);
 borderNote(v,restore?'탈환전':'주민 봉기',(restore?e.title+' 가문이 돌아왔다. ':'')+'주민 '+locals.length+'명이 주둔군 '+g.post+'명에 맞선다.');
 tally(restore?'restoration':'risings')
}
function tickRising(v,t){
 const z=v.rising;
 tickLine({war:z});
 const total=attack=>z.line.units.filter(u=>u.attack===attack).reduce((n,u)=>n+u.hp,0);
 const a=total(true),b=total(false);
 if(!a||!b||t>=z.end)endRising(v,a>b,t,false)
}
function endRising(v,won,t,cancelled){
 const z=v.rising,g=v.marchland,e=z.restore?g.exile:null;
 liftAlarm(v);delete v.rising;
 if(!cancelled)for(const u of z.line.units)creditDuty(z,u,u.attack===won);
 if(e)standDown(e);
 for(const u of z.line.units)if(u.special==='rebel'&&u.hp){
  const p=kin(v,u.uid);if(!p)continue;
  setFoot(p,[...u.pt,u.face]);
  noteLife(p,won?'봉기에 참여해 주둔군을 몰아냈다.':'주둔군과 싸운 뒤 돌아왔다.',t);
  releaseCrew(v,p)
 }
 if(cancelled)return;
 const prior=leader(v.i);
 if(won){
  // Use the engine's ownership and succession APIs, not a second owner flag.
  const p=st.prov[v.i];
  const l=SIM.addLord(st,e?e.cul:p.cul,v.i,{house:e?e.house:undefined,legit:e?66:52,like:e?e.virt:prior.v,tre:v.gold*10});
  if(e){
   l.v={...e.virt};l.nm=e.nm;l.gen=e.gen;l.age=e.age+Math.floor((t-e.at)/96);l.heir=e.heir;if(l.heir)l.heir.age+=Math.floor((t-e.at)/96);l.faith=e.faith;
   st.exiles=st.exiles.filter(x=>x.home!==v.i||x.house!==e.house);
   if(e.host>=0&&leader(e.host)!==l){
    SIM.like(l,leader(e.host).id,40);SIM.tr(st,l.id,leader(e.host).id).ally=st.t+60
   }
  }
  SIM.lostLand(st,prior,p,l,null);p.held=0;p.unrest=23;
  SIM.grudge(st,prior,l.id,23,'주둔군을 몰아냈다');
  const party=welcomeHome(v,g,e);
  calm(v,18);delete v.marchland;
  v.returnParade={...party,t,at:v.i,rulerId:l.id,kin:e?e.kin:0,heir:e?e.heir:null,arm:nameOfRuler(l),path:footway(estates[v.i],estates[v.i].square,offset(estates[v.i].hall,0,24))};
  v.returnParade.end=t+2+v.returnParade.path.total/59;
  transferOffice(v);
  SIM.log(st,'rise',e?e.title+' 가문이 고향을 되찾았다.':villages[v.i]+' 주민이 새 영주를 세웠다.',{prov:v.i,lords:[l.id,prior.id],big:1,sub:e?'return':'revolt'});
  readEvents();tally(e?'restored':'independent')
 }else{
  g.post=g.posts.length;g.anger=21;g.cool=t+96;calm(v,-7);
  if(e){e.stage=e.host>=0?'shelter':'camp';e.ready=t+144;e.road=footway(estates[e.here],estates[e.here].exit,estates[e.here].shrine);e.start=t;e.walkEnd=e.until=t+e.road.total/78+1.58}
 }
 v.lastRising={won,restore:z.restore,locals:z.local,tries:g.exile?.tries.slice(),at:t,leader:SIM.nm(leader(v.i))};
 borderNote(v,z.restore?'탈환전':'주민 봉기',won?(e?'옛 가문이 귀환했다.':'주민이 새 영주를 세웠다.'):'주둔군이 봉기를 진압했다.')
}
