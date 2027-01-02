// All façades share a ground contact and a front door. Floors grow upwards
// within the reserved lot. The two views consult the same occupied address.
function homeProfile(v,key){
 const h=dwelling(v,key),money=houseMoney(v,key),i=v.i,n=+key.slice(1),size=capacities[key];
 const level=h.level,band=money.band,wear=h.wear>=3,stone=i===1||i===6;
 const high=level===3,loft=level>=2;
 const shop=(i===4||n>=9)&&!!v.b.market&&level>=1&&band>=1;
 const scale=size===2?.73:size===6?1.1:size===8?1.2:.94;
 const wide=i===2?1.15:i===4?.93:1;
 const pitch=[31,28,26,36,33,34,27][i]+(n*7%5)-2;
 const eave=22+[-4,3,12,24][level]+(i===5?5:0);
 const cap=eave+pitch-(level===0?7:0);
 const style=shop?'가게 딸린 집':craftStyle[i];
 return {key,i,n,band,level,wear,stone,high,loft,shop,scale,wide,pitch,eave,cap,style,money}
}
function litHome49(v,key,t){
 if(darkness(t)<.99||ruins.has(v)||v.abandoned[key]||v.damage?.[key]||v.build?.key===key)return 0;
 const family=sleepersAt(v,key).filter(p=>indoors(v,p));
 return !family.length?0:family.every(p=>homeAct(v,p,t)==='sleep')?1:2
}
function cottageOutline(h){
 if(h.level===0)return firstHome54(h);
 const {i,n,band,level,wear,stone,high,loft,shop,cap,eave}=h;
 const k=1.98,ash='#806f59',washed='#eee6d5',slate=i===6||i===1&&loft;
 const g=-(17+n%3),y=-eave,r=-cap;
 inkshade(0,0,.95);
 if(i===5){
  path('M-43 1L-31 -7H30L43 0L33 4H-31Z',1.5,washed);
  path('M-33 0l3 -4m4 5l3 -5M27 0l-2 -3M35 0l-4 -3',1.1,'',ash)
 }
 const base=i===5?-4:0;
 path('M-34 '+base+'V'+y+'L'+g+' '+r+'L32 '+y+'L34 '+(base-3)+'L-2 '+(base+1)+'Z',k,paper);
 if(stone||level>0){
  const rows=i===6?Math.floor(eave/6):i===1?2:1;
  for(let j=0;j<rows;j++){
   const bottom=base-j*5-1;
   line([-33,bottom-4,0,bottom-4,33,bottom-7],1.08,ash);
   for(let x=-30+6*(j%2);x<33;x+=13)line([x,bottom-4-Math.max(x,0)*.09,x,bottom-Math.max(x,0)*.09],1.1,ash)
  }
 }
 if(i===3||level>0&&!stone){
  line([-33,y+1,-33,base-1,32,base-3,32,y],2.4);
  line([-2,base,-2,y],2.45);
  line([-33,y,-2,y,32,y-2],2.3);
  if(i===3||loft)path('M-33 -22L-26 -14M-9 -14L-2 -22M20 -5L32 -21M19 -23V-4',1.85);
  if(i===3&&!loft)path('M-31 -22L-4 -24M-31 -20L-17 -32L-5 -21',2.1)
 }
 if(high){
  path('M-36 -23V-48L36 -51V-27L-2 -22ZM-35 -45L-17 -23L-3 -45L14 -25L34 -47M-3 -46V-22',1.9,paper);
  for(const u of [-22,16])local(u,-33,.84,()=>{
   path('M-7 -10H7V1H-7Z',1.65,paper);
   if(u===16&&h.light49===2)pane49(0,-4.5,10,7);
   line([0,-10,0,1],1.65)
  })
 }else if(loft){
  path('M-33 -23L-2 -22L33 -25M3 -31H13V-26H3Z',1.55);if(h.light49===2)pane49(8,-28.5,7,3);
  line([-22,-29,-16,-29],2.2)
 }
 const top='M'+g+' '+r+'L18 '+(r-2)+'L41 '+(y-3)+'L-1 '+y+'Z';
 path('M-40 '+(y+1)+'L'+g+' '+(r-1)+'L1 '+y+'L-4 '+(y+2)+'L'+g+' '+(r+6)+'L-36 '+(y+3)+'Z',1.8,ink);
 if(slate){
  path(top,1.95,'#e0dbd0');c.save();c.clip(new Path2D(top));
  for(let j=0;j<7;j++){
   const Y=r+j*5;
   line([-23,Y,42,Y-3],1.2,'#655e54');
   for(let u=-19+(j%2)*5;u<=38;u+=10)line([u,Y-1-u*.05,u+3,Y+4-u*.05],1.04,'#655e54')
  }
  c.restore()
 }else{
  shadeRoof(top,g,r,42,y,i===5?'#e2d5b8':i===3?'#dfd3be':'#eee3ce');
  if(i===5||!level&&i===0||i===2)for(let j=1;j<39;j+=3)line([j,y-1-j*.07,j-1,y+2-j*.07],1.3,ash)
 }
 if(loft){
  local(12,r,1,()=>path('M-5 8V-10H4V5M-7 -10V-14H6V-10ZM-5 -5H-1',1.8,paper))
 }else if(i===3||i===4||level){
  line([g+4,r+1,g+13,r],2.8)
 }
 if(i===2){
  // Byre door opposite the domestic end under a common ridge.
  path('M10 -3V-20H30V-4ZM10 -20L30 -4M30 -20L10 -3M20 -20V-4',1.55,paper)
 }
 local(-18,base,1,()=>{
  path('M-7 0V-13Q0 -24 7 -13V0Z',1.7,ink);
  if(band>=2)path('M-10 -1V-16Q0 -26 10 -16V-2M-11 -1H12',1.48)
 });
 const win=i===2?4:12;
 local(win,base-12,1,()=>{
  path('M-4 -5L4 -6V3L-4 4Z',1.6,ink);
  if(h.light49&&!shop){const w=h.light49===1?3:6;pane49(0,-1,w,w)}
  if(level||band>0)line([0,-5,0,4],1.2,paper);
  if(band>=2&&i!==2)path('M-5 -5H-9V4H-5M6 -6H10V3H6',1.36,paper)
 });
 if(i===4&&band&&!shop)line([21,-15,28,-16,28,-9,21,-9,21,-15],1.55);
 if(shop){
  path('M-1 -13L5 -22H31L38 -14ZM1 -13V-1M35 -14V-3M2 -7L34 -8L34 -4L3 -3Z',1.65,paper);
  path('M3 -14Q17 -11 36 -15M26 -21L29 -18',1.3,'','#927755');
  dot(14,-9,2.25);dot(18,-10,2.13)
 }else if(band===3&&i!==2){
  path('M24 -16L28 -20L32 -16V-5H24Z',1.55,paper)
 }
 if(wear){
  local(13,y-8,.92,()=>path('M-9 3L-5 -4L0 -3L5 -8L10 -4L6 3L3 -1L-2 4Z',1.2,paper));
  path('M-29 -19l3 6 -3 4 2 5',1.35)
 }
}
function homePrint(h,x,y,z=1){
 local(x,y,z*h.scale,()=>{c.scale(h.wide,1);cottageOutline(h)})
}
function homeBuildProgress(v,t){
 const z=v.build,p=houseHand(v)||v.people.find(q=>q.job===4&&!q.rescue&&!q.mission&&q.task===z.key&&q.phase===1);
 const a=p?.outwork;
 const part=a?.kind==='house'?p.phase===3?smooth(a.at,a.at+a.span,t):0:p?.phase===1?smooth(p.sawAt??p.until-2,p.until,t):0;
 return {p,step:houseStep(z),part,ratio:(z.done+part)/z.need}
}
function raisingFrame(v,x,y,z,t,mini=false){
 const site=v.build,{p,step,part,ratio}=homeBuildProgress(v,t),h=homeProfile(v,site.key);
 const target=site.target??0,ht=[23,27,34,46][target],peak=ht+h.pitch;
 local(x,y,z*h.scale,()=>{
  c.scale(h.wide,1);
  if(site.change)cottageOutline(h);
  else path('M-36 0L-28 -9L36 -12L34 -4L-1 1Z',1.4,'#eee7d6');
  if(step===0||!site.change){
   for(let j=0;j<Math.floor((step?1:part)*6);j++)local(-30+12*j,0,1,()=>path('M-6 -1V-7L5 -8L6 -1Z',1.55,paper))
  }
  if(step>=1){
   const u=step===1?part:1;
   const l=site.change?-38:-32,r=site.change?38:32;
   for(const [j,X] of [l,r,-2].entries()){
    const gain=smooth(j*.19,.28+j*.19,u);
    if(gain>0)line([X,-2,X,-2-(ht-2)*gain],2.6)
   }
   if(u>.68){
    const H=-ht+ht*(1-smooth(.68,.91,u));
    line([l,H,r,H-2],2.5);
    if(u>.88)line([l,-ht,-17,-peak,-1,-ht,33,-ht-2,17,-peak-2,-17,-peak],2.5)
   }
   if(step>=2&&site.change!=='보수'){
    const rise=step===2?Math.floor(5*part):5;
    for(let i=0;i<rise;i++)line([l,-4-i*ht/6,r,-6-i*ht/6],2.8,'#856d4f');
    line([l,-2,-2,-ht,32,-3],1.62)
   }
   if(step===3&&part>.05){
    const width=36*part;
    shadeRoof('M-17 '+(-peak)+'h'+width+'l18 '+(peak-ht)+'h'+(-width)+'Z',-17,-peak,38,-ht)
   }
  }
  if(!mini&&step>0){
   const side=(p?.outwork?.goal?.[0]??x+1)>x?1:-1;
   local(side*23,5,1,()=>{
    c.scale(side,1);const H=step===3?ht+11:ht;
    line([-5,0,-12,-H,1,-H,8,0],1.7);
    for(let n=5;n<H;n+=6)line([-5-7*n/H,-n,8-7*n/H,-n],1.4)
   })
  }
  if(!mini&&ratio<.97)for(let j=0;j<2;j++)line([-40,3+j*3,-11,3+j*3],2.1,'#806848')
 })
}
function stockAndFrame(v,layer,t){
 const z=v.build,hand=houseHand(v);
 if(z.stack&&(!hand||hand.phase<2)){
  const [x,y]=z.stack;
  layer(y-2,()=>local(x,y,1,()=>{
   if(houseStep(z)===0)path('M-16 -1V-9H15V0ZM-9 -9V-17H8V-9M0 -9V0',1.65,paper);
   else for(let j=0;j<3;j++)local(0,-j*4,1,()=>path('M-19 -1V-5L18 -6V-1Z',1.5,paper))
  }))
 }
 layer(z.y,()=>raisingFrame(v,z.x,z.y,1,t))
}
function builderInk(p,actor,flakes){
 const t=clock()+acc,z=s.build,a=p.outwork,manual=a?.kind==='house';
 const action=manual?a.step:houseStep(z),atWork=p.phase===(manual?3:1),loading=manual&&p.phase===1;
 const hauling=manual?p.phase===2:!atWork;
 const dir=atWork||loading?manual?a.dir:z.x>p.x?1:-1:p.dir||1;
 const u=atWork||loading?limit((t-(manual?a.at:p.sawAt))/(manual?a.span:p.until-p.sawAt||2),0,1):0;
 const swinging=(u*3)%1;
 if(loading&&action===1)return workInk.saw({...p,dir});
 local(p.x,p.y,1,()=>{
  c.scale(dir,1);
  if(atWork){
   const climb=action===3?smooth(0,.26,u)-smooth(.75,1,u):0;
   const lift=climb*([23,27,34,46][z.target??0]+3);
   c.translate(climb*7,-lift);
   if(climb>0&&climb<.99){actor(0,1,.08,0,t,[7,-27+sin(t*11)*4,7,-19-sin(t*11)*4]);return}
   const hit=smooth(.18,.52,swinging)-smooth(.58,.99,swinging);
   if(action===2){
    actor(0,1,.1+.18*hit,2,0,[11,-13,13,-28+19*hit],()=>{
     local(15,-29+hit*19,1,()=>path('M-2 -3L8 -7L5 3L0 3Z',1.55,paper));
     path('M7 -2L6 -10H20L19 -2Z',1.5,paper)
    })
   }else{
    const x=11+5*hit,y=(action===0?-16:-26)+hit*10;
    actor(0,1,.12+.28*hit,action===0?3:1,0,[9,-15,x,y],()=>{
     local(x,y,1,()=>{c.rotate(-.57+hit*2.25);path('M0 4V-13M-4 -13H5V-18H-5Z',1.9,paper)});
     if(action===0)path('M11 -1L11 -8H27L30 -2Z',1.45,paper);
     if(hit>.72)flakes(24,y+4,swinging-.4,action===0?2:1)
    })
   }
   return
  }
  const pickup=loading?smooth(.1,.87,u):1;
  actor(0,1,loading?.55*(1-pickup):.12,loading?3:0,loading?0:t,[5,-12,12,-12],up=>{
   if(!hauling&&!loading)return;
   local(8,-7-10*pickup-up,.94,()=>{
    if(action===0)path('M-9 4L-10 -5L-5 -10H10L12 2L7 5ZM-9 -4L6 -3L11 -8M6 -3V4',1.7,paper);
    else if(action===1)path('M-24 -8L23 -10L24 -3L-23 -1ZM-14 -4L3 -6M-17 -7L18 -8',1.65,paper);
    else if(action===2)path('M-8 4L-11 -8H10L7 5ZM-8 -2H8M-6 -8Q0 -23 6 -8',1.65,paper);
    else path('M-17 -7L21 -11L19 1L-15 4ZM-3 -8V2M1 -8V2M-14 -4L14 -8M-15 0L17 -4',1.7,'#e5d6ba')
   })
  })
 })
}
// Only a completed loft has an elevated floor. In the open hall all the
// furniture, the fire and the rolled-out bedding share the foot line.
function hearthStones(t,lit){
 local(82,hearthFloor,1,()=>{
  path('M-26 0L-23 -6L17 -7L26 -2L23 0Z',1.6,'#e5dcc9');
  path('M-18 -4L13 -8M-13 -8L15 -4M-13 -4V0M1 -5V0M15 -5V0',1.7);
  if(lit){
   smallFlame(0,-6,.54,t);
   for(let j=0;j<3;j++){
    const q=(t*.32+j/3)%1;
    local(4*sin(t+q*6)+q*q*23,-43-q*65,1,()=>{
     c.globalAlpha*=.55*(1-q);
     path('M1 0q-7 -6 0 -10t-1 -11',1.35)
    })
   }
  }
  // Crossed poles with a kettle suspended over the coals.
  path('M-23 -3L3 -57M22 -2L-3 -57M0 -50L-9 -5M-4 -49L4 -51M0 -49V-40',2);
  path('M-11 -32Q0 -49 11 -32M-11 -32Q-16 -19 -4 -18H4Q16 -19 11 -32Z',1.75,paper);
  path('M-13 -32H13M-8 -27L-6 -23',1.7);
 })
}
function hallWall(h){
 const {i,level,stone}=h,oak=level||i===3;
 for(const side of [-1,1])local(218,0,1,()=>{
  c.scale(side,1);
  path('M166 206Q169 120 121 94M161 146L119 94',oak?3:2);
  if(level)path('M161 205V99M156 100H168',1.85);
  if(stone)for(const [x,y] of [[104,108],[89,150],[126,143],[60,169],[27,103]]){
   local(x,y,.87,()=>path('M-9 0H6V-5M-2 0V6H12',1.22,'','#978774'))
  }
 });
 // A shuttered opening, a plank door and wall pegs give the room scale.
 for(const x of level===0?[139]:[139,255]){
  local(x,146,.97,()=>{
   path('M-26 -29L-16 -31V0L-26 -3ZM16 -31L26 -29L26 -3L16 0ZM-26 -23L-16 -25M16 -7L25 -9',1.35,paper);
   roomWindow(0,0,false);
   line([-19,2,19,2],2.15)
  })
 }
 local(305,hearthFloor,1,()=>{
  path('M-20 0V-57L-12 -66H12L20 -57V0ZM-16 0V-55L-10 -62H10L16 -55V0',2,paper);
  for(const x of [-8,0,8])line([x,-60,x,0],1.12,'#887963');
  path('M-16 -48H-4M-16 -9H-4',2.1);
  dot(10,-28,2.2)
 });
 // Clear the shelf under a public hanging.
 const meeting=meeting45(s);
 if(meeting?.key===h.key&&meeting.tier)return;
 // No mid-height line across the room. Only short shelves with corbels.
 path('M171 134H226V137H171ZM175 137V147L186 137M222 137V147L211 137',1.65,paper);
 local(184,133,.93,()=>{
  path('M-5 0Q-10 -10 -3 -13V-18H3V-13Q11 -4 5 0ZM4 -13Q14 -12 7 -5',1.65,paper)
 });
 path('M199 128H217L213 133H203ZM199 124H217L213 128H203Z',1.5,paper);
 if(h.band>=2)path('M190 133V122H197V133M191 125H196',1.4,paper);
 if(oak){
  line([169,93,169,110],1.4);
  path('M166 111L170 106L174 110M170 108Q159 105 160 119L169 112Q163 124 170 125L172 112Q176 122 180 119L175 109Z',1.25,'#e7decd')
 }
 path('M330 129H369V133H330ZM335 133V137M361 133V137',1.45,paper)
}
function beddingBox(h,fold){
 local(355,hearthFloor,1,()=>{
  if(h.band>=2){
   path('M-24 0V-22Q-13 -30 23 -23V0ZM-24 -17H23M-17 -19V-1M16 -19V0',1.8,paper);
   path('M-3 -19H3V-11H-3Z',1.45,ink)
  }else{
   path('M-21 0L-25 -19H22L18 0ZM-23 -14H20M-22 -6H19M-12 -18L-10 -1M0 -18V-1M12 -18L10 -1',1.6,'#e9ddc5')
  }
  if(fold>=1)return;
  local(0,h.band>=2?-26:-19,1,()=>{
   c.scale(1,1-fold);
   path('M-18 0Q-25 -4 -20 -10H15Q24 -6 17 0ZM-13 -10Q-18 -15 -12 -19H13Q20 -14 14 -10Z',1.55,paper);
   path('M-13 -1Q-19 -9 -13 -9Q-9 -7 -13 -5M-8 -11Q-13 -18 -7 -18M6 -10V0M2 -19V-11',1.35);
   if(h.band>=2)line([9,-9,9,0],1.5,verm)
  })
 })
}
function timberLoft(h,t){
 // Both edges of the joist meet a post. The stair lands on its top edge.
 path('M43 206V139H49V206M320 206V139H326V206M320 173L294 146H301L320 164ZM49 171L74 146H67L49 162Z',1.9,paper);
 path('M40 140H332V146H40Z',2,'#e9dfcb');
 for(const x of [49,108,157,208,263,322])dot(x,143,1.15);
 for(const x of [127,212,286])line([x,143,x+12,143],.95,'#96856f');
 staircase(66,hearthFloor,106,loftFloor,8);
 if(h.high){
  path('M45 74H327V139H320V76M108 76V138M49 133L103 76',2);
  local(76,116,.78,()=>roomWindow(0,0,true));
  if(h.band>=2)path('M331 76V111L339 106L348 110V76M333 84H346M333 88H346',1.5,paper,verm)
 }else{
  path('M48 139L100 76M104 76V139',1.9);
  local(77,128,.77,()=>roomWindow(0,0,h.stone))
 }
 if(h.band>=2){
  local(74,139,.78,()=>{
   path('M-23 0V-19Q-10 -26 21 -20V0ZM-23 -14H21M-17 -14V0M14 -14V0',1.7,paper);
   path('M-3 -16H3V-8H-3Z',1.35,ink)
  });
  if(h.high)roomCandle(98,139,t)
 }
 local(375,111,.74,()=>roomWindow(0,0,false));
 path('M52 172H78V175H52ZM53 176V183L62 175M55 172Q51 164 58 161V156H64V161Q70 166 65 172Z',1.5,paper)
}

