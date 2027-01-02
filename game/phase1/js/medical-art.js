// Medical actions share the village ink, proportions, path clock and depth sort.
function clinicSign(level){
 if(!level)return;
 local(23,-12,.79,()=>{
  path('M-13 -1V-22H11V-1Z',1.75,paper);
  path('M-8 -8Q0 -6 7 -8L4 -3H-5ZM1 -8L7 -18',1.8);
  path('M-1 -8Q-2 -17 -9 -17Q-9 -11 -1 -8M-2 -11Q-3 -17 2 -20Q4 -15 -2 -11',1.4,'',verm)
 });
 if(level>1)path('M6 -14L12 -23H35L39 -14ZM7 -14V-2M37 -14V-2M17 -22L14 -14M27 -22L29 -14',1.55,paper)
}
function survivorInk(p,x,y,t,move,dir=1,z=1){
 const d=p.disability||{},limp=d.leg||p.convalescent?.part==='leg',arm=d.arm||p.convalescent?.part==='arm';
 const rhythm=t*(d.cane?6.2:limp?7.3:9)+p.id;
 const stride=move?sin(rhythm):0,down=move&&limp?Math.max(0,cos(rhythm)):0;
 local(x,y,z,()=>{
  c.scale(dir,1);
  const foot=limp?3+2*stride:5+4*stride;
  line([-4,-10,-6+stride,-5,-5-4*stride,-2*down,-2-4*stride,-2*down],2.25);
  line([4,-10,limp?8+down:5,-6,foot,0,foot+3,0],2.35);
  if(limp)path('M3 -8L9 -9L9 -5L4 -4Z',1.35,paper);
  const hand=18+stride*2;
  if(d.cane)line([hand-3,-19,hand+1,-19,hand+4+stride*2,-1],2.2);
  c.translate(0,down*2);c.rotate((d.cane?.13:d.weak?.08:0)+down*.09);dressResident(p,true);
  if(arm){
   path('M-7 -24L8 -12L-6 -11Z',1.7,paper);line([-9,-17,-6,-12,5,-15],2);
   line([6,-22,-5,-11],1.4,verm)
  }else line([-6,-20,-11,-14+stride*3],2);
  if(d.cane)line([5,-20,9,-15,hand-2,-21-down*3],2);
  else line([6,-21,11,-13-3*stride],2)
 })
}
function physicianInk(p,m,t,student=false){
 const u=t-m.at,reach=.5-.5*cos(u*3.9),deacon=m.role==='deacon';
 const mixing=u<1.85||student;
 local(0,0,student?.83:.94,()=>{
  line([-4,-8,-8,-1,-3,-1,4,-10,7,-1,12,-1],2.1);
  c.rotate(.15+reach*(mixing?.09:.28));dressResident(p,true);
  if(deacon)path('M-8 -24L1 -17L8 -24L7 -16L1 -11L-8 -17ZM1 -11V-6',1.45,paper);
  else path('M-9 -31Q-7 -40 5 -39L10 -32L-9 -31ZM-7 -21L5 -9L-8 -6Z',1.55,paper);
  if(mixing){
   line([-5,-19,3,-12,10,-13,7,-20,13,-19+reach*4],2.1);
   if(student)path('M8 -16H20V-11H8ZM11 -16V-11M16 -16V-11',1.5,paper);
   else{line([13,-13,17+3*reach,-23+5*reach],2);path('M6 -14H19L16 -9H9Z',1.75,paper)}
  }else{
   line([-7,-20,3,-13,13,-12,6,-21,11,-17,18,-15+reach*5],2.25);
   path('M13 -14L21 -16L22 -11L14 -9Z',1.4,paper)
  }
 })
}
function wardArt(e,t){
 const a=e.injury;if(!a)return;
 if(a.bedded&&s.clinic?.level){
  path('M-26 3V-3H25V3ZM-25 3V7M25 3V7M-20 3V7M20 3V7',1.6,paper);
  line([-21,0,19,0],1.1,verm)
 }
 if(a.infected&&!e.outcome)for(const j of [0,1,2]){
  const k=(t*.76+j/3)%1;
  local(12+j*5+sin(k*6),-18-9*k,1,()=>path('M0 1Q-2 -1 0 -4',1.35,'',verm))
 }
 for(const [m,student] of [[a.doctor,false],[a.student,true]]){
  if(!m||m.done||t<m.at)continue;
  const p=kin(s,m.uid);if(!p)continue;
  local(student?-10:-33,student?21:0,1,()=>{tagFace({person:p,act:student?"치료 보조 중":"부상자 치료 중"});if(student)c.scale(-1,1);physicianInk(p,m,t,student)})
 }
}
function approachingCare(e,t,layer,d){
 const a=e.injury;if(!a||e.dead||e.walkHome)return;
 for(const m of [a.doctor,a.student]){
  if(!m||m.done||t>=m.at)continue;
  const p=kin(s,m.uid);if(!p)continue;
  const [x,y,dir]=tread(m.route,(t-m.start)/(m.at-m.start));
  const [X,Y]=wallPose(d,x,y,14,14),student=m===a.student;
  onStreet(layer,p,X,Y,()=>indoorWalk(X,Y,dir,.92,t,true,()=>{
   dressResident(p,true);line([5,-19,10,-12],1.9);
   path('M4 -11L7 -15H12L15 -11V-5H4ZM5 -10H14',1.5,paper)
  }),{priority:-1,join:{event:e,amount:smooth(Math.max(m.start,m.at-.56),m.at,t),dx:student?-10:-33,dy:student?21:0}})
 }
}
function medicalPage(v){
 const c=v.clinic,all=(world.aid||[]).filter(e=>e.home===v.i&&!e.dead);
 const active=all.filter(e=>e.start!=null&&!e.walkHome&&!e.outcome);
 const team=v.people.filter(p=>medicalRole(v,p));
 let out='<h3>'+careHouse(v)+'</h3>'+row('병상',Math.min(active.length,careBeds(v))+' / '+careBeds(v)+'자리')+
  row('약초',stock(v,5)+'묶음')+row('치료비 수입',(c?.fees||0)+'닢')+row('치료를 마친 주민',(c?.saved||0)+'명 · 치료 중 사망 '+(c?.lost||0)+'명');
 out+='<small>치료비는 한 닢이에요. 형편이 어려우면 영지에서 내거나 무료로 돌봐요. 병상이 모자라면 위중한 사람부터 눕혀요.</small>';
 if(!c?.level)out+='<p>기록관을 짓고 주민이 열두 명이 되면 여유 자재로 예배당에 구호실을 꾸려요.</p>';
 else if(c.level===1)out+='<p>장터와 석공술을 갖춘 열여섯 명 이상의 마을에서는 자재를 모아 치료소를 열어요.</p>';
 out+='<h3>치료를 맡는 주민</h3>';
 for(const p of team)out+=row(careRoles[medicalRole(v,p)]+' '+esc(p.name),(p.practice||0)+'회 · '+duty(p)+'　›','bio'+p.id);
 if(!team.length)out+='<small>지금은 가족과 이웃이 돌봐요.</small>';
 if(all.length)out+='<h3>다친 사람들</h3>';
 for(const e of all){
  const a=e.injury,doctor=kin(v,a?.doctor?.uid),nurse=kin(v,e.helper);
  out+=row(esc(e.name)+' · '+woundLabel(e),careLabel(e,v.t)+'　›','care'+e.war+'/'+e.uid);
  if(e.start!=null&&!e.walkHome&&!e.outcome){
   const staff=[doctor?careRoles[a.doctor.role]+' '+doctor.name:'진료 대기',nurse?'간병 '+nurse.name:'',a?.paid||''].filter(Boolean);
   out+='<small>'+esc(staff.join(' · '))+'<br>'+(a&&!a.bedded?'임시 자리':'병상')+' · '+(e.herbs?'약초 사용':'약초 없음')+(a&&!a.nutrition?' · 식량 부족':'')+'</small>'
  }
 }
 const after=v.people.filter(limitedWork);
 if(after.length)out+='<h3>요양과 후유증</h3>'+after.map(p=>row(esc(p.name),impairment(p)+'　›','bio'+p.id)).join('');
 if(c?.recent?.length)out+='<h3>치료 기록</h3>'+c.recent.map(([y,m])=>'<p><small>'+y+'년</small>　'+esc(m)+'</p>').join('');
 return out
}
