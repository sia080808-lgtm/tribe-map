// Wartime refuge is temporary. Keep each resident's uid, family and normal bed.
const refugeName=k=>k==='hall'?'성 안':k==='chapel'?'예배당':'엄폐';
const refugeGuests=(v,k)=>v.people.filter(p=>p.flight?.inside&&p.flight.dest===k);
const sealed=v=>!!v.alarm&&!v.alarm.clear;
function warHazards(d,z,t){
 const danger=[[...d.gate,116]];
 const length=dist(d.exit,d.gate);
 for(let a=55;a<length+55;a+=55)danger.push([...front(d,a),83]);
 for(const q of z.line?.units||[])if(q.hp&&q.enter<=t&&(q.attack||q.special==='post'))danger.push([...q.pt,99]);
 for(const q of z.line?.shots||[])if(q.hit>=t)danger.push([...q.to,64]);
 if(z.field.camp&&z.line)for(const pt of z.line.camps)danger.push([...pt,71]);
 return danger
}
function guardRoster(v,z,t){
 const hired=guildWatch57(v);
 const d=estates[v.i],rank=p=>(hired.includes(p)?-3000:serviceBand(v,p)?-1500:p.job===8?0:1200)+dist([p.x,p.y],d.gate);
 return v.people.filter(p=>able(p)&&canEnlist(v,p)&&ageOf(p,t)>=18&&p.job!==7)
  .sort((a,b)=>rank(a)-rank(b)).slice(0,Math.min(nArmy(v),Math.max(2,Math.ceil(z.n*.87)))+hired.length)
}
function beginAlarm(v,z){
 cancelWater(v);
 const d=estates[v.i],t=v.t;
 for(const p of v.people)if(p.errand)endErrand(v,p);
 if(v.theft)closeTheft(v,v.theft,'비상사태로 수색 중단');
 v.alarm={id:z.id,at:t,stock:v.food,issued:0,short:0,closed:z.field.start,gate:!!z.field.wall,blocked:0};
 v.ritual=0;delete v.serviceAt;delete v.familyScene;
 if(!z.line)for(const [j,p] of guardRoster(v,z,t).entries()){
  p.call=true;p.job=8;p.rescue='성문 소집';p.phase=0;p.task='';
  walkTo(p,front(d,-36-21*Math.floor(j/2),j%2?22:-22))
 }
 for(const r of world.roads){
  const trip=r.trip;
  if(!trip||trip.ambush||trip.a!==v.i&&trip.b!==v.i)continue;
  const driver=V(trip.a).people.find(p=>p.id===trip.worker&&p.mission==='cart');
  if(trip.a===v.i&&driver&&!driver.station){
   // The wagon has not left. Return both sides of the sale exactly once.
   if(trip.herd)trip.herd.forEach(h=>stableHorse(v,h));else change(v,trip.g,trip.n);V(trip.b).gold+=trip.fee+(trip.toll||0);
   if(trip.escort)release(v,'escort57',r.id);
   if(trip.via!=null&&trip.passUntil>v.t&&!guild57(v).relay[trip.g])
    v.guild57.relay[trip.g]={from:trip.via,until:trip.passUntil};
   const horse=v.stud?.adults.find(h=>h.id===trip.horse);if(horse)unbridle(horse);
   driver.mission='';driver.job=9;driver.phase=0;driver.path=[];r.trip=null
  }
 }
 atVillage(v.i,()=>add('비상종이 울렸다. 밭과 일터를 비우고 성과 예배당으로 피신한다.','피난'))
}
function startFlight(p,t){
 p.flight={start:t,steps:0,dest:'',inside:false};
 cancelTask(V(p.home),p);p.job=9;p.phase=0;p.task='';p.path=[];p.rescue='피난 중';
 delete p.benchAt;delete p.homeSince;
}
function routeFlight(p,route){
 const f=p.flight,{out,index}=route([p.x,p.y]);
 f.dest=['hall','chapel'][index]||'';p.path=out;
 p.aim=out.at(-1)||[p.x,p.y];
 p.rescue=f.dest==='hall'?'성으로 피난 중':f.dest==='chapel'?'예배당으로 피난 중':'엄폐 중'
}
function flightStep(p,t){
 const f=p.flight;
 if(f?.inside)return;
 const child=ageOf(p,t)<13,elder=ageOf(p,t)>=60;
 let stride=p.call?10.6:elder?8.4:child?10.1:11.2+(p.id%5)*.5;
 stride*=paceOf(p);
 if(f&&t-f.start<(p.id%5)*.1)return;
 while(p.path.length&&stride>.001){
  const [x,y]=p.path[0],dx=x-p.x,dy=y-p.y,len=Math.hypot(dx,dy),run=Math.min(stride,len);
  if(Math.abs(dx)>.01)p.dir=Math.sign(dx);
  if(len<=stride){p.x=x;p.y=y;p.path.shift()}
  else{p.x+=dx*run/len;p.y+=dy*run/len}
  if(f)f.steps+=run;
  stride-=run
 }
 if(p.path.length)return;
 if(p.call){p.phase=1;return}
 if(f.duty)return;
 if(f.dest){
  f.inside=true;f.enter=t;delete f.transfer;p.rescue=refugeName(f.dest)+' 대피 완료'
 }else f.hiding=true
}
function resumeTown(v){
 delete v.alarm;
 for(const p of v.people)if(p.flight||p.call){
  delete p.flight;delete p.call;releaseCrew(v,p)
 }
}
function liftAlarm(v){
 const a=v.alarm;if(!a||a.clear)return;
 a.clear=v.t;
 v.lastSiege={...a,left:v.food};
 atVillage(v.i,()=>add('전투가 끝났다. 피난처에서 차례로 나와 일터로 돌아간다. 배급 '+a.issued+' · 부족 '+a.short,'복귀'))
}
function alarmTick(v,z){
 const t=v.t,d=estates[v.i];
 if(v.occupation){
  const o=v.occupation;
  z={id:o.war,field:{},line:{units:o.squad.map(m=>({pt:occupierPose(m,t).pt,hp:1,attack:true,enter:0})),shots:[]}}
 }
 if(v.alarm&&z&&v.alarm.id!==z.id)resumeTown(v);
 if(!v.alarm){
  if(!z||t<z.field.start-8)return;
  beginAlarm(v,z)
 }
 const a=v.alarm;
 if(!z){
  liftAlarm(v);
  for(const p of v.people)if((p.flight||p.call)&&t>=a.clear+1+(p.id%9)*.37){
   delete p.flight;delete p.call;
   if(a.suspect===p.uid){
    const e=bookLocal(v,v.i,'theft',p.name,'배급 곡식 절도',[p.x,p.y],{proof:true,uid:p.uid});
    p.custody=e.id;p.rescue='구금 중';p.job=9;p.path=[];continue
   }
   releaseCrew(v,p);
   if(v.damage?.[p.house]){p.job=15;p.phase=0;walkTo(p,doorOf(v,p))}
  }
  if(!v.people.some(p=>p.flight||p.call))delete v.alarm;
  return
 }
 if(v.gap&&!a.breach){
  a.breach=t;atVillage(v.i,()=>add('방어선이 무너졌다. 성과 예배당에서 대피를 이어간다.','피난'))
 }
 const hazards=cordonTick(v,z);
 let route,openRoute,second;
 const entrances=[offset(d.hall,0,23),offset(d.shrine,0,23)];
 const recheck=Math.round(t*10)%6===0;
 for(const p of v.people){
  if(p.call){flightStep(p,t);continue}
  if(!p.flight){
   if(!able(p))continue;
   startFlight(p,t)
  }
  const f=p.flight;
  if(z.line&& !f.inside && z.line.units.some(u=>u.attack&&u.hp&&u.enter<=t&&dist(u.pt,[p.x,p.y])<72)){
   if(f.duty)headIn(p);
   f.hiding=true;f.dest='';f.planned=false;p.path=[];p.rescue='엄폐 중';continue
  }
  if(f.duty&&cordonStep(v,p,z,hazards))continue;
  if(f.transfer&&!f.moved&&t>=f.depart&&f.inside){
   if(v.occupation){delete f.transfer;continue}
   second??=paths(d).refugeRoutes([entrances[Number(f.transfer==='chapel')]],warHazards(d,z,t));
   if(second([p.x,p.y]).index<0){delete f.transfer;continue}
   f.moved=true;f.inside=false;f.planned=false;f.start=t;f.steps=0;a.moves++
  }
  if(f.inside)continue;
  // Rebels can take up arms at the very doorstep of a neighbour.
  // Take cover on the spot until there is a clear path out.
  if(v.rising&&z.line.units.some(u=>u.hp&&dist(u.pt,[p.x,p.y])<80)){
   f.hiding=true;f.dest='';f.planned=false;p.path=[];p.rescue='엄폐 중';continue
  }
  if(!f.planned||recheck&&(!f.dest||z.line)){
   route??=paths(d).refugeRoutes(entrances,warHazards(d,z,t));
   f.planned=true;f.hiding=false;
   if(f.transfer){
    second??=paths(d).refugeRoutes([entrances[Number(f.transfer==='chapel')]],warHazards(d,z,t));
    routeFlight(p,pos=>{const r=second(pos);return r.index<0?r:{out:r.out,index:Number(f.transfer==='chapel')}})
   }else routeFlight(p,route);
   // On a one-bridge island the future cordon can cut off the only exit.
   // Only cross if the person can clear the gate before the attack.
   if(!f.dest&&!z.line&&t<a.closed-2){
    openRoute??=paths(d).refugeRoutes(entrances,[]);
    const trial=openRoute([p.x,p.y]);
    let len=0,prev=[p.x,p.y];
    for(const pt of trial.out){
     const inward=q=>-(q[0]-d.gate[0])*d.out[0]-(q[1]-d.gate[1])*d.out[1];
     const depth=inward(prev),next=inward(pt);
     if(depth>=125)break;
     if(next>=125){len+=dist(prev,pt)*(125-depth)/(next-depth);break}
     len+=dist(prev,pt);prev=pt
    }
    if(trial.index>=0&&len/83+.45<a.closed-t-1.2)routeFlight(p,openRoute)
   }
  }
  flightStep(p,t)
 }
}
// A ration distributed now is credited against the next seasonal meal.
function issueRations(v){
 if(!sealed(v)||v.t%8||v.t%24===0)return;
 const n=count(v),budget=Math.max(1,n-(stock(v,4)>0?3:0));
 const need=Math.max(0,Math.floor(budget*(v.t%24)/24)-(v.paidGrain||0));
 const paid=Math.min(v.food,need);
 v.food-=paid;v.paidGrain=(v.paidGrain||0)+paid;v.alarm.issued+=paid;
 if(paid<need&&!v.alarm.warned){
  v.alarm.warned=true;add('배급할 곡식이 모자란다. 교역로가 열릴 때까지 버텨야 한다.','식량 부족')
 }
}
function settleRations(v,cost){
 const due=Math.max(0,cost-(v.paidGrain||0)),paid=Math.min(due,v.food);
 // Return any unused portion when the population or salt supply changed.
 const credit=Math.max(0,(v.paidGrain||0)-cost);
 delete v.paidGrain;v.food+=credit-paid;
 if(sealed(v)){v.alarm.issued=Math.max(0,v.alarm.issued+paid-credit);v.alarm.short+=due-paid}
 return due-paid
}
