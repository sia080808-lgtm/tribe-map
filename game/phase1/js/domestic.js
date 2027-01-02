// A live view, not another simulation. All cues derive from the current
// village, return time and ballot. Reopening a room cannot restart a meal.
function activeRoom(){
 return panelName&&!$('pane').hidden?$('roomPlate'):null
}
function roomControls(){
 return '<span class="roomClock"><small id="roomTime"></small><button id="roomTempo" aria-label="시간 배속"></button><button id="roomPause"></button></span>'
}
function homeAct(v,p,t){
 const {hour,arrival,bed}=restTime(p,t);
 if(!returned(p)){
  if(ageOf(p,t)<5)return hour>=30&&hour<36?'sleep':'play';
  return 'rest'
 }
 if(p.sleepIn>t&&t-(p.homeSince??0)>.85)return 'sleep';
 if(hour>=riseFrom(p))return 'rise';
 if(hour>=bed)return 'sleep';
 if(hour>=bed-1.42)return 'bed';
 if(hour-arrival<.85)return 'enter';
 if(v.food>0&&hour<Math.max(28.8,arrival+2.7))return 'eat';
 return 'talk'
}
function roomDuty(v,p,t){
 const act=homeAct(v,p,t);
 if(act==='talk'&&!v.people.some(q=>q!==p&&staying(v,q)===staying(v,p)&&indoors(v,q)&&['eat','talk','rest'].includes(homeAct(v,q,t))))return '쉬는 중';
 return {enter:'막 귀가',sleep:'취침 중',bed:'잠자리 준비',eat:'식사 중',talk:'이야기 중',play:'놀이 중',rise:'기상',rest:'쉬는 중'}[act]
}
function atTable(a){return a==='eat'||a==='talk'||a==='rest'}
function familyLine(f,t){
 const {group,people,awake,voice}=f;
 if(s.damage?.[f.key])return repairLine(s.damage[f.key]);
 if(refugeKey(f.key))return !group.length?'피난을 마치고 천막을 걷었어요.':!people.length?'낮에는 마을로 일하러 나가요.':f.asleep?'천막 안에서 잠이 들었어요.':'집이 고쳐질 때까지 이곳에 머물러요.';
 if(s.abandoned[f.key])return '오래 비어 지붕이 내려앉았어요.';
 if(!group.length)return '새 식구를 기다리는 빈집이에요.';
 if(!people.length){
  const coming=group.find(p=>p.job===15);
  if(coming)return SIM.josa(coming.name+'이(가) 집으로 돌아오고 있어요.');
  if(s.raid)return '침입을 피해 식구들이 집을 비웠어요.';
  return '모두 나갔어요. 해 질 무렵 돌아와요.'
 }
 if(f.asleep)return '식구들이 잠들었어요.';
 if(people.some(a=>a.act==='rise'))return dwellingKey(f.key)&&dwelling(s,f.key).level<2?'자리에서 일어나 침구를 걷어요.':'하루를 시작하러 아래층으로 내려와요.';
 if(people.some(a=>a.act==='enter'))return SIM.josa(people.find(a=>a.act==='enter').p.name+'이(가) 문을 열고 들어와요.');
 if(!voice&&people.some(a=>a.act==='bed'))return dwellingKey(f.key)&&dwelling(s,f.key).level<2?'바닥에 자리를 펴고 누워요.':'잠을 자러 다락으로 올라가요.';
 if(voice){
  const who=voice.p;
  const lines=s.hunger||!s.food?['곳간에 곡식이 얼마나 남았을까?','내일은 숲에 가 볼까?']:
   s.raidAt-s.t<30?['오늘은 문을 꼭 잠그자.','다들 무사히 돌아와야 할 텐데.']:
   s.build?['새 건물이 벌써 저만큼 올라갔어.','내일은 나도 일손을 보태야지.']:
   group.some(p=>p.mission)?['먼 길 떠난 식구가 보고 싶어.','돌아오면 따뜻한 밥을 해 주자.']:
   group.some(p=>ageOf(p,t)<12)?['우리 아이가 또 자랐어.','내일은 함께 산책할까?']:
   [['싹이 났어. 밭에 가 볼래?','올봄엔 비가 잘 오면 좋겠다.'],['낮에 햇볕이 참 뜨겁더라.','내일은 일찍 나서자.'],['올해 이삭이 잘 여물었어.','수확이 끝나면 빵을 굽자.'],['장작을 더 들여놓을까?','벽난로 옆이 제일 따뜻하네.']][season()];
  return who.name+'　“'+lines[(Math.floor(t/2.15)+s.i)%2]+'”'
 }
 if(awake.some(a=>a.act==='eat'))return s.food<pop()?'남은 음식을 조금씩 나눠 먹어요.':awake.length>1?'식구들이 함께 저녁을 먹어요.':'따뜻한 저녁을 먹고 있어요.';
 if(people.some(a=>a.act==='play'))return '아이가 공을 굴리며 놀아요.';
 return '집에서 잠시 쉬고 있어요.'
}
const dailyIssues={bread:'겨울 식량을 모을까요?',fair:'장터를 더 열까요?',watch:'밤에 경비를 늘릴까요?',levy:'병사를 더 훈련할까요?',tax:'세금을 더 걷을까요?',court:'마을의 다툼을 중재할까요?'};
const approvedIssues={bread:'곡식을 더 모으기로 했어요.',fair:'장터를 더 열기로 했어요.',watch:'경비를 늘리기로 했어요.',levy:'병사를 훈련하기로 했어요.',tax:'세금을 더 걷기로 했어요.',court:'다툼을 중재하기로 했어요.'};
function councilScene(t){
 const q=s.council,ballot=q.ballot,age=ballot?openHours(t)-openHours(ballot.t):Infinity;
 const present=leader(chosen).seat===chosen,host=present?leader(chosen).regent?'섭정':houses[chosen].title:'성의 관리인';
 const result=(phase,line,extra={})=>({phase,line,present,host,...extra});
 if(ruins.has(s))return result('ruins','사람들이 성을 다시 세울 날을 기다려요.');
 const place=rulerLocation(t);
 if(place.place!=='hall'){
  const msg=place.place==='parade'||place.place==='return'?'피신한 통치자가 대청으로 돌아오고 있어요.':
   s.occupation?(s.occupation.lord?.name||'관리인')+' · '+place.reason:SIM.josa(host+'이(가) 자리를 비웠어요.');
  return result('away',msg,{present:false,outing:place.reason})
 }
 if(s.occupation)return result('alarm',s.occupation.lord?.released?'통치자가 풀려나 철수를 기다려요.':'적군이 대청으로 다가오고 있어요.');
 if(s.alarm?.inner&&!s.alarm.clear)return result('alarm','성 안의 두 번째 방어선에서 싸우고 있어요.');
 if(sealed(s)||s.raid||s.raidAt>=t&&s.raidAt-t<6)return result('alarm','성문을 지킬 사람을 정하고 있어요.');
 const inquiry=current47(s);
 if(inquiry?.stage===3)return result('hearing',inquiry.name+'의 주술 혐의 · '+(inquiry.next-t<6?'판결을 선고해요.':darkAt(t)?'증언을 검토하고 있어요.':'고발과 변론을 들어요.'),{inquiry});
 const fest=courtEvent(s,t);
 if(fest){
  const q=limit((t-fest.start)/(fest.end-fest.start),0,1);
  if(fest.kind==='knight')return result('ceremony',fest.title+' · '+(q<.35?'충성을 맹세해요.':q<.72?'영주가 검을 어깨에 대요.':'새 기사가 일어나요.'),{ceremony:fest.title,k:'knight',q,fest});
  if(fest.kind==='oath')return result('ceremony',fest.title+' · '+(q<.32?'대표들이 서약서를 올려요.':q<.76?'새 통치자가 서약해요.':'대표들이 손을 들어 축하해요.'),{ceremony:fest.title,k:'crown',q,fest});
  return result('banquet',fest.title+' · '+(q<.3?'식탁에 빵과 음식을 올려요.':q<.65?'이웃들과 음식을 나눠요.':'다 함께 잔을 들어요.'),{ceremony:fest.title,q,fest})
 }
 const event=currentScene(t),ceremony=hallCeremony(event);
 if(ceremony)return result('ceremony',ceremony+' · 대청에 모였어요.',{ceremony,k:event.beat.k,q:event.q});
 const vote=s.relief?.vote;
 if(vote&&t>=vote.t&&t-vote.t<8){
  const elapsed=t-vote.t,speaker=Math.min(2,Math.floor(elapsed/1.5));
  const extra={age:elapsed+2.3,speaker,ballot:vote};
  if(elapsed<4.5)return result('debate',estatesOfPower[chosen][speaker]+(vote.votes[speaker]?'　“아이와 어르신부터 받읍시다.”':'　“귀족과 유공자를 먼저 받읍시다.”'),extra);
  if(elapsed<6.9)return result('vote','아이와 어르신이 먼저라는 쪽이 손을 들어요.',extra);
  return result('seal','찬성 '+vote.yes+'표 · 반대 '+(9-vote.yes)+'표 · '+vote.rule,extra)
 }
 const rest=keepSchedule(t);
 if(rest){
  const subject=SIM.josa(host+'이(가) ');
  const line=rest.phase==='retire'?subject+'침실로 올라가요.':rest.phase==='wake'?subject+'대청으로 내려와요.':
   dayTime(t)>=30.6&&dayTime(t)<32.2?'대청에서 보초가 교대해요.':subject+'잠든 사이 보초가 두 층을 지켜요.';
  return result(rest.phase,line,rest)
 }
 // Animate the actual nine-seat vote once it is in the ledger. Never vote here.
 if(age>=0&&age<11.8){
  const speaker=Math.max(0,Math.min(2,Math.floor((age-2)/1.6))),chair=estatesOfPower[chosen][speaker];
  const detail={ballot,age,speaker};
  if(age<2)return result('debate',dailyIssues[ballot.key],detail);
  if(age<6.8)return result('debate',chair+'　“'+(ballot.votes[speaker]?'찬성합니다.':'반대합니다.')+'”',detail);
  if(age<9.2)return result('vote','찬성하는 대표들이 손을 들어요.',detail);
  const verdict=ballot.outcome==='시행'?approvedIssues[ballot.key]:ballot.outcome==='부결'?'이 안은 통과되지 않았어요.':'돈이 모자라 미뤘어요.';
  return result('seal','찬성 '+ballot.yes+'석 / 9석　'+verdict,detail)
 }
 const until=q.next*8-t;
 if(until>0&&until<=4)return result('gather','세 모임의 대표들이 모여요.',{arrive:4-until});
 if(q.cases.length&&!darkAt(t))return result('hearing',host+' 앞에서 양쪽의 말을 들어요.');
 if(q.alarm>st.t||conflict(chosen))return result('report','수비대가 성 밖의 소식을 전해요.');
 if(dayTime(t)>=20)return result('meal','하루 일을 마치고 식탁에 앉아요.');
 if(s.feud>t)return result('hearing','두 집안의 다툼을 풀고 있어요.');
 if(dayTime(t)<10)return result('report','관리인이 마을 살림을 보고해요.');
 return result('write','서기가 오늘의 일을 장부에 적어요.')
}
function roomLife(key,t){
 if(key==='culture')return {key,group:[]};
 if(key==='inn')return tapLife(t);
 if(key==='salt'||key==='gaol')return justiceLife(key,t);
 if(trades[key])return workshopLife(key,t);
 if(key==='chapel')return chapelLife(t);
 if(key==='housing')return housingLife(t);
 const group=sleepersAt(s,key);
 const people=group.filter(p=>!s.damage?.[key]&&indoors(s,p)).map(p=>({p,slot:group.indexOf(p),act:homeAct(s,p,t)}));
 let seats=group.length;
 if(publicRoom(s)===key)for(const p of s.people.filter(p=>atAlehouse(p,t))){
  const slot=group.indexOf(p);
  people.push({p,slot:slot>=0?slot:seats++,act:'talk',visit:true})
 }
 if(people.some(a=>a.visit)){
  const seated=people.filter(a=>atTable(a.act));
  seated.forEach((a,j)=>a.seat=j);seats=seated.length
 }
 const awake=people.filter(a=>atTable(a.act));
 const voice=awake.length>=2&&awake.some(a=>a.act==='talk')?awake[Math.floor(t/2.15)%awake.length]:null;
 const f={key,seats,group,people,awake,voice,asleep:people.length>0&&people.every(a=>a.act==='sleep')};
 if(key==='hall')f.court=councilScene(t);
 f.line=pubStatus(f,t)||(people.some(a=>a.visit)?(people.some(a=>a.visit&&a.p.errand.kind==='brew')?'곡물을 저어 에일을 빚어요.':'에일집 · 이웃들과 하루 이야기를 나눠요.'):f.court?.line||familyLine(f,t));
 return f
}
function handTalk(t){
 const gesture=sin(t*5)*.23;
 local(6,-21,1,()=>{
  c.rotate(gesture);
  line([0,0,7,5,15,-2],2.1);dot(15,-2,1.55)
 });
 path('M11 -34l5 -3M12 -30l6 1',1.6)
}
function supperHand(t,i){
 const f=(1-cos(t*4+i*2.2))*.5,bite=smooth(.16,.91,f);
 const x=16-8*bite,y=-17-10*bite;
 line([4,-17,10,-13-bite*4,x,y],2.1);
 line([x+3,y+3,x-2,y-1],1.25);
 dot(x-2,y-1,1.8)
}
function diningTable(x,y,span,fold=0){
 local(x,y,1,()=>{
  const r=span/2;
  if(fold>0){
   const top=-17*(1-fold)-1;
   for(const d of [-1,1]){
    const foot=r-5-16*fold;
    line([d*(r-20),top,d*foot,0],2);
    line([d*(r-8),top,d*(r-17+11*fold),0],2.3)
   }
   path('M-'+r+' '+(top-4)+'h'+span+'v4h-'+span+'Z',1.65,paper);
   return
  }
  line([-r+8,-17,-r+17,-1],2.5);line([r-8,-17,r-17,-1],2.5);
  path('M-'+r+' -20L'+r+' -21v5L-'+r+' -15Z',1.9,paper);
  for(const i of [-1,1])line([i*(r-20),-16,i*(r-5),-1],1.8)
 })
}
function restingBed(x,y,z,t,full=false){
 if(full?.uid)tagFace({person:full,act:'취침 중'},x,y,23*z,52*z);
 local(x,y,z,()=>{
  chamberBed(0,0);
  if(!full)return;
  if(full.uid)vision48(full,-15,-46,.87,t);
  const breath=sin(t*2.15+x)*.7;
  local(-17,-21+breath,1,()=>{
   dot(0,0,6.4);dot(0,0,4.9,paper);line([1,-1,3,-1],1.25);
   path('M-6 1Q-7 -9 2 -6L-2 -3Z',1,ink)
  });
  local(0,breath,1,()=>{
   path('M-13 -15Q-11 -29 8 -24L25 -18L27 -9H-13Z',1.5,paper);
   path('M-7 -23L-7 -11M-3 -23L-3 -11',1.15)
  })
 })
}
function atSupper(a,t,x,y,z,side,speaker){
 const {p,act}=a;
 local(x,y,z,()=>{
  c.scale(side,1);
  const child=ageOf(p)<18;
  if(child){c.translate(0,-2);c.scale(.81,.81)}
  path('M-11 -10L-12 0M-9 -9H9L13 0M-9 -14H10',2);
  const nod=.04*sin(t*(speaker?6:3)+p.id);
  c.rotate(nod+(speaker?.12:.04));
  dressResident(p,true);
  if(p.soul?.aweUntil>t){line([-4,-19,8,-14,13,-25,10,-26,8,-21,6,-23],2.4);return}
  if(whisper48(p,t)||!a.visit&&rite48(p,t))return;
  if(a.visit&&p.errand.kind==='ale'){
   const q=.5+.5*sin(3*t+p.id);
   if(!p.errand.paid){handTalk(t);return}
   if(p.errand.cups>=2)c.rotate(.11*sin(3*t+p.id));
   line([3,-17,9,-11,17-q*6,-11-q*10],2.2);aleCup(17-q*6,-9-q*11,t,q)
  }else if(a.visit&&p.errand.kind==='host'){
   const q=.5+.5*sin(3*t);line([3,-17,9,-15,16,-19],2.2);
   local(16,-18,1,()=>{c.rotate(.9*q);path('M-4 -12H3L2 -8Q10 -2 4 1H-5Q-9 -5 -3 -8Z',1.7,paper)});
   aleCup(24,-7,t,0)
  }else if(speaker)handTalk(t);
  else if(act==='eat')supperHand(t,p.id);
  else line([5,-19,12,-15,16,-19],2.15)
 })
}
function walkingGuest(p,x,y,z,dir,t){
 local(x,y,z,()=>{
  c.scale(dir,1);
  const step=sin(t*13+p.id);
  for(const side of [-1,1])line([side*3,-9,side*(4+step*4),0,side*(4+step*4)+2,0],2);
  c.translate(0,-Math.abs(step)*1.6);dressResident(p);line([6,-20,10+step*4,-13],2)
 })
}
// The table stays on the ground. The left-hand stair is the only route
// between the dining room and the sleeping loft, in both directions.
const hearthFloor=206,loftFloor=140;
function homeLayout(n,places=n){
 const large=n>4,seat=j=>218+(j-(n-1)/2)*Math.min(48,187/Math.max(1,n-1));
 // The upper bunks must stay between the landing and the chimney.
 const columns=Math.max(4,Math.ceil(places/2)),pitch=210/columns;
 const size=Math.min(.75,(pitch-3)/64);
 const bed=i=>[108+pitch*(.5+i%columns),loftFloor-(i>=columns?32:0)];
 return {large,seat,bed,size,span:Math.min(210,Math.max(90,seat(n-1)-seat(0)+34))}
}
function householdRoute(x,bx,by,q){
 if(q<.34)return [tween(x,66,q/.34),hearthFloor,-1];
 if(q<.68){
  const v=(q-.34)/.34;
  return [66+40*v,hearthFloor-66*v,1]
 }
 const f=limit((q-.68)/.32,0,1);
 return [tween(106,bx,Math.min(1,f*(by===loftFloor?1:1.35))),tween(loftFloor,by,smooth(.74,1,f)),1]
}
// The family lowers the trestles for the night. In the morning, the
// bedding is rolled up before the table is set again.
function hallFold(t,f){
 if(!f.people.length)return 0;
 const hour=dayTime(t);
 // The last person up puts the hall back in order before leaving.
 const latest=Math.max(...f.people.map(a=>wakeAt(a.p)));
 return smooth(29.75,30.6,hour)-smooth(latest-.48,latest,hour)
}
function groundSlot(n,i){
 const spacing=Math.min(54,211/n);
 return {x:218+(i-(n-1)/2)*spacing,y:hearthFloor,size:Math.min(1,(spacing-2)/45)}
}
function floorSleeping(p,t,act){
 if(act==='sleep')return 1;
 const {hour,bed}=restTime(p,t);
 if(act==='bed')return smooth(bed-1.42,bed,hour);
 if(act==='rise')return 1-smooth(riseFrom(p),wakeAt(p),hour);
 return 0
}
function layBedding(a,t,n,from,rich){
 const {p,act,slot}=a,{x,y,size}=groundSlot(n,slot);
 const q=floorSleeping(p,t,act),up=act==='rise';
 const dir=slot<n/2?1:-1;
 const step=smooth(0,.32,q);
 if(q<.32){
  const start=up?305:from;
  const pos=tween(start,x-dir*6*size,step);
  walkingGuest(p,pos,y,Math.min(size,ageOf(p)<12?.73:1),((x-dir*6*size)>=start?1:-1)*(up?-1:1),t);
  return
 }
 local(x,y,size,()=>{
  c.scale(dir,1);
  const spread=smooth(.32,.69,q),rest=smooth(.69,1,q),reach=-16+33*spread;
  path('M-21 0L-19 -6H'+reach+'L'+(reach+3)+' 0Z',1.45,'#dfcfae');
  for(let j=-17;j<reach-3;j+=5)line([j,-1,j+3,-5],1,'#8c7658');
  if(spread<1){
   dot(reach,-5,5.5);dot(reach,-5,4,paper);dot(reach,-5,1.35)
  }
  if(spread>.65)path('M-20 -6Q-23 -14 -17 -14L-10 -13Q-6 -10 -8 -6Z',1.35,paper);
  if(q<.69){
   const stoop=smooth(.32,.52,q)-smooth(.56,.69,q);
   local(-6,-2,ageOf(p)<12?.77:1,()=>{
    line([-5,-8,-10,-1,-5,2,3,-2,10,2],2.1);
    local(0,-7,1,()=>{
     c.rotate(stoop*.95);c.translate(0,10);dressResident(p);
    });
    line([stoop*7,-16+stoop*3,Math.min(18,reach+6),-5],2.2)
   });
   return
  }
  if(act==='sleep'){tagFace({person:p,act:'취침 중'},0,0,22,39);vision48(p,-9,-36,.87,t)}
  const breath=.58*sin(2.12*t+p.id);
  const head=tween(-4,-13,rest),top=tween(-28,-12,rest)+breath;
  // A seated figure settles back into the pillow, keeping its hips down.
  path('M-5 -5L'+(head-4)+' '+(top+4)+'L'+(head+4)+' '+(top+4)+'L6 -10L17 -8V-5Z',1.5,paper);
  local(head,top,1,()=>{
   dot(0,0,6.2);dot(0,0,4.85,paper);
   path('M-5 -1Q-2 -4 -4 -6Q-10 -4 -5 3Z',1.1,ink);
   if(rest>.55)line([1,-1,4,-1],1.2);else dot(2,-1,1.12)
  });
  const hem=tween(0,-8,rest);
  local(0,breath,1,()=>{
   path('M'+hem+' -5L'+hem+' -13Q1 -18 10 -12L18 -9L19 -5Z',1.55,paper);
   line([hem+3,-13,hem+3,-6],rich?1.65:1.1,rich?verm:ink);
   line([hem+6,-12,hem+6,-6],1.05)
  })
 })
}

