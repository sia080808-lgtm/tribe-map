// Every drawing uses the existing paper and pen. The room view is a snapshot
// of the paused world. Only the fire, hanging ornaments and poses use real time.
function dressResident(p,detail=false){
 civilian(p.home,p.id);
 if(!p.uid||ageOf(p)<12)return;
 dot(4,-27,1.18);
 const z=worn(s,p),woman=p.sex==='여',elder=ageOf(p)>=60;
 if(woman){
  path('M-7 -17Q-8 -10 -13 -5Q1 -2 12 -5L7 -17Z',1.8,paper);
  path(['M-7 -34Q-16 -28 -15 -13L-7 -19L-5 -32Z','M-6 -34Q-16 -32 -10 -27Q-16 -25 -10 -21L-11 -15L-6 -18L-9 -22Q-3 -26 -6 -34Z','M-9 -32L-16 -24L-10 -24L-13 -18L-5 -28Z','M-7 -35Q-20 -34 -14 -22Q-6 -18 -6 -29Z'][z.women],1.55,z.women===1?ink:paper)
 }else{
  path(['M-5 -22L-14 -14L-12 -7L-5 -10Z','M-9 -25L-10 -29L7 -25L7 -21Z','M-10 -14L9 -15L10 -10L-10 -10Z','M-3 -21L2 -19L-3 -16L2 -14'][z.men],1.55,paper)
 }
 if(elder)path('M-8 -31Q-2 -39 5 -32M-3 -25L4 -24',2,paper);
 if(!detail)return;
 path(['M-9 -24L-15 -12L-6 -15L3 -22Z','M-8 -16L8 -17M-8 -12L8 -13','M-8 -23L0 -18L7 -22M-8 -20L0 -15L7 -19','M-10 -21L-5 -22L-6 -17L-12 -16Z'][z.cut],1.3,paper);
 dot(-3,-21,3,ink);device(z.jewel,-3,-21,.22,paper)
}
function bladeSample(n){
 path(['M-3 -4L-2 -41L0 -50L3 -41L3 -4Z','M-3 -4L-6 -33L-2 -45Q0 -35 5 -33L4 -4Z','M-2 -4L0 -60L2 -4Z','M-4 -4L-3 -20L0 -29L4 -20L4 -4Z'][n],1.75,paper);
 line([0,-6,0,10],3.1);dot(0,12,3);
 path(['M-10 -2Q0 -6 10 -2','M-9 -6Q0 2 9 -7','M-12 -4L11 -4','M-6 -4L6 -4'][n],2.3)
}
function sketch(el,fn){
 const old=c;
 try{c=el.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,el.width/2,el.height/2);c.lineJoin=c.lineCap='round';fn()}
 finally{c=old}
}
function likeness(p,x,y,z,t,flip=false){
 local(x,y,z*(ageOf(p)<6?.54:ageOf(p)<18?.77:1),()=>{
  c.scale(flip?-1:1,1);
  line([-5,-9,-6,0,-3,0],2.35);line([4,-9,6,0,9,0],2.25);
  c.rotate(.026*sin(t*2+p.id)+(ageOf(p)>=60?.17:0));dressResident(p,true);
  line([-6,-22,-12,-15,-9,-12],1.9);line([6,-20,12,-15,16,-18+sin(t*2+p.id)*2],2);
  if(ageOf(p)>=60)line([16,-22,17,-1],2.1)
 })
}
function wardrobe(el,p){
 const z=worn(s,p);
 sketch(el,()=>{
  line([8,103,286,103],1.25);
  likeness(p,68,101,1.86,0);
  local(157,86,1.17,()=>bladeSample(z.blade));
  local(239,60,1,()=>{
   path('M-24 -33Q-17 -17 0 0Q21 -19 23 -32',1.65);
   dot(0,9,19,ink);dot(0,9,17,paper);dot(0,9,14,ink);
   device(z.jewel,0,9,1.07,paper)
  })
 })
}
function roomWindow(x,y,arch){
 local(x,y,1,()=>{
  path(arch?'M-13 0V-30L0 -45L13 -30V0Z':'M-14 0L-13 -30L15 -31L14 0Z',1.7,paper);
  path('M0 -31V0M-13 -17H13M-17 1H18',1.7);
  if(darkAt(s.t))path('M-9 -25Q-6 -22 -3 -26Q-7 -25 -6 -29Z',1,ink);
  else path('M4 -9l5 -5M-9 -5l5 -5',.95)
 })
}
function hearthDrawing(x,y,t,lit){
 local(x,y,1,()=>{
  path('M-28 0L-30 -42L-10 -62L-12 -84L10 -85L11 -62L29 -43L28 0Z',1.9,paper);
  path('M-21 0V-22Q-20 -39 0 -39Q21 -39 21 -22V0Z',1.5,ink);
  path('M-34 -45L33 -46L33 -41L-34 -41ZM-18 -60L18 -61M-5 -76H9M-9 -66H1',1.65,paper);
  if(lit)local(0,-1,1,()=>{
   c.scale(1,.88+.1*sin(t*6));
   path('M-12 -3Q-15 -8 -9 -19L-5 -12Q1 -20 -1 -29Q17 -13 12 -3Z',1,paper,paper);
   path('M-5 -3Q-2 -6 0 -13L6 -4Z',1,ink)
  });
  line([-16,-3,13,-5],2.5,paper);line([-36,1,36,1],2)
 })
}
function chamberBed(x,y){
 local(x,y,1,()=>{
  path('M-32 0L-32 -27H-28V-16L31 -17L31 0H27V-5H-28V0Z',1.75,paper);
  path('M-27 -16Q-25 -27 -9 -17M-12 -16Q0 -23 26 -17L26 -8H-12Z',1.7,paper);
  line([17,-18,17,-9],1.4)
 })
}
function trestle(x,y,n){
 local(x,y,1,()=>{
  path('M-42 -20L41 -21L42 -16L-42 -15ZM-32 -16L-22 -1M-23 -16L-33 -1M22 -17L33 0M31 -16L21 0',2,paper);
  for(let i=0;i<n;i++)local(-26+26*i,-21,1,()=>path('M-8 -5Q0 5 8 -5Z',1.6,paper))
 })
}
function hangingShield(x,y,i,t){
 local(x,y,1,()=>{
  c.rotate(.042*sin(t*1.3));
  path('M-16 0H16V27L1 40L-15 26Z',1.85,ink);device(i,0,16,1.12,paper)
 })
}
function localTrade(x,y,i){
 local(x,y,1,()=>{
  if(i===0||i===5){
   for(let k=-2;k<=2;k++){line([k*3,0,-k*6,-37+Math.abs(k)*4],1.6);device(i,-k*6,-37+Math.abs(k)*4,.52)}
   path('M-8 -14H9V-9H-8Z',1.6,paper)
  }else if(i===1)path('M-21 -26L21 -27L13 -20H7L6 -12H12V-8H-13L-7 -14L-8 -18Z M-14 -8H15V0H-14Z',1.7,ink);
  else if(i===2){device(i,0,-22,1.4);line([-19,-40,20,-40],2)}
  else if(i===3){for(let j=0;j<3;j++)path('M-19 '+(-7*j-2)+'l35 -1l5 -6h-36Z',1.5,paper)}
  else if(i===4){path('M-14 0Q-21 -14 -14 -31H14Q21 -14 14 0ZM-16 -8H16M-16 -23H16M-6 -29V0M6 -29V0',1.75,paper)}
  else block(0,-3,.63)
 })
}
function indoors(v,p){
 return sleeping(p)||p.job===11&&ageOf(p,v.t)<5||(!p.mission&&p.job===9&&p.phase===1&&dist([p.x,p.y],doorOf(v,p))<54)
}
function housePlate(key,t){
 const abandoned=s.abandoned[key],group=occupants(s,key),here=group.filter(p=>indoors(s,p));
 const size=capacities[key],loft=size>=6;
 const rise=[38,31,48,56,36,43,33][chosen];
 const eave=loft?85:108;
 line([6,209,97,208,168,209,270,207,386,209,435,208],2.1);
 path('M32 207L34 '+eave+'L218 '+(eave-rise)+'L406 '+eave+'L408 208Z',2.25,paper);
 line([20,eave+3,218,eave-rise-8,419,eave+2],3.6);
 line([28,eave+4,403,eave+3],2.6);
 for(const side of [-1,1])local(218,eave,1,()=>{
  c.scale(side,1);
  line([0,-rise,0,0,78,-rise*.57],2.1);
  line([170,4,170,99+(108-eave),178,99+(108-eave)],2.7);
  if(chosen===6||chosen===1)for(let j=0;j<6;j++)line([172,15+j*14,183,14+j*14],1.1);
  for(let j=0;j<10;j++)line([j*17,-rise-8+(rise+7)*j*.087,j*17+5,-rise+1+(rise+7)*j*.087],1.15)
 });
 // Timber braces in the forest, plank floors in the marsh and salt port,
 // dressed masonry and narrow windows along the western ridge.
 if(chosen===2||chosen===3){
  line([45,eave+42,89,eave+4],2.6);line([390,eave+47,344,eave+4],2.6);
  if(chosen===3)for(const edge of [52,386])line([edge,eave+6,edge,195],1.45)
 }
 if(chosen===4||chosen===5){
  for(let j=0;j<8;j++)line([38+51*j,208,40+51*j,214],1.5);
  line([31,215,124,214,249,215,407,214],1.55)
 }
 if(abandoned){path('M32 112L89 204M30 195L90 120M254 100L278 125L264 140L298 176',2.4);return}
 if(loft){line([32,143,285,143,285,89],2.4);if(!darkAt(s.t)||!here.length){chamberBed(103,142);chamberBed(197,142);}line([263,148,232,204],2);line([275,148,244,205],2);for(let j=0;j<6;j++)line([259-j*5,155+j*9,271-j*5,155+j*9],1.2)}
 else{roomWindow(131,163,chosen===1||chosen===6);line([46,201,93,201],2);if(!darkAt(s.t)||!here.length)chamberBed(106,200)}
 roomWindow(298,161,false);hearthDrawing(363,206,t,!!here.length);
 if(!here.length||!darkAt(s.t))localTrade(60,206,chosen);
 hangingShield(217,eave+3,chosen,t);
 for(const [j,p] of here.entries()){
  const x=here.length===1?183:100+j*(210/(here.length-1));
  if(darkAt(s.t)&&sleeping(p)){
   local(71+j%4*62,loft&&j<4?141:203,.85,()=>{
    chamberBed(0,0);dot(-19,-20,6,paper);path('M-25 -18Q-24 -32 -13 -20L-11 -15M-19 -20H-16',1.3)
   })
  }else likeness(p,x,201,.93,t,j>=here.length/2)
 }
 if(!darkAt(s.t)||!here.length)trestle(193,207,Math.min(3,group.length));
 if(size===2)path('M277 189Q297 207 317 189L313 203L282 204Z',1.85,paper);
 for(const x of [20,417])tuft(x,207,1.3)
}
function hallPlate(t){
 const lord=leader(chosen),arm=armsOf(chosen),stone=[0,4,6].includes(chosen);
 path('M29 210L29 61H410V209ZM27 122L412 121M122 61V210M321 61V210',2.25,paper);
 if(stone){
  for(let j=0;j<11;j++)path('M'+(29+j*35)+' 61v-17h14v9h21v8',2,paper);
  path('M29 44H17V20H34V29H55V20H71V29H90V20H107V45H99V61M336 61V46H329V20H346V30H365V20H383V30H401V20H416V46H410V61',2,paper)
 }else{
  path('M15 62L62 14L114 37L220 7L329 36L378 13L422 62L15 62ZM119 61L220 7L320 61M221 7V61M178 61L221 31L259 61',2,paper)
 }
 for(const x of [39,400])for(let j=0;j<10;j++)line([x-8,70+j*14,x+8,69+j*14],1.1);
 roomWindow(156,113,true);roomWindow(286,113,true);
 hangingShield(219,62,arm,t);chamberBed(80,120);
 for(let j=0;j<3;j++)local(344+j*21,109,.69,()=>bladeSample((j+s.styles.blade)%4));
 path('M187 203L188 146H252V205ZM193 150L197 140H243L247 150',1.9,paper);
 if(lord.seat===chosen){
  local(220,199,1.06,()=>lordFigure(arm,t));
  if(lord.heir) local(276,205,lord.heir.age<18?.72:.9,()=>{c.scale(-1,1);civilianSample(chosen)})
 }else troop(223,198,false,false,1,t,arm,'watch');
 for(const [i,p] of occupants(s,'hall').filter(p=>indoors(s,p)).slice(0,2).entries())likeness(p,145+i*155,204,.83,t,!!i);
 trestle(218,207,2);localTrade(71,204,chosen);hearthDrawing(362,209,t,true);
 line([10,211,154,210,320,212,428,211],2.1);
 path('M48 157L103 157M53 134V157H65V134ZM75 142V157H86V142ZM92 138V157H100V138Z',1.3,paper)
}
function paintRoom(t){
 const el=$('roomPlate');if(!el)return;
 sketch(el,()=>el.dataset.key==='hall'?hallPlate(t):housePlate(el.dataset.key,t))
}
