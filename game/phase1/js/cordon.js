// Cordon duties belong to the existing evacuation, never to the normal workforce.
// Route searches use the same walls, missiles and enemy positions as flight.
const cordonNames={field:'후방 밭일',wood:'후방 벌목',mill:'성 안 맷돌질',secret:'몰래 식량 반입',escape:'성 밖으로 도주',wait:'가족을 기다림',find:'가족을 찾으러 감',escort:'가족과 피난',theft:'배급 곡식 빼돌리기'};
function safeLeg(d,p,to,hazards){
 const route=paths(d).refugeRoutes([to],hazards)([p.x,p.y]);
 return route.index<0?null:route.out
}
function fieldOrders(p,kind,path,peer){
 const f=p.flight;f.inside=false;f.hiding=kind==='wait';f.dest='';f.planned=false;
 f.duty={kind,peer,target:path.at(-1)||[p.x,p.y]};
 p.path=path;p.aim=f.duty.target;p.rescue=cordonNames[kind]
}
function headIn(p){
 const f=p.flight;
 delete f.duty;f.hiding=false;f.planned=false;f.dest='';p.path=[];p.rescue='대피소로 복귀'
}
function separatedFamily(v,d,z,hazards){
 const candidates=v.people.filter(p=>p.flight&&!p.flight.inside&&!p.flight.duty);
 const child=candidates.find(p=>!insideRing(d,[p.x,p.y])&&(ageOf(p,v.t)<16||ageOf(p,v.t)>=60||p.wounds));
 if(!child||hazards.some(h=>dist(h,[child.x,child.y])<h[2]))return;
 const rank=p=>child.parents.includes(p.uid)||p.uid===child.spouse||p.parents.includes(child.uid)?0:related(child,p)?1:p.house===child.house?2:3;
 for(const p of candidates.filter(p=>p!==child&&ageOf(p,v.t)>=18&&ageOf(p,v.t)<60).sort((a,b)=>rank(a)-rank(b))){
  const path=safeLeg(d,p,[child.x,child.y],hazards);
  if(!path)continue;
  fieldOrders(child,'wait',[],p.uid);fieldOrders(p,'find',path,child.uid);
  v.alarm.separated=child.name;
  minute(v.i,'구조',p.name+' · 성 밖에 남은 '+child.name+'을 찾아 나섰다.',-1,true);
  return
 }
}
function fieldDelivery(v,p,a){
 const b=v.alarm,t=v.t;
 if(a.kind==='field'){
  if(a.load){v.food+=a.load;b.gathered+=a.load;v.harvest+=a.load}
  else if(Math.floor(t/24)%4<2){v.crops+=3;b.sown=(b.sown||0)+3}
 }
 if(a.kind==='wood'){v.wood++;b.logs++}
 if(a.kind==='secret'){
  const source=world.v.find(q=>q!==v&&!sealed(q)&&!conflict(q.i)&&q.food>count(q)*2);
  if(source&&v.gold>=2&&burghRoll(v)<.65){
   source.food-=2;source.gold+=2;v.gold-=2;v.food+=2;b.smuggled+=2;
   minute(v.i,'보급',villages[source.i]+'에서 밀 두 자루를 몰래 들여왔다.',-1,true)
  }else minute(v.i,'보급','보급로가 막혀 빈손으로 돌아왔다.',-1,true)
 }
 if(a.kind==='escort'){
  b.rescued++;delete b.separated;
  const q=kin(v,a.peer);if(q){noteLife(q,p.name+'의 도움으로 대피했다.',t);noteLife(p,q.name+'을 구하러 갔다.',t)}
  minute(v.i,'구조',p.name+' · '+(q?.name||'이웃')+'과 함께 돌아왔다.',-1,true)
 }
 if(a.kind==='escape'){b.returned=(b.returned||0)+1;noteLife(p,'성 밖에 숨었다가 몰래 돌아왔다.',t)}
}
function cordonStep(v,p,z,hazards){
 const f=p.flight,a=f.duty,t=v.t,d=estates[v.i],b=v.alarm,k=a.kind;
 const q=a.peer&&kin(v,a.peer);
 if(b.inner||b.breach||v.occupation||v.rising||a.peer&&q?.flight?.duty?.peer!==p.uid&&!(k==='escort'&&a.back)){
  headIn(p);return false
 }
 const near=hazards.some(h=>dist([p.x,p.y],h)<h[2]+14);
 if(near||b.full&&['wood','field'].includes(k)&&!a.back){
  headIn(p);return false
 }
 if(k==='wait')return true;
 if(k==='escort'&&a.follower&&!p.path.length&&q?.path.length)return true;
 if(k==='escort'&&t<a.depart)return true;
 if(p.path.length){
  if(z.line&&Math.round(t*10)%7===0){
   const route=safeLeg(d,p,a.target,hazards);
   if(!route){headIn(p);return false}
   p.path=route
  }
  flightStep(p,t);
  if(p.path.length)return true
 }
 if(a.back){
  if(k==='escort'&&!a.follower&&q?.path.length)return true;
  if(!a.follower)fieldDelivery(v,p,a);
  headIn(p);return false
 }
 if(k==='find'){
  const target=offset(d.shrine,0,23);
  const out=safeLeg(d,p,target,hazards),second=safeLeg(d,q,target,hazards);
  if(!out||!second){headIn(q);headIn(p);return false}
  fieldOrders(p,'escort',out,q.uid);fieldOrders(q,'escort',second,p.uid);
  for(const r of [p,q])Object.assign(r.flight.duty,{back:true,follower:r===q,depart:t+(r===q?.32:0)});
  return true
 }
 if(!a.until){
  a.until=t+(k==='escape'?7:k==='theft'?1.6:3);
  if(k==='escape'){f.hiding=true;p.rescue='성 밖에 몸을 숨김';b.escaped++;calm(v,-1)}
 }
 if(t<a.until)return true;
 if(k==='mill'){
  if(v.food&&v.wood){
   v.wood--;const n=Math.min(2,v.food);v.food-=n;
   v.paidGrain=(v.paidGrain||0)+n+1;b.issued+=n+1;b.milled+=n+1
  }
  headIn(p);return false
 }
 if(k==='theft'){
  if(v.food){
   v.food--;calm(v,-2);b.stolen=(b.stolen||0)+1;
   if(burghRoll(v)<.25+.08*watchStrength(v)){
    v.food++;b.suspect=p.uid;minute(v.i,'절도','배급 도중 현행범을 붙잡았다. 포위가 풀리면 심리한다.',-1,true)
   }else minute(v.i,'절도','배급 곡식 한 자루가 사라졌다. 목격자가 없다.',-1,true)
  }
  headIn(p);return false
 }
 const path=safeLeg(d,p,offset(d.hall,0,23),hazards);
 if(!path){headIn(p);return false}
 if(k==='field'&&Math.floor(t/24)%4===2){a.load=Math.min(4,v.crops);v.crops-=a.load}
 a.back=true;a.target=path.at(-1);p.path=path;p.aim=a.target;f.hiding=false;
 p.rescue=k==='escape'?'몰래 귀환 중':k==='field'&&!a.load?'밭에서 복귀':'짐을 메고 성으로 복귀';
 return true
}
function cordonTick(v,z){
 const d=estates[v.i],a=v.alarm,t=v.t,age=t-a.closed,hazards=warHazards(d,z,t);
 if(!a.civil){
  Object.assign(a,{civil:true,gathered:0,logs:0,escaped:0,rescued:0,milled:0,smuggled:0,next:a.closed+1});
  if(!v.occupation&&!v.rising){
   for(const p of v.people)if(!p.flight&&able(p))startFlight(p,t);
   separatedFamily(v,d,z,hazards)
  }
 }
 const rear=rampartShape(d).posterns.filter(g=>!hazards.some(h=>dist(h,[g.x,g.y])<h[2]+18));
 const ring=z.line?.units.filter(u=>u.attack&&u.hp&&u.enter<=t).length||0;
 a.full=!!(v.occupation||v.gap||a.inner||v.rising||!rear.length&&a.gate||
   ring>=2&&(z.field.camp&&age>=23||z.plan?.gate==='both'&&age>=9));
 a.price=1+Number(a.full)+Number(v.food<count(v))+Number(v.food===0);
 if(age<0||a.inner||v.rising||v.occupation||v.gap||a.next>t)return hazards;
 a.next=t+5;
 if(a.full&&v.food===0&&age>24){
  calm(v,-2);
  if(v.order<23&&a.short>=count(v)&&ring>=2&&!a.yielded){
   a.yielded=true;minute(v.i,'항복','배급이 끊겨 수비대가 항복을 결정했다.',-1,true)
  }
 }
 const pool=v.people.filter(p=>!limitedWork(p)&&!medicalRole(v,p)&&p.flight?.inside&&!p.flight.transfer&&ageOf(p,t)>=18&&ageOf(p,t)<60);
 if(pool.length<2||v.people.filter(p=>p.flight?.duty).length>=3)return hazards;
 const rank=p=>p.trait===1?2:p.trait===5?0:1;
 const p=pool.sort((a,b)=>rank(a)-rank(b))[0];
 const send=(p,k,target)=>{
  const path=safeLeg(d,p,target,hazards);
  if(!path||dist(path.at(-1),target)>105)return false;
  fieldOrders(p,k,path);return true
 };
 if(!a.full){
  const wood=Math.floor(t/24)%4===3||a.lastJob==='field';
  if(!a.fled&&age>5&&(v.order<58||burghRoll(v)<.28)){
   for(const g of rear){
    const r=[g.x-d.square[0],g.y-d.square[1]],len=Math.hypot(...r)||1;
    const point=[g.x+r[0]*140/len,g.y+r[1]*140/len];
    if(!insideRing(d,paths(d).snap(point))&&send(p,'escape',point)){a.fled=true;return hazards}
   }
  }
  const worker=pool.at(-1);
  if(wood&&send(worker,'wood',d.wood)){a.lastJob='wood';return hazards}
  if(Math.floor(t/24)%4!==3)for(const pt of d.fields)if(send(worker,'field',pt)){a.lastJob='field';return hazards}
  if(!wood&&send(worker,'wood',d.wood))a.lastJob='wood'
 }else{
  if(!a.stolen&&v.order<48&&v.food>0&&v.food<count(v)&&burghRoll(v)<.43&&send(p,'theft',offset(d.square,0,20)))return hazards;
  if(v.food<count(v)&&v.gold>=2&&rear.length&&!a.tried){
   const g=rear.at(-1);
   if(send(pool.at(-1),'secret',[g.x,g.y])){a.tried=true;return hazards}
  }
  if(v.food&&v.wood&&a.milled<Math.ceil(count(v)/3))send(pool.at(-1),'mill',offset(d.square,0,10))
 }
 return hazards
}
