// A deployment borrows a resident. Only immutable ids cross town boundaries.
function servicePool(v,kind){
 const field=kind==='relief';
 const skill=p=>field?Number(p.job===8)*5+Number(!!p.deeds?.knight)*6+Math.min(4,p.deeds?.arms||0)+Number(p.trait===1)*2:
  Number(p.trait===({strike:1,scout:3,fund:2}[kind]))*3+Math.min(4,p.deeds?.orders||0)+Number(p.job===9);
 return v.people.filter(p=>able(p)&&!p.call&&!p.custody&&!p.flight&&!p.errand&&!p.outwork?.cargo&&
  p.job!==7&&p.job!==10&&p.child<=v.t&&ageOf(p,v.t)>=18&&canEnlist(v,p))
  .sort((p,q)=>skill(q)-skill(p)||aptitude(q,serviceCraft(kind),v.t)-aptitude(p,serviceCraft(kind),v.t)||p.id-q.id)
}
function enlistResident(v,p,kind,to,label){
 cancelTask(v,p);
 delete p.homeSince;delete p.benchAt;
 Object.assign(p,{mission:kind,route:to,station:true,job:kind==='relief'?13:9,path:[],phase:0,task:''});
 noteLife(p,villages[to]+' · '+label+' 임무를 맡아 출발했다.',v.t);
 return p.uid
}
function returnResident(v,uid,kind,line){
 const p=kin(v,uid);
 if(!p||p.mission!==kind)return;
 if(['envoy','appeal','supply','lookout'].includes(kind))trainCraft(p,kind==='appeal'?12:serviceCraft(kind),4,v.t);
 noteLife(p,line,v.t);
 p.mission='';p.station=false;delete p.route;
 setFoot(p,paths(estates[v.i]).snap(estates[v.i].exit));releaseCrew(v,p)
}
function reportOrder(z,success){
 const v=V(z.a),p=kin(v,z.uid);
 if(!p||p.mission!=='covert')return;
 trainCraft(p,serviceCraft(z.kind),success?8:3,v.t);
 const line=villages[z.b]+' · '+agentTypes[z.kind]+(success?' 임무를 마치고 귀환했다.':' 임무를 중단하고 귀환했다.');
 returnResident(v,p.uid,'covert',line);
 if(success){
  commend(v,p,'orders',null,z.b);
  if(p.deeds.orders===1)p.deeds.first.orders.kind=z.kind
 }
}
function reliefSettle(h,z){
 if(!h.roster||h.settled)return;
 h.settled=true;
 const v=V(h.host);
 for(const id of h.roster){
  const p=kin(v,id);
  if(!p||p.mission!=='relief')continue;
  const u=z?.line?.units.find(q=>q.special==='relief'&&q.uid===id);
  if(!u){
   returnResident(v,id,'relief',villages[h.home]+(h.intercepted?' 가는 길에 매복을 만나 철수했다.':' 원군으로 가던 중 소환됐다.'));
   continue
  }
  // Wounded and fallen troops already left the roster through casualty().
  if(!u.hp)continue;
  if(z.resolved&&z.held&&u.enter<=clock()){
   p.renown=Math.min(40,p.renown+8);p.coins+=2;
   commend(v,p,'wins',null,z.b);
   noteLife(p,villages[z.b]+' 수비에 원군으로 참전해 승리했다.',v.t)
  }
  p.mission='';p.station=false;delete p.route;p.rescue='귀환 중';p.job=9
 }
}
