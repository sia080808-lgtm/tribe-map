// Helpers remain in their home census. The sick, the fallen and each hand
// are mutually exclusive. No one is at a post and on a litter at once.
function wardVolunteer(v,p,t){
 if(p.mission||p.station||p.custody||ageOf(p,t)<18||ageOf(p,t)>=70)return false;
 if(p.flight)return p.flight.inside&&!p.flight.transfer;
 return able(p)&&!p.outwork?.cargo
}
function assignHand(v,p,label){
 cancelTask(v,p);delete p.flight;delete p.homeSince;delete p.benchAt;
 p.rescue=label;p.phase=0;p.job=9;p.task='';p.path=[];p.aim=[p.x,p.y]
}
function litterPoint(e,side){
 const d=estates[e.b],nav=paths(d),pt=e.pt;
 const end=nav.snap(offset(pt,side*33,0));
 return dist(end,pt)<=50&&!wallCrossing(d,...pt,...end)?end:nav.snap(pt)
}
function transportPlan(e,t){
 const v=V(e.home),d=estates[e.b],home=estates[e.home];
 const away=e.b!==e.home;
 const war=conflict(e.b)?.war;
 if(away&&sealed(v)||v.occupation||v.rising)return false;
 const hazards=[];
 if(war?.b===e.b&&war.line){
  for(const u of war.line.units)if(u.hp&&u.attack!==e.attack&&u.enter<=t)hazards.push([...u.pt,63]);
  if(hazards.some(h=>dist(h,e.pt)<75))return false;
  if(war.field?.wall&&!V(e.b).gap)hazards.push([...d.gate,38])
 }
 const start=away?home.exit:e.pt,score=q=>(medicalRole(v,q)?460:0)+dist([q.x,q.y],start)-(e.family.includes(q.uid)?126:0)-(q.trait===1?65:0);
 const pool=v.people.filter(p=>wardVolunteer(v,p,t)&&!limitedWork(p)&&p.uid!==e.uid).sort((a,b)=>score(a)-score(b));
 if(pool.length<2)return false;
 const team=[];
 for(const p of pool){
  const sign=team.length?1:-1,goal=litterPoint(e,sign);
  const from=away?d.exit:[p.x,p.y];
  const road=aidRoad(d,from,goal,hazards);
  if(!road)continue;
  const outward=away?footway(home,[p.x,p.y],home.exit):null;
  const left=t+(outward?Math.max(.35,outward.total/99):0);
  const enter=left+(away?3:0);
  const ready=enter+Math.max(.95,road.total/99);
  team.push({uid:p.uid,sign,outward,road,left,enter,ready});
  if(team.length===2)break
 }
 if(team.length<2)return false;
 const path=aidRoad(d,e.pt,away?d.exit:e.bed,hazards);
 if(!path)return false;
 for(const m of team)assignHand(v,kin(v,m.uid),'부상자에게 가는 중');
 e.crew=team;e.sent=t;e.path=path;e.lift=Math.max(...team.map(m=>m.ready))+.42;
 e.pickup=e.lift+1.16;
 e.leave=e.pickup+Math.max(3,path.total/64);e.arrive=e.leave+(e.back?3+e.back.total/64:0);
 delete e.waiting;delete e.retry;
 return true
}
function aidRoad(d,from,goal,hazards){
 if(!hazards.length)return footway(d,from,goal);
 const {index,out}=paths(d).refugeRoutes([goal],hazards)(from);
 if(index<0||!out.length)return null;
 const nodes=[from.slice(0,2),...out],length=[0];
 for(let i=1;i<nodes.length;i++){
  if(wallCrossing(d,...nodes[i-1],...nodes[i]))return null;
  length.push(length.at(-1)+dist(nodes[i-1],nodes[i]))
 }
 return {nodes,length,total:length.at(-1)}
}
// Keep both ends of a stretcher on the street. Move it sideways first,
// then foreshorten it in narrow alleys. The ledger and ink use the same span.
function litterLane48(d,x,y){
 const {blocks}=rampartShape(d);
 let left=66,right=66;
 function edge(a,u,dy){
  if(dy>33)return;
  const pad=Math.max(0,dy)*2;
  if(x<=a)right=Math.min(right,Math.max(0,a-x-1)+pad);
  if(x>=u)left=Math.min(left,Math.max(0,x-u-1)+pad)
 }
 for(const [a,b,u,v] of blocks)edge(a,u,Math.max(b-y,y-v));
 if(d.i===0)edge(1175,1295,19-Math.abs(y-520));
 if(d.i===4)edge(coastline(y)-5,Infinity,0);
 if(d.i===5)for(const [u,v,w] of wetChannels){
  const bank=streamX(u,y);
  edge(bank-w-4,bank+w+4,18-Math.abs(y-v))
 }
 const half=Math.min(33,(left+right)*.5),shift=limit(0,half-left,right-half);
 return [x+shift,half/33]
}
function handSite(e,m,t){
 if(m.outward&&t<m.left)return {i:e.home,pt:tread(m.outward,(t-e.sent)/(m.left-e.sent))};
 if(t<m.enter)return null;
 if(t<e.lift)return {i:e.b,pt:tread(m.road,(t-m.enter)/(m.ready-m.enter))};
 if(e.b!==e.home&&t>=e.leave&&t<e.leave+3)return null;
 const [x,y,dir]=aidSite(e,t);
 const i=t<e.leave?e.b:e.home,[center,scale]=litterLane48(estates[i],x,y);
 return {i,pt:[center+m.sign*33*scale,y,dir]}
}
// 반나절이 지나도 마을에서 들 사람 둘을 못 구하면 함께 싸운 병사들이 들것을 멘다.
// 주민을 묶지 않는 손이다. 작은 마을의 부상자와 전사자가 싸움터에 몇 해씩 누워 있던 것을 막는다.
const litterWait=20,litterLimit=96,riteWait=40;
function borrowHands(e,v,t){
 if(t<e.t+litterWait)return false;
 const d=estates[e.b],away=e.b!==e.home;
 if(t<e.t+litterLimit){
  // 한 해까지는 싸움이 가시고 길이 열리기를 기다린다.
  if(away&&sealed(v))return false;
  const line=conflict(e.b)?.war?.line;
  if(line?.units.some(u=>u.hp&&u.attack!==e.attack&&u.enter<=t&&dist(u.pt,e.pt)<75))return false
 }
 const path=footway(d,e.pt,away?d.exit:e.bed);
 if(!path?.nodes?.length)return false;
 e.borrowed=t;e.sent=t;e.path=path;e.lift=t+1.4;e.pickup=e.lift+1.16;
 e.leave=e.pickup+Math.max(3,path.total/64);e.arrive=e.leave+(e.back?3+e.back.total/64:0);
 delete e.crew;delete e.waiting;delete e.retry;
 atVillage(e.home,()=>add(e.name+(e.dead?' · 함께 싸운 병사들이 메고 돌아왔다.':' · 들 사람이 없어 함께 싸운 병사들이 들것을 멨다.'),e.dead?'추모':'치료'));
 return true
}
function handleTransport(e,v,t){
 // A pre-0.32 save can have a litter in motion without assigned residents.
 if(!e.waiting&&!e.crew&&!e.borrowed&&t<e.arrive){
  e.pt=aidSite(e,t).slice(0,2);
  if(e.b!==e.home&&t>=e.leave){e.attack=false;e.b=e.home;e.back=null}
  e.waiting=true
 }
 if(e.waiting){
  if(t>=(e.retry||0)&&!transportPlan(e,t)&&!borrowHands(e,v,t))e.retry=t+1;
  if(e.waiting){
   e.pickup=e.leave=e.arrive=t+2;
   return
  }
 }
 if(!e.crew||e.delivered)return;
 for(const m of e.crew){
  const p=kin(v,m.uid);if(!p)continue;
  const site=handSite(e,m,t);
  if(site)setFoot(p,site.pt);
  if(t>=e.arrive){
   setFoot(p,paths(estates[v.i]).snap(offset(e.bed,m.sign*33,0)));
   releaseCrew(v,p)
  }else if(t>=e.lift)p.rescue='들것 운반'
 }
 if(t>=e.arrive)e.delivered=true
}
function findNurse(v,e,t){
 if(e.helper||e.walkHome||t>=e.recovered||t<(e.checkAt||0))return;
 e.checkAt=t+1;
 const rank=p=>(e.family.includes(p.uid)?0:900)+(p.trait===0?0:120)+dist([p.x,p.y],e.bed);
 const p=v.people.filter(q=>wardVolunteer(v,q,t)&&q.uid!==e.uid&&(!e.injury||!medicalRole(v,q))).sort((a,b)=>rank(a)-rank(b))[0];
 if(!p)return;
 const d=estates[v.i],target=offset(e.bed,27,-7);
 const war=conflict(v.i)?.war;
 const hazards=war?.b===v.i&&war.line?war.line.units.filter(u=>u.hp&&u.attack&&u.enter<=t).map(u=>[...u.pt,72]):[];
 const approach=aidRoad(d,[p.x,p.y],target,hazards);
 if(!approach)return;
 assignHand(v,p,'부상자 돌보기');e.helper=p.uid;e.nurseStart=t;e.approach=approach;
 e.nurseAt=t+Math.max(.45,approach.total/(76*paceOf(p)));
 e.recovered=Math.max(e.recovered,e.nurseAt+7)
}
