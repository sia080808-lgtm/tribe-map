function aleCup(x,y,t,lift){
 local(x,y,1,()=>{
  c.rotate(-lift*.62);
  path('M-4 -8H4L3 0H-3ZM4 -6Q11 -7 7 -2L4 -2',1.55,paper);
  line([-3,-6,3,-6],1.6,'#ad7737')
 })
}
function civilMotion(p,k,t,moving,load=false){
 if(limitedWork(p)&&moving)return survivorInk(p,p.x,p.y,t,true,p.dir||1);
 const beat=sin(t*5+p.id),a=1+beat;
 indoorWalk(p.x,p.y,p.dir||1,1,t,moving,()=>{
  if(!moving&&['works','wood','field','mill'].includes(k))c.rotate(.1+.17*beat);
  if(!moving&&['rest','sick'].includes(k)){c.translate(0,4);c.rotate(-.19+.04*beat)}
  dressResident(p,true);
  if(load){
   path('M-8 -22Q-13 -13 1 -7Q19 -1 19 -14L12 -24L15 -29L6 -28L7 -23Z',1.9,paper);
   path('M5 -23L13 -24M-5 -18L5 -10L14 -13M14 -9L16 -13',2)
  }else if(k==='patrol'){
   line([4,-17,12,-15,16,-21],2);
   if(watchLamp(t))handLantern(16,-21,t,moving?sin(t*10):0);else line([16,-5,16,-35],2)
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
   if(k==='tab'||k==='fraud'||k==='loan'||k==='shop'||k==='pay'){
    local(x,-17,1,()=>{c.rotate(beat*.18);path('M-5 -10H6V1H-5ZM-3 -7H4M-3 -4H2',1.35,paper)})
   }
   for(let j=0;j<3;j++){dot(x+4+j*2,-12+j*2-a*2,2.35);dot(x+4+j*2,-12+j*2-a*2,1.38,'#deb05e')}
   if(k==='shop'||k==='pledge')path('M5 0V-7H29V0M10 -7L11 -12H19L20 -7',1.65,paper)
  }
 })
}
function commonsArt(layer,t){
 tapSiteArt(layer,t);fairStreet55(layer,t);
 for(const p of s.people){
  const a=p.errand;if(!a||atAlehouse(p,t))continue;
  if(a.guideFor&&kin(s,a.guideFor)?.errand?.guide===p.uid)continue;
  const q=townPose(estate(),interpolate(p));
  if(a.kind==='tapBuild'){
   onStreet(layer,p,q.x,q.y,()=>civilMotion(q,'works',t,t<a.at,t<a.at),{left:23,right:23});continue
  }
  if(a.kind==='peace'){
   onStreet(layer,p,q.x,q.y,()=>keepGuard(q.x,q.y,p.dir||1,t,armsOf(chosen),t<a.at,1));continue
  }
  if(a.back&&a.cups>=2){
   onStreet(layer,p,q.x,q.y,()=>tipsyWalk(q,a,t),{left:a.guide&&q.dir>0?34:17,right:a.guide&&q.dir<0?34:17});continue
  }
  const load=a.back&&['dock','alms'].includes(a.kind);
  const pedestrian=!load&&a.kind!=='patrol'&&!a.guide&&civilian562(q);
  onStreet(layer,p,q.x,q.y,()=>civilMotion(q,a.kind,t,t<a.at,load),{pedestrian,striding:pedestrian&&t<a.at,left:q.dir<0?26:12,right:q.dir>0?26:12})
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
  out+='<h3>에일집 · '+esc(p?.name||'주인 교체 중')+'</h3>'+row(pubName(v),a.mugs+'잔 남음　›','room'+publicRoom(v))+
   row('양조 '+a.batches+'회 · 재료비 '+a.cost,'매출 '+a.sales+' · 납세 '+a.tax+'닢')+
   tapDetails(v)+'<small>곡식 2와 땔감 1로 여섯 잔을 빚어요. 독립 양조장에서는 한 번에 열두 잔까지 빚을 수 있어요.</small>'+pubLedger(v)
 }else out+='<small>주민 14명 이상인 마을에 장터가 서고 곡식과 땔감이 넉넉하면 민가에 에일집이 열려요.</small>';
 if(v.alarm||v.lastSiege)out+=warLedger(v.alarm||v.lastSiege);
 out+='<h3>주민의 살림 · 이름을 눌러 따라가기</h3>';
 for(const p of [...v.people].sort((a,b)=>Number(!!(b.errand||b.flight?.duty))-Number(!!(a.errand||a.flight?.duty)))){
  out+=row(esc(p.name)+' · '+(ageOf(p)<18?'아이':wayOfLife(p)),esc(duty(p))+' · '+p.coins+'닢　›',atAlehouse(p,v.t)?'room'+publicRoom(v):'trail'+p.id)+debtLine(p)+tabRow(p)
 }
 return out
}

