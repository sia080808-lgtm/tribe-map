// A private observer's ledger. Looking at a report must not mutate diplomacy.
const who=i=>estatesOfPower[i];
const remain=end=>Math.max(0,end-st.t)+'개월';
function journalRows(entries){
 return entries.map(e=>'<div class="log"><small>'+date(e.t).split(' · ')[0]+'　'+villages[e.i]+' · '+esc(e.kind)+'</small>'+esc(e.text)+'</div>').join('')
}
function agentSummary(z){
 const when=clock()<z.arrive?'이동 중':'잠입 중';
 return row(villages[z.a]+' → '+villages[z.b],agentTitles[z.kind]+' · '+when+'　›','agent'+z.id)
}
function legislature(k){
 const pol=world.politics;
 if(k==='affairs'){
  const agents=pol.agents,events=pol.history.filter(e=>!['밀서','평의회','첩보'].includes(e.kind));
  let html='<small>통치자들이 스스로 결정합니다. 밀서는 관찰자에게만 보입니다.</small>';
  html+=wide('intervention','군사 지원과 보복전')+wide('frontier','망명 · 구원 · 봉기');
  if(agents.length)html+='<h3>진행 중인 밀명</h3>'+agents.map(agentSummary).join('');
  const first=events[0];
  if(first)html+='<h3>최근 사건</h3>'+journalRows([first]);
  html+='<h3>구금과 재판</h3>';
  for(const v of world.v){
   const scene=justiceScene(v,clock()+acc);
   html+=row(villages[v.i],gaolName(v)+' · '+cellCount(v)+'명　›','gaol'+v.i);
   if(scene)html+=row(scene.beat.say,'현장　›','justice'+v.i)
  }
  html+='<h3>영지별 정무</h3>';
  for(const v of world.v){
   const i=v.i,q=v.council,l=leader(i);
   let note=v.parish.synod?.case?status42(v):q.cases.length?'심리 대기':q.links.length?'밀약 '+q.links.length+'건':successionRisk(l)||'안정';
   html+=row(villages[i],(activeLaw(v,q.law)?ordinances[q.law][0]:'심의 중')+' · '+note+'　›','rule'+i);
  }
  html+=wide('sealed','밀서와 판결 기록');
  return ['변경 정무',html];
 }
 if(k==='sealed'){
  const stats=pol.stats;
  return ['밀서와 판결',row('밀약 '+(stats.pacts||0)+'건','발각 '+(stats.caught||0)+'건 · 유죄 '+(stats.convicted||0)+'건')+
    wide('affairs','일곱 영지 정무')+(journalRows(pol.history.filter(e=>e.kind!=='평의회'))||'<p>아직 도착한 밀서가 없습니다.</p>')];
 }
 if(k.startsWith('agent')){
  const z=pol.agents.find(a=>a.id===Number(k.slice(5)));
  if(!z)return legislature('affairs');
  return [agentTitles[z.kind]+' '+esc(z.name),'<small>밀명 · '+villages[z.a]+' → '+villages[z.b]+' · 파견 당시 '+z.relation+'</small>'+
    '<p>'+z.cause+' · '+agentTypes[z.kind]+(z.kind==='scout'?'':' · '+who(z.b)[z.party])+'</p>'+
    row('활동비','금화 '+agentFees[z.kind])+row(clock()<z.arrive?'이동 중':'영지 잠입 중','결과까지 약 '+Math.ceil((z.end-clock())/8)+'개월')+
    wide('tail'+z.id,'잠입 따라가기','dark')+wide('spies'+z.a,'보낸 영지의 밀서')+wide('affairs','변경 정무')];
 }
 const i=Number(k.slice(-1)),v=V(i),q=v.council,l=leader(i),d=who(i),vote=q.ballot;
 let html='<div class="benchTabs">'+[['rule','평의회'],['forces','경비·법정'],['spies','첩보']].map(([cmd,t])=>'<button data-do="'+cmd+i+'" class="'+(k===cmd+i?'selected':'')+'">'+t+'</button>').join('')+'</div>';
 if(k.startsWith('rule')){
  html+='<small>'+esc(SIM.nm(l))+' · '+l.age+'세 · 정통성 '+Math.round(l.legit)+'</small><p>'+successionLabel(l)+'</p>';
  html+=churchPanel(v,false);
  if(q.challenge)html+='<p class="protest">'+d[q.challenge.party]+'의 집사 교체 요구 · 표결까지 '+remain(q.challenge.due)+'</p>';
  if(q.office)html+='<p>'+d[q.office.party]+' 집권 · 잔여 '+remain(q.office.until)+'</p>';
  html+='<div class="seats" aria-hidden="true">'+q.seats.map((x,j)=> ('<i class="party'+j+'"></i>').repeat(x)).join('')+'</div>';
  for(let j=0;j<3;j++){
   const fund=q.links.find(x=>x.party===j);
   html+=row('<i class="key party'+j+'"></i>'+d[j]+(fund?'<small> · '+villages[fund.a]+' 후원</small>':''),q.seats[j]+'석　불만 '+q.anger[j])
  }
  html+='<p>'+d[3]+'</p>';
  if(activeLaw(v,q.law))html+=row('현행 조례',ordinances[q.law][0]+' · 잔여 '+remain(q.until));
  if(vote){
   const law=ordinances[vote.key];
   html+='<h3>'+law[0]+' · '+vote.outcome+'　'+vote.yes+' / 9석 찬성</h3><p>'+law[2]+'</p><small>'+vote.votes.map((a,j)=>d[j]+' '+vote.seats[j]+'석 '+(a?'찬성':'반대')).join(' · ')+'</small>';
  }
  html+=row('집사',q.clerk)+row('금고',v.gold+' 금화 · 다음 표결까지 '+remain(q.next));
  html+='<small>재적 9석 가운데 5석 이상이 찬성하면 집사가 예산을 확인해 집행합니다. 식량과 교역, 군비와 외부 후원이 의석에 영향을 줍니다.</small>';
  html+='<h3>의사록과 계승</h3>'+journalRows(q.minutes.filter(e=>['평의회','권력 이양','내분','교회'].includes(e.kind)).slice(0,6))
 }else if(k.startsWith('forces')){
  html+='<small>'+d[2]+' · '+(q.alarm>st.t?'비상 경계 '+remain(q.alarm):'평시 경계')+'</small>';
  html+=row(companies[i][0],companies[i][1])+'<small>'+companies[i][2]+'</small>';
  html+=row('초소 근무',watchmen(v)+'명 · 배정 '+q.guards+'명')+row('훈련도 '+q.drill+' / 9','공격·수비 +'+drillBonus(v))+row('경계 수준 '+watchStrength(v)+' / 8','이번 분기 군비 '+(q.pay||0)+' 금화');
  html+='<p>경비병은 주민 중에서 차출합니다. 식량이 모자라면 일터를 먼저 채웁니다. 훈련 한 번에 금화 2와 식량 2가 듭니다.</p>';
  html+='<h3>영지 법정</h3>';
  for(const e of q.cases)html+=row(esc(e.name)+' · '+e.crime,'심리까지 '+remain(e.due));
  if(!q.cases.length)html+='<small>심리를 기다리는 사건이 없습니다.</small>';
  html+='<p>법정은 경계 수준과 재판 개혁령에 따라 증거를 검토합니다. 밀약이 드러나면 후원이 끊기고 동맹이 깨질 수 있습니다.</p>';
  html+=journalRows(q.minutes.filter(e=>['법정','체포','습격','암살'].includes(e.kind)).slice(0,8))
 }else{
  html+='<small>관찰자용 기록 · 정찰 보고는 최장 3년간 유효합니다.</small>';
  for(const z of pol.agents.filter(z=>involved(z,i)))html+=agentSummary(z);
  html+='<h3>이웃 영지의 동향</h3>';
  let known=false;
  for(const b of Object.keys(q.intel).map(Number)){
   const r=reportAt(i,b);if(!r)continue;
   known=true;html+='<div class="log">'+villages[b]+' · '+connection(i,b)+'<small>'+esc(r.text)+'<br>보고 후 '+(st.t-r.t)+'개월 · 잔여 '+remain(r.until)+'</small></div>'
  }
  if(!known)html+='<p>유효한 정찰 보고가 없습니다.</p>';
  html+='<h3>비밀 후원</h3>';
  let any=false;
  for(const u of world.v)for(const x of u.council.links){
   if(x.a!==i&&u.i!==i)continue;any=true;
   html+=row(villages[x.a]+' → '+villages[u.i],who(u.i)[x.party]+' · '+remain(x.until))
  }
  if(!any)html+='<p>현재 이어지는 밀약이 없습니다.</p>';
  html+='<h3>비밀 기록</h3>'+journalRows(q.minutes.filter(e=>!['평의회','권력 이양'].includes(e.kind)).slice(0,9))
 }
 html+=wide('enter'+i,'마을에서 관찰하기')+wide('affairs','일곱 영지 정무');
 return [villages[i]+' 정무',html]
}

