// Atlas distances are schematic. Every roof has the same address and
// construction state as the street view. Cache the dry ink, never the lights.
// Map positions are for illustration and picking only. Province IDs and
// travel times in the simulation are unchanged. Reserve the final outer ward.
const towns=[[728,493,728,615],[332,301,332,387],[925,230,925,315],[1375,287,1375,375],[1135,665,1135,756],[490,700,490,815],[176,548,176,637]];
const mapCentres=towns.map(([x,y])=>[x,y]);
const villagePrints=new WeakMap();
const atlasLots=[[-53,6],[53,5],[-20,31],[-76,3],[20,32],[76,3],[-48,30],[48,30],[-73,28],[73,28],[-56,-19],[56,-19]];
const atlasTrades={mill:[-142,23],market:[-29,10],barn:[-79,-17],forge:[79,-17],tower:[116,-9],book:[29,10]};
function atlasScale(v,h){return Math.min(.42,(v.b.market||v.b.fence||v.b.h5 ? .275 : .39)/(h.wide*h.scale))}
function atlasLotsFor(v){
 const keys=homeKeys(v),z=v.build;
 if(dwellingKey(z?.key)&&!keys.includes(z.key))keys.push(z.key);
 return keys.map(k=>{
  const h=homeProfile(v,k),state=v.damage?.[k],work=z?.key===k&&!state;
  return {key:k,h,pos:atlasLots[h.n-1],work,status:state?(state.out?'burnt':'fire'):work?'frame':v.abandoned[k]?'empty':'home'}
 })
}
// A cliff terrace, pasture, forest stockade and straight quay have
// different boundaries even before stone replaces the palisade.
const wardCorners=[
 [[-87,-36],[-26,-53],[87,-42],[109,-18],[108,33],[71,45],[-70,45],[-96,32]],
 [[-104,-34],[-45,-53],[48,-45],[90,-37],[98,25],[63,46],[-85,38],[-102,18]],
 [[-88,-35],[-48,-48],[43,-48],[91,-34],[100,25],[67,43],[-68,43],[-99,23]],
 [[-92,-45],[-12,-48],[62,-54],[99,-31],[88,37],[35,48],[-59,43],[-96,29]],
 [[-91,-33],[-37,-49],[57,-48],[109,-39],[109,33],[55,47],[-60,48],[-91,35]],
 [[-97,-37],[-39,-40],[58,-49],[97,-32],[98,35],[41,44],[-51,43],[-106,29]],
 [[-111,-34],[-72,-34],[-72,-50],[91,-50],[111,31],[84,31],[-80,44],[-111,44]]
];
function wardPlan(i,level){
 const big=level>=4,rx=big?1:.895,ry=big?1:.86;
 const [a,b,d,e,f,g,h,k]=wardCorners[i].map(([x,y])=>[x*rx,y*ry]);
 const left=[-111*rx,0],right=[111*rx,0],dy=50*ry;
 return {rear:[left,a,b,d,e,right],front:[left,k,h,[-15,dy],[15,dy],g,f,right],dy}
}
function atlasRing(plan,level,front,gap){
 const stone=level>=3,{dy}=plan,pts=front?plan.front:plan.rear;
 for(let j=1;j<pts.length;j++){
  if(front&&j===4)continue;
  const [x,y]=pts[j-1],[u,v]=pts[j],n=Math.ceil(dist([x,y],[u,v])/(stone?11:6));
  const height=stone?10:6;
  path('M'+x+' '+y+'L'+u+' '+v+'v-'+height+'L'+x+' '+(y-height)+'Z',1.55,paper);
  for(let k=0;k<n;k++){
   const f=(k+.5)/n;
   local(tween(x,u,f),tween(y,v,f),1,()=>path(stone?'M-3 -10V-14H3V-10':'M0 0V-9',1.43,paper))
  }
 }
 if(front&&!gap){
  local(0,dy,1,()=>{
   path('M-15 0V-15L0 -23L16 -15V0Z',1.65,paper);
   path('M-6 0V-7Q0 -17 6 -7V0Z',1.6,ink)
  })
 }else if(front)local(0,dy,1,()=>path('M-14 0l7 -4 4 5 6 -4 7 5',1.8))
}
// The original landmarks grow out of the completed fort. Keep their
// high roof lines clear of the village and leave the district gate visible.
function atlasSeat(v,level){
 const scale=v.i===2&&level===5?1.02:[0,1,1.07,1.14,1.34,1.5][level];
 const base=level>=3?-8:0;
 let height;
 local(0,base,scale,()=>{height=seatDrawing(v,level)});
 return height*scale-base
}
function seatDrawing(v,level){
 const i=v.i;
 if(level<3){
  // Related hall houses, with a long range, a cross wing, or a stone undercroft.
  const scale=level===2?1.11:.91;
  let mast=49;
  local(0,0,scale,()=>{
   if(i===3){lodge(0,0,.78);mast=52}
   else if(i===5){stilts(0,0,.82);mast=51}
   else if(i===2){
    croft(0,0,.89);
    path('M-41 -1V-22L-25 -37L-9 -22V-1ZM-43 -21L-25 -39L-7 -21M-40 -20H-11M-25 -34V-21',1.7,paper);
    path('M-32 -1V-16H-19V-1Z',1.4,ink)
   }else if(i===4){
    path('M-33 -1V-26L-17 -48H26L36 -25V-1Z',1.85,paper);
    shadeRoof('M-17 -48H26L36 -25H-4Z',-17,-48,36,-25);
    path('M-34 -25H36M-4 -25V0M-32 -16H36M-18 -44V-25M4 -15L18 -2M18 -15L4 -2M21 -15V-2',1.65);
    path('M-25 0V-13H-12V0ZM5 -23H11V-18H5ZM20 -23H26V-18H20Z',1.2,ink)
   }else if(i===1||i===6){
    if(i===1)path('M12 -28V-55H20V-28M10 -56H22',1.9,paper);
    path('M-29 0L-26 -26H27L30 0ZM-33 -25L-13 -51H12L33 -25Z',1.9,paper);
    shadeRoof('M-13 -51H12L33 -25H6Z',-13,-51,33,-25);
    path('M-27 -24H28M6 -24V-1M-16 -37V-31M15 -17H20M-28 -10H-20M21 -6H28',1.55);
    path('M-16 0V-14Q-9 -23 -3 -14V0Z',1.55,ink);
    if(i===6){
     path('M10 0V-33H6V-45H13V-39H19V-45H26V-39H32V-45H39V-33H35V0ZM10 -32H35M22 -25V-16',1.7,paper)
    }
    mast=51
   }else croft(0,0,.91);
   if(level===2&&i!==6){
    const x=i===1?-10:i===4?-18:i===2?15:0;
    local(x,0,.9,()=>path('M-11 1V-21L0 -32L11 -21V1ZM-5 0V-13H5V0Z',1.85,paper))
   }
  });
  return mast*scale
 }
 if(i===4){
  path('M-17 1L-10 -55H10L18 0ZM-16 -55V-68L0 -84L16 -68V-55ZM-16 -68H16M-7 -68V-56M6 -68V-56M-12 -48H11M-13 -38H13M-14 -19H15',1.9,paper);
  path('M-5 0V-12Q0 -22 5 -12V0Z',1.7,ink);return 84
 }
 if(i===0||i===2&&level===5){
  keep(0,1,level>=4?.66:.61);return level>=4?88:81
 }
 if(i===2){manor(0,0,.62);return 55}
 if(i!==6){
  const size=level===3?.96:level===4?1.03:1.12;
  local(0,0,size,()=>{
   path('M-21 -1V-45L-25 -45L-10 -68H9L25 -45H21V-1Z',1.9,paper);
   shadeRoof('M-10 -68H9L25 -45H6Z',-10,-68,25,-45);
   path('M-20 -44H20M-10 -67L5 -44V-22M-14 -38V-31M-4 -38V-31M12 -38V-31',1.8);
   if(i===1)path('M11 -65V-74H17V-56ZM-19 -30H-11M-16 -31V-34M9 -28H17',1.65,paper);
   if(i===3)path('M-20 -43L4 -24M4 -43L-20 -24M6 -43L20 -25M20 -43L6 -25M-20 -27H20',1.45);
   if(i===5)path('M-26 -27L-20 -35H20L26 -27ZM-24 -26V-19M-11 -26V-19M12 -26V-19M24 -26V-19',1.5,paper);
   path('M-29 0V-26H-20V-21H-11V-26H-3V-21H5V-26H12V-21H21V-26H29V0Z',1.65,paper);
   path('M-6 0V-9Q0 -21 6 -9V0Z',1.5,ink)
  });
  return 68*size
 }
 if(level>=4){
  path('M-26 1L-18 -55L-23 -59V-80H-13V-71H-5V-82H6V-71H15V-80H24V-57L19 -55L27 1Z',2,paper);
  path('M-19 -56H20M-23 -60H24M-9 -44V-35M8 -44V-35M0 -66V-60M13 -14H20M17 -19H12M-18 -26H-13',1.75);
  path('M-7 0V-12Q0 -24 7 -12V0Z',1.5,ink);return 78
 }
 path('M-22 2L-19 -44L-22 -49V-63H-12V-55H-4V-64H6V-55H14V-63H22V-49L19 -44L22 1ZM-21 -47H20M-8 -34V-25M8 -34V-25',1.8,paper);
 path('M-6 1V-12Q0 -23 6 -12V1Z',1.4,ink);return 63
}
function atlasShop(k,x,y){
 if(k==='mill')return local(x,y,.61,()=>path('M-19 0l6 -45 12 -18 12 18 8 45ZM-12 -44L13 -44M-4 0v-15h8V0Z',2.4,paper));
 if(k==='tower')return local(x,y,.5,()=>path('M-14 0l3 -37H13L17 0M-14 0l26 -36M17 0l-27 -36M-19 -36V-50L0 -61L18 -50V-36ZM-17 -49H18M0 -49V-36',2.4,paper));
 if(k==='market')return local(x,y,.5,()=>path('M-23 0V-19H21V0ZM-27 -13L-16 -28H16L26 -14ZM-13 -13L-9 -28M0 -14V-28M14 -14L10 -28M-21 -6H21',2,paper));
 house(x,y,.282,k)
}
function settlementPlate(v,lots,t){
 const level=fortLevel(v),dead=ruins.has(v),z=v.build;
 const stamp=[pubStage(v),publicRoom(v),level,dead,!!v.gap,z?.key,z?.done,...Object.keys(v.b).filter(k=>v.b[k]).sort(),...Object.values(v.damage||{}).map(f=>f.key+!!f.out),
  ...lots.map(a=>[a.key,a.h.level,a.h.band,a.h.shop,a.h.wear,a.status].join('/'))].join('|');
 const cached=villagePrints.get(v);
 if(cached?.stamp===stamp)return cached;
 const pen=c,canvas=document.createElement('canvas'),result={canvas,stamp,level,dead};
 canvas.width=1020;canvas.height=657;
 try{
  c=canvas.getContext('2d');c.scale(3,3);c.translate(170,150);c.lineCap=c.lineJoin='round';
  const plan=wardPlan(v.i,level);
  if(!dead&&level===5)local(0,0,1.065,()=>{
   const ditch=[1,3,6].includes(v.i)?'#c8b699':'#aabfbd';
   for(const run of [plan.rear,plan.front.slice(0,4),plan.front.slice(4)])line(run.flat(),4.5,ditch)
  });
  if(level>=2&&!dead)atlasRing(plan,level,false);
  const draw=[];
  const stampAt=(y,fn)=>draw.push({y,fn});
  stampAt(level>=3?-9:0,()=>{if(dead){local(0,0,.73,fallenFrame);return}result.mast=atlasSeat(v,level)});
  if(level>=4&&!dead)stampAt(-7,()=>{
   // Rear curtain of the inner ward, flanked by two guard towers.
   for(const side of [-1,1])local(0,0,1,()=>{
    c.scale(side,1);
    path('M13 -8V-25H20V-21H25V-25H33V-21H39V-25H47V-21H53V-8Z',1.6,paper);
    local(53,-9,level===5?1:.82,()=>{
     path('M-10 0L-8 -29L-11 -33V-43H-5V-38H-2V-43H3V-38H6V-43H11V-33L8 -29L10 0ZM-10 -32H10M0 -24V-18',1.65,paper);
     if(level===5)path('M-12 -43L0 -60L12 -43Z',1.6,'#e6ddca')
    })
   })
  });
  for(const [key,[x,y]] of Object.entries(atlasTrades)){
   if(v.b[key])stampAt(key==='mill'||key==='tower'?57:y,()=>dead||v.damage?.[key]?.out?local(x,y,.39,fallenFrame):atlasShop(key,x,y));
   else if(z?.key===key)stampAt(y,()=>path('M'+(x-12)+' '+y+'v-17l12 -9 12 9v17m-24 -16l24 16m-24 0l24 -16',1.4))
  }
  if(ownPub(v)&&!dead)stampAt(15,()=>local(0,15,.238,()=>innFacade(v,0,true)));
  if(v.i===4)stampAt(58,()=>{croft(105,28,.35);local(99,32,.37,saltBarrel)});
  for(const a of lots){
   const [x,y]=a.pos;
   if(!a.work)stampAt(a.h.n>=11?-6:y,()=>{
    if(dead||a.status==='empty'||a.status==='burnt')local(x,y,.29,fallenFrame);
    else{
     homePrint(a.h,x,y,atlasScale(v,a.h));
     if(publicRoom(v)===a.key)cupBoard(x-8,y-6,.29,0,pubStage(v)===1)
    }
   })
  }
  if(level>=2&&!dead)stampAt(55,()=>atlasRing(plan,level,true,!!v.gap));
  for(const a of draw.sort((a,b)=>a.y-b.y))a.fn();
  if((z?.key==='wall'||z?.key==='fence')&&!dead){
   const edge=plan.front;
   for(let j=0;j<Math.ceil(12*z.done/z.need);j++){
    const k=j<6?2+Math.floor(j/3):5+Math.floor((j-6)/3),q=j%3/3;
    const [a,b]=edge[k-1],[x,y]=edge[k],u=tween(a,x,q),v=tween(b,y,q);
    local(u,v,1,()=>{c.rotate(Math.atan2(y-b,x-a));c.scale(dist([a,b],[x,y])/49,1);path('M0 0V-12H16V0ZM0 -12L16 0',1.38,paper)})
   }
  }
  villagePrints.set(v,result);return result
 }finally{c=pen}
}
function atlasDistricts(){
 const t=clock()+acc;
 for(const v of world.v)local(...mapCentres[v.i],1,()=>{
  const lots=atlasLotsFor(v),plate=settlementPlate(v,lots,t);
  c.drawImage(plate.canvas,-170,-150,340,219);
  if(plate.dead)return;
  standard(armsOf(v.i),0,-plate.mast,v.i===2?.58:.78,t,!!conflict(v.i));
  if(working(v,'mill'))local(...atlasTrades.mill,.61,()=>{
   c.translate(0,-43);c.rotate(.56+millAngle(t));
   for(let k=0;k<4;k++)local(0,0,1,()=>{c.rotate(k*Math.PI/2);path('M0 0V-42H11V-14H0M1 -23H11M1 -32H11',2,paper)});dot(0,0,4)
  });
  for(const a of lots)if(a.work)raisingFrame(v,...a.pos,atlasScale(v,a.h),t,true);
  for(const f of Object.values(v.damage||{})){
   const pt=atlasTrades[f.key]||atlasLots[+f.key.slice(1)-1];if(!pt)continue;
   if(!f.out)smallFlame(pt[0],pt[1]-9,.87,t);
   else if(f.builder)line([pt[0]-10,pt[1]-4,pt[0]-10,pt[1]-20,pt[0]+10,pt[1]-20,pt[0]+10,pt[1]],1.5)
  }
 })
}
function districtLights(t){
 for(const v of world.v)if(!ruins.has(v))local(...mapCentres[v.i],1,()=>{
  candle(0,-15,22,3,5);
  for(const a of atlasLotsFor(v)){
   if(a.status!=='home'||!sleepersAt(v,a.key).some(p=>indoors(v,p)))continue;
   const [x,y]=a.pos;
   candle(x+4,y-5,14+sin(2*t+x),2.7,3.4)
  }
 })
}
