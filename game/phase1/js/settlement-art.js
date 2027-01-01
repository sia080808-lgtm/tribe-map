// Atlas distances are schematic. Every roof has the same address and
// construction state as the street view. Cache the dry ink, never the lights.
const mapCentres=[[771,479],[279,320],[866,218],[1384,285],[1154,686],[471,721],[164,518]];
const villagePrints=new WeakMap();
const atlasLots=[[-53,6],[53,5],[-20,31],[-76,3],[20,32],[76,3],[-48,30],[48,30],[-73,28],[73,28],[-56,-19],[56,-19]];
const atlasTrades={mill:[-98,25],market:[-29,10],barn:[-79,-17],forge:[79,-17],tower:[97,0],book:[29,10]};
function atlasScale(v,h){return Math.min(.42,(v.b.market||v.b.fence||v.b.h5 ? .275 : .39)/(h.wide*h.scale))}
function atlasLotsFor(v){
 const keys=homeKeys(v),z=v.build;
 if(dwellingKey(z?.key)&&!keys.includes(z.key))keys.push(z.key);
 return keys.map(k=>{
  const h=homeProfile(v,k),state=v.damage?.[k],work=z?.key===k&&!state;
  return {key:k,h,pos:atlasLots[h.n-1],work,status:state?(state.out?'burnt':'fire'):work?'frame':v.abandoned[k]?'empty':'home'}
 })
}
function atlasRing(level,front,gap){
 const stone=level>=3,width=level>=4?111:93,dy=level>=4?50:43;
 const pts=front?[[-width,0],[-width+20,dy-8],[-15,dy],[15,dy],[width-22,dy-8],[width,0]]:[[-width,0],[-width+24,-35],[0,-45],[width-23,-33],[width,0]];
 for(let j=1;j<pts.length;j++){
  if(front&&j===3)continue;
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
 }else if(front)path('M-14 42l7 -4 4 5 6 -4 7 5',1.8)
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
  const scale=level===2?1.12:1;
  if(i===3)lodge(0,2,.68*scale);
  else if(i===5)stilts(0,0,.74*scale);
  else croft(0,0,.84*scale);
  if(level===2)path('M-10 1V-27L0 -37L10 -27V1ZM-4 -1V-13H4V0Z',1.55,paper);
  return 44*scale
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
   if(i===1)path('M11 -65V-74H17V-56Z',1.65,paper);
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
 const stamp=[level,dead,!!v.gap,z?.key,z?.done,...Object.keys(v.b).filter(k=>v.b[k]).sort(),...Object.values(v.damage||{}).map(f=>f.key+!!f.out),
  ...lots.map(a=>[a.key,a.h.level,a.h.band,a.h.shop,a.h.wear,a.status].join('/'))].join('|');
 const cached=villagePrints.get(v);
 if(cached?.stamp===stamp)return cached;
 const pen=c,canvas=document.createElement('canvas'),result={canvas,stamp,level,dead};
 canvas.width=750;canvas.height=657;
 try{
  c=canvas.getContext('2d');c.scale(3,3);c.translate(125,150);c.lineCap=c.lineJoin='round';
  if(!dead&&level===5)path('M-114 0L-92 -40L0 -53L89 -40L115 -1L94 48L18 57M-16 57L-95 47L-114 0',4.5,'', [1,3,6].includes(v.i)?'#c8b699':'#aabfbd');
  if(level>=2&&!dead)atlasRing(level,false);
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
  if(v.i===4)stampAt(58,()=>{croft(105,28,.35);local(99,32,.37,saltBarrel)});
  for(const a of lots){
   const [x,y]=a.pos;
   if(!a.work)stampAt(a.h.n>=11?-6:y,()=>{
    if(dead||a.status==='empty'||a.status==='burnt')local(x,y,.29,fallenFrame);
    else homePrint(a.h,x,y,atlasScale(v,a.h))
   })
  }
  if(level>=2&&!dead)stampAt(55,()=>atlasRing(level,true,!!v.gap));
  for(const a of draw.sort((a,b)=>a.y-b.y))a.fn();
  if((z?.key==='wall'||z?.key==='fence')&&!dead){
   for(let j=0;j<Math.ceil(9*z.done/z.need);j++)local(-76+j*18,48,1,()=>path('M0 0V-12H16V0ZM0 -12L16 0',1.38,paper))
  }
  villagePrints.set(v,result);return result
 }finally{c=pen}
}
function atlasDistricts(){
 const t=clock()+acc;
 for(const v of world.v)local(...mapCentres[v.i],1,()=>{
  const lots=atlasLotsFor(v),plate=settlementPlate(v,lots,t);
  c.drawImage(plate.canvas,-125,-150,250,219);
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
