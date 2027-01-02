// The register distinguishes residents from guests even while they are out.
const placeName=k=>k==='housing'?'집과 살림':refugeKey(k)?'피난 천막 '+k.slice(4)+'호':homeName(k);
const projectName=k=>/^h\d+$/.test(k)?homeName(k):buildings[k][0];
const rankName=p=>p.mission==='sovereign'?houses[p.home].title:p.mission==='claimant'?'영주 후보':['주민','유공자','귀족'][rankOf(p)];
function costLine([a,b,c]){
 return [a?'나무 '+a:'',b?'돌 '+b:'',c?'금화 '+c:''].filter(Boolean).join(' · ')
}
function spaceLine(k){
 const people=sleepersAt(s,k),guests=people.filter(p=>p.house!==k).length;
 return (guests?'피난 '+guests+'명　':'')+people.length+' / '+shelterSize(s,k)+'명'
}
function repairLine(f){
 if(!f.out&&s.occupation)return '철수 후 진화 대기';
 if(!f.out)return '불을 끄고 있어요.';
 if(!f.paid){
  const need=repairCost(f).map((n,i)=>Math.max(0,n-[s.wood,s.stone,s.gold][i]));
  if(need.some(Boolean))return costLine(need)+'만큼 더 필요해요.'
 }
 if(s.raid)return '습격이 끝나기를 기다려요.';
 if(curfew(s.t))return '날이 밝으면 다시 고쳐요.';
 return f.builder?s.t<f.ready?'목재를 나르고 있어요.':'지붕을 고쳐요. '+Math.floor(100*f.work)+'%':'일꾼을 기다려요.'
}
function shelterRows(){
 const v=s.relief?.vote||s.lastRelief;
 let html='<h3>성 안과 이웃집의 잠자리</h3>'+row('성 안 숙소',spaceLine('hall')+'　›','roomhall');
 if(s.relief){
  for(const k of [...homeKeys(s),...camps(s)])if(sleepersAt(s,k).some(p=>p.house!==k))
   html+=row(placeName(k),spaceLine(k)+'　›','room'+k);
  html+='<small>밖에서 일하는 사람의 잠자리도 비워 둬요.</small>'
 }else html+='<small>처음엔 2명, 돌 성벽을 쌓으면 4명, 숙소를 열면 8명이 잘 수 있어요.</small>';
 if(v){
  html+='<h3>'+(s.relief?'피난 순서':'지난 피난 때 정한 순서')+' · '+v.rule+'</h3>'+
   '<p>아이와 어르신부터 성에 들일까요?</p>'+row('찬성 '+v.yes+'표 · 반대 '+(9-v.yes)+'표',v.yes>=5?'통과':'부결');
  for(let i=0;i<3;i++)html+=row(estatesOfPower[s.i][i],(v.votes[i]?'찬성 ':'반대 ')+v.seats[i]+'표')
 }
 return html
}
function buildingRows(){
 let html='';
 if(s.gap){
  const f=s.gap;
  html+=row(projectName(f.key),conflict(s.i)?'무너짐':f.paid?'수리 '+Math.floor(f.work*100)+'%':'수리 대기')+'<small>'+(f.paid?'쓴 비용　':'필요한 비용　')+costLine(repairCost(f))+'</small>'
 }
 for(const f of Object.values(s.damage||{})){
  const amount=f.bill||(f.paid?[2,0,0]:repairCost(f));
  html+=row(projectName(f.key),!f.out?'화재　›':f.paid?'수리 '+Math.floor(f.work*100)+'%　›':'수리 대기　›','room'+f.key);
  if(f.out)html+='<small>'+(f.paid?'쓴 비용　':'필요한 비용　')+costLine(amount)+'</small>'
 }
 const k=s.build?.key||s.goal;
 if(dwellingKey(s.build?.key)&&!ruins.has(s)){
  const z=s.build,p=homeBuildProgress(s,s.t).p;
  html+=row(projectName(k)+' '+(z.change||'신축'),buildingSteps[houseStep(z)]+'　›','homeWork');
  html+='<small>'+(z.change?'가구 부담　':'마을 부담　')+costLine(z.bill||buildings[k].slice(3))+'</small>';
  if(z.change==='증축')html+=row('완공 후 정원',beds(s,k)+'명 → '+fittedBeds(k,z.target)+'명');
  if(z.settler&&kin(s,z.settler))html+=row('분가 예정',kin(s,z.settler).name);
  if(p)html+=row(p.name,duty(p)+'　›','trail'+p.id)
 }else if(k&&!ruins.has(s))html+=row(projectName(k),s.build?'짓는 중　'+s.build.done+' / '+s.build.need:'지을 준비 중')+'<small>'+(s.build?'쓴 비용　':'필요한 비용　')+costLine(buildings[k].slice(3))+'</small>';
 if(!k&&!ruins.has(s)){
  const wait=Math.ceil((Math.max(s.worksAfter56||0,24)-s.t)/8);
  html+='<small>'+(s.gap||Object.keys(s.damage||{}).length?'파손된 곳을 먼저 수리해요.':s.hunger?'식량 확보를 우선해요.':wait>0?'생업을 돌보고 있어요. '+wait+'개월 뒤 다음 공사를 검토해요.':'빈집과 남은 자리를 먼저 살펴요.')+'</small>'
 }
 html+='<h3>지금 가진 것</h3>'+row('마을 창고','나무 '+s.wood+' · 돌 '+s.stone+' · 금화 '+s.gold)+
  row('숲과 채석장','벌목 '+num(1)+'명 · 채석 '+num(2)+'명');
 for(const {trip:z} of world.roads)if(z?.b===s.i&&[3,6].includes(z.g))
  html+=row(villages[z.a]+'에서 오는 중',items[z.g]+' '+z.n+' · 금화 '+z.fee);
 html+='<small>숲에서 나무를 베고 바위를 깨서 돌을 모아요. 모자라면 이웃에게 사 와요. 수레가 도착해야 쓸 수 있어요.</small>';
 if(s.buildLedger?.length)html+='<h3>최근 공사비</h3>'+s.buildLedger.map(e=>row(projectName(e.key)+' '+e.kind,costLine(e.bill))).join('');
 html+='<h3>가구별 살림</h3>'+row('민가의 빈자리',spareRooms(s)+'명')+homeKeys(s).map(key=>{
  const h=homeProfile(s,key);
  return row(projectName(key)+(s.abandoned[key]?'':'　'+spaceLine(key)),s.abandoned[key]?'빈집　›':h.money.total+'닢 · '+(h.wear?'보수 필요':extensionsOfHome[h.level])+'　›','room'+key)
 }).join('');
 return html
}
function aidList(){
 const beds=shelterRows(),work=buildingRows();
 return s.relief?beds+'<h3>집 짓기와 수리</h3>'+work:'<h3>집 짓기와 수리</h3>'+work+beds
}
function guestRows(k){
 const f=s.damage?.[k];
 let html='';
 if(f){
  html+='<h3>'+projectName(k)+' · '+(f.out?'수리 중':'화재')+'</h3>';
  if(f.out)html+=row(f.paid?'쓴 비용':'필요한 비용',costLine(f.bill||(f.paid?[2,0,0]:repairCost(f))));
  const family=occupants(s,k);
  if(family.length)html+='<h3>오늘 잘 곳</h3>'+family.map(p=>row(esc(p.name)+' · '+rankName(p),placeName(staying(s,p))+'　›','room'+staying(s,p))).join('')
 }else if(k==='hall'||sleepersAt(s,k).some(p=>p.house!==k)){
  html+='<h3>잠자리　'+spaceLine(k)+'</h3>';
  if(s.relief)html+='<small>'+s.relief.vote.rule+' · 아이와 보호자는 함께 지내요.</small>'
 }
 return html+row('집과 살림','피난과 공사비　›','roomhousing')
}
function housingLife(t){
 const f=Object.values(s.damage||{})[0],k=s.build?.key||s.goal;
 const wagon=world.roads.find(r=>r.trip?.b===s.i&&[3,6].includes(r.trip.g))?.trip;
 const line=f?projectName(f.key)+' · '+repairLine(f):wagon?villages[wagon.a]+'에서 '+(wagon.g===3?'나무를':'돌을')+' 실어 와요.':s.build?projectName(k)+' 공사 중이에요.':k?projectName(k)+'에 쓸 자재와 돈을 모아요.':'마을 사람들이 살 집이 충분해요.';
 return {key:'housing',group:[],people:[],line,f,k,wagon}
}
function housingPlate(t,{f,k,wagon}){
 // An illustrated ledger. The saw, incoming cart and mallet only move
 // when the village has an actual crew, paid shipment or active builder.
 line([12,191,91,189,265,191,428,189],2.35);
 const oldSeed=seed;seed=197;
 for(const [x,y,z] of [[55,179,1.9],[98,171,1.18],[23,191,.92]])pine(x,y,z);
 seed=oldSeed;
 const logger=s.people.find(p=>p.job===1&&p.phase===1&&!p.mission);
 if(logger)tagFace({person:logger},94,190);
 if(logger)local(94,190,1.14,()=>villager({...logger,x:0,y:0,dir:-1}));
 if(wagon){
  const x=121+124*limit((t-wagon.at)/(wagon.end-wagon.at),0,1);
  local(x,190,1.36,()=>{tagFace({person:V(wagon.a).people.find(p=>p.id===wagon.worker),role:"수레꾼",act:"자재 운송 중"});handCart(x*.19);carter(1,x)})
 }else{
  for(let i=0;i<Math.min(5,Math.ceil(s.wood/4));i++)local(176,187-i*10,1,()=>{
   path('M-32 0L-31 -9L28 -10L32 -1ZM-23 -8L-21 0',1.75,paper);line([-13,-4,24,-6],1.15)
  });
  for(let i=0;i<Math.min(5,Math.ceil(s.stone/4));i++)local(232+21*(i%2),188-12*Math.floor(i/2),1,()=>path('M-10 0L-8 -11H7L10 0Z',1.65,paper))
 }
 const x=345,y=189;
 if(!f&&dwellingKey(s.build?.key)){
  raisingFrame(s,x,y,1.27,t);
  const hand=homeBuildProgress(s,t).p;
  if(hand&&(hand.phase===3||hand.phase===1&&!s.build.steps)){tagFace({person:hand},x-29,y);workInk.builder({...hand,x:x-29,y})}
 }else if(f||s.build){
  const u=f?f.work:s.build.done/s.build.need;
  local(x,y,1.38,()=>{
   if(!f||f.out){
    path('M-39 0V-50L0 -77L39 -49V0M-38 -50H40M-38 -5L38 -48M0 -74V-50',2);
    for(let j=0;j<Math.floor(u*9);j++)line([-38,-3-j*5,37,-4-j*5],3)
   }else{house(0,0,1,f.key);for(let j=-1;j<=1;j++)smallFlame(j*17,-35,1.35,t+j)}
  });
  const p=f?kin(s,f.builder):s.people.find(p=>p.job===4&&p.phase===1&&p.task===k);
  if(p)tagFace({person:p},281,y);
  if(p)emergencyFigure({...p,x:281,y},t,f&&t<f.ready?'boards':'hammer',t*1.27%1,1)
 }else croft(x,y,1.55);
 for(const x of [17,119,219,402])tuft(x,192,1.28);
 local(219,24,.87,()=>hangingShield(0,0,chosen,t))
}
function tentMark(x,y,t){
 local(x,y,1,()=>{
  path('M-32 0L-10 -40H13L32 1ZM-31 0L-7 -39L12 0M-6 -29L-16 0H4Z',2,paper);
  path('M-7 -39L13 -42L35 -4L12 0Z',1.8,'#e5d8c2');line([3,-40,24,-2],1.3,reed52[chosen]);
  path('M-5 -28L3 -1H-15Z',1.5,ink);
  line([-12,-44,-5,-37,-2,-45],2);line([-39,2,-21,-21],1.6);
  if(darkAt(t))dot(-6,-6,2.5,paper)
 })
}
function tentInterior(t,f){
 line([8,197,200,199,433,196],2.45);
 path('M12 196L144 34L300 34L427 196ZM11 196L153 34L215 196M215 196L299 34L426 196M153 35L298 35',2.6,paper);
 path('M150 24L153 38V196M298 24L299 193M140 33L162 33M285 32H307',2.1);
 path('M153 35L300 34L311 51L164 52Z',1.5,reed52[chosen]);
 for(let j=0;j<f.group.length;j++){
  const x=79+j*56,a=f.people.find(p=>p.slot===j);
  restingBed(x,196,.76,t,a?.act==='sleep'&&a.p);
  if(a&&a.act!=='sleep')atSupper(a,t,x,192,.9,j<3?1:-1,f.voice===a)
 }
 if(f.awake.length)roomCandle(218,197,t);
 tuft(27,201,1.3);tuft(414,200,1.4)
}
