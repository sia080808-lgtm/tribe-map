// A single set of floor contacts shared by stairs, walkers and furniture.
function staircase(x,y,X,Y,n){
 const dx=(X-x)/n,dy=(Y-y)/n;
 line([x+4,y,X+4,Y],2.45);
 for(let j=0;j<n;j++){
  const a=x+j*dx,b=y+j*dy;
  line([a,b,a,b+dy,a+dx,b+dy],1.7)
 }
 line([x,y-17,X,Y-17],1.55);
 for(const i of [0,n/2,n])line([x+dx*i,y+dy*i,x+dx*i,y+dy*i-17],1.5)
}
function roomCandle(x,y,t){
 local(x,y,1,()=>{
  path('M-5 0H5M-2 -1V-11H2V-1M0 -11V-13',1.65,paper);
  local(.68*sin(7*t),-14,1,()=>{c.scale(1,.83+.22*cos(11*t));path('M0 0Q-5 -3 1 -9Q5 -2 0 0',1.25,ink)})
 })
}
function indoorWalk(x,y,dir,z,t,moving,fn){
 local(x,y,z,()=>{
  c.scale(dir,1);
  const phase=t*12;
  for(const a of [-1,1]){
   const X=a*(4+(moving?sin(phase)*4:0)),Y=moving?Math.min(0,a*cos(phase)*3):0;
   line([a*3,-10,X,Y,X+3,Y],2.25)
  }
  c.translate(0,moving?-Math.abs(sin(phase))*1.6:.4*sin(t*3));
  fn()
 })
}
function stairTrip(q,from,foot,top,to,y,Y){
 const a=limit(q*3,0,1),b=limit((q-.333)*2.5,0,1),c=limit((q-.733)*3.75,0,1);
 return [tween(tween(tween(from,foot,a),top,b),to,c),tween(y,Y,b)]
}
// The council keeps its original votes. Recess pauses only their presentation.
function openHours(t){
 const h=dayTime(t);
 return Math.floor(t/dayLength)*26+Math.min(24,h)+Math.max(0,h-38)
}
function keepSchedule(t){
 const h=dayTime(t);
 if(h>=24&&h<27.6)return {phase:'retire',q:(h-24)/3.6};
 if(h>=27.6&&h<35)return {phase:'sleep',q:1};
 if(h>=35&&h<38)return {phase:'wake',q:(38-h)/3};
 return null
}
function keepGuard(x,y,dir,t,arm,walking,z=.84,slot='watch'){
 const person=office(s,slot);
 if(c.canvas.id==='roomPlate'&&!person)return;
 if(c.canvas.id==='roomPlate')tagFace({person,role:'경비병',act:walking?'순찰 중':'경계 중',military:true},x,y,42*z);
 local(x,y,z,()=>{
  c.scale(dir,1);
  if(person)return dutyFigure50(person,t,walking,1,watchLamp(t)&&!s.raid);
  troop(0,0,false,false,1,t*11,arm,walking?'march':'watch',watchLamp(t)&&!s.raid)
 })
}
function nightKeep(scene,t,arm){
 const {q,phase,present}=scene,h=dayTime(t);
 if(phase!=='sleep'){
  const [x,y]=stairTrip(q,244,172,116,82,207,120);
  const dir=phase==='retire'?-1:1;
  indoorWalk(x,y,dir,.84,t,true,()=>{
   if(present&&!leader(chosen).regent){tagFace({lord:leader(chosen),role:'영주',name:leader(chosen).nm,act:scene.line});lordFigure(arm,t,true)}
   else if(office(s,'steward')){tagFace({person:office(s,'steward'),role:'관리인',act:scene.line});dressResident(office(s,'steward'),true,false);line([5,-21,12,-15,15,-20],2)}
  })
 }
 // The steward collects the meal and extinguishes the last taper.
 if(phase==='retire'||phase==='wake'){
  const x=tween(295,327,smooth(0,.7,q));
  if(office(s,'clerk'))indoorWalk(x,208,-1,.84,t,q<.7,()=>{tagFace({person:office(s,'clerk'),role:'시종',act:scene.line});
   civilian(chosen,1);line([5,-21,12,-16,18,-21],2);
   line([8,-22,32,-22],2.4);path('M13 -28Q18 -18 26 -28Z',1.5,paper)
  });
  if(q<.5)roomCandle(299,187,t)
 }
 // Meet at the stair, pause for the relief, then separate.
 const approach=smooth(30.6,31.35,h),leave=smooth(31.6,32.2,h);
 const patrol=98-37*cos((h-24)*1.6);
 if(h<32.2){
  const x=tween(tween(patrol,99,approach),45,leave);
  const dir=leave>0?-1:approach>0?1:Math.sign(sin((h-24)*1.6))||1;
  keepGuard(x,208,dir,t,arm,approach<1||leave>0)
 }
 if(h>30.6){
  const x=tween(315,139,approach);
  const pace=Math.max(0,h-31.6)*1.2;
  keepGuard(x-39*(1-cos(pace)),208,sin(pace)>=0?-1:1,t+.5,arm,approach<1||pace>0,.84,h<32.2?"relief":"watch")
 }
 const upper=197+49*sin((h-24)*.75);
 if(!refugeGuests(s,'hall').length)keepGuard(upper,120,Math.sign(cos((h-24)*.75))||1,t,arm,true,.76,"upper")
}
function keepDetails(scene,t){
 const sleep=scene.phase==='sleep',night=sleep||scene.phase==='retire'||scene.phase==='wake';
 const role=scene.host;
 const state=scene.outing||scene.ceremony||({sleep:'침실에서 취침',retire:'침실로 이동',wake:'아래층으로 이동',alarm:'긴급 회의',meal:'저녁 식사',write:'기록 확인',report:'보고 듣기',hearing:'다툼 중재',ruins:'성 밖'})[scene.phase]||'평의회 참석';
 roomText($('hostDuty'),role+(scene.present&&!leader(chosen).regent?' '+leader(chosen).nm:'')+' · '+state);
 roomText($('guardDuty'),s.occupation?'점령 중':s.alarm?.inner&&!s.alarm.clear?'안쪽 방어선':scene.phase==='ruins'?'비어 있음':scene.phase==='alarm'?'성문 방어':night?dayTime(t)>=30.6&&dayTime(t)<32.2?'보초 교대':'복도와 대청 순찰':'성문 경비')
}
function keepInterior(t,life){
 const arm=armsOf(chosen),level=fortLevel(s),stone=level>=3,scene=life.court;
 const night=['retire','sleep','wake'].includes(scene.phase);
 const sheltering=refugeGuests(s,'hall').length;
 if(level<3)timberCourt53(level,chosen);
 else{
 path('M29 209V59L410 60V209ZM29 120L112 120M120 120H410M269 60V120M343 121V209',2.15,paper);

  courtLintel54(chosen,level)
 }
 line([18,210,136,211,243,210,425,211],2.35);
 dressedCourt(fortLevel(s),t);
 staircase(172,207,116,120,10);
 // Private chamber, gallery and the guard room. The crest remains above the bed.
 if(sheltering<=24){
 if(stone){
 path('M46 119L47 70H102L101 119M46 70Q55 85 74 72Q91 84 102 70',1.65);
 path('M46 71L58 75L50 92L55 109L46 107Z',1.45,ink);
 }
 const asleep=scene.phase==='sleep',l=leader(chosen),host=scene.present&&!l.regent;
 if(asleep&&host)tagFace({lord:l,name:SIM.nm(l),role:'영주',act:'취침 중'},76,120,23,47);
 restingBed(76,120,level===1?.73:.9,t,asleep&&(host||office(s,'steward')));
 if(level>=2)local(93,69,.45,()=>hangingShield(0,0,arm,t));
 if(night)path('M108 118V114L113 115V119H105',1.6,ink);
 }
 if(!sheltering){
  if(level===1)local(203,111,.7,()=>roomWindow(0,0,false));
  else{roomWindow(158,111,stone);roomWindow(235,111,stone)}
 }
 if(level>1)local(197,61,.95,()=>hangingShield(0,0,arm,t));
 if(sheltering)refugeRoom('hall',t);
 else if(life.people.length)drawLodging(life,t);
 else{
  if(level>1)for(let j=0;j<(stone?3:1);j++)local(292+j*19,108,.7,()=>bladeSample((j+s.styles.blade)%4));
  else path('M277 119V99H320V119ZM277 105H320M298 99V119M292 105H303V111H292Z',1.75,'#d9c29f');
  if(leader(chosen).heir&&scene.present){
   const full=night&&dayTime(t)>=26&&dayTime(t)<36;
   if(full)heirFace(367,120,'취침 중');
   restingBed(367,120,level===1?.65:.84,t,full)
  }
  else if(level>1)roomWindow(368,113,stone)
 }
 // The lower hearth, stairs and throne stay put during the change of watch.
 local(376,208,level===1?.56:.82,()=>hearthDrawing(0,0,t,scene.phase!=='sleep'));
 local(72,182,level===1?.68:1,()=>roomWindow(0,0,stone));
 if(night){
  local(54,27.3,.87,courtChair);
  nightKeep(scene,t,arm);
  local(54,27.3,.87,courtTable)
 }else{
  local(54,27.3,.87,()=>drawCourt(scene,t,arm));
  if(scene.phase!=='ruins'&&!s.occupation){
   keepGuard(62,208,1,t,arm,false);
   const x=185+41*sin(t*.69);
   if(!sheltering)keepGuard(x,120,cos(t*.69)<0?-1:1,t,arm,true,.74,"upper")
  }
 }
}

