function aleCup(x,y,t,lift){
 local(x,y,1,()=>{
  c.rotate(-lift*.62);
  path('M-4 -8H4L3 0H-3ZM4 -6Q11 -7 7 -2L4 -2',1.55,paper);
  line([-3,-6,3,-6],1.6,'#ad7737')
 })
}
function civilMotion(p,k,t,moving,load=false){
 const beat=sin(t*5+p.id),a=1+beat;
 indoorWalk(p.x,p.y,p.dir||1,1,t,moving,()=>{
  if(!moving&&['works','wood','field','mill'].includes(k))c.rotate(.1+.17*beat);
  if(!moving&&['rest','sick'].includes(k)){c.translate(0,4);c.rotate(-.19+.04*beat)}
  dressResident(p,true);
  if(load){
   path('M-8 -22Q-13 -13 1 -7Q19 -1 19 -14L12 -24L15 -29L6 -28L7 -23Z',1.9,paper);
   path('M5 -23L13 -24M-5 -18L5 -10L14 -13M14 -9L16 -13',2)
  }else if(k==='patrol'){
   line([4,-17,13,-14,14,-19,14,-35],2);smallFlame(14,-34,.42,t)
  }else if(moving){
   line([4,-19,9,-14,10+beat*6,-10,-1,-15],1.8)
  }else if(k==='wood'||k==='works'||k==='field'){
   local(9,-17,1,()=>{
    c.rotate(.95*beat);
    line([-4,6,17,-12],2.3);
    path(k==='wood'?'M13 -10L20 -15L25 -6L19 -5Z':'M11 -18L23 -8L19 -6L10 -15Z',1.7,paper)
   });
   line([-5,-19,4,-12,10,-17,14,-20],2);
   if(beat>.7)line([20,-4,23,-6,27,-3],1.6)
  }else if(k==='mill'){
   path('M4 -5Q16 -11 28 -5V0H4ZM4 -5Q15 -1 28 -5',1.6,paper);
   line([2,-17,9,-12,17+beat*7,-14,17+beat*7,-5],2)
  }else if(k==='rest'||k==='sick'){
   line([-7,-16,0,-13,8,-15],2);
   line([9,-24,13,-24-a],1.6)
  }else if(k==='dock'||k==='alms'||k==='theft'){
   path('M4 0L3 -15H24V0ZM4 -15L23 0M4 0L23 -15',1.65,paper);
   line([-6,-18,7,-19-a*3,16,-14-a*4],2)
  }else{
   const x=13+beat*4;
   line([-6,-19,3,-13,x,-16],2.2);
   if(k==='fraud'||k==='loan'||k==='shop'||k==='pay'){
    local(x,-17,1,()=>{c.rotate(beat*.18);path('M-5 -10H6V1H-5ZM-3 -7H4M-3 -4H2',1.35,paper)})
   }
   for(let j=0;j<3;j++){dot(x+4+j*2,-12+j*2-a*2,2.35);dot(x+4+j*2,-12+j*2-a*2,1.38,'#deb05e')}
   if(k==='shop'||k==='pledge')path('M5 0V-7H29V0M10 -7L11 -12H19L20 -7',1.65,paper)
  }
 })
}
function commonsArt(layer,t){
 const b=s.ale;
 if(b&&working(s,b.key)&&!s.abandoned[b.key]){
  const [x,y]=estate().sites[b.key];
  layer(y+6,()=>local(x-27,y-23,.9,()=>{
   line([6,-3,-15,-12,-17,-12],2.4);
   c.translate(-15,-12);c.rotate(.11*sin(t*2));
   path('M0 0V8M0 6L-5 4L-4 9L-9 12L-4 15L-4 20L1 17L6 20L6 15L10 10L5 9L6 4Z',1.45,paper);
   line([0,6,1,15,-4,11],1.25)
  }))
 }
 for(const p of s.people){
  const a=p.errand;if(!a||atAlehouse(p,t))continue;
  const q=townPose(estate(),interpolate(p));
  onStreet(layer,p,q.x,q.y,()=>civilMotion(q,a.kind,t,t<a.at,a.back&&['dock','alms'].includes(a.kind)),{left:q.dir<0?26:12,right:q.dir>0?26:12})
 }
}
function dutyMotion(p,t){
 const a=p.flight.duty;
 if(!a||p.flight.hiding||['find','escort','escape'].includes(a.kind))return drawFlight(p,t);
 civilMotion(p,a.kind,t,!!p.path.length,a.back&&(a.kind!=='field'||a.load))
}
function aleRoom(f,t){
 const group=f.people.filter(a=>a.visit);
 if(!group.length)return;
 local(112,hearthFloor,1,()=>{
  path('M-12 -26Q-16 -15 -12 -1H12Q16 -14 12 -26ZM-12 -23H12M-13 -6H13M-12 -17H13',1.8,paper);
  line([-5,-25,-5,-2,5,-2,5,-25],1.1)
 });
 for(const a of group)if(a.p.errand.kind==='brew'){
  const x=homeLayout(f.seats).seat(a.seat??a.slot);
  local(x+15,hearthFloor,1,()=>{
   const q=sin(t*5);
   path('M-15 -17H16L12 0H-12ZM-14 -12H14M-13 -6H13',1.8,paper);
   line([-7+6*q,-31,6*q,-13],2);
   for(let j=0;j<2;j++)line([9+j*6,-21,8+j*6+q*2,-26,10+j*6,-33],1.2,'#948776')
  })
 }
}
function debtLine(p){
 const d=p.debt;
 return d?row(esc(d.name)+'에게 '+d.sum+'닢',d.late?'연체 '+d.late+'회':Math.max(0,Math.ceil((d.due-s.t)/8))+'개월 뒤 상환'):''
}
function warLedger(a){
 const label=a.yielded?'항복 결정':a.clear?'지난 포위':a.inner?'성내 교전':s.t<a.closed?'피난 중':a.full?'완전 포위':'부분 포위';
 return '<h3>'+label+' · 곡가 '+(a.price||1)+'배</h3>'+row('후방 수확 '+(a.gathered||0),'벌목 '+(a.logs||0)+' · 파종 '+(a.sown||0))+
 row('성내 배급 '+(a.milled||0),'밀반입 '+(a.smuggled||0)+' · 도난 '+(a.stolen||0))+
 row('도주 '+(a.escaped||0)+' · 귀환 '+(a.returned||0),'구조 '+(a.rescued||0)+'명')+(a.separated&&!a.clear?'<small>'+esc(a.separated)+' · 구조 대기 중</small>':'')
}
function commonsPage(v){
 const b=v.commons||{},law=poorLaw(v);
 let out='<h3>구빈 정책 · '+poorLaws[law]+'</h3>';
 for(const [k,title] of Object.entries(poorLaws))out+=row(title,(b.policy||'auto')===k?'시행 중':'선택　›','poor-'+k);
 out+='<small>곡식은 한 끼씩 나눠요. 길 보수와 야경에는 품삯 한 닢을 지급해요. 순찰을 늘리면 현장 적발과 수사에 유리해요.</small>';
 out+=row('구휼 '+(b.aid||0)+'끼 · 보수 '+(b.worked||0)+'회','품삯 '+(b.spent||0)+'닢');
 if(v.i===4)out+=row(fortLevel(v)>1?'항구 쪽문':'부두','하역 '+(b.docks||0)+'회');
 const a=v.ale;
 if(a){
  const p=kin(v,a.owner);
  out+='<h3>에일집 · '+esc(p?.name||'주인 교체 중')+'</h3>'+row(homeName(a.key),a.mugs+'잔 남음　›','room'+a.key)+
   row('양조 '+a.batches+'회 · 재료비 '+a.cost,'매출 '+a.sales+' · 납세 '+a.tax+'닢')+
   '<small>한 번 빚을 때 곡식 2와 땔감 1을 사고 여섯 잔을 만들어요. 네 잔 팔 때마다 한 닢을 납부해요. 흉년과 포위 중에는 쉬어요.</small>'
 }else out+='<small>주민 14명 이상인 마을에 장터가 서고 곡식과 땔감이 넉넉하면 민가에 에일집이 열려요.</small>';
 if(v.alarm||v.lastSiege)out+=warLedger(v.alarm||v.lastSiege);
 out+='<h3>주민의 살림 · 이름을 눌러 따라가기</h3>';
 for(const p of [...v.people].sort((a,b)=>Number(!!(b.errand||b.flight?.duty))-Number(!!(a.errand||a.flight?.duty)))){
  out+=row(esc(p.name)+' · '+(ageOf(p)<18?'아이':wayOfLife(p)),esc(duty(p))+' · '+p.coins+'닢　›',atAlehouse(p,v.t)?'room'+v.ale.key:'trail'+p.id)+debtLine(p)
 }
 return out
}
