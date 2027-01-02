// Save references, never copies of living people. A home index can differ
// from the colours worn in a campaign or the village currently on screen.
const deploymentNames={
 claimant:'영주 후보',sovereign:'영주',post:'주둔군',restore:'탈환군',escort:'망명 호위병',household:'망명 일가',parade:'귀환 호위대',
 appeal:'구원 요청 사절',supply:'보급대',winch:'보급품 인수',lookout:'길목 경비',raider:'습격자',
 stranger:'절도 용의자',contact:'연락책',envoy:'교섭 담당',assistant:'공성 지원',intercept:'매복조'
};
function enlisted(ref){
 if(!ref)return;
 const p=kin(V(ref.i),ref.uid);
 return p&&p.mission===ref.kind&&p.route===ref.to?p:null
}
function dutyRef(v,p,kind,to){
 if(p.flight){delete p.flight;delete p.rescue}
 const uid=enlistResident(v,p,kind,to,deploymentNames[kind]);
 return {i:v.i,uid,kind,to}
}
function volunteers(v,n,kind,to,refuge=false){
 if(!v||ruins.has(v)||n<=0)return [];
 const pool=servicePool(v,['post','escort','restore','intercept','parade'].includes(kind)?'relief':kind);
 if(refuge)for(const p of v.people){
  if(p.flight&&!p.flight.duty&&!p.flight.transfer&&!p.mission&&!p.custody&&!p.call&&!p.station&&
    ageOf(p,v.t)>=18&&canEnlist(v,p)&&!p.errand&&p.uid!==v.alarm?.suspect)pool.push(p)
 }
 return pool.filter(p=>p.uid!==v.festival?.uid).slice(0,n).map(p=>dutyRef(v,p,kind,to))
}
function sendHome(ref,message){
 const p=enlisted(ref);if(!p)return;
 returnResident(V(ref.i),ref.uid,ref.kind,message||villages[ref.to]+' · '+deploymentNames[ref.kind]+' 임무를 마치고 돌아왔다.')
}
function dismissAll(refs){for(const r of refs||[])sendHome(r)}
function shiftDuty(ref,kind,to){
 const p=enlisted(ref);if(!p)return;
 if(ref.kind!==kind)noteLife(p,villages[to]+' · '+deploymentNames[kind]+' 임무를 맡았다.',clock());
 p.mission=ref.kind=kind;p.route=ref.to=to;
 return ref
}
function setGarrison(g,wanted){
 const v=V(g.seat);
 g.posts=(g.posts||[]).filter(enlisted);
 while(g.posts.length>wanted)sendHome(g.posts.pop());
 // Keep adults at the seat for its own subsistence.
 const room=Math.max(0,v.people.filter(p=>able(p)&&ageOf(p,v.t)>=18).length-2);
 g.posts.push(...volunteers(v,Math.min(room,wanted-g.posts.length),'post',g.home));
 g.post=g.posts.length
}
function removeGarrison(v,p){
 const g=v.marchland;if(!g?.posts)return;
 g.posts=g.posts.filter(r=>r.uid!==p.uid);
 g.post=g.posts.length
}
// A family member can still be on duty during the welcome parade.
// Remove only the deceased. Other escorts may be serving in the returning army.
function removeCourtMember(v,p){
 const e=v.marchland?.exile;
 if(p.mission==='household'){
  for(const group of [e,v.returnParade])if(group?.family){
   group.family=group.family.filter(r=>r.uid!==p.uid);
   group.kin=group.family.length
  }
 }else if(p.mission==='escort'&&e?.escort){
  e.escort=e.escort.filter(r=>r.uid!==p.uid);
  e.guards=e.escort.length
 }
}
function enrolCourt(v,e){
 const people=v.people.filter(p=>(able(p)||p.flight&&!p.flight.duty&&!p.flight.transfer&&!p.mission)&&
  !p.custody&&!p.call&&!p.errand&&!p.outwork?.cargo&&!medicalRole(v,p)&&ageOf(p,v.t)>=18&&p.uid!==v.alarm?.suspect);
 const family=people.filter(p=>rankOf(p)===2).sort((a,b)=>a.generation-b.generation||a.id-b.id);
 const head=family[0],group=head?family.filter(p=>p===head||p.house===head.house||p.spouse===head.uid||p.parents.includes(head.uid)):[];
 e.family=group.slice(0,e.kin).map(p=>dutyRef(v,p,'household',v.i));
 e.kin=e.family.length;
 e.escort=volunteers(v,e.guards,'escort',v.i,true);e.guards=e.escort.length
}
function detachCourt(e){
 if(!e)return;
 dismissAll(e.army);dismissAll(e.family);dismissAll(e.escort);sendHome(e.reception)
}
function equipReturn(v,e,wanted){
 const team=e.escort.filter(enlisted).map(r=>shiftDuty(r,'restore',v.i));
 const recruits=volunteers(V(e.host>=0?e.host:v.i),wanted-team.length,'restore',v.i);
 e.army=team.concat(recruits);
 e.troops=e.army.length;return e.troops
}
function standDown(e){
 if(!e)return;
 // Reference equality does not survive JSON serialization.
 const prior=new Set(e.escort.map(r=>r.uid));
 e.escort=[];
 for(const r of e.army||[]){
  if(!enlisted(r))continue;
  if(prior.has(r.uid))e.escort.push(shiftDuty(r,'escort',e.home));
  else sendHome(r)
 }
 e.guards=e.escort.length;e.army=[];e.troops=0
}
function welcomeHome(v,g,e){
 const family=e?.family?.filter(enlisted)||[];
 const guards=(e?.escort||[]).filter(enlisted).map(r=>shiftDuty(r,'parade',v.i));
 if(guards.length<2)guards.push(...volunteers(v,2-guards.length,'parade',v.i,true));
 dismissAll(g.posts);if(g.exile!==e)detachCourt(g.exile);
 return {family,guards}
}
function endParade(v){
 const r=v.returnParade;if(!r)return;
 dismissAll(r.guards);dismissAll(r.family);delete v.returnParade
}
function creditDuty(z,u,won){
 const v=V(u.i),p=kin(v,u.uid);
 if(!p||!u.hp||u.enter>clock())return;
 const label=z.civil?(u.attack?(z.sect46?'교파군':'추대파'):'영주파'):u.special==='post'?'주둔군':u.special==='rebel'?'봉기군':'탈환군';
 if(won){
  p.coins+=2;p.renown=Math.min(40,p.renown+8);
  commend(v,p,'wins',null,z.b)
 }
 noteLife(p,villages[z.b]+' · '+label+(won?'으로 승리했다.':'으로 싸웠다.'),clock())
}
function appointCourier(h){
 if(enlisted(h.messenger))return true;
 h.messenger=volunteers(V(h.home),1,'appeal',h.host,true)[0];
 return !!h.messenger
}
function releaseSupport(h){
 for(const key of ['messenger','carrier','observer','handler','ambusher']){sendHome(h[key]);delete h[key]}
}
function releaseEngineers(z){dismissAll(z.assistants)}
function deployAssistants(z){
 if(!z.siege&&!z.field?.camp&&z.plan?.a!=='ruse')return;
 const v=V(z.a),n=Math.min(z.field.camp?3:1,Math.max(0,servicePool(v,'assistant').length-2));
 z.assistants=volunteers(v,n,'assistant',z.b)
}
function takeVisitor(v,kind,start=0){
 for(const r of world.roads.slice(start).concat(world.roads.slice(0,start))){
  if(!involved(r,v.i)||r.closed)continue;
  const near=V(partner(r,v.i));
  if(near.occupation||sealed(near)||near.rising)continue;
  const ref=volunteers(near,1,kind,v.i)[0];
  if(ref)return ref
 }
}
function holdVisitor(v,ref,crime,kind,path,options){
 const p=enlisted(ref);if(!p)return;
 p.mission='prisoner';noteLife(p,villages[v.i]+'에서 '+crime+' 혐의로 체포됐다.',clock());
 const entry=bookLocal(v,ref.i,kind,p.name,crime,path,options);
 entry.agentUid=p.uid;return entry
}
function selectContact(v,link){
 if(link.uid)return kin(v,link.uid);
 const p=servicePool(v,'contact')[0];if(p)link.uid=p.uid;return p
}
function arrestContact(v,link){
 const p=selectContact(v,link);
 if(!p||!able(p)||p.custody||p.call)return;
 cancelTask(v,p);
 const c=bookLocal(v,v.i,'treason',p.name,'밀서 내통',null,{proof:true,uid:p.uid});
 p.custody=c.id;p.rescue='구금 중';p.job=9;p.phase=0;p.path=[];p.task='';
 noteLife(p,'밀서를 전달하다 체포됐다.',v.t)
}
function prepareSearch(v,z){
 if(!z.searcher){
  const p=crew(v,z.end,'절도 수사',true);if(p)z.searcher=p.uid
 }
 if(!z.witness){
  const p=crew(v,z.end,'목격자 진술');if(p)z.witness=p.uid
 }
}
function escortDuty(v,e,t){
 const on=e.exit!=null?e.transfer&&t<e.end:e.path&&t>=e.start&&t<e.inside;
 if(!on&&e.officer){
  releaseCrew(v,kin(v,e.officer));delete e.officer
 }
 if(on&&!e.officer&&(!e.bailiff||e.escorted)){
  const p=crew(v,gaolDoor(v),'호송 중',true);if(p)e.officer=p.uid
 }
}