function inChapel(p){return p.job===7&&p.phase===1&&!p.mission&&!p.rescue}
function chapelLife(t){
 const h=dayTime(t),group=s.people.filter(p=>inChapel(p)&&!civicOf(s,p)).sort((a,b)=>(a.pewSince||0)-(b.pewSince||0)||a.id-b.id);
 const people=group.map((p,i)=>({p,slot:i,act:'pray'}));
 const result=(phase,line,priest,warden)=>({key:'chapel',phase,line:phase!=='warning'&&phase!=='ruins'&&(!office(s,'priest')||!office(s,'warden'))?
  (people.length?'주민들이 기도를 드려요.':office(s,'priest')?'사제가 예배당을 돌봐요.':'예배당이 조용해요.'):line,priest,warden,group,people});
 if(ruins.has(s))return result('ruins','예배당이 비어 있어요.','피난 중','피난 중');
 if(s.occupation&&s.alarm?.chapel)return result('warning','적군이 들이닥쳤어요. 모두 몸을 낮춰요.','주민 보호','항복');
 if(sealed(s)||s.raid||Object.values(s.damage||{}).some(f=>!f.out))
  return result('warning','멀리 있는 사람도 들을 수 있게 종을 울려요.','주민 돌보기','비상종 울리기');
 if(h>=25&&h<29)return result('retire','저녁 기도를 마치고 숙소로 올라가요.','숙소로 이동','숙소로 이동');
 if(h>=29&&h<35)return result('sleep','두 사람은 예배당 옆 숙소에서 잠들었어요.','숙소에서 취침','숙소에서 취침');
 if(h>=35&&h<38)return result('wake','새벽 종을 울리러 아래층으로 내려와요.','제단으로 이동',churchStage(s)===1?'종으로 이동':'종탑으로 이동');
 if(h>=38||h<1.1)return result('bell','새벽 종소리로 마을을 깨워요.','아침 기도','종 울리기');
 if(vigil48(t))return {...result('sermon','','공개 설교','증언 정리'),line:current47(s).name+'의 혐의를 두고 사제가 성서를 펼쳐 설교해요.'};
 if(s.worship?.ledger49?.festUntil>t)return {...result('service','','감사 기도','제단 꾸미기'),line:'대축일을 맞아 제단에 햇밀과 빵을 올렸어요.'};
 if(people.length||s.ritual>t)return result('service',people.length?'주민들이 무릎을 꿇고 함께 기도해요.':'사제가 기도서를 펼치고 주민들을 기다려요.','예배 인도','예배 돕기');
 if(h>=19.1&&h<20.7)return result('supper','저녁 종을 울린 뒤 저녁 식탁에 모여요.','식탁으로 이동','식탁으로 이동');
 if(h>=20.7&&h<24)return result('meal','사제와 성당지기가 빵을 나눠 먹어요.','저녁 식사','저녁 식사');
 if(h>=24)return result('vespers','식사를 마치고 조용히 기도해요.','저녁 기도','저녁 기도');
 if(h<7)return result('clean','아침 기도를 드리는 동안 성당지기가 바닥을 쓸어요.','아침 기도','바닥 쓸기');
 if(h<16)return result('scribe','사제가 책을 베껴 쓰고 성당지기는 촛대를 닦아요.','책 베껴 쓰기','촛대 닦기');
 return result('prepare','촛불을 밝히고 저녁 종을 울려요.','제단 정리','종 울리기')
}
function chapelRoster(f){
 const staff=(slot,k)=>{
  const p=office(s,slot);
  return row(civicNames[slot]+' '+(p?esc(p.name):'공석'),'<span id="'+k+'"></span>',p?'bio'+p.id:'')
 };
 const tombs=s.worship.lore.saints.filter(h=>h.dead);
 let html=(tombs.length?'<h3>성인의 묘소</h3>'+tombs.map(h=>row(esc(h.name),'순례 '+h.visits+'명　›','v46:history')).join(''):'')+churchPanel(s,true)+'<h3>예배당을 돌보는 사람들</h3>'+staff('priest','priestState')+staff('warden','wardenState')+
  row('치료와 요양',careHouse(s)+'　›','clinic')+
  (current47(s)?trialLink47(s):'')+row('마을의 기도','<span id="petition"></span>　›','pray')+
  '<h3>예배에 온 주민　'+f.group.length+'명</h3>';
 if(sealed(s))html+='<p>피난하는 동안 예배를 쉬어요.</p>';
 else if(!f.group.length)html+='<p>여름과 겨울에 주민들이 모여요. 밤이 깊으면 다음 날 아침에 찾아와요.</p>';
 else html+=f.group.map(p=>'<div class="roomMember"><canvas width="78" height="100" data-resident="'+p.id+'"></canvas>'+registerRow(p)+'</div>').join('');
 return html+row('마을 사람들','전체 보기　›','folks')
}
function bellAt(x,y,t,ring,rope=true){
 const angle=ring?.49*sin(5*t):0;
 if(rope)line([x,y-2,x-2,179+angle*13.4],1.3);
 local(x,y,1,()=>{
  c.rotate(angle);
  path('M-5 0Q0 -9 5 0M-10 9Q-9 -1 0 0Q10 -1 11 11L14 23L18 28H-18L-13 22Z',1.9,paper);
  line([-14,23,14,23],1.7);
  local(0,19,1,()=>{c.rotate(-angle*2.2);line([0,7,0,13],2);dot(0,14,3.25)});
  if(ring&&Math.abs(angle)>.35)path('M-23 12l-5 -3M24 16l5 -2',1.65)
 })
}
function priestBody(t,act){
 const read=act==='service'||act==='clean'||act==='bell'||act==='scribe';
 const bow=act==='vespers'||act==='clean';
 c.rotate(bow?.17+.14*sin(t*3):.03*sin(t*2));
 path('M-7 -30L-14 -5Q-2 -2 13 -5L8 -29Z',1.95,ink);
 path('M-7 -31L-7 -39Q0 -45 7 -39L8 -32L3 -28H-4Z',1.7,paper);
 path('M-8 -34L-10 -41L-4 -43L-4 -39H6L7 -36Z',1.5,ink);
 dot(4,-34,1.2);
 path('M-7 -28L-1 -24L6 -29L6 -11L3 -10L0 -21L-3 -10L-6 -11Z',1.3,paper,paper);
 if(read){
  const q=sin(t*3);
  local(11,-19+q,1,()=>{
   path('M-9 -3L-11 -11L-1 -8L11 -11L9 -3L0 0ZM-1 -8L0 0',1.6,paper);
   if(act==='scribe')line([3,-6,9+3*sin(t*9),-19],1.75)
  });
  if(act==='service')line([6,-19,14,-15,23,-26+7*q],2.1)
 }else if(act==='meal')supperHand(t,2);
 else line([5,-22,12,-17,15,bow?-25:-16],2.1)
}
function chapelPlan(role,h){
 const priest=role===0,from=priest?99:251,to=priest?389:342,seat=priest?345:383;
 // Stagger the two stair trips so the figures don't pass through one another.
 if(h>=25&&h<29){
  const q=limit((h-25-(priest?0:1.05))/2.9,0,1);
  const [x,y]=stairTrip(q,seat,267,320,to,207,119);
  return {x,y,dir:q<.333?-1:1,moving:q>0&&q<1,asleep:q>=1}
 }
 if(h>=29&&h<35)return {asleep:true};
 if(h>=35&&h<38){
  const q=1-limit((h-35-(priest?.72:0))/2.25,0,1);
  const [x,y]=stairTrip(q,from,267,320,to,207,119);
  return {x,y,dir:-1,moving:q>0&&q<1,asleep:q>=1}
 }
 if(h>=19.1&&h<25){
  const q=priest?smooth(19.1,20.7,h):smooth(19.1,20.4,h);
  return {x:tween(from,seat,q),y:207,dir:q<1?1:priest?1:-1,moving:q<1}
 }
 return {x:from,y:207,dir:priest?1:-1}
}
function chapelPlate(t,f){
 const h=dayTime(t),k=f.phase,urgent=k==='warning',ring=urgent||k==='bell'||k==='prepare';
 const dark=k==='sleep',empty=k==='ruins';
 const visitors48=world.grace.book.ways.filter(q=>q.to===s.i&&still48(q,t));
 const atAltar=urgent||k==='service'||k==='sermon';
 const a=chapelPlan(0,atAltar?0:h),b=chapelPlan(1,atAltar?0:h);
 if(k==='scribe'){b.x=211;b.dir=1}
 if(k==='clean'){b.x=249-54*sin((h-1.1)/5.9*Math.PI);b.moving=true}
 const stage=churchStage(s),span=churchSpan[stage],lift=churchRise[stage];
 c.save();c.translate(leftTower52(stage),lift);
 nave41(t,stage,span,lift);
 c.save();c.translate(span,0);
 line([309,119,410,119],2.6);
 line([315,122,315,149],1.75);
 staircase(267,207,320,119,10);
 restingBed(342,119,.68,t,!empty&&b.asleep&&office(s,"warden"));
 restingBed(389,119,.68,t,!empty&&a.asleep&&office(s,"priest"));
 if(s.clinic?.level){
  roomWindow(375,157,false);
  path('M344 204V177H402V204M344 183H402M354 175V166H363V175M386 176L393 166M382 172H397L394 178H384Z',1.6,paper);
  if(s.clinic.level===2)path('M337 126V176H344V126M342 132H359V152H343ZM346 141H356M351 136V146',1.65,paper)
 }else roomWindow(367,177,false);
 if(sideBell54(stage)){
  const bx=bellAxis54()-span;
  line([bx,79,bx,95,263,95,263,179],1.25,'#755b40');
  bellAt(bx,56,t,ring,false);
  path('M234 111H289M240 110V102H252V110M272 110V99H284V110',1.7,paper)
 }else if(stage===1){
  // A small service bell hung from a beam, with no tower.
  line([264,102,262,180],1.35);
  local(264,107,.48,()=>bellAt(0,0,t,ring,false))
 }else if(stage===2){
  line([264,68,262,179],1.35);line([236,106,290,106],2);
  local(263,73,.74,()=>bellAt(0,0,t,ring,false))
 }else{
  path('M239 62H286M245 66V107H281V66M238 110H289M232 151V182M293 120V150',1.75);
  bellAt(263,70,t,ring)
 }
 c.restore();
 if(stage===1){
  path('M42 207V182H48V207ZM78 207V182H84V207ZM36 183V177L89 176V183ZM63 176V144M52 152H74',2,'#d4b485');
  line([47,197,78,186],1.8)
 }else path('M41 207V183H84V207ZM36 183V177H89V184ZM57 189H68M62 186V199M63 176V142M51 151H76',2,paper);
 if(!empty&&s.worship?.ledger49?.festUntil>t){
  path('M42 179H83V188L74 185L63 190L51 185L42 188Z',1.2,wine48);
  path('M52 176Q53 164 63 168Q74 167 75 176ZM58 169L61 173M65 169L68 173',1.3,wheat48);
  for(const x of [49,77])local(x,177,1,()=>{
   path('M0 0V-19M0 -7L-3 -10M0 -11L3 -14M0 -13L-3 -16',1.65,'',leaf48)
  })
 }
 if(!dark&&!empty){roomCandle(44,176,t);roomCandle(81,176,t+.8)}
 const benches=stage===1?(visitors48.length?1:2):[0,2,3,4,4][stage];
 for(let j=0;j<benches;j++)local(141+j*(stage>=3?51:46),206,1,()=>{
  path('M0 0V-12H34V0M0 -8H34',1.65,paper);
  if(stage>1)path('M5 -12V-19H34V-12',1.55,paper)
 });
 if(!empty){
  for(const [i,person] of [a,b].entries()){
   const worker=office(s,i?'warden':'priest');if(!worker||person.asleep)continue;
   const {x,y,dir,moving}=person;
   indoorWalk(x+span*smooth(125,239,x),y,dir,.94,t+i,moving,()=>{
    tagFace({person:worker,role:i?'성당지기':'사제',act:i?f.warden:f.priest});
    if(!i&&k==='sermon')return sermon48(t);
    if(!i)return priestBody(t,moving?'walk':k);
    civilian(chosen,2);
    if(ring){
     const y=-30+7*sin(t*5);
     line([4,-22,-1,y+4,-10,y,-5,y+6],2.2)
    }else if(k==='clean'){
     const dx=sin(6*t)*9;
     line([6,-19,13,-16,10,-21],2.4);line([7,-28,17+dx,-3],2.1);
     local(17+dx,-3,1,()=>path('M-6 3L-2 -4H2L8 3Z',1.55,ink))
    }else if(k==='meal')supperHand(t,1);
    else if(k==='scribe'){
     path('M8 -1H20L14 -5V-14M9 -14H19V-17H9Z',1.7,paper);line([5,-20,12,-13,17,-17+sin(t*7)*4],2.25)
    }else line([6,-19,11,-15,13,-23],2.15)
   })
  }
  refugeRoom('chapel',t);
  if(s.occupation&&s.alarm?.chapel){
   const dt=t-s.alarm.chapel;
   local(232+40*smooth(0,1.6,dt),209,.79,()=>fieldSoldier(s.occupation.from,true,t,0,dt<1.6,false,true))
  }
  for(let j=0;j<f.people.length;j++){
   const p=f.people[j].p,u=limit((t-(p.pewSince??t-2))/.83,0,1);
   const stop=visitors48.length?Math.max(141,193+span-19*(visitors48.length-1)):222+span,front=Math.min(222+span-(stage===4?64:0),stop);
   const x=tween(visitors48.length?stop:232+span,141+j*Math.min(42,(front-141)/Math.max(1,f.people.length-1)),smooth(0,.7,u)),bend=smooth(.68,1,u)*(.63+.29*sin(t*2-j*.22));
   local(x,207,f.people.length>5?.61:.73,()=>{
    tagFace({person:p,role:"주민",act:"예배 중"},0,0);
    c.scale(-1,1);
    line([-5,-9,-8+2*bend,0,1,0,6,-10,10,0],2.5);
    c.translate(0,bend*6);c.rotate(bend*.51);dressResident(p);
    line([5,-19,11,-16,15,-24],2.2)
   })
  }
 }
 if(!empty)shrinePlate48(t,span,visitors48);
 c.translate(span,0);diningTable(364,207,78);
 if(k==='meal')for(const x of [354,375])local(x,185,1,()=>path('M-8 -4Q0 5 8 -4Z',1.5,paper));
 if(!empty&&!dark&&h>18&&h<36)roomCandle(364,185,t);
 c.restore()
}