function cottageRoom(h,f,t){
 const {i,loft,wear,shop}=h,lit=!!f.people.length&&!f.asleep&&!s.damage?.[f.key];
 if(loft){
  timberLoft(h,t);
  hearthDrawing(365,hearthFloor,t,lit)
 }else{
  hallWall(h);hearthStones(t,lit);beddingBox(h,hallFold(t,f))
 }
 if(wear)path('M79 94l7 7 -5 6 7 3M390 154l-8 8 4 8 -7 7M147 64l5 -10 10 8',1.55);
 const x=loft?58:349,y=loft?hearthFloor:156;
 local(x,y,loft?.44:.66,()=>{
  if(!loft){
   // Gear hangs from the rail. Loads sit on a bracketed ledge.
   if(i===1||i===6)path('M-8 -40V-29M15 -40V-29',2);
   else path('M-33 -2H35V2H-33ZM-27 2V13L-14 2M30 2V13L17 2',2,paper)
  }
  if(shop){
   local(3,-4,1.19,saltBarrel);path('M-18 -40H25M-18 -42V0M25 -42V0M-13 -48H17V-41H-13Z',1.8,paper);
   device(i,2,-44,.31)
  }else if(i===0){for(let j=0;j<3;j++)local(-12+j*13,-4,1,()=>path('M-5 0Q-13 -19 -3 -21L-5 -29H5L2 -21Q14 -4 6 0ZM-4 -20H4',1.7,paper))}
  else if(i===1||i===6){
   path('M-19 0L-8 -32M-25 -38Q-6 -36 6 -25M7 0L16 -33',2.7);
   path('M9 -37L27 -31L24 -24L6 -30Z',2,paper)
  }
  else if(i===2)path('M-20 -1V-42M20 -1V-42M-23 -30H25M-23 -16H25M-6 -29Q-15 -47 2 -46Q18 -44 7 -21L-3 -15Z',2,paper);
  else if(i===3){for(let j=0;j<3;j++)local(-15+j*5,-4-8*j,1,()=>{path('M0 0H29V-7H0Z',1.56,paper);dot(0,-3,4);dot(0,-3,2.4,paper)})}
  else if(i===4)local(0,-3,1.25,saltBarrel);
  else path('M-14 -4L-21 -44M-10 -3L-7 -51M-3 -3L6 -42M3 -4L8 -39M-22 -16H8L4 0H-15Z',1.9,paper)
 })

}
function houseDetails(v,key){
 const h=homeProfile(v,key),z=v.build,offer=houseOffer(v,key);
 const m=meeting45(v);
 let text=(m?.key===key?row(m.title,esc(creedName45(m.id))+'　›','f45:church'):'')+row(h.style,extensionsOfHome[h.level])+row('가구 재산 '+h.money.total+'닢',h.money.family.length?['빠듯함','보통','넉넉함','부유함'][h.band]:'빈집');
 if(z?.key===key){
  text+=row(z.change||'신축',buildingSteps[houseStep(z)]+'　›','homeWork');
  if(z.target>h.level)text+='<small>완공 후 정원　'+beds(v,key)+'명 → '+fittedBeds(key,z.target)+'명</small>'
 }
 else if(h.wear)text+=row('지붕과 벽','보수 필요');
 else if(offer){
  const min=offer.target;
  const condition=houseLimit(v)<min?['','농촌 · 강철 끌','장터 마을 · 수차','성곽 도시 · 숯가마'][min]+'부터':
   h.band<min?['','보통','넉넉함','부유함'][min]+' 이상 필요':
   offer.m.spare<offer.bill[2]?'성인 여윳돈 '+offer.bill[2]+'닢 필요':
   offer.eligible?'자재와 일손 대기':'다음 공사 대기';
  const next=fittedBeds(key,min);
  text+='<small>다음 증축 · '+extensionsOfHome[min]+(next>beds(v,key)?' ('+next+'명)':'')+'　'+condition+'</small>'
 }
 return text
}