// A travelling clerk, a sealed letter and a dark hood read at map scale.
function agentPoint(z){
 const route={trip:z,id:z.road},p=itinerary(route),s=progressOn(route);
 const [x,y]=p.at(s),[nx,ny]=p.at(s+3),[px,py]=p.at(s-3);
 const len=Math.hypot(nx-px,ny-py)||1;
 const offset=14*openLane(x,y)/len;
 return [x-(ny-py)*offset,y+(nx-px)*offset,nx<px?-1:1]
}
function inkAgent(z,x,y,dir,scale,walking=true){
 local(x,y,scale,()=>{
  const step=walking?Math.sin((clock()+acc)*10+z.id):0;
  c.scale(dir,1);line([-4,-9,-5+step*5,0],2.7);line([4,-9,4-step*5,0],2.7);
  c.translate(0,-Math.abs(step)*1.8);
  const dark=z.kind==='strike';
  path('M-6 -27L-16 -9L7 -7L8 -21L1 -27Z',2,dark?ink:paper);
  path('M-14 -33Q-2 -47 8 -32L11 -26L4 -22L-9 -21L-6 -33Z',2,ink);
  path('M0 -31L7 -31L8 -27L1 -25Z',1,paper,paper);
  dot(5,-29,1.15,ink);
  if(z.kind==='fund'){
   path('M-1 -21L12 -23L14 -14L1 -12Z M-1 -21L7 -17L12 -23',1.6,paper);
   dot(7,-17,1.85,'#8d412a')
  }else if(dark){
   line([1,-17,8,-14],1.6,paper);path('M9 -15L17 -24L13 -13Z',1.6,paper)
  }else{line([13,-30,12,-1],2.2);line([1,-20,11,-16],2)}
 })
}
function visitors(layer,visible){
 for(const z of world.politics.agents){
  if(z.b!==chosen||clock()<z.arrive)continue;
  if(!z.approach)continue;
  const t=clock()+acc,pt=covertPosition(z,t);
  if(pt.climb)layer(1200,()=>paintVisitor(z,pt,t));else onStreet(layer,z,pt.x,pt.y,()=>paintVisitor(z,pt,t))

 }
}
function covertPosition(z,time){
 const points=z.approach,l=z.lens;
 const progress=limit((time-z.arrive)/Math.max(1,z.end-z.arrive-2.7),0,1);
 const at=l.at(-1)*progress;
 let j=0;while(j<points.length-2&&l[j+1]<at)j++;
 const a=points[j],b=points[j+1],k=(at-l[j])/(l[j+1]-l[j]||1);
 const scale=z.entry==='climb'&&(j===z.step||j===z.step+1);
 const climb=scale?smooth(0,1,j===z.step?k:1-k):0;
 const x=tween(a[0],b[0],k),y=tween(a[1],b[1],k)-climb*(z.height||0);
 const cover=z.entry==='cloak'&&at<l[z.step]+44;
 return {x,y,climb,cover,progress,dir:progress===1?1:b[0]<a[0]?-1:1}
}
function travelerInCloak(z,p,t){
 local(p.x,p.y,1.1,()=>{
  c.scale(p.dir,1);
  const a=sin(t*10+z.id);
  line([-4,-10,-4+5*a,0],2.5);line([4,-10,4-5*a,0],2.5);
  c.translate(0,-1.6*Math.abs(a));
  path('M-8 -27L-12 -8L11 -7L6 -27ZM-7 -25V-36H7V-25Z',2,paper);
  path('M-15 -32L-7 -40L2 -45L7 -39L15 -33Z',2,paper);
  dot(5,-30,1.5);path('M-10 -27Q-22 -30 -20 -12L-8 -10ZM-19 -23L-10 -20',1.8,paper);
  line([15,-30,16+a*4,0],2);line([3,-21,9,-17,15,-22],2.2)
 })
}
function paintVisitor(z,p,t){
 tagFace({agent:z},p.x,p.y,44);
 const {x,y,dir,climb,cover,progress}=p;
 if(cover)return travelerInCloak(z,p,t);
 if(climb>0){
  const [u,v]=z.crest,h=z.height,step=sin(t*8);
  line([u,v-h,u+6,v-h-5,u+10,v-h+1],2.2);
  line([u+6,v-h-4,x+dir*7,y-19,x-dir*3,y+11],1.55);
  local(x,y,1,()=>{
   c.scale(dir,1);
   path('M-6 -24L-12 -9L6 -6L7 -22ZM-10 -22Q-17 -39 3 -39L10 -26L3 -21Z',2,ink);
   line([1,-30,7,-29],2,paper);
   for(let j of [-1,1]){
    line([-3,-18,5+j*5,-24,8,-31+j*5*step],2.7);
    line([j*3,-9,6,-5+j*4*step,3,j*4*step],2.8)
   }
  });return
 }
 inkAgent(z,x,y,dir,1.02,progress<1);
 if(progress===1)spyGesture(z,x,y,t)
}
let covertWatch=null;
function trackVisitor(){
 const z=covertWatch;
 if(!z)return;
 if(view||chosen!==z.b||!world.politics.agents.includes(z)){covertWatch=null;return}
 director.last=performance.now();
 const p=covertPosition(z,clock()+acc);zoom=2.8;cx=p.x;cy=p.y-28;bound()
}
