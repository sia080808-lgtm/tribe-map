// The camera and figures only sample saved routes and the village clock.
function lootSack(x,y,z,t){
 local(x,y+1.5*sin(10*t),z,()=>{
  c.rotate(-.23);
  path('M-4 -8L-8 -14L0 -11L6 -14L4 -8Q17 6 6 10L-6 9Q-15 3 -4 -8Z',1.9,paper);
  line([-5,-7,5,-7],2.4);
  path('M-2 6L2 -3M-1 3L-4 0M0 2L5 0',1.3)
 })
}
function frightened(p,t,z,raised){
 local(0,0,z,()=>{
  const q=raised?.9+.1*sin(t*4+p.id):.26+.12*sin(4*t+p.id),lean=.15+.44*(1-q)+.05*sin(5*t+p.id);
  path('M-5 -11L-12 -4L-7 -1H9L6 -8Z',2,paper);
  c.translate(0,6);c.rotate(lean);dressResident(p,true);
  for(const side of [-1,1]){
   const x=side*(11+q*6);
   line([5*side,-21,x,-16-10*q,x+side,-11-27*q],2.4);
   path('M'+(x+side)+' '+(-11-27*q)+'l-2 -3m2 3l2 -4',1.45)
  }
 })
}
function wardClash(u,t){
 const q=(t-u.struck)/.36;
 if(q<0||q>=1||!Number.isFinite(q))return;
 local(u.face*15,-21,1,()=>{
  for(let i=0;i<4;i++){
   const a=i*1.57+.32,r=4+q*12;
   line([r*cos(a),r*sin(a),(r+6)*cos(a),(r+6)*sin(a)],1.9*(1-q),verm)
  }
 })
}
function occupierArt(m,t){
 const {leg,walking,age,pt}=occupierPose(m,t);
 if(t>m.end)return;
 const job=leg.task,dir=age>=0&&!walking&&job==='hall'?1:pt[2];
 const lift=job==='loot'&&age>=0?sin(Math.min(1,age/1.5)*Math.PI):0;
 local(pt[0],pt[1],1,()=>{
  c.rotate(dir*lift*.46);
  dutyFigure50(kin(V(m.i),m.uid),t,walking,dir);
  if(m.cargo)lootSack(-dir*12,-25,1,t);
  if(job==='loot'&&age>=0&&age<2.6){
   const u=smooth(0,1.25,age);
   coinBag(dir*(29-u*12),-4-u*14,.95);
   line([dir*4,-21,dir*13,-13,dir*(28-u*12),-7-u*14],2.1)
  }
  if(job==='torch'&&t>=leg.start){
   const reach=smooth(-.2,.65,age),x=dir*(15+reach*12);
   line([dir*6,-24,dir*10,-18,x,-24],2.25);
   line([x,-19,x+4*dir,-41],3);
   smallFlame(x+4*dir,-40,.51,t)
  }
 })
}
function sovereignArt(o,t){
 const l=o.lord;if(!l)return;
 if(l.fate==='escape'){
  if(t<l.start||t>=l.arrival)return;
  const [x,y,dir]=tread(l.route,(t-l.start)/(l.arrival-l.start));
  indoorWalk(x,y,dir,1,t,true,()=>{c.rotate(.17);lordFigure(l.arm,t,true)});
  return
 }
 if(t<l.contact||l.released)return;
 const [x,y]=l.route.nodes[0],q=smooth(l.contact,l.contact+.9,t);
 local(x+43,y+4,1,()=>{
  c.scale(-1,1);
  path('M-7 -10L-12 -2H9L7 -11',2,paper);
  local(0,8*q,.96,()=>{
   tagFace({lord:l.record||leader(chosen),name:l.name,role:"영주",act:fateLabel(l.fate)});c.rotate(.32*q+.025*sin(t*5));lordFigure(l.arm,t,true);
   if(l.fate==='captive'){
    line([9,-25,19,-22,22,-25,15,-26,12,-21],2.5,verm);
    line([18,-22,24,-17,31,-22],1.6)
   }else line([6,-24,17,-29,15,-42],2.5)
  });
  if(l.fate==='captive'&&t>o.leave-2)coinBag(17+11*smooth(o.leave-2,o.leave,t),-6,1.1)
 })
}
function insideArt(d,layer,visible){
 const t=clock()+acc,o=s.occupation,r=s.lordReturn;
 if(o){
  for(const m of o.squad){
   const {pt}=occupierPose(m,t);
   onStreet(layer,m,pt[0],pt[1],()=>{tagFace({role:"점령군",military:true,person:kin(V(m.i),m.uid),i:m.i,act:"점령지 통제 중",serial:m.j+1},...pt.slice(0,2));occupierArt(m,t)})
  }
  if(o.lord?.fate==='escape'&&t>=o.lord.start&&t<o.lord.arrival){
   const l=o.lord,[x,y]=tread(l.route,(t-l.start)/(l.arrival-l.start));
   onStreet(layer,l,x,y,()=>showRuler('escape',()=>sovereignArt(o,t)))
  }else if(o.lord)layer(1030,()=>showRuler('held',()=>sovereignArt(o,t)))
 }
 if(r&&liveRuler?.place==='return'){
  const [x,y,dir]=tread(r.path,(t-r.t)/(r.end-r.t));
  onStreet(layer,r,x,y,()=>showRuler('return',()=>indoorWalk(x,y,dir,1,t,true,()=>lordFigure(r.arm,t,true))))
 }
 const f=s.gap,p=f?.builder&&kin(s,f.builder);
 if(p)onStreet(layer,p,p.x,p.y,()=>emergencyFigure(p,t,t<f.ready?'boards':'hammer',(t*1.35)%1,t<f.ready?p.dir:Math.sign(d.gate[0]-p.x)||1))
}
function occupationShot(v,t){
 const o=v.occupation,l=o.lord,d=estates[v.i],a=v.alarm;
 const lead=o.squad[0],base=occupierPose(lead,t).pt;
 if(l&&l.fate==='escape'&&t>=l.start&&t<l.arrival)
  return {pt:tread(l.route,(t-l.start)/(l.arrival-l.start)),say:'통치자가 대청을 빠져나와 뒷길로 달려요.'};
 if(l&&l.fate!=='escape'&&t<l.contact+2.65)
  return {pt:t<l.contact?base:offset(l.route.nodes[0],14,0),say:t<l.contact?'적군이 대청으로 향해요.':l.name+(l.fate==='yield'?' · 무기를 내려놓고 항복했어요.':' · 적군에게 붙잡혔어요.')};
 if(l?.released&&t-l.released<2)return {pt:base,say:a.ransom?'금화 '+a.ransom+'닢을 내고 풀려났어요.':'항복을 약속하고 풀려났어요.'};
 if(t>=o.leave)return {pt:base,say:'적군이 성문 밖으로 철수해요. 주민들은 아직 숨어 있어요.'};
 const candidates=o.squad.map(m=>occupierPose(m,t)).filter(p=>p.leg.task!=='withdraw'&&p.leg.task!=='hall');
 candidates.sort((x,y)=>Math.abs(x.age-.6)-Math.abs(y.age-.6));
 const best=candidates[0];
 if(!best)return {pt:base,say:'적군이 철수를 준비해요.'};
 const task=best.leg.task;
 const say=task==='loot'?a.looted?a.gold+a.grain?'약탈 피해 · 금화 '+a.gold+' · 식량 '+a.grain:'창고가 비어 있어요.':a.store==='barn'?'적군이 곳간으로 몰려가요.':'적군이 마을의 비축 식량을 찾아요.':
  task==='torch'?a.fire?homeName(a.fire)+' 지붕에 불이 붙었어요.':'횃불을 든 병사가 민가에 접근해요.':
  task==='chapel'?a.chapel?refugeGuests(v,'chapel').length?'예배당에 숨은 주민들이 손을 들어요.':'적군이 빈 예배당을 수색해요.':'적군이 예배당으로 향해요.':'적군이 안뜰을 살펴요.';
 return {pt:best.pt,say}
}
function recoveryShot(v){
 const a=v.lastSiege;
 if(!a?.inner||v.occupation||conflict(v.i))return;
 const f=v.damage?.[a.fire],g=v.gap;
 if(f?.siege===a.id&&(!f.out||f.builder)){
  const worker=!f.out?kin(v,f.team[0]?.uid):kin(v,f.builder);
  const pt=worker?[worker.x,worker.y]:f.door;
  return {pt:pt.map((x,j)=>(x+f.door[j])/2),say:!f.out?'물을 길어 '+homeName(f.key)+'의 불을 꺼요.':homeName(f.key)+' 수리 중 · '+Math.floor(f.work*100)+'%'}
 }
 if(g?.builder){
  const p=kin(v,g.builder);
  return {pt:p?[p.x,p.y]:g.door,say:'성문을 다시 세워요. 수리 '+Math.floor(g.work*100)+'%'}
 }
}
function wardPanel(a){
 if(!a.inner)return '';
 let html='<h3>성 안 전투</h3>'+row('두 번째 피난',a.moves+'명');
 if(s.occupation||conflict(s.i)?.war?.inner)html+=row(s.occupation?'점령과 철수':'안쪽 방어선','따라가기　›','battleView');
 if(a.fate)html+=row(esc(a.ruler||'수비대'),fateLabel(a.fate)+(a.fate==='captive'&&(!s.occupation||s.occupation.lord?.released)?' 후 석방':''));
 if(a.looted)html+=row('약탈','금화 '+a.gold+' · 식량 '+a.grain)+(a.ransom?row('몸값','금화 '+a.ransom):'');
 if(a.fire)html+=row(homeName(a.fire),s.damage?.[a.fire]?repairLine(s.damage[a.fire]):'복구 완료','roomhousing');
 html+=row('성문',s.gap?s.gap.builder?'수리 '+Math.floor(100*s.gap.work)+'%':s.gap.paid?'공사 대기':'수리 대기':'복구 완료','roomhousing');
 if(recoveryShot(s))html+=row('복구 현장','따라가기　›','battleView');
 return html
}
