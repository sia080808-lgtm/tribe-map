// Keep the same local house silhouettes and penwork as the surrounding streets.
function townCenter(i){
 const d=estate(),l=fortLevel(s),t=clock()+acc;
 if(l<=2){
  local(...d.hall,l===1?.97:1.22,()=>{
   if(i===3)lodge(0,0,1);
   else if(i===5)stilts(0,0,1.08);
   else croft(0,0,1.16);
   if(l===2){
    path('M-15 -1V-22L-3 -34L10 -22V-1ZM-18 -21L-3 -36L14 -21',1.8,paper);
    path('M-9 -1V-14Q-2 -23 4 -14V-1Z',1.7,ink)
   }
   flag(-13,-59,t,.72);shield(armsOf(i),-3,-39,.42)
  });return
 }
 const k=[1,1.14,1,1,.68,.96,1.08][i];
 if(l===3&&[0,4,6].includes(i)){heritageHall(i);return}
 local(...d.hall,k*(l===3?.78:l===4?.95:1.09),()=>{
  if(l===5){
   for(const dir of [-1,1])local(dir*42,-47,1.2,()=>{
    wallPost(0,0,true,true,i!==6);line([-11,-15,11,-15],1.35);
    if(i!==6)flag(0,-77,t,.52)
   })
  }
  if(i===6){
   path('M-45 -35V-119H-32V-109H-15V-120H-3V-109H15V-119H27V-108H38V-119H46V-35Z',2.2,paper);
   for(const x of [-29,-10,10,29])line([x,-94,x,-81],4);
   flag(0,-119,t)
  }else if(i===4){
   path('M-33 -36L-20 -143H21L33 -36ZM-25 -142V-169L0 -190L26 -169V-142ZM-25 -168H26M-23 -129H23M-25 -120H25M-28 -92H28M-8 -161V-149M9 -161V-149',2.7,paper);
   flag(0,-190,t,1.1)
  }else if(i===1||i===3||i===5){
   local(0,l===5?-26:0,1,()=>{
    path('M-40 -23V-93H39L41 -22ZM-49 -91L-20 -134H15L50 -92Z',2.3,paper);
    shadeRoof('M-20 -134H15L50 -92L9 -93Z',-21,-135,51,-90);
    path('M-20 -133L10 -93V-57M-45 -87H43M-25 -80V-69M-7 -80V-69M26 -80V-69',2.6);
    if(i===1)path('M25 -123V-141H37V-107L25 -123M22 -141H40V-147H22Z',1.8,paper);
    flag(-11,-134,t,.9)
   })
  }
  if(i===2&&l<5){manor(0,-16,1);flag(-4,-104,t,.88)}
  if(i===0||i===2&&l===5) {keep(0,0,l===5?1.07:1);flag(-3,l===5?-144:-135,t,.88)}
  else{
   path('M-65 0L-64 -57H-45V-45H-31V-57H-17V-46H-6V-57H7V-46H18V-57H32V-45H45V-57H65V0Z',2.45,paper);
   path('M-59 -39L59 -38M-47 -13H-34M-41 -13V-7M25 -25H39M31 -31V-25M-19 0V-18Q0 -49 19 -18V0',1.7);
   path('M-12 0V-17Q0 -36 12 -17V0Z',2,ink)
  }
  if(i!==0&&!(i===2&&l===5)||l===5)for(const side of [-1,1]){
   local(61*side,0,l===5?1.44:1.22,()=>wallPost(0,0,true,true,i===3||i===1))
  }
  shield(armsOf(i),0,-45,.69);
  if(l===5)for(const x of [-33,33])path('M'+x+' -38h10v21l-5 -4 -5 4Z',1.45,verm)
 })
}
function bridgeLift(v,t){
 const a=v.alarm;
 if(!a||a.gate===false||v.gap)return 0;
 return a.clear?1-smooth(0,1.2,t-a.clear):smooth(a.closed-2,a.closed,t)
}
function drawMoat(d){
 if(d.level!==5&&!d.excavated)return;
 const dry=[1,3,6].includes(d.i),t=clock()+acc;
 for(const width of [20,17])for(const edge of d.ditches)line(edge,width,width===20?'#776d5d':dry?'#e2d5be':'#cbd9d6');
 for(const [x,y,u,v] of d.ditches){
  const n=Math.ceil(Math.hypot(x-u,y-v)/32);
  for(let j=0;j<n;j++){
   const f=(j+.4)/n,r=x+(u-x)*f,b=y+(v-y)*f;
   if(dry)line([r-3,b+4,r+3,b-5],1.1,'#988b76');
   else line([r-6+sin(t+j)*3,b,r+4+sin(t+j)*3,b-1],1.55,paper)
  }
 }
 if(d.level===5&&bridgeLift(s,t)===0)drawBridge(d,0)
}
function drawBridge(d,k){
 const a=k*1.42;
 function board(n,r){
  const p=front(d,1+cos(a)*n,r);
  p[1]-=sin(a)*n;
  if(d.out[0])p[0]+=r*.28;
  return p
 }
 const hull=[board(0,-22),board(44,-22),board(44,22),board(0,22)];
 path('M'+hull.map(p=>p.join(' ')).join('L')+'Z',2.3,'#e4d2b4');
 for(let n=4;n<44;n+=5)line([...board(n,-21),...board(n,21)],1.35);
 for(const r of [-18,18]){
  line([...board(0,r),...board(44,r)],2);
  const b=board(39,r),p=board(0,r*1.44);p[1]-=42;
  line([...p,...b],1.45);dot(...b,2.5)
 }
}
function fortDefenses(d,layer,visible){
 if(fortLevel(s)===2)for(const end of [d.walls[0][0],d.walls.at(-1).at(-1)]){
  if(visible(...end,56,120))layer(end[1]+3,()=>local(...end,1,()=>{
   path('M-13 1L-11 -45M12 0L10 -45M-10 -37L11 -8M11 -38L-11 -8M-17 -36V-58H17V-36ZM-21 -57L0 -78L21 -57Z',2,paper);
   path('M-12 -53H12V-45H-12ZM0 -77L6 -57',1.6,ink);
   line([-16,-41,16,-41],1.5);flag(0,-78,s.t,.57)
  }),true)
 }
 if(!d.inner)return;
 for(const run of d.inner)for(const pt of [run[0],run.at(-1)]){
  if(visible(...pt,55,110))layer(pt[1]+3,()=>wallPost(...pt,dist(pt,d.innerGate)<60,true,false),true)
 }
 if(d.level!==5)return;
 const k=bridgeLift(s,clock()+acc);
 if(k>0)layer(d.gate[1]+4,()=>drawBridge(d,k));
 const war=conflict(s.i)?.war,h=war?.b===s.i?war.inner:null;
 if(h&&!h.opened)layer(d.innerGate[1]+3,()=>{
  const [x,y]=d.innerGate;
  const p=(u,b)=>[x+u*(d.out[0]?.38:1),y+u*(d.out[0]?.95:0)-b];
  for(let j=-36;j<=36;j+=6)line([...p(j,0),...p(j,36)],3);
  for(const b of [7,25,36])line([...p(-36,b),...p(36,b)],3);
  if(h.barHits)line([...p(-8,32),...p(3,19),...p(-2,13),...p(7,5)],2.8,verm)
 })
}
function fortReport(v){
 const l=fortLevel(v),g=fortGoal(v),b=v.build;
 let out='<h3>성곽 '+l+'단계 · '+fortNames[l]+'</h3>';
 if(l===5)return out+row(fortStyles[v.i],ditchNames[v.i]+' · 도개교 '+(bridgeLift(v,v.t)>.5?'올림':'내림'));
 if(b?.yard)return out+masonryReport(v);
 if(b?.upgrade)return out+row(fortNames[b.upgrade],(peaceForWorks(v)?'증축 중':'공사 중단')+'　'+b.done+' / '+b.need);
 if(!g)return out+row('다음 단계',fortNames[l+1]);
 const [w,r,m]=g.bill;
 return out+row('다음 단계',fortNames[g.level])+row('필요 자재','나무 '+w+' · 돌 '+r+' · 금화 '+m)+
 '<small>망루와 주민 '+g.pop+'명 이상, 한 사람당 식량 1 이상이 필요해요. '+(v.t<g.start?'최소 '+Math.ceil((g.start-v.t)/8)+'개월 뒤 착공할 수 있어요.':!peaceForWorks(v)?'위기가 끝나면 공사를 재개해요.':'주택을 먼저 지은 뒤 평시에 증축해요.')+'</small>'
}
