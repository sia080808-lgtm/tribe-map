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
function handSite(e,m,t){
 if(m.outward&&t<m.left)return {i:e.home,pt:tread(m.outward,(t-e.sent)/(m.left-e.sent))};
 if(t<m.enter)return null;
 if(t<e.lift)return {i:e.b,pt:tread(m.road,(t-m.enter)/(m.ready-m.enter))};
 if(e.attack&&t>=e.leave&&t<e.leave+3)return null;
 const [x,y,dir]=aidSite(e,t);
 return {i:t<e.leave?e.b:e.home,pt:[x+m.sign*33,y,dir]}
}
function handleTransport(e,v,t){
 // A pre-0.32 save can have a litter in motion without assigned residents.
 if(!e.waiting&&!e.crew&&t<e.arrive){
  e.pt=aidSite(e,t).slice(0,2);
  if(e.attack&&t>=e.leave){e.attack=false;e.b=e.home;e.back=null}
  e.waiting=true
 }
 if(e.waiting){
  if(t>=(e.retry||0)&&!transportPlan(e,t))e.retry=t+1;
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
