// An illustrated entry in the village record. Figures depict the recorded
// activity, without generating extra residents or consuming simulation turns.
function schoolSign(x,y,level){
 local(x+17,y-21,.86,()=>{
  path('M-12 -6Q-6 -9 0 -5Q6 -9 12 -6V6Q6 3 0 7Q-6 3 -12 6ZM0 -5V7',1.7,paper);
  if(level===3)path('M-9 -3L-3 -2M3 -2L9 -3',1.7,'',verm)
 })
}
function manuscript(x,y,z){
 local(x,y,z,()=>{
  path('M-22 -8Q-10 -13 0 -7Q11 -13 22 -8L25 2Q12 -2 0 4Q-14 -2 -25 2ZM0 -7V4',1.6,paper);
  for(const side of [-1,1])for(const a of [-6,-3])line([side*5,a+1,side*17,a],1)
 })
}
function courtHarp(x,y,z,t){
 local(x,y,z,()=>{
  path('M-16 -2Q-9 -26 -9 -38Q0 -44 16 -32Q17 -14 9 -1ZM-12 -6L-6 -35Q3 -37 12 -30L7 -6Z',1.9,'#e8d4b3');
  for(let j=0;j<6;j++){const u=-6+3*j;line([u,-35+j,u+.5*sin(t*10+j),-17,u-3,-6],.91)}
  path('M-18 -3H13V1H-18Z',1.55,paper)
 })
}
function culturePlate(e,t){
 const k=e?.k,n=e?.school||0;
 let pupil=0;
 const figure=(x,y,z,i,dir,act)=>local(x,y,z,()=>{
  const lead=k===2?x===199:k===0||k===4?x===90:true;
  const j=lead?0:++pupil;
  const uid=e?.uids?.[j],person=uid&&world.v.map(v=>kin(v,uid)).find(Boolean);
  if(!uid||!person&&!world.v.some(v=>v.past?.some(q=>q.uid===uid)))return;
  tagFace({person,pastUid:uid,name:lead?e?.artist:e?.people[j-1],role:lead?'활동 담당자':'참가자',act:pursuits[k]+' · 활동 기록'});
  c.scale(dir,1);line([-4,-10,-5,0,-2,0],2);line([4,-10,6,0,9,0],2);
  c.rotate(.026*sin(t*2+i));if(person)dressResident(person,true,false);else civilian(chosen,i);act()
 });
 if(k===3){
  line([13,192,426,192],2.3);
  for(let j=0;j<7;j++)pine(280+j*22,107+sin(j)*9,.59);
  standard(armsOf(chosen),54,109,1.01,t);
  for(const x of [347,392])line([370,125,x,191],3);
  for(let j=4;j>=1;j--){c.beginPath();c.ellipse(369,129,7*j,9*j,0,0,2*Math.PI);c.fillStyle=j===1?verm:paper;c.fill();c.strokeStyle=ink;c.lineWidth=1.8;c.stroke()}
  const q=t%3.6,f=smooth(.4,1.65,q)-smooth(1.65,1.78,q),u=smooth(1.67,2.11,q);
  figure(106,190,2.46,3,1,()=>{
   line([4,-20,19,-24],2.4);line([-5,-18,-10,-22,13-17*f,-24],2.1);
   path('M13 -45Q32 -24 13 -3M13 -45L'+(13-17*f)+' -24L13 -3',1.6)
  });
  if(q<2.95)local(tween(168-35*f,367,u),131-13*sin(Math.PI*u),1,()=>path('M-33 0H0L-7 -3M-26 0L-32 -4M-26 0L-32 4',2));
  return
 }
 path('M35 194V65L215 13L402 65V194ZM35 66H402M215 13V66M101 66L215 31L345 66M15 195H424',2.4,paper);
 for(const x of [43,394])line([x,68,x,193],3);
 if(!e){roomWindow(215,128,true);trestle(215,193,0);return}
 roomWindow(93,127,n>=2);roomWindow(341,127,n>=2);
 local(217,67,.95,()=>hangingShield(0,0,armsOf(chosen),t));
 if(n>=2)for(const x of [153,280]){
  line([x-29,106,x+29,106],2);
  for(let j=0;j<(n===3?8:4);j++)path('M'+(x-25+j*6)+' 105v-'+(16+j%3*3)+'h5V105Z',1.2,j%3?paper:'#ddc7a0')
 }
 if(k===2){
  for(const x of [105,323])figure(x,193,1.44,1,x===105?1:-1,()=>line([3,-19,12,-14,13,-18+3*sin(t*7)],2));
  figure(199,193,1.82,2,1,()=>{
   courtHarp(22,0,.9,t);
   for(const a of [-1,1])line([a*6,-20,a*8,-15,19+4*sin(t*7+a),-21+a*4+3*cos(t*5)],2)
  });
  return
 }
 if(k===1){
  line([262,110,234,194,262,110,292,194],3.1);
  path('M232 105H291V173H232ZM237 110H286V168H237Z',1.8,paper);
  path('M240 162Q284 132 259 118Q243 115 246 132Q248 146 268 143Q284 140 280 124',2.1,'',verm);
  for(let j=0;j<6;j++)dot(246+6*j,156-5*j,2.7,'#bb8a37');
  figure(177,193,1.8,2,1,()=>{
   const y=-24+5*sin(t*3);
   path('M5 -20L18 -17L27 '+y+'L41 '+(y-6),2)
  });
  trestle(108,193,3);return
 }
 const count=k===4?2:Math.min(3,e.people.length);
 figure(90,192,1.6,1,1,()=>{line([5,-22,13,-15,24,-27+4*sin(t*3)],2.2);manuscript(15,-17,.67)});
 for(let i=0;i<count;i++){
  const x=171+i*(count===2?121:80);
  figure(x,192,k===4?1.56:1.28,i+1,-1,()=>{
   const a=15+sin(t*5+i)*3;
   line([4,-17,11,-11,a,-16],2);line([a,-15,a-7,-29],1.2)
  });
  local(x-3,193,.92,()=>trestle(0,0,0));manuscript(x-10,173,.75)
 }
}
function cultureRoom(el,t){
 const a=s.arts,history=a?.history||[],e=history.find(h=>h.t===el.folio)||history[0];
 const label=culturePause(s)||(!a?.school?'두 계절 연속 여유가 생기면 글방을 열어요.':'다음 계절의 후원을 준비해요.');
 const stamp=[e?.t,a?.season,label,s.styles.wave].join('/');
 if(el.members!==stamp&&!director.held.size){
  el.members=stamp;
  const levels=a?.scores||[0,0,0,0,0];
  $('roomList').innerHTML='<h3>'+schools[a?.school||0]+'</h3>'+row('글을 익힌 주민',s.people.filter(p=>p.lessons>=3).length+'명')+
   row('누적 후원',(a?.spent||0)+'닢')+'<p>'+label+'</p>'+
   (a?.school===1?'<small>글공부 두 차례와 기록관, 장터, 주민 15명이 필요해요.</small>':
    a?.school===2?'<small>성벽과 주민 23명, 글공부 네 차례와 연구 기록, 지식 36이 필요해요.</small>':'')+
   '<h3>문화와 학문</h3>'+pursuits.map((n,j)=>row(n,levels[j]+'회')).join('')+
   row('옷과 장신구',a?.trim?'금실 옷깃　›':'유행 보기　›','fashion')+
   (e?'<h3>활동 기록</h3><p>'+esc(e.artist+' · '+e.people.join(', '))+'</p>'+history.map(h=>row(date(h.t).split(' · ')[0],pursuits[h.k]+' · '+h.cost+'닢　›','folio-'+h.t)).join(''):'')
 }
 roomText($('roomLine'),e?'기록 · '+pursuits[e.k]+' · '+e.artist:'곳간이 차고 마을이 안정되길 기다려요.');
 sketch(el,()=>culturePlate(e,t))
}