function drawHousehold(f,t){
 const n=Math.max(1,f.seats||f.group.length),{people}=f;
 const places=f.home?.loft?Math.max(f.group.length,beds(s,f.key)):n;
 const layout=homeLayout(n,places),{large,seat,span}=layout,z=large?Math.min(.8,6.5/n):1.13;
 const bed=layout.bed,flat=!f.home.loft,door=flat?305:315;
 const fight=publicRoom(s)===f.key&&s.ale.fight;
 const face=a=>{
  if(f.awake.length<2)return seat(a.seat??a.slot)<218?1:-1;
  const other=f.voice&&a!==f.voice?f.voice:f.awake[f.awake.indexOf(a)+1]||f.awake[f.awake.length-2];
  return (other.seat??other.slot)>(a.seat??a.slot)?1:-1
 };
 if(!flat)for(let i=0;i<places;i++){
  const [x,y]=bed(i),a=people.find(a=>a.slot===i);
  if(y<loftFloor){
   const r=layout.size*31;
   line([x-r,y,x-r,loftFloor],1.6);line([x+r,y,x+r,loftFloor],1.6)
  }
  restingBed(x,y,layout.size,t,a?.act==='sleep'&&a.p)
 }
 for(const a of people){
  const {p,slot:i,act}=a,x=seat(a.seat??i);
  if(fight&&a.visit){
   if([fight.first,fight.second].includes(p.uid))quarrelPose(p,p.uid===fight.first?1:2,t,fight);
   else{
    const side=p.uid===s.ale.owner?1:-1;
    const step=smooth(1.1,2.8,t-fight.start);
    indoorWalk(218-side*(88-39*step),hearthFloor,.95*side,.92,t,step>0&&step<1,()=>{
     dressResident(p);line([-4,-19,8,-14,21,-22+sin(t*9)*3,23,-25],2.3);
     line([6,-19,14,-15,20,-16],2)
    })
   }
  }else if(atTable(act))atSupper(a,t,x,hearthFloor,z,face(a),f.voice===a);
  else if(act==='play'){
   const ball=sin(t*2.2+p.id);
   const playX=flat?seat(i):109;
   likeness(p,playX+ball*7,hearthFloor,.9,t);
   dot(playX+15+ball*9,202-Math.abs(cos(t*2.2))*5,3.8)
  }else if(act==='enter'){
   walkingGuest(p,tween(door,x,smooth(0,.85,t-(p.homeSince??t-dayTime(t)+25))),hearthFloor,z,-1,t)
  }else if(!flat&&(act==='bed'||act==='rise')){
   const {bed:when,hour}=restTime(p,t),down=act==='rise';
   const q=down?1-limit((hour-riseFrom(p))/(wakeAt(p)-riseFrom(p)),0,1):limit((hour-when+1.42)/1.42,0,1);
   const [bx,by]=bed(i),from=down?door:x;
   const [u,v,dir]=householdRoute(from,bx,by,q);
   walkingGuest(p,u,v,Math.min(z,.83+smooth(140,202,v)*.22),down?-dir:dir,t)
  }
 }
 const fold=people.some(a=>a.visit)?0:flat?hallFold(t,f):0;
 const tableScale=large?Math.max(.62,z):1;
 c.save();c.translate(0,hearthFloor*(1-tableScale));c.scale(1,tableScale);
 if(fight&&t-fight.start<1.2)diningTable(218,hearthFloor,90);
 if(!fight&&!people.some(a=>a.visit&&a.p.errand.kind==='brew'))diningTable(218,hearthFloor,span,fold);
 c.restore();
 if(flat){
  if(!people.length&&!fold){
   local(214,hearthFloor-21*tableScale,1,()=>{
    path('M-9 -6H9L6 0H-6ZM13 0V-8H20V0Z',1.4,paper)
   })
  }
  for(const a of people)if(['sleep','bed','rise'].includes(a.act))layBedding(a,t,n,seat(a.slot),f.home.band>=2)
 }
 for(const a of f.awake)if(a.act==='eat'&&fold<.05){
  local(seat(a.slot)+face(a)*(large?z*10:16),hearthFloor-21*tableScale,large?z*.8:1,()=>path('M-8 -4Q0 5 8 -4ZM-3 -7q-3 -4 0 -7',1.2,paper))
 }
}
function drawLodging(f,t){
 const bunk=f.people.length>4;
 for(const [j,a] of f.people.slice(0,8).entries()){
  const x=289+(j%4)*32,y=j<4&&bunk?91:120;
  if(y===91)line([x-15,120,x-15,y,x+15,y,x+15,120],1.35);
  if(a.act==='sleep')restingBed(x,y,.47,t,a.p);
  else atSupper(a,t,x,y,.57,j%4<2?1:-1,a===f.voice)
 }
}

