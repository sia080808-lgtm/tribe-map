// Pen drawings in the same world units as the house, bench and gaol.
// The clock, not the order of draws, sets every gesture.
const leaf48='#ae782e',wheat48='#ebcb82',wine48='#85382b',linen48='#f4e9d0';
function sprig48(x,y,z,lean=0,col=leaf48){
 local(x,y,z,()=>{
  c.rotate(lean);
  path('M0 0Q-1 -11 0 -23M0 -17Q-4 -20 0 -26Q4 -21 0 -17Z',1.22,col,col);
  for(const d of [-1,1])for(let j=0;j<3;j++)local(0,-5-j*4,1,()=>{
   c.scale(d,1);path('M0 0Q-6 -1 -5 -7Q-1 -6 0 0M-5 -6L-7 -10',1,col,col)
  })
 })
}
function crown48(x,y,z,col){
 local(x,y,z,()=>{
  path('M-9 3L-12 -7L-5 -2L0 -10L5 -2L12 -7L9 3ZM-8 6H8',1.55,col,col);
  for(const [a,b] of [[-12,-8],[0,-11],[12,-8]])dot(a,b,1.45,col)
 })
}
function seal48(x,y,z){
 local(x,y,z,()=>{
  path('M-5 0L-6 16L0 12L4 16L6 0Z',1.1,verm,ink);
  dot(0,0,10,ink);dot(0,0,8.8,wine48);crown48(0,1,.5,wheat48)
 })
}
function book48(x,y,z,a=0){
 local(x,y,z,()=>{
  c.rotate(a);
  path('M-17 -7L0 -4L17 -7L15 5L0 9L-15 5Z',1.45,wine48);
  path('M-15 -10Q-6 -11 0 -6Q7 -11 15 -10L13 2Q6 2 0 6Q-6 2 -13 2ZM0 -6V6',1.45,linen48);
  for(let j=0;j<3;j++)line([3,-4+j*3,11-j%2*3,-7+j*3],.95);
  path('M-8 -7V0M-11 -5L-5 -4M4 4V12L6 10L8 11V3Z',1.2,wine48,wine48)
 })
}
function quill48(x,y,z,t){
 local(x+3.7*sin(4*t),y+1.2*sin(13*t),z,()=>{
  c.rotate(.09*sin(t*4));
  path('M4 -6Q3 -20 22 -29L19 -19L15 -16L18 -16Q15 -10 4 -6Z',1.3,linen48);
  path('M0 0Q5 -10 18 -24M9 -13L8 -17M12 -16L16 -18',1.2)
 })
}
// The room plate is inverted by the night stylesheet. Counter-tint only the warm accents.
function gild48(col,night){
 return night?'#'+(0xffffff-Number('0x'+col.slice(1))).toString(16).padStart(6,'0'):col
}
function light48(x,y,t,z=1){
 local(x,y,z,()=>{
  const w=.9*sin(t*5)+.45*cos(t*9);
  path('M-4 1H4L2 -8H-2ZM0 -9V-11',1.25,linen48);
  local(w*.37,-10,1,()=>{
   c.rotate(w/9);
   path('M0 0Q-5 -2 0 -10Q5 -3 0 0Z',1.2,gild48('#efae48',darkness(t)>.78),wine48);
   dot(0,-3,1.2,paper)
  })
 })
}
function courtCloth48(x,y,z){
 local(x,y,z,()=>{
  path('M-19 -2H19M-14 0H14V28L0 38L-14 28Z',1.65,wine48);
  path('M-11 1V26L0 34L11 26V1M-10 5H10',1.1,'',wheat48);
  crown48(0,15,.54,wheat48);sprig48(0,29,.46,-.51,wheat48);sprig48(0,29,.46,.51,wheat48)
 })
}
function courtInk48(scene,t,arm,seated){
 const x=scene.inquiry,remaining=x.next-t,pronounce=remaining<6;
 const speaker=pronounce?2:Math.floor(t/3)%2;
 for(const pos of [161,275])courtCloth48(pos,116,.75);
 courtChair();
 local(218,201,1.05,()=>{
  const steward=office(s,'steward');
  if(seated){tagFace({lord:leader(chosen),name:leader(chosen).nm,role:'영주',act:pronounce?'판결 선고':'증언 청취'},0,0,55,30);lordFigure(arm,t)}
  else if(steward){tagFace({person:steward,role:'관리인'});dressResident(steward,true,false)}
  if((seated||steward)&&pronounce){
   const y=-30-9*smooth(6,4,remaining)+12*smooth(0,1,1-remaining);
   path('M-7 -27L-15 -21L-19 '+y+'L-25 '+(y+3)+'L-19 -13L-7 -16Z',1.7,wine48);
   line([-22,y,-23,y-6,-26,y-8],2.4);line([-22,y-4,-20,y-7],1.5);
   if(remaining>1)path('M15 -42L22 -47M17 -37L24 -37',1.45)
  }
 });
 for(let j=0;j<2;j++){
  const u=j?268:156,dir=j?-1:1;
  if(!bench47(x,j,u,dir,t,speaker===j?'speak':'listen'))delegate(u,j,t,'listen',dir)
 }
 const recorder=office(s,'scribe')||office(s,'recorder');
 if(recorder)indoorWalk(319,203,-1,.94,t,false,()=>{
  tagFace({person:recorder,role:'재판 서기',act:'증언 기록'});dressResident(recorder,true,false);
  path('M-9 -29L-8 -36Q2 -42 10 -35L7 -30ZM-9 -24L4 -17L8 -23L1 -9Z',1.25,wine48);
  line([5,-22,15,-15,17,-20],2)
 });
 local(312,202,.75,()=>trestle(0,0,0));
 courtTable();
 path('M195 183H240V199L218 207L195 199Z',1.6,wine48);
 path('M198 187V197L218 204L237 197V187',1.1,'',wheat48);
 crown48(218,195,.63,wheat48);
 for(const d of [-1,1])sprig48(218+11*d,199,.47,d*.37,wheat48);
 book48(189,179,.63);
 path('M234 179L255 177L260 183L234 184ZM237 181L250 180',1.25,linen48);
 if(pronounce)seal48(255,181,.48);
 if(recorder){book48(306,185,.76);quill48(301,183,.88,t)}
 light48(288,183,t,.89);
}
function testify48(p,t,j,speak){
 const a=.5+.5*sin(t*3.6+p.id),f=speak?a:0;
 c.rotate(speak?.08*f:.014*sin(t*2));
 dressResident(p,true,false);
 if(!j){
  local(-9,-16,.91,()=>{
   c.rotate(-.34);path('M-5 -13H6L5 8H-6ZM-6 -13Q-3 -18 7 -13V-10H-6ZM-3 -6H3M-3 -2H2',1.35,linen48);
   seal48(0,6,.42)
  });
  const y=speak?-31-4*f:-24;
  line([3,-22,13,-21,20,y,28,y-1],2.7);line([18,y,20,y+3],1.65);
  line([-5,-21,-13,-16,-7,-15],2.6)
 }else{
  line([-6,-21,-10,-13,2,-21],2.6);
  const h=speak?-34-3*a:-27;
  line([6,-20,14,-15,15,h],2.6);
  path('M12 '+h+'l-2 -4 3 1 0 -6 3 1 2 7Z',1.4,linen48)
 }
}
function gaolInk48(e,trip,t,court,z){
 const p=kin(s,e.uid);if(!p)return;
 const [x,y,dir,moving]=trip;
 if(moving||y!==202&&!court){
  indoorWalk(x,y,dir,z,t,moving,()=>{
   dressResident(p,false,false);
   path('M-6 -20L8 -12L15 -15M5 -20L12 -13M10 -15L14 -10',2);
   line([9,-16,13,-11],2.2,leaf48)
  });return
 }
 const guest=guest48(t);
 const family=!court&&guest&&e.charge===current47(s)?.id;
 const reach=family?smooth(guest.a.arrive,guest.a.arrive+1.8,t):0;
 const here=family?tween(x,284,reach):x;
 if(family){
  const u=tween(210,246,reach);
  tagFace({person:guest.p,role:'가족 면회',act:'창살 너머로 손을 잡는다'},u,202);
  indoorWalk(u,202,1,.91,t,false,()=>{
   dressResident(guest.p,true,false);
   line([5,-21,11,-15,22,-20],2.5);line([-6,-20,4,-14,12,-18],1.9)
  })
 }
 local(here,y,z,()=>{
  c.scale(court?1:-1,1);
  const bow=.5+.5*sin(t*2.7+p.id);
  path('M-4 -8L-15 -2H3Q10 -2 8 -7L4 -12',2.3,ink);
  c.translate(0,4+2*bow);c.rotate(family?.15:.18+.22*bow);
  dressResident(p,false,false);
  if(family){line([6,-23,13,-19,22,-26],2.7);line([-5,-19,5,-15,12,-19],2.1)}
  else{line([-6,-22,4,-14,12,-21,12,-27],2.4);line([5,-20,10,-17,14,-27],1.8)}
 });
 if(family&&reach>.9){line([261,184,268,183],2.4);dot(264,184,2.4,leaf48)}
}
function guest48(t){
 const a=current47(s)?.actors.find(a=>a.role==='가족 면회'&&t>=a.arrive);
 const p=a&&kin(s,a.uid);
 return p&&p.rescue===a.role?{a,p}:null
}
// Keep the torch's exact hand transform through street collision and night grading.
const flames48=[];
function lightTorches48(){
 for(const {matrix,t} of flames48){
  c.save();c.setTransform(matrix);
  candle(0,-7,24,0,0);
   const wind=sin(5*t)*1.8+sin(11*t)*.7;
   c.rotate(.095*wind);c.scale(1,1+wind*.065);
   path('M0 1Q-9 -3 -4 -12L-2 -9Q2 -13 1 -22Q13 -5 0 1Z',1.55,'#dc7736',wine48);
   path('M0 0Q-4 -2 1 -11Q6 -3 0 0Z',.8,'#ffe6a0',wheat48)
  c.restore()
 }
}
function torch48(x,y,t){
 local(x,y,.96,()=>{
  c.rotate(.13+.06*sin(t*2));
  path('M0 15V-11M-4 -18H4L2 -10H-2ZM-4 -15H4',2,ink);
  local(0,-17,1,()=>{
   flames48.push({matrix:c.getTransform(),t})
  })
 })
}
function petitioner48(p,u,v,dir,t,move,after){
 indoorWalk(u,v,dir,1,t,move,()=>{
  const a=sin(t*4+p.id);
  if(after==='joy')c.translate(0,-Math.abs(a)*2);
  c.rotate(after==='grief'?.23:move?0:.055*a);
  dressResident(p,true,false);
  const fist=after==='grief'?-27:after==='joy'?-38+a*4:-31+5*a;
  line([-6,-20,-11,-23,-14,fist],2.5);dot(-14,fist,2.2);
  line([6,-21,12,-15,17,-22],2.45);
  if(darkAt(t))torch48(17,-22,t+p.id);
  else if(after!=='joy')local(17,-24,.82,()=>{
   path('M-7 -10H8L7 7H-6ZM-5 -6H5M-5 -3H3M-5 0H5',1.45,linen48);seal48(3,6,.39)
  });else line([16,-22,17,-35+a*3],2.45)
 })
}
// A small illuminated initial above a sleeping person. The emblem follows
// the actual message. No drifting light or independent particle motion.
function vision48(p,x,y,z,t){
 const d=p.soul?.dream;
 if(!d||!d.heard)return;
 local(x,y,z,()=>{
  const u=.5+.5*sin(t*2.5),night=darkness(t)>.78,gold=gild48(night?wheat48:leaf48,night);
  c.globalAlpha*=.73+.25*u;
  for(let j=0;j<8;j++)local(0,0,1,()=>{
   c.rotate(j*Math.PI/4);line([0,-12,0,-15-u*2],1.3,gold)
  });
  dot(0,0,11,gold);dot(0,0,9.8,linen48);
  if(d.k==='learn')book48(0,1,.46);
  else if(d.k==='travel')path('M-6 5Q4 3 -2 0T3 -6M1 -6H5V-3',1.75,'',night?gold:wine48);
  else{sprig48(-1,7,.53,.33,night?gold:wine48);sprig48(1,7,.53,-.4,night?gold:wine48)}
 })
}
function favorInk48(p,t){
 const a=p.soul?.gift;
 if(!a||t<a.start||t>=a.start+6||t>=a.end)return;
 const q=(t-a.start)/6;
 local(0,-51,.8,()=>{
  c.globalAlpha*=smooth(0,.07,q)*(1-smooth(.65,1,q));
  for(const d of [-1,1])sprig48(d*6,6,.68,d*.53);
  if(a.k==='study')book48(0,0,.58);
  else if(a.k==='guard')path('M-7 -6Q0 -4 7 -6Q8 5 0 10Q-8 6 -7 -6ZM0 -3V6M-4 0H4',1.65,paper,wine48);
  else path('M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9Z',1.2,wheat48,wine48)
 })
}
function whisper48(p,t){
 const x=current47(s);if(!x||x.stage>=3)return false;
 let h;
 for(let i=x.heard.length-1;i>=0;i--){
  const r=x.heard[i];if(r.at!=null&&t-r.at<=4&&(r.uid===p.uid||r.from===p.uid)){h=r;break}
 }
 if(!h)return false;
 const say=h.from===p.uid;
 line([-5,-19,5,-14,10,-23],2);
 line([6,-19,14,-15,10,-28],2.45);
 if(say)for(const j of [-1,0,1])line([14,-28+j*2,19+sin(t*9),-28+j*4],1.45,verm);
 else if(h.side<0)line([12,-13,19,-21,18,-26],2.2);
 return true
}
function chargeMark48(k,h){
 const x=current47(s);
 if(!x||x.stage<1||book47(s).m[5]<60||kin(s,x.uid)?.house!==k)return;
 local(16,h.i===5?-16:-11,.78,()=>{
  c.rotate(-.12);
  path('M-6 -5L4 5M-5 6L6 -6M-2 -7L1 -3M-8 2L-3 7M7 -2L5 4',2.4,'',paper);
  path('M-6 -5L4 5M-5 6L6 -6M-2 -7L1 -3M-8 2L-3 7M7 -2L5 4',1.45,'',wine48)
 })
}
function robe48(p,t){
 const id=p.soul?.sect;if(!id||barred45(s))return false;
 const f=st.faiths[id];if(!f)return false;
 if(s.worship.lore.elder!==p.uid&&f.uid!==p.uid)return false;
 const m={mark:emblems45[f.at],shade:cloth45[f.at]};
 path('M-8 -24L-12 -6L0 -4L12 -6L8 -24L1 -20Z',1.4,m.shade);
 path('M-9 -23L0 -19L8 -23L5 -15L0 -10L-5 -15ZM-7 -8L6 -8',1.24,'',wheat48);
 token45(m,0,-15,.31,wheat48);
 return true
}
function rite48(p,t){
 if(!p.soul?.sect||!s.worship||barred45(s)||!atTable(homeAct(s,p,t)))return false;
 const m=meeting45(s);if(!m||p.house!==m.key||m.id!==p.soul.sect||dayTime(t)<20)return false;
 if(robe48(p,t)){
  line([6,-22,15,-18,20,-27+3*sin(t*3)],2.2);
  book48(-9,-17,.64,.12)
 }else line([-6,-20,6,-14,12,-22,11,-27,9,-21,6,-20],2.3);
 return true
}
function vigil48(t){
 const x=current47(s);
 if(!x||x.stage!==2||darkAt(t)||!office(s,'priest'))return false;
 return true
}
function sermon48(t){
 const reach=.5+.5*sin(t*3);
 priestBody(t,'vespers');
 path('M-8 -28Q-1 -22 6 -28L4 -8L0 -6L-4 -8Z',1.4,wine48);
 path('M0 -22V-11M-3 -18H3',1.25,'',wheat48);
 line([7,-20,16,-16,21,-25-10*reach],2.5);
 line([21,-25-10*reach,24,-28-10*reach],2);
 book48(-5,-19,.89,-.14);
}
function dais48(x,y,t,z,martyr){
 local(x,y,z,()=>{
  path('M-15 -2V-26Q-13 -39 0 -44Q13 -39 15 -26V-2ZM-20 -2H20V3H-20ZM-17 -7H17V-2H-17Z',1.65,linen48);
  path('M-12 -9V-25Q-11 -35 0 -40Q11 -35 12 -25V-9ZM-14 -27H14',1.1,'',leaf48);
  for(let j=0;j<4;j++)line([5+j*2,-5,3+j*2,-3],.85,leaf48);
  if(martyr)crown48(0,-33,.5,wine48);else dot(0,-33,2.4,leaf48);
  path('M0 -25V-10M-5 -21H5',2.2,'',wine48);
  for(const d of [-1,1]){
   sprig48(6*d,-8,.64,d*.32);
   light48(23*d,0,t+d,.85);
   for(let j=0;j<3;j++)local(d*(11+j*3),-3-j%2*3,.67,()=>{
    c.rotate(j*.8);
    for(let a=0;a<5;a++){c.rotate(2*Math.PI/5);dot(0,-2.8,2.2,j===1?verm:wheat48)}
    dot(0,0,1.5,ink)
   })
  }
 })
}
function still48(q,t){
 return q.paid&&q.back&&t>=q.trip.at&&t<q.trip.at+4&&V(q.to).worship.lore.saints.some(h=>h.uid===q.site&&h.dead)
}
function pilgrimBody48(t,pose,i){
 const bend=pose?.26+.14*sin(t*2+i):.04*sin(t*8);
 c.rotate(bend);
 path('M-8 -30L8 -30L12 -6H-11ZM-6 -30V-39Q1 -46 7 -38V-30Z',1.85,paper);
 path('M-15 -35L-6 -42L1 -46L8 -41L14 -35ZM-9 -31L8 -31L12 -22L-1 -20L-12 -23Z',1.65,wine48);
 path('M-9 -25L0 -23L10 -25M-9 -37L9 -37',1.25,'',wheat48);
 dot(4,-32,1.2);dot(0,-25,1.75,wheat48);
 line([-6,-21,8,-10],1.5);
 path('M-13 -20L-5 -14L-8 -8L-16 -13Z',1.65,linen48);
 if(pose)line([-6,-20,5,-12,14,-21,11,-25,10,-19,6,-22],2.25);
 else{
  line([8,-19,16,-21],2.3);
  local(16,-22,1,()=>{
   c.rotate(.09*sin(t*8));line([0,22,0,-23],2.1);
   path('M1 -21L18 -20L13 -15L17 -10L1 -11Z',1.35,cloth45[i]);
   sprig48(5,-11,.36,.44,wheat48);dot(0,-24,2.4)
  })
 }
}
function shrinePlate48(t,span,pilgrimages){
 const tomb=s.worship.lore.saints.find(h=>h.dead);
 if(!tomb)return;

 const martyr=book47(s).files.some(f=>f.martyr&&f.uid===(pilgrimages[0]?.site||tomb.uid));
 // Side chapel, set into the lower bay beneath the stair. Keep the altar clear.
 local(247+span,206,1,()=>{
  dais48(0,0,t,.83,martyr);
  for(const [j,q] of pilgrimages.entries()){
   const p=kin(V(q.i),q.uid);if(!p||p.mission!=='pilgrim')continue;
   local(-34-j*Math.min(19,(80+span)/Math.max(1,pilgrimages.length-1)),0,.68,()=>{
    tagFace({person:p,i:q.i,role:'순례자',act:'묘소에서 기도 중'},0,0,46,28);
    path('M-15 -2H4L9 -6L-4 -9Z',1.6,ink);c.translate(0,4);
    pilgrimBody48(t,true,q.i)
   })
  }
 })
}
function response48(layer,t){
 const g=book47(s)?.crowd;if(!g)return;
 for(const a of g.party){
  const p=kin(s,a.uid);if(!p||p.rescue!==a.role)continue;
  if(a.role==='성문 탄원')onStreet(layer,p,p.x,p.y,()=>petitioner48(p,p.x,p.y,p.dir||1,t,false,g.verdict));
  else{
   const e=custody(s).find(e=>e.id===g.writ),pose=e&&escortPose(e,t);
   const [u,v,d]=pose?pose.pt:[p.x,p.y,1];
   const x=u-29*d;
   onStreet(layer,p,x,v,()=>indoorWalk(x,v,d,.99,t,!!pose,()=>{
    dressResident(p,true,false);line([6,-22,11,-18,17,-21],2.35)
   }))
  }
 }
}
function wonder48(p,t){
 if(!(p.soul?.aweUntil>t))return false;
 const q=Math.min(1,(p.soul.aweUntil-t)*1.6,Math.max(0,(t+5-p.soul.aweUntil)*1.8));
 local(p.x,p.y,ageOf(p)<18?.76:1,()=>{
  c.scale(p.dir||1,1);
  line([-4,-10,-6-7*q,0,2,0,6,-9,11,0],2.4);
  c.translate(0,5*q);c.rotate(.26*q);dressResident(p,true);
  line([-6,-20,5,-14,13,-23,11,-28,10,-20,6,-23],2.35)
 });
 return true
}
function symbols48(k){
 const d={
  comfort:'M1 15Q5 11 10 16L17 16Q19 19 13 19L20 15Q24 13 23 17L16 22H7L1 19M12 13C0 6 9 0 12 6C16 0 24 6 12 13Z',
  truth:'M17 3A10 10 0 1 0 22 16A9 9 0 0 1 17 3ZM19 5V11M16 8H22',
  mercy:'M2 8L6 18H18L22 8L16 12L12 4L8 12ZM6 21H18M12 1V2M1 5L2 6M23 5L22 6',
  insight:'M2 5Q8 4 12 8Q16 4 22 5V19Q16 18 12 21Q8 18 2 19ZM12 8V21M5 10L9 11M5 14L9 15M15 11L19 10M15 15L19 14',
  peace:'M4 22Q13 15 16 6M9 17Q0 16 3 8Q9 9 9 17ZM14 10Q11 4 20 2Q20 8 14 10ZM11 15Q15 9 22 13Q19 19 11 15Z',
  guard:'M12 2Q8 6 2 5Q2 18 12 22Q22 18 22 5Q16 6 12 2ZM12 7V17M8 11H16'
 };
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d[k]+'"/></svg>'
}