// Secondary duties only use time otherwise spent resting or on guard.
// A regular job or call to arms takes priority immediately.
const civicNames={priest:'사제',warden:'성당지기',watch:'성문 경비',upper:'성벽 경비',relief:'교대 경비',
 steward:'관리인',clerk:'시종',bench0:'평의회 대표',bench1:'평의회 대표',bench2:'평의회 대표',scribe:'서기',
 jail:'감옥 경비',judge:'재판관',recorder:'재판 서기'};
function civicRoom(k){
 return ['priest','warden'].includes(k)?'chapel':['jail','judge','recorder'].includes(k)?'gaol':'hall'
}
function civicFree(v,p){
 return p&&able(p)&&!p.call&&!p.flight&&!p.custody&&!p.errand&&!p.outwork&&
  (p.job===9||p.job===8&&(p.phase===1||!darkAt(v.t))||p.job===7&&p.phase===1)&&ageOf(p,v.t)>=18&&!medicalRole(v,p)&&v.festival?.uid!==p.uid
}
function assignCivic(v){
 const prev=v.offices||{},out=v.offices={};
 if(ruins.has(v)||v.occupation||sealed(v))return;
 const pool=v.people.filter(p=>civicFree(v,p));
 function give(k,guard=false){
  if(!pool.length)return;
  const list=pool.filter(p=>(k!=='priest'&&k!=='warden'||!(p.barred42>st.t))&&(p.job===8)===guard&&(p.job!==7||civicRoom(k)==='chapel'));
  const p=list.find(p=>p.uid===prev[k])||list[0];
  if(p){out[k]=p.uid;pool.splice(pool.indexOf(p),1)}
 }
 if(custody(v).length){give('jail',true);give('judge');give('recorder')}
 give('watch',true);give('priest');
 if(leader(v.i).regent||leader(v.i).seat!==v.i)give('steward');
 give('bench1');give('warden');give('bench0');give('bench2',true);give('scribe');give('upper',true);give('relief',true);give('clerk')
}
function office(v,k){
 const p=v.offices?.[k]&&kin(v,v.offices[k]);
 return civicFree(v,p)?p:null
}
function civicOf(v,p){
 if(civicFree(v,p))return Object.keys(v.offices||{}).find(k=>v.offices[k]===p.uid)
}