function tipsyWalk(p,a,t){
 const guide=a.guide&&kin(s,a.guide),dir=p.dir||1;
 const sit=a.sit?smooth(0,.42,t-a.sit)*(1-smooth(a.rest-.55,a.rest,t-a.sit)):0;
 const phase=(t-a.start)*7.5;
 local(p.x,p.y,1,()=>{
  c.scale(dir,1);
  const sway=sin(phase*.5)*(guide?.1:a.cups>=3?.3:.145)*(1-sit);
  if(guide)indoorWalk(-19,-1,1,1,t,true,()=>{
   tagFace({person:guide,role:'동행인',act:'귀가 돕는 중'});dressResident(guide,true);line([-6,-17,3,-21,20,-16,25,-18],2.35)
  });
  for(const sign of [-1,1]){
   const step=sign*sin(phase)*(1-sit),x=sign*5+step*5+sit*11,y=-3*Math.max(0,step);
   line([sign*3,-9+sit*6,x-sign*2,-5-sit*4,x,y,x+4,y],2.1)
  }
  c.translate(-sit*4,sit*8-1.3*Math.abs(sin(phase))*(1-sit));c.rotate(sway+sit*.29);
  dressResident(p,true);
  if(guide)line([2,-18,-8,-23,-19,-19,-24,-22],2.4);
  else line([-6,-19,-11,-15,-19+sit*6,-18+sway*13+sit*9],2.2);
  line([5,-18,13,-14,16-sit*7,-18-sway*13-sit*9],2.1);
  if(a.cups>=3){
   for(const k of [-1,1])line([k*3,-42+sin(phase),k*8,-44+sin(phase)],1.35,verm)
  }
 })
}
function quarrelPose(p,role,t,f){
 const side=role===1?1:-1,u=t-f.start,thrust=Math.max(0,sin(7*u+role*3.14)),push=smooth(1,1.5,u)*(1-smooth(3.5,4.1,u));
 const step=thrust*push;
 local(218+side*(-24+step*6),hearthFloor,1.04,()=>{
  c.scale(side,1);
  line([-4,-10,-9-step*3,0,-5,0,4,-9,8,0,13,0],2.3);
  c.rotate(.08+.22*step-.12*push);
  dressResident(p,true);
  line([-5,-18,4,-15,10,-21,14,-21],2.2);
  const fist=u<1.1&&role===1?-22-10*Math.abs(sin(6*u)):-20-step*2;
  line([5,-19,12,-15-step*7,15+step*14,fist],2.25);
  dot(15+step*14,fist,2.35);
  if(u<1.35||step>.84)path('M9 -32L15 -37M12 -28L21 -29M11 -24L17 -21',1.8,'',verm)
 })
}
function pubStatus(f,t){
 const b=s.ale;if(!b||f.key!==publicRoom(s))return '';
 if(b.fight){
  const g=kin(s,b.fight.guard);
  return t-b.fight.start<1.1?'탁자를 치며 시비를 걸어요.':g?'다툼이 커져 경비가 출동했어요.':'주변 사람들이 싸움을 말려요.'
 }
 const guests=f.people.filter(q=>q.visit&&q.p.errand.kind==='ale').map(q=>q.p);
 const focus=guests.find(q=>q.errand.refused)||guests.find(q=>q.errand.cups>=3)||guests.find(q=>q.errand.toast)||guests.find(q=>q.errand.cups>=2);
 if(!focus)return '';
 const a=focus.errand;
 return focus.name+' · '+(a.refused?'주인이 외상을 거절했어요.':a.cups>=3?'잔을 놓고 몸을 가누기 어려워해요.':a.toast||'두 잔째, 술기운이 올라요.')
}
function tabRow(p){
 const d=p.tab;
 let line=d?row(esc(d.name)+' · 외상 '+d.sum+'닢',d.late?'독촉 '+d.late+'회 · 출입 금지':Math.max(0,Math.ceil((d.due-s.t)/8))+'개월 뒤 정산'):'';
 if(p.barred>s.t)line+=row('에일집 출입 금지',Math.ceil((p.barred-s.t)/8)+'개월 남음');
 if(p.headache>s.t)line+=row('과음',p.sleepIn>s.t?'휴식 필요':'숙취 · 일손이 느려짐');
 return line
}
function pubLedger(v){
 const b=v.ale;
 const owed=world.v.flatMap(w=>w.people).filter(q=>q.tab?.from===b.owner).reduce((n,q)=>n+q.tab.sum,0);
 let html=row('판매 '+(b.served??b.sales)+' · 외상 '+owed+'닢','다툼 '+(b.fights||0)+'회');
 html+='<h3>영업 방침 · '+tapLaws[tapPolicy(v)]+'</h3>';
 for(const [k,title] of Object.entries(tapLaws))html+=row(title,(b.rule||'auto')===k?'선택됨':'변경　›','tap-'+k);
 html+='<small>보통은 네 닢, 주세를 올리면 두 닢을 받을 때마다 한 닢을 납부해요. 외상은 돈을 받은 뒤에 계산해요.</small>';
 if(b.news?.length)html+='<h3>에일집 소식</h3>'+b.news.slice(0,4).map(m=>'<p>'+esc(m)+'</p>').join('');
 return html
}
