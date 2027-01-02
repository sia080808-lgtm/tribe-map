// All durations and risks below are game balance parameters. A patient's
// rolls are drawn once, so camera changes and reloads cannot reroll a wound.
const woundParts={arm:'팔',leg:'다리',body:'몸통',head:'머리'};
const injuryNames=['경상','중상','위중'];
const careRoles={herbal:'약초사',deacon:'부제',surgeon:'외과의',student:'수련생'};
const careHouse=v=>['약초사의 왕진','예배당 구호실','예배당 부속 치료소'][v.clinic?.level||0];
const careBeds=v=>[1,2,4][v.clinic?.level||0];
const medicalRole=(v,p)=>v.clinic?.team?.[p.uid];
const limitedWork=p=>!!(p.disability||p.convalescent);
const canEnlist=(v,p)=>!limitedWork(p)&&!medicalRole(v,p);
const paceOf=p=>p.disability?.leg?(p.disability.cane?.54:.7):p.convalescent?.part==='leg'?.74:1;
const woundLabel=e=>e.injury?woundParts[e.injury.part]+' '+injuryNames[e.injury.grade]+(e.injury.infected?' · 감염':''):'부상';
function clinicNews(v,msg){
 const r=v.clinic;
 (r.recent??=[]).unshift([villageYear(v),msg]);r.recent.length=Math.min(8,r.recent.length);
 atVillage(v.i,()=>add(msg,'치료'))
}
function medicalRoster(v){
 const r=v.clinic??={level:0,team:{},fees:0,saved:0,lost:0};
 const team=r.team,staff=role=>v.people.find(p=>team[p.uid]===role);
 for(const uid of Object.keys(team))if(!kin(v,uid))delete team[uid];
 const candidates=()=>v.people.filter(p=>!team[p.uid]&&!p.noble&&!p.custody&&!p.mission&&!p.station&&!p.call&&(!p.rescue||p.flight)&&ageOf(p,v.t)>=18&&ageOf(p,v.t)<70);
 const select=(role,rank)=>{
  if(staff(role))return;
  const p=candidates().sort((a,b)=>rank(b)-rank(a))[0];if(!p)return;
  team[p.uid]=role;p.practice??=0;noteLife(p,careRoles[role]+' 일을 맡았다.',v.t)
 };
 const skill=p=>aptitude(p,8,v.t)*.37+(p.practice||0)*12+(p.trait===0?7:0)+(p.trait===3?4:0)+(p.renown||0);
 if(!staff('surgeon')&&!staff('herbal')){
  const heir=staff('student');
  if(heir)team[heir.uid]=r.level===2&&heir.practice>=3?'surgeon':'herbal';
  else select('herbal',skill)
 }
 // Furnish the existing chapel, keeping the same footprint and entrance.
 if(!sealed(v)&&!v.occupation&&!v.hunger&&!v.raid&&!ruins.has(v)&&v.food>count(v)){
  if(!r.level&&working(v,'book')&&count(v)>=12&&v.wood>=6&&v.gold>=6){
   v.gold-=2;v.wood-=2;r.level=1;r.opened56=v.t;clinicNews(v,'예배당에 구호실을 마련했다.')
  }else if(r.level===1&&v.t-(r.opened56??-192)>=192&&working(v,'market')&&count(v)>=16&&v.lore>=36&&v.wood>=7&&v.gold>=9&&v.stone>=4){
   v.gold-=4;v.wood-=3;v.stone-=2;r.level=2;clinicNews(v,'예배당 구호실을 네 병상의 치료소로 넓혔다.')
  }
 }
 if(r.level&&count(v)>=9)select('deacon',p=>p.renown+(p.trait===0?6:0));
 if(r.level===2){
  const h=staff('herbal');
  if(h&&!staff('surgeon')){
   team[h.uid]='surgeon';noteLife(h,'외과의로 일하기 시작했다.',v.t)
  }
  const student=staff('student');
  if(student&&student.practice>=3){
   team[student.uid]='surgeon';noteLife(student,'수련을 마치고 외과의가 되었다.',v.t);
   clinicNews(v,student.name+' · 수련을 마치고 환자를 맡는다.')
  }
  if(Object.keys(team).length<4&&count(v)>=15)select('student',p=>-ageOf(p,v.t)+(p.trait===3?6:0))
 }
 return r
}
function healthTick(v){
 if(!v.clinic||v.t%8===0)medicalRoster(v);
 for(const p of v.people)if(p.convalescent&&v.t>=p.convalescent.until){
  delete p.convalescent;noteLife(p,'몸이 나아 평소 일을 다시 할 수 있다.',v.t)
 }
}
function newWound(e,p,armour){
 let seed=(Math.round(e.t*10)+p.id*191+e.home*41+e.j*431+(Number(e.war)||0)*7079)>>>0;
 const draw=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const part=['leg','arm','body','leg','arm','head'][Math.floor(draw()*6)];
 const hit=draw()-.055*(armour||0);
 return {part,grade:hit<.4?0:hit<.8?1:2,health:limit(1-(p.wounds||0)*.06-(p.headache>e.t?.14:0)-(!(p.fedUntil>e.t)&&V(e.home).hunger?.14:0),.45,1),
  infection:draw(),fatal:draw(),scar:draw(),weak:draw()}
}
function startTreatment(v,p,e,t){
 if(!v.clinic)medicalRoster(v);
 const a=e.injury;
 e.start=t;e.herbs=stock(v,5)>0;if(e.herbs)change(v,5,-1);
 // Old saves do not retroactively acquire a lethal injury.
 if(!a){e.recovered=t+(e.herbs?12:21);return}
 a.delay=Math.max(0,t-e.t-10);a.exam=t+6;a.nutrition=!!(v.food>0&&!v.hunger);
 if(a.grade&&a.nutrition)v.food--;
 e.recovered=t+[13,25,37][a.grade]+(e.herbs?0:6);
 clinicNews(v,p.name+' · '+woundLabel(e)+' 치료를 시작했다.')
}
function triage(v){
 const list=world.aid.filter(e=>e.home===v.i&&!e.dead&&!e.walkHome&&e.injury&&e.start!=null&&!e.outcome);
 list.sort((a,b)=>b.injury.grade-a.injury.grade||a.start-b.start);
 for(const [i,e] of list.entries())e.injury.bedded=i<careBeds(v);
 return list
}
function callHealer(v,e,t){
 const a=e.injury;if(a.doctor||t>=e.recovered||t<(a.next||0))return;
 a.next=t+1;
 const rank=p=>({surgeon:20,herbal:12,deacon:6,student:1}[medicalRole(v,p)])+Math.min(p.practice||0,5);
 const staff=v.people.filter(p=>medicalRole(v,p)&&wardVolunteer(v,p,t)&&p.uid!==e.uid).sort((x,y)=>rank(y)-rank(x));
 const d=estates[v.i],z=conflict(v.i)?.war;
 const danger=z?.b===v.i&&z.line?z.line.units.filter(u=>u.hp&&u.attack&&u.enter<=t).map(u=>[...u.pt,72]):[];
 for(const q of staff){
  const role=medicalRole(v,q);
  if(role==='student'&&a.grade>0)continue;
  const target=paths(d).snap(offset(e.bed,-32,0)),route=aidRoad(d,[q.x,q.y],target,danger);
  if(!route)continue;
  const at=t+Math.max(.65,route.total/(78*paceOf(q)));if(at+3>=e.recovered)continue;
  assignHand(v,q,careRoles[role]+' · 왕진');
  a.doctor={uid:q.uid,role,route,start:t,at,end:at+5+a.grade*1.5};
  if(role==='surgeon'&&a.bedded&&count(v)>=13){
   const pupil=staff.find(o=>medicalRole(v,o)==='student'&&o!==q);
   if(pupil){
    const road=aidRoad(d,[pupil.x,pupil.y],paths(d).snap(offset(e.bed,-10,23)),danger);
    const reach=road?t+Math.max(.65,road.total/(75*paceOf(pupil))):Infinity;
    if(reach+1<a.doctor.end){assignHand(v,pupil,'외과의 보조');a.student={uid:pupil.uid,role:'student',route:road,start:t,at:reach,end:a.doctor.end}}
   }
  }
  return
 }
}
function leaveVisit(v,m){
 if(!m||m.done)return;
 const p=kin(v,m.uid);m.done=true;
 if(p)releaseCrew(v,p)
}
function treatVisit(v,p,e,t){
 const a=e.injury;
 for(const m of [a.doctor,a.student]){
  if(!m||m.done)continue;
  const q=kin(v,m.uid);if(!q){m.done=true;continue}
  setFoot(q,tread(m.route,(t-m.start)/(m.at-m.start)));
  if(t<m.at)continue;
  if(!m.seen){
   m.seen=true;q.rescue=careRoles[m.role]+' · '+(m===a.student?'붕대 준비':'상처 치료');
   if(m===a.doctor){
    a.skill=({surgeon:3,herbal:2,deacon:1,student:.7}[m.role])+Math.min(1.5,(q.practice||0)*.18);
    if(m.role!=='deacon'){
     const payer=p.coins>=1?p:v.gold>=1?v:null;
     if(payer){
      if(payer===v)v.gold--;else p.coins--;
      q.coins++;v.clinic.fees++;a.paid=payer===v?'영지 부담':'본인 부담'
     }else a.paid='무상 진료'
    }else a.paid='무상 진료';
    noteLife(p,q.name+'에게 '+woundParts[a.part]+' 치료를 받았다.',t)
   }
  }
  if(t>=m.end){q.practice=(q.practice||0)+1;trainCraft(q,8,6,t);leaveVisit(v,m)}
 }
}
function endVisit(v,e){
 leaveVisit(v,e.injury?.doctor);leaveVisit(v,e.injury?.student)
}
function woundReview(v,p,e,t){
 const a=e.injury;
 if(!a||e.outcome)return;
 treatVisit(v,p,e,t);
 const nurse=!!(e.helper&&t>=e.nurseAt),skill=a.skill||0;
 const strain=(50-abilityAt(p,2,v.t))*.0012+Math.max(0,e.age-48)*.006+(1-a.health)*.26+Math.min(.25,a.delay*.006)+((!a.nutrition||v.hunger)?.11:0);
 const care=(blessed45(p,"heal",t)?.22:0)+(a.bedded?.07:0)+(nurse?.045:0)+(e.herbs?.085:0)+skill*.045;
 if(!a.checked&&t>=a.exam){
  a.checked=true;
  if(a.infection<limit(.13+a.grade*.145+strain-care,.02,.84)){
   a.infected=true;e.recovered+=10;
   noteLife(p,'상처가 덧나 열이 올랐다.',t);clinicNews(v,p.name+' · 상처가 덧나 치료가 길어진다.')
  }
 }
 if(t<e.recovered)return;
 endVisit(v,e);
 const fatal=[-.24,.035,.25][a.grade]+(a.infected?.24:0)+strain*.8-care;
 if((a.grade||a.infected)&&a.fatal<limit(fatal,.01,.88)&&count(v)>6&&v.people.filter(q=>ageOf(q,t)>=18).length>3&&!shelter45(v,p,t)){
  e.outcome='사망';e.dead=true;e.diedAt=t;v.clinic.lost++;
  if(e.helper){releaseCrew(v,kin(v,e.helper));delete e.helper}
  delete e.start;delete e.approach;delete e.nurseAt;
  recordWarDeath(v,p,e,t);clinicNews(v,p.name+' · '+woundLabel(e)+' 치료 중 숨졌다.');return
 }
 v.clinic.saved++;
 const lasting=a.grade>0&&a.scar<limit(.16+a.grade*.18+(a.infected?.16:0)+strain*.4-care,.06,.88);
 if(lasting){
  const disability=p.disability??={};
  if(a.part==='leg'){
   disability.leg=true;disability.cane=!!(disability.cane||a.grade===2||a.weak<.43)
  }else if(a.part==='arm')disability.arm=true;
  else disability.weak=true;
  e.outcome=impairment(p);
  const field=working(v,'market')?'장터':working(v,'book')?'기록관':'마을';
  noteLife(p,e.outcome+' · '+field+'에서 가벼운 일을 찾는다.',t)
 }else{
  e.outcome=a.grade?'요양':'회복';
  if(a.grade)p.convalescent={part:a.part,until:t+48};
  noteLife(p,woundParts[a.part]+' 상처가 아물었다.',t)
 }
 if(t-p.soul.lastAt<96)record45(v,'치료',p.name+' · '+woundLabel(e)+' 치료를 마쳤다. '+e.outcome,p);
 clinicNews(v,p.name+' · '+woundLabel(e)+' 치료를 마쳤다. '+e.outcome)
}
function impairment(p){
 const a=p.disability;
 return a?[a.leg?(a.cane?'지팡이 보행':'다리 절뚝임'):'',a.arm?'팔 후유증':'',a.weak?'체력 저하':''].filter(Boolean).join(' · '):p.convalescent?woundParts[p.convalescent.part]+' 요양':''
}