// Each councillor represents a bench. The tally comes from all nine seats.
function delegate(x,party,t,stance,dir,slot='bench'+party){
 const person=office(s,slot);
 if(c.canvas.id==="roomPlate"){
  if(!person)return;
  tagFace({person,role:civicNames[slot],act:slot.startsWith('bench')?who(chosen)[party]:'공무 중'},x,203)
 }
 local(x,201,1,()=>{
  c.scale(dir,1);c.rotate(.032*sin(t*3+party));
  line([-5,-9,-5,0,0,0,4,-9,5,0],2.2);
  if(party===2){
   path('M-9 -26H8L9 -8H-9Z',2,paper);helm(armsOf(chosen),paper,ink);
   path('M-8 -22L8 -13',2.2)
  }else{
   civilian(chosen,party);
   if(party===0)path('M-12 -32L-6 -43L6 -41L11 -33L0 -31Z',1.8,ink);
   else path('M-8 -22L-5 -6L8 -7L7 -22Z',1.8,paper)
  }
  if(stance==='speak')handTalk(t);
  else if(stance==='yes'){
   line([5,-17,13,-25,14,-43],2.6);dot(14,-44,2.3);
   path('M11 -44L10 -48M14 -45L14 -50M16 -44L18 -48',1.6)
  }else if(stance==='no')path('M-10 -20L3 -13L11 -20M-10 -17L6 -20',2.3);
  else if(stance==='toast'){
   const h=12+4*sin(t*3+party);
   line([5,-18,13,-15,16,-16-h],2.2);
   local(16,-16-h,1,()=>path('M-5 -6H5L4 3H-4ZM5 -4Q12 -4 5 1',1.6,paper))
  }
  else if(stance==='eat')supperHand(t,party);
  else if(stance==='write'){
   local(12+sin(t*7)*3,-17,1,()=>{
    path('M0 0L10 -21Q19 -29 14 -15L5 -9M8 -15L13 -20',1.35,paper);
    line([-6,-4,3,-4],2)
   })
  }else line([6,-20,11,-15,14,-19],2)
 })
}
function courtChair(){
 if(fortLevel(s)===1){path('M201 203V176H237V203M201 182H237',2,'#d4b58b');return}
 if(fortLevel(s)>=3)path('M198 201V142L206 130L219 123L233 131L240 142V201M205 138H235',1.95,'#dbc89f');
 path('M201 203L202 149H237V205ZM204 150L208 142H233L237 150',1.65,paper);
}
function courtTable(){diningTable(219,207,172)}
function drawCourt(scene,t,arm){
 const {phase,age,ballot,present}=scene;
 const seated=present&&!leader(chosen).regent;
 if(scene.inquiry)return courtInk48(scene,t,arm,seated);
 const assembly=scene.fest||['gather','debate','vote','seal','hearing','alarm'].includes(phase);
 if(phase==='ruins'){
  path('M130 209L158 176L185 207M158 176L225 207M277 205L306 169',2.1);return
 }
 if(scene.fest){
  for(let j=0;j<9;j++){
   const x=136+20*j,y=118+8*sin(j*Math.PI/8);
   local(x,y,1,()=>{c.rotate(.08*sin(t*2+j));path('M-8 0H8L0 13Z',1.35,j%2?paper:verm)})
  }
 }
 courtChair();
 if(phase==='away'){
  delegate(163,1,t,'write',1);
  courtTable();
  return
 }
 local(218,201,1.02,()=>{
  const talking=phase==='debate'&&age<2||phase==='alarm';
  c.rotate(talking?.07*sin(t*5):.017*sin(t*2));
  if(seated){tagFace({name:leader(chosen).nm,lord:leader(chosen),role:'영주',act:scene.line});lordFigure(arm,t)}else if(office(s,'steward')){tagFace({person:office(s,'steward'),role:'관리인',act:scene.line});civilianSample(chosen)}
  if(seated&&phase==='ceremony'&&scene.k==='crown'){
   local(0,-65+14*smooth(.18,.77,scene.q),.88,()=>path('M-11 0L-13 -12L-5 -6L0 -14L6 -6L13 -12L11 0Z',2,paper))
  }
  if(talking)path('M15 -40l6 -4M17 -36l6 1',1.8);
  if(phase==='seal'){
   const press=smooth(9.2,10,age)-smooth(10.6,11,age);
   local(16,-26+press*11,1,()=>path('M-3 0V-8H3V0L6 3H-6Z',1.6,ink))
  }
 });
 if(phase==='ceremony'&&scene.k==='knight'){
  const kneel=smooth(.08,.33,scene.q)-smooth(.72,.96,scene.q);
  delegate(157,1,t,'listen',1);
  local(269,204,.92,()=>{tagFace({person:kin(s,scene.fest.uid),role:'기사',act:'서임식 참석'});c.scale(-1,1-.21*kneel);civilianSample(chosen)});
  local(230,174,1,()=>{
   c.rotate(-1.24+1.21*(smooth(.29,.51,scene.q)-smooth(.66,.84,scene.q)));
   path('M-4 0H6M5 -5V5',2);path('M6 -2L35 0L6 2Z',1.4,paper)
  })
 }else if(assembly){
  const pos=[146,178,284];
  for(let j=0;j<3;j++){
   const side=j===2?-1:1,x=pos[j];
   const entry=phase==='gather'?smooth(.35*j,2.3+j*.35,scene.arrive):1;
   const stance=phase==='banquet'?(scene.q>.65?'toast':scene.q>.28?'eat':'speak'):
    phase==='ceremony'?(scene.q>.76?'yes':j===2?'speak':'listen'):
    phase==='vote'&&age>=6.8+j*.33?(ballot.votes[j]?'yes':'no'):
    phase==='debate'&&age>=2&&scene.speaker===j||phase==='hearing'&&j===Math.floor(t/1.55)%3?'speak':
    phase==='alarm'&&j===2?'speak':'listen';
   local(0,0,1,()=>{c.globalAlpha*=entry;delegate(x-side*13*(1-entry),j,t,stance,side)})
  }
 }else{
  delegate(163,1,t,phase==='write'?'write':phase==='meal'?'eat':'speak',1);
  if(phase==='ceremony'){
   delegate(282,1,t,'speak',-1,'scribe');writ(258-18*smooth(.25,.75,scene.q),183,.8)
  }else if(phase==='report')delegate(279,2,t,'listen',-1);
  else if(present&&leader(chosen).heir)local(277,203,leader(chosen).heir.age<18?.71:.93,()=>{heirFace(0,0,"정무 참관");c.scale(-1,1);civilianSample(chosen)})
 }
 courtTable();
 if(phase==='banquet'){
  if(s.arts?.scores[2])courtHarp(116,207,1.02,t);
  for(const [i,x] of [151,186,220,255,290].entries()){
   const f=smooth(.02+i*.04,.11+i*.04,scene.q);
   if(f)local(x,183-8*(1-f),f,()=>{
    path('M-12 -2Q-9 -15 1 -13Q11 -14 12 -2ZM-6 -11L-3 -6M1 -12L4 -6',1.5,'#e6d1aa');
    path('M-15 -3Q-12 5 12 1L15 -3Z',1.4,paper)
   })
  }
  return
 }
 if(scene.fest)writ(263-24*smooth(.1,.52,scene.q),182,.82);
 if(phase==='meal'){
  for(const x of [172,225,266])local(x,185,1,()=>path('M-8 -5Q0 5 8 -5Z',1.6,paper))
 }else{
  local(phase==='write'?183:231,183,1,()=>{
   path('M-16 -6L14 -7L19 2H-19Z',1.35,paper);
   path('M-8 -4H5M-10 -1H0',1);
   if(phase==='seal'&&age>10)dot(6,-2,2.25,verm)
  })
 }
}
function roomText(el,value){if(el.textContent!==value)el.textContent=value}
function flipRoom(dir){
 const key=activeRoom()?.dataset.key;
 if(!key)return;
 const keys=trades[key]&&!s.b[key]?shops:['hall',...homeKeys(s),...(ownPub(s)?['inn']:[]),'chapel','culture',...shops.filter(k=>s.b[k]),'housing',...camps(s),'gaol',...(chosen===4?['salt']:[])];
 openPane('room',keys[(keys.indexOf(key)+dir+keys.length)%keys.length])
}
function roomMemberArt(){
 for(const entry of $('content').querySelectorAll('[data-resident]')){
  const p=s.people.find(p=>p.id===Number(entry.dataset.resident));
  if(p)sketch(entry,()=>likeness(p,19,47,.94,0))
 }
}
function updateRoomList(el,life,t){
 const l=leader(chosen);
 const info=life.key==='housing'?aidList():'';
 const domestic=dwellingKey(life.key)?houseDetails(s,life.key):'';
 const signature=[life.shop&&workMonths56[life.key]?Math.floor(s.t/8):0,life.key==='market'?s.fair55?.sales:0,life.key==='market'?sellers542(s).map(p=>p?p.uid+'-'+Number(canDye542(p)):'').join('/'):'',life.shop?workshopStage54(s,life.key):0,s.worship.lore.visits,s.worship.lore.saints.length,status42(s),s.parish.synod?.history[0]?.t,life.key==='chapel'?[s.parish.stage,s.parish.power,s.parish.work,s.parish.attendance,s.parish.appeal?.t,construction(s)].join('/'):'',office(s,"priest")?.uid,office(s,"warden")?.uid,pubStage(s),s.ale?.project?.stage,s.ale?.nights,...(life.visitors||[]).map(g=>g.uid),s.ale?.key,s.ale?.mugs,s.ale?.fight?.first,...(life.people||[]).filter(a=>a.visit).map(a=>a.p.uid+'-'+a.p.errand.refused),domestic,info,fortLevel(s),!!s.occupation,s.alarm?.chapel,...refugeGuests(s,life.key).map(p=>'refuge'+p.uid),s.relief?.stamp,s.relief?.vote.t,s.b.wall,s.damage?.[life.key]?.out,s.damage?.[life.key]?.paid,life.demo,life.worker?.house,s.styles.wave,s.lodging,s.abandoned[life.key],!!s.damage?.[life.key],...life.group.map(p=>p.uid+'/'+p.id+'/'+ageOf(p)),holder(chosen),l.gen,l.seat,Math.floor(l.age),Math.floor(l.heir?.age)].join('|');
 if(el.members!==signature){
  // Do not replace an active touch target just as a birth or departure occurs.
  if(director.held.size&&el.members)return;
  el.members=signature;
  if(life.key==='inn'||dwellingKey(life.key)){
   const title=$('content').querySelector('h2')?.firstChild;
   if(title?.nodeType===3)title.textContent=life.key===publicRoom(s)?pubName(s):placeName(life.key)
  }
  const expanded=$('roomList').querySelector('.lot54')?.open;
  $('roomList').innerHTML=info||warRefugeRows(life.key)+roomRoster(life.key,life)+stageBook54(s,life.key);
  paintStages54($('roomList'),life.key,expanded);
  roomMemberArt();if(life.key==='hall')drawHallStages53($('roomList'))
 }
 for(const p of life.group){
  const label=$('duty'+p.id);
  if(label)roomText(label,indoors(s,p)?roomDuty(s,p,t):duty(p))
 }
 if(life.shop)updateWorkshop(life);
 if(life.key==='chapel'){
  roomText($('priestState'),office(s,'priest')?life.priest:'근무자 없음');
  roomText($('wardenState'),office(s,'warden')?life.warden:'근무자 없음');
  roomText($('petition'),requestCount45(s)?'기도 '+requestCount45(s)+'건':'신성 기록')
 }
 if(life.court){
  if($('gaolCount'))roomText($('gaolCount'),'구금 '+cellCount(s)+'명　›');
  const q=s.council;
  const msg=life.court.fest?life.court.fest.title:life.court.ballot?.rule?'피난 순서 정하기':life.court.phase==='alarm'?'긴급 회의':life.court.phase==='hearing'?(life.court.inquiry?'주술 심리':'분쟁 중재'):
   life.court.phase==='gather'?'회의 준비':life.court.phase==='debate'?'의견 나누기':
   life.court.phase==='vote'?'표결 중':life.court.phase==='seal'?'결정 기록':
   life.court.phase==='ruins'?'휴회 중':'다음 회의까지 '+Math.max(1,q.next-st.t)+'개월';
  roomText($('agenda'),msg);keepDetails(life.court,t)
 }
}
function refreshRoom(el,force=false){
 const t=clock()+acc,key=el.dataset.key;
 if(!force&&el.lastTime===t)return;
 el.lastTime=t;roomFaces=[];
 const life=roomLife(key,t);
 main.classList.toggle('moonlit',darkness(t)>.78);
 roomText($('roomTime'),date(clock()).split(' · ')[0]+' · '+hourName(t));
 roomText($('roomTempo'),speed+'×');
 if($('roomPause').dataset.paused!==String(paused)){
  $('roomPause').dataset.paused=String(paused);
  $('roomPause').innerHTML=ic(paused?'play':'pause');
  $('roomPause').setAttribute('aria-label',paused?'계속하기':'일시 정지')
 }
 if(key==='culture')return cultureRoom(el,t);
 if(key==='hall'||key==='gaol')return wholeKeep(el,t);
 if(key==='salt')return justiceRoom(el,life,t);
 if(key==='chapel')fit41(el,churchStage(s),true);
 const sheltered=refugeGuests(s,key).length;
 roomText($('roomLine'),sheltered&&s.occupation?(life.key==='chapel'&&s.alarm?.chapel?'주민들이 손을 들고 항복해요.':'적군이 떠날 때까지 몸을 낮춰요.'):sheltered?sheltered+'명이 이곳에 대피했어요. 식량 '+s.food:life.line);
 updateRoomList(el,life,t);
 sketch(el,()=>key==='inn'?tapInterior(life,t):key==='housing'?housingPlate(t,life):refugeKey(key)?tentInterior(t,life):life.shop?workshopPlate(t,life):key==='hall'?keepInterior(t,life):key==='chapel'?chapelPlate(t,life):housePlate(key,t,life))
}
