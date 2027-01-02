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
function atlasSeat(v,level,plate){
 const k=[0,.85,.74,.72,.71,.70][level],base=level>=3?-8:0;
 const mark={};local(0,base,k,()=>hallElevation53(v.i,level,0,mark,!ruins.has(v)));
 const z=k*hallDims53(v.i,level).scale;plate.mastX=mark.pole.x*z;return -mark.pole.y*z-base
}
function atlasShop(v,k,x,y){
 const z=k==='mill'?.51:k==='tower'?.42:k==='market'?.32:.295;
 local(x,y,z,()=>yardFront54(v,k,workshopStage54(v,k)||1,0,true))
}
function settlementPlate(v,lots,t){
 const level=fortLevel(v),dead=ruins.has(v),z=v.build;
 const night49=darkness(t)>=.99;
 for(const a of lots)a.h.light49=night49&&a.status==='home'?litHome49(v,a.key,t):0;
 const sellers=sellers542(v);
 const stamp=[merchant55(v)?.home,tradeCloth542(v,workshopStage54(v,"market"),sellers),...sellers.map(Boolean),...shops.map(k=>workshopStage54(v,k)),workshopStage54(v,"salt"),!!v.borough?.traffic,v.arts?.school,stock(v,4)>0,unmilled(v)>0,hasMillRace54(v),armsOf(v.i),night49,pubStage(v),publicRoom(v),level,dead,!!v.gap,z?.key,z?.done,...Object.keys(v.b).filter(k=>v.b[k]).sort(),...Object.values(v.damage||{}).map(f=>f.key+!!f.out),
  ...lots.map(a=>[a.key,a.h.level,a.h.band,a.h.shop,a.h.wear,a.h.light49,a.status].join('/'))].join('|');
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
  stampAt(level>=3?-9:0,()=>{if(dead){local(0,0,.73,fallenFrame);return}result.mast=atlasSeat(v,level,result)});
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
   if(v.b[key])stampAt(key==='mill'||key==='tower'?57:y,()=>dead||v.damage?.[key]?.out?local(x,y,.39,fallenFrame):atlasShop(v,key,x,y));
   else if(z?.key===key)stampAt(y,()=>path('M'+(x-12)+' '+y+'v-17l12 -9 12 9v17m-24 -16l24 16m-24 0l24 -16',1.4))
  }
  if(ownPub(v)&&!dead)stampAt(15,()=>local(0,15,.238,()=>innFacade(v,0,true)));
  if(v.i===4)stampAt(58,()=>{local(105,28,.3,()=>yardFront54(v,'salt',workshopStage54(v,'salt'),0,true));local(99,32,.37,saltBarrel)});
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
  standard(armsOf(v.i),plate.mastX,-plate.mast,v.i===2?.58:.78,t,!!conflict(v.i));
  const m=meeting45(v);
  if(m?.tier){
   const lot=lots.find(a=>a.key===m.key);
   if(lot)pennon45(m,lot.pos[0]-4,lot.pos[1]-lot.h.cap*lot.h.scale*atlasScale(v,lot.h),.47,t)
  }
  if(working(v,'mill'))local(...atlasTrades.mill,.51,()=>drive54(v,workshopStage54(v,'mill'),t,yardActive54(v,'mill')));
  for(const a of lots)if(a.work)raisingFrame(v,...a.pos,atlasScale(v,a.h),t,true);
  for(const f of Object.values(v.damage||{})){
   const pt=atlasTrades[f.key]||atlasLots[+f.key.slice(1)-1];if(!pt)continue;
   if(!f.out)smallFlame(pt[0],pt[1]-9,.87,t);
   else if(f.builder)line([pt[0]-10,pt[1]-4,pt[0]-10,pt[1]-20,pt[0]+10,pt[1]-20,pt[0]+10,pt[1]],1.5)
  }
 })
}