// Only convert an active assignment. Never attribute old, anonymous
// convictions or completed victories to a different resident.
function upgradeRosters(){
 if(world.rosters38)return;
 for(const z of world.politics.agents){
  if(!z.uid){
   const p=servicePool(V(z.a),z.kind)[0];if(!p)continue;
   z.uid=enlistResident(V(z.a),p,'covert',z.b,agentTitles[z.kind]);z.name=p.name
  }
  if(!z.counterpart&&['strike','fund'].includes(z.kind))
   z.counterpart=volunteers(V(z.b),1,z.kind==='fund'?'contact':'lookout',z.b)[0]
 }
 world.politics.agents=world.politics.agents.filter(z=>z.uid);
 for(const v of world.v){
  const g=v.marchland,e=g?.exile,r=v.returnParade;
  if(g&&!g.posts)setGarrison(g,g.post);
  if(e&&!e.family){
   enrolCourt(v,e);
   if(['muster','returning','fight'].includes(e.stage))equipReturn(v,e,e.troops);
   if(e.stage==='hearing')e.reception=volunteers(V(e.here),1,'envoy',v.i)[0]
  }
  if(r&&!r.family){r.guards=volunteers(v,2,'parade',v.i,true);r.kin=0;r.family=[]}
  const z=v.rising||conflict(v.i)?.war;
  if(z?.b===v.i){
   if(!v.rising&&!z.assistants)deployAssistants(z);
   const h=z.appeal;
   if(h){
    if(!h.roster&&['march','joined'].includes(h.stage)){
     const home=V(h.host),n=h.joined?z.line.units.filter(u=>u.special==='relief'&&u.hp).length:h.troops;
     h.roster=servicePool(home,'relief').slice(0,n).map(p=>enlistResident(home,p,'relief',v.i,'원군'));
     h.troops=h.roster.length;
     if(h.joined)z.extra=Math.max(0,z.extra-n+h.troops)
    }
    if(['letter','counter'].includes(h.stage))appointCourier(h);
    if(['cargo','lift'].includes(h.stage)||h.stage==='delivered'&&clock()-h.lift<5.7){
     h.carrier=volunteers(V(h.host),1,'supply',h.home)[0];
     if(h.stage!=='cargo')h.handler=volunteers(v,1,'winch',h.home,true)[0]
    }
   }
   if(z.line){
    const relief=h?.roster?.slice()||[];
    const ids=new Map(),posts=g?.posts.slice()||[],army=e?.army?.slice()||[];
    z.line.units=z.line.units.filter(u=>{
     if(u.special==='relief'&&!kin(V(u.i),u.uid)){
      if(!u.hp||!relief.length)return false;
      const uid=relief.shift();ids.set(u.uid,uid);u.uid=uid;u.i=h.host;return true
     }
     if(u.special!=='post'&&u.special!=='return')return true;
     if(!u.hp)return false;
     const ref=(u.special==='post'?posts:army).shift();if(!ref)return false;
     ids.set(u.uid,ref.uid);u.uid=ref.uid;u.i=ref.i;return true
    });
    for(const u of z.line.units)if(ids.has(u.target))u.target=ids.get(u.target);
    for(const q of z.line.shots)for(const key of ['source','uid'])if(ids.has(q[key]))q[key]=ids.get(q[key])
   }
  }
  const a=v.incident,b=v.theft;
  if(a&&!a.booked&&a.kind!=='kitchen'){
   a.actor=V(a.a)?volunteers(V(a.a),1,'raider',v.i)[0]:takeVisitor(v,'raider');
   if(a.actor)a.name=enlisted(a.actor).name
  }
  if(b&&!b.uid&&!b.visitor){
   b.visitor=takeVisitor(v,'stranger');
   if(b.visitor)b.name=enlisted(b.visitor).name;else closeTheft(v,b,'수색 종료')
  }
 }
 for(const v of world.v)assignCivic(v);
 world.rosters38=true
}
