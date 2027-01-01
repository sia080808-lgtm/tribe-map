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
 const eave=22+[0,3,12,24][level]+(i===5?4:0);
 const cap=eave+pitch;
 const style=shop?'가게 딸린 집':craftStyle[i];
 return {key,i,n,band,level,wear,stone,high,loft,shop,scale,wide,pitch,eave,cap,style,money}
}
function homeLight(h){return [(h.i===2?4:12)*h.scale*h.wide,-(h.i===5?16:12)*h.scale]}
function cottageOutline(h){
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
  for(const u of [-22,16])local(u,-33,.84,()=>path('M-7 -10H7V1H-7ZM0 -10V1',1.65,paper))
 }else if(loft){
  path('M-33 -23L-2 -22L33 -25M3 -31H13V-26H3Z',1.55);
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
  if(level||band>0)line([0,-5,0,4],1.2,paper);
  if(band>=2&&i!==2)path('M-5 -5H-9V4H-5M6 -6H10V3H6',1.36,paper)
 });
 if(i===4&&band&&!shop)line([21,-15,28,-16,28,-9,21,-9,21,-15],1.55);
 if(shop){
  path('M-1 -13L5 -22H31L38 -14ZM1 -13V-1M35 -14V-3M2 -7L34 -8L34 -4L3 -3Z',1.65,paper);
  for(let j=0;j<4;j++)line([7+j*7,-21,4+j*9,-14],2.1);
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
function rushPallet(x,y,t,sleep,rich){
 local(x,y,1,()=>{
  path('M-22 -2L-18 -11L17 -12L22 -4L18 -1Z',1.35,'#e7dac1');
  for(let j=0;j<7;j++)line([-19+j*5,-3,-15+j*5,-9],1.06,'#997e57');
  if(sleep){
   local(-12,-12+.48*sin(2*t+x),.85,()=>{
    dot(0,0,6.2);dot(0,0,4.8,paper);line([2,-1,4,-1],1.4)
   });
   path('M-8 -6Q-7 -20 5 -17L17 -12L18 -5Z',1.56,paper);
   if(rich)line([-4,-15,-3,-6],2,verm)
  }else path('M-19 -8V-15Q-12 -19 -7 -14L-6 -8Z',1.4,paper)
 })
}
function cottageRoom(h,f,t){
 const {i,level,band,high,loft,wear,shop}=h,lit=!!f.people.length&&!f.asleep&&!s.damage?.[f.key];
 if(loft){
  line([32,loftFloor,331,loftFloor],2.6);staircase(66,hearthFloor,106,loftFloor,8);
  if(high){
   path('M33 74L330 74V140H317V76M106 76V138M37 139L100 78',2);
   local(69,125,.93,()=>roomWindow(0,0,true));
   if(beds(s,f.key)<=4)path('M265 78Q288 105 301 85L311 78L308 88L315 104',1.45);
   line([44,149,321,149],1.5)
  }else local(63,132,.73,()=>roomWindow(0,0,h.stone));
  hearthDrawing(365,hearthFloor,t,lit)
 }else{
  // A single high hall, rush bedding along its back wall, and a vent.
  path('M201 49L219 40L235 49M205 51H232M35 141L40 148H391L404 141',1.6);
  for(const side of [-1,1])local(218,0,1,()=>{
   c.scale(side,1);path('M166 206Q177 95 130 77L91 65M163 108L120 119',level||i===3?3.1:2);
   if(level)line([159,103,159,187],1.7)
  });
  local(79,139,.85,()=>roomWindow(0,0,false));
  local(220,157,1,()=>{
   path('M-25 0L-16 -6H13L25 0L12 3H-14Z',1.6,'#ded3bd');
   path('M-11 -4L10 0M-7 0L9 -4',2.2);
   if(lit){
    local(0,-3,.55,()=>smallFlame(0,0,.8,t));
    for(let j=0;j<3;j++){
     const q=(t*.36+j/3)%1;
     local(3*sin(t+q*6),-20-q*72,1,()=>{c.globalAlpha*=(1-q)*.6;path('M1 0q-7 -6 0 -10t-1 -11',1.4)})
    }
   }
   path('M-21 -2L0 -44L22 -2M0 -42V-28',1.7);
   path('M-10 -27H10L7 -18H-7Z',1.7,paper);
   path('M-15 -1L0 -43L16 -1',1.2)
  })
 }
 if(loft)local(375,114,.75,()=>roomWindow(0,0,false));
 if(wear)path('M79 94l7 7 -5 6 7 3M390 154l-8 8 4 8 -7 7M147 64l5 -10 10 8',1.55);
 if(band>=2){
  local(high?83:loft?97:85,high?135:202,loft&&!high?.64:.85,()=>{
   path('M-22 0V-22Q-12 -29 20 -23V0ZM-22 -16H20M-16 -19V-1M14 -20V0',1.6,paper);
   path('M-3 -18H3V-10H-3Z',1.5,ink)
  });
  if(high)roomCandle(96,136,t)
 }
 if(band>=1||level){
  const x=loft?48:361;
  local(x,loft?177:131,.92,()=>{
   line([-13,0,20,0,20,-2,-13,-2],2.1);
   for(let j=0;j<Math.min(3,band+level);j++)local(-8+j*11,-3,.86,()=>{
    path('M-4 0Q-8 -7 -2 -10L-3 -14H3L2 -10Q9 -5 4 0ZM3 -9Q12 -9 5 -4',1.5,paper)
   })
  })
 }
 const x=loft?48:358,y=loft?202:203;
 local(x,y,loft?.5:.89,()=>{
  if(shop){
   local(3,-4,1.19,saltBarrel);path('M-18 -40H25M-18 -42V0M25 -42V0M-13 -48H17V-41H-13Z',1.8,paper);
   for(let j=0;j<3;j++)line([-10+j*10,-48,-10+j*10,-41],1.2)
  }else if(i===0){for(let j=0;j<3;j++)local(-12+j*13,-4,1,()=>path('M-5 0Q-13 -19 -3 -21L-5 -29H5L2 -21Q14 -4 6 0ZM-4 -20H4',1.7,paper))}
  else if(i===1||i===6)path('M-21 -2L-6 -33L-18 -39L5 -28M5 -1L18 -33L11 -36L9 -30L24 -23L27 -29L17 -34',2.25,paper);
  else if(i===2)path('M-20 -1V-42M20 -1V-42M-23 -30H25M-23 -16H25M-6 -29Q-15 -47 2 -46Q18 -44 7 -21L-3 -15Z',2,paper);
  else if(i===3){for(let j=0;j<3;j++)local(-15+j*5,-4-8*j,1,()=>{path('M0 0H29V-7H0Z',1.56,paper);dot(0,-3,4);dot(0,-3,2.4,paper)})}
  else if(i===4)local(0,-3,1.25,saltBarrel);
  else path('M-14 -4L-21 -44M-10 -3L-7 -51M-3 -3L6 -42M3 -4L8 -39M-22 -16H8L4 0H-15Z',1.9,paper)
 })
 if(high&&band>=2)path('M326 78V117L336 111L344 116V77M328 86H342M328 91H342',1.6,paper,verm)
}
function houseDetails(v,key){
 const h=homeProfile(v,key),z=v.build,offer=houseOffer(v,key);
 let text=row(h.style,extensionsOfHome[h.level])+row('가구 재산 '+h.money.total+'닢',h.money.family.length?['빠듯함','보통','넉넉함','부유함'][h.band]:'빈집');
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
