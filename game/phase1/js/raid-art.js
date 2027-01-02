// Small articulated figures, drawn with the same nib, coat and crest as the town.
function inkBeast(x,y,z,dir,t,horse,moving,fast=false,lower=0){
 local(x,y,z,()=>{
  c.scale(dir,1);
  const phase=t*(fast?13:6),bob=moving?Math.abs(sin(phase))*(fast?3:1.4):0;
  const drop=lower*.98+.05*sin(t*2.6);
  for(const end of [-1,1])for(const side of [-1,1]){
   const step=phase+(end<0?1.7:0)+side*1.57;
   const X=15*end+side*3,dx=moving?sin(step)*(fast?12:6):0,lift=moving?Math.max(0,cos(step))*(fast?8:4):0;
   line([X,-19-bob,X+dx*.47-end*(2+lift*.38),-10-lift,X+dx,-lift,X+dx+3,-lift],2.35)
  }
  c.translate(0,-bob);
  const tail=sin(t*3)*5;
  line([-18,-28,-27,-25,-31-tail,-10,-34-tail,-7],horse?4:2);
  path('M-22 -25Q-21 -35 -8 -31L12 -31Q24 -36 22 -19Q18 -11 5 -14L-16 -15Q-23 -15 -22 -25Z',1.95,paper);
  if(!horse)path('M-14 -31Q-13 -22 -8 -22Q-2 -22 0 -31M7 -14Q5 -25 14 -21L18 -15Z',1.4,ink);
  local(15,-25,1,()=>{
   c.rotate(drop*(horse?1.68:1.16)+(moving?.1*sin(phase):0));
   if(horse){
    path('M-8 -5L6 -24L8 -33L12 -27L17 -31L16 -22L29 -12Q31 -7 24 -6L13 -11L5 7',2,paper);
    path('M-8 -5L-13 -3L0 -22L7 -24L-3 -5Z',1.45,ink);dot(15,-18,1.5);line([23,-10,26,-9],1.5)
   }else{
    path('M-3 -4L4 -10L17 -8L21 3L17 8L7 7L2 1',1.9,paper);
    path('M8 -9Q3 -8 1 -16M15 -9Q22 -9 21 -15M10 3L19 2',2);dot(13,-4,1.35)
   }
  })
 })
}
const grazingGround=new WeakMap();
// Reserve the entire walking loop, including grazing, tail sweep and a
// startle step. Keep animals out of gateways even on the turn of a loop.
function grazeSites(d){
 if(grazingGround.has(d))return grazingGround.get(d);
 const list=[],used=[],nav=paths(d),shape=rampartShape(d);
 if(paddock(d)||d.district){
  const cells=paddock(d)?Array.from({length:paddock(d).rows*2},(_,j)=>penSlot(d,j)):rangeCells(d);
  for(const [x,y] of cells){
   list.push(footway(d,[x-9,y],[x+9,y]))
  }
  grazingGround.set(d,list);return list
 }
 for(let i=0;i<6;i++){
  const anchor=offset(pasture(d),i%3*78-76,Math.floor(i/3)*54);
  const [a,b]=nav.snap(anchor);
  let best,score=Infinity;
  for(let r=0;r<420&&r<=score;r+=10){
   for(let u=-r;u<=r;u+=10)for(let v=-r;v<=r;v+=10){
    if(Math.max(Math.abs(u),Math.abs(v))!==r)continue;
    const x=a+u,y=b+v;
    if(x<64||x>1536||y<72||y>854||dist(nav.snap([x,y]),[x,y]))continue;
    if(used.some(([X,Y])=>Math.abs(x-X)<100&&Math.abs(y-Y)<64))continue;
    if(touchesCurtain(d,x,y,58,58,60,16,12)||shape.gates.some(g=>Math.hypot(g.x-x,g.y-y)<95))continue;
    if(shape.blocks.some(([l,t,h,k])=>x+51>=l&&x-51<=h&&y+6>=t&&y-15<=k))continue;
    if([-42,-10,10,42].some(dx=>waterAt(d.i,x+dx,y)||dist(nav.snap([x+Math.sign(dx)*10,y]),[x+Math.sign(dx)*10,y])))continue;
    const cost=Math.hypot(u,v)+Number(insideRing(d,[x,y])!==insideRing(d,anchor))*90;
    if(cost<score){best=[x,y];score=cost}
   }
  }
  const [x,y]=best||bodyPlace(d,a,b,58,58,60,16);
  used.push([x,y]);list.push(footway(d,[x-10,y],[x+10,y]))
 }
 grazingGround.set(d,list);return list
}
function grazing(d,i,t){
 const cache=grazeSites(d);
 const leg=(t+i*5.3)%18,move=leg%9<2.5,f=leg%9/2.5,back=leg>=9;
 const [x,y,dir]=tread(cache[i],back?1-f:f);
 return {x,y,dir:back?-dir:dir,move,low:smooth(3.8,5,leg%9)-smooth(7.8,9,leg%9)}
}
// Reserve adjoining stalls for the dam and foal, a pair, and injured
// horses before filling the remaining lanes with grazing adults.
function herdSlots(d,t){
 const b=s.stud,slots=new Map(),taken=new Set();
 const order=paddock(d)?.rows===4?[6,7,2,3,0,1,4,5]:[2,3,0,1,4,5];
 function book(h){
  const j=order.find(n=>!taken.has(n));if(j==null)return;
  taken.add(j);slots.set(h,grazeSites(d)[j].nodes[0])
 }
 if(b?.pair&&t-b.pair.at<5){book(b.pair);book(b.pair.dam)}
 for(const f of b?.young||[]){
  if(s.people.some(p=>p.job===14&&p.phase===1&&p.outwork?.foal===f.id))continue;
  book(f);
  const dam=b.adults.find(h=>h.id===f.mother&&!h.role);
  if(dam&&t-f.birth<24)book(dam)
 }
 for(const f of b?.sick.slice(0,2)||[])book(f);
 return {slots,taken}
}
function graze(d,layer,visible,t){
 const {taken}=herdSlots(d,t);
 const z=s.incident,panic=z&&z.kind==='cattle'&&t>z.contact-.9;
 const horses=Math.min(paddock(d)?.rows===4?6:4,(s.stud?.adults||[]).filter(h=>!h.role&&!s.stud.young.some(f=>f.mother===h.id&&t-f.birth<24)||h.role==="dam"&&t-(s.stud.pair?.at??0)>=5).length),cows=Math.min(2,s.cows??2);
 for(let j=0;j<horses+cows;j++){
  const slot=j<horses?(j<4?j:j+2):4+j-horses;
  if(taken.has(slot))continue;
  const a=grazing(d,slot,t);

  const startled=panic?sin(Math.min(Math.PI,(t-z.contact+.9)*.4)):0;
  const x=a.x+startled*(a.x<z?.end[0]?-8:8);
  const size=slot%2?.69:.76,w=50*size+16;
  const [u,v]=wallPose(d,x,a.y,w,w,64*size);
  onStreet(layer,"graze"+slot,u,v,()=>inkBeast(u,v,size,startled?(j%2?1:-1):a.dir,t+slot*1.7,j<horses,a.move||!!startled,!!startled,startled?0:a.low),{left:39,right:39,half:21,priority:0})
 }
}
function atlasStock(t){
 for(let j=0;j<Math.min(2,V(2).stud?.adults.filter(h=>!h.role).length||0);j++){
  const a=grazing(estates[2],j,t);
  inkBeast(1089+j*55+limit((a.x-170)*.34,-12,25),287+j*9,.47-j*.08,a.dir,t+2*j,true,a.move,false,a.low)
 }
}
function smallFlame(x,y,z,t){
 local(x,y,z,()=>{
  c.scale(1+.09*sin(t*11),1+.21*cos(t*12));
  c.transform(1,0,.12*sin(9*t),1,0,0);
  path('M-7 0Q-15 -7 -9 -20L-4 -13Q2 -19 -2 -31Q10 -23 8 -13L12 -17Q15 -5 7 0Z',2,verm);
  path('M-4 0Q-7 -5 2 -16Q2 -10 6 -6L5 0Z',1.3,paper)
 })
}
function throwWater(x,y,ax,ay,q){
 for(let j=0;j<16;j++){
  const u=(q-.18-j*.015)/.51;
  if(u<0||u>1)continue;
  const A=tween(x,ax,u),B=tween(y,ay,u)-4*(29+j%4*4)*u*(1-u);
  line([A,B,A-(ax-x)*.065,B+(1-2*u)*9],j%3?1.55:2.2);
  if(u>.8)dot(ax+sin(j*3)*(u-.8)*76,ay-cos(j*8)*9,1.7)
 }
}
function emergencyFigure(p,t,act,q=0,face=p.dir){
 const run=['run','carry','boards'].includes(act),step=run?sin(t*14+p.id):0;
 local(p.x,p.y,1.06,()=>{
  c.scale(face||1,1);
  for(const side of [-1,1]){
   const x=side*(4+step*6),y=run?-Math.max(0,side*cos(t*14+p.id))*4:0;
   line([side*3,-10,x*.55+2,-6+y*.65,x,y,x+3,y],2.35)
  }
  const lift=act==='pour'?smooth(.04,.34,q)-smooth(.67,.98,q):0;
  const dip=act==='dip'?sin(q*Math.PI):0;
  const swing=act==='hammer'?smooth(.16,.47,q)-smooth(.54,.93,q):0;
  c.translate(0,4*dip-Math.abs(step)*2.2);
  c.rotate(run?.12:dip*.39+swing*.2-lift*.11);
  dressResident(p,true);
  if(act==='boards'){
   path('M-23 -28L31 -33L32 -27L-22 -21Z M-18 -22L27 -26L28 -22L-17 -17Z',1.7,paper);
   line([4,-21,12,-15,16,-26],2.4)
  }else if(act==='hammer'){
   const hy=-29+swing*16;
   line([4,-20,10,-15,15,hy],2.3);
   local(15,hy,1,()=>{c.rotate(-.48+swing*2.12);line([0,4,0,-15],2.4);path('M-7 -19H6V-13H-7Z',1.85,ink)});
   if(q>.44&&q<.61)path('M33 -13l7 -4M32 -7l8 2M29 -18l1 -6',1.9)
  }else{
   const X=13+lift*6+dip*5,Y=-18-13*lift-dip*11+step*1.3;
   line([-6,-21,-12,-15,4,-13,X,Y,6,-21],2);
   local(X,Y,1,()=>{
    c.rotate(lift*2.13-step*.17-dip*.36);
    path('M-7 7Q0 -7 7 7M-8 6H8L6 17H-6Z',1.95,paper);
    line([-5,13,5,13],1.4);
    if(act==='carry'||act==='pour'&&q<.4||act==='dip'&&q>.45)line([-6,7,6,7],2.5,'#5d8488')
   })
  }
 })
}
function builderStage(f,layer,visible,t){
 const roof=site(f.key),[x,y]=roof,age=t-f.at;
 if(visible(x,y,110,180))layer(y+1,()=>local(x,y,1,()=>{
  if(!f.out){
   if(f.spark){
    const dest=site(f.spark);
    for(let i=0;i<5;i++){
     const u=limit((age-4.3-i*.052),0,1);
     const X=(dest[0]-x)*u,Y=(dest[1]-y)*u-46-108*u*(1-u);
     line([X-6*Math.sign(dest[0]-x),Y+(1-2*u)*6,X,Y],2.5,verm)
    }
   }
   const size=(.3+.7*smooth(0,2,age))*(1-.72*f.water/f.need);
   for(let i=-2;i<=2;i++){
    const z=1.55-.31*Math.abs(i),h=-46+Math.abs(i)*6;
    if(i%2===0)smoke(i*12,h-12);
    smallFlame(i*13,h,z*size,t+i);
    const u=(t*1.1+3+i*.6)%1;
    dot(i*13+sin(i+t*3)*6,h-u*59*size,1.7*(1-u),verm)
   }
  }else{
   if(t-f.out<2.5)smoke(3,-19);
   for(const i of [-1,1])line([i*42,1,i*41,-21-36*f.work],2.2);
   line([-43,-4,41,-15-30*f.work,-41,-16-30*f.work,38,-1],1.85);
   for(let j=0;j<Math.floor(6*f.work);j++)line([-32,-7-j*7,34,-8-j*7],3.3)
  }
 }));
 if(!f.out){
  for(const b of f.team){
   const p=kin(s,b.uid);if(!p)continue;
   const a=bucketPose(b,t),dir=a.act==='dip'?Math.sign(f.well[0]-p.x):a.act==='pour'?Math.sign(x-p.x)||1:p.dir;
   onStreet(layer,p,p.x,p.y,()=>{
    emergencyFigure(p,t,a.act,a.q,dir);
    if(a.act==='pour')throwWater(p.x+dir*24,p.y-30,x,y-43,a.q)
   })
  }
 }else{
  const p=kin(s,f.builder);
  if(p)onStreet(layer,p,p.x,p.y,()=>emergencyFigure(p,t,t<f.ready?'boards':'hammer',(t*1.27)%1,t<f.ready?p.dir:Math.sign(x-p.x)||1))
 }
}
function fallenFrame(){
 path('M-34 0L-33 -23L-19 -18L-14 -29L-3 -12L9 -19L21 -14L33 -24V1ZM-32 -20L-4 -3L19 -10L31 -3M-25 -4L-15 -12',2.2,paper);
 for(let j=0;j<5;j++)line([-33+j*13,0,-22+j*13,-5],2.4)
}
function covertActor(z,t){
 const [x,y,dir]=raiderAt(z,t),acting=t>=z.contact&&t<z.hit,run=t>=z.hit;
 const q=limit((t-z.contact)/1.5,0,1),reach=smooth(.06,.71,q),step=acting||z.booked?0:sin(t*(run?16:9));
 local(x,y,1.13,()=>{
  c.scale(acting?1:dir,1);
  for(const side of [-1,1]){
   const dx=side*(5+step*(run?8:5));
   line([side*4,-11,dx*.4+3,-7,dx,0,dx+2,0],2.5)
  }
  c.translate(0,z.booked?7:-Math.abs(step)*2);
  c.rotate(z.booked?.65:acting?.17:run?.24:.33);
  path('M-7 -26L-17 -7L8 -8L7 -22L0 -26Z',2,ink);
  path('M-15 -32Q-1 -48 9 -31L10 -26L4 -21L-9 -22Z',2,ink);
  path('M-1 -31L7 -31L8 -27L1 -25Z',1,paper,paper);dot(5,-28,1);
  if(z.booked){path('M-8 -16L8 -14M-8 -13L7 -11',1.9,'',paper);return}
  line([-6,-20,-13-step*5,-14],2.1);
  if(z.flame&&!run){
   const wreck=z.kind==='wreck',X=12+reach*6,Y=-15-reach*5;
   line([4,-21,11,-13,X,Y],2.3);
   local(X,Y,1,()=>{
    c.rotate(wreck?-.57+2.06*smooth(.22,.7,q):.45+reach*.54);
    line([0,6,0,-18],2.6);
    if(wreck)path('M-8 -20H7V-13H-8Z',2,ink);
    else smallFlame(0,-17,.48,t)
   });
   if(wreck&&q>.66&&q<.88)path('M34 -24l6 -6M35 -18l9 1M33 -12l6 5',2)
  }else if(!run&&acting){
   line([5,-21,10,-15,12+reach*9,-18],2.3);
   if(z.kind==='rumor')path('M11 -31l7 -4M13 -27l6 1',1.75);
   if(z.kind==='gate'||z.link)coinBag(11+reach*10,-18+2*reach)
  }else{
   line([4,-19,10+step*4,-12,14+step*6,-17],2.25);
   if(z.kind==='convoy'&&run)coinBag(-12,-20,1.65)
  }
 })
}
function coinBag(x,y,z=1){
 local(x,y,z,()=>{path('M-4 -8L4 -8L2 -4Q13 8 0 8Q-12 8 -2 -4Z',1.85,paper);line([-3,-4,3,-4],2);dot(0,2,1.55)})
}
function publicScene(v,t){
 const z=v.incident,damage=Object.values(v.damage||{}),f=damage.find(a=>!a.out)||damage.find(a=>a.builder);
 if(!z&&!f)return justiceScene(v,t);
 let pt,k;
 if(z&&z.kind!=='kitchen'){
  pt=raiderAt(z,t).slice(0,2);
  k=t<z.contact?'sneak':t<z.hit?'reach':z.booked?'seize':z.flame?'burn':'flee';
  if(z.flame&&t>z.hit&&t<z.hit+.7)pt=z.end;
  else if(z.guard&&t>z.hit&&t<z.hit+z.run&&!z.booked){
   const guard=kin(v,z.guard);
   if(guard&&dist(pt,[guard.x,guard.y])<460)pt=[(pt[0]+guard.x)/2,(pt[1]+guard.y)/2]
  }
 }else if(f){
  pt=f.door;k=f.out?'repair':'alarm';
  if(!f.out){
   const water=f.team.map(b=>kin(v,b.uid)).filter(Boolean).sort((a,b)=>dist([a.x,a.y],pt)-dist([b.x,b.y],pt))[0];
   if(water&&dist([water.x,water.y],pt)<410)pt=[(pt[0]+water.x)/2,(pt[1]+water.y)/2]
  }
 }else return null;
 return {action:true,ph:'local',pt,at:v.i,kind:'sabotage',event:z?.event||'raid/'+v.i+'/'+(z?.start??f.at),beat:{k,at:'barn',say:''},q:z?limit((t-z.start)/(z.hit+z.run-z.start),0,1):f.work}
}
function incidentArt(d,layer,visible){
 const z=s.incident,t=clock()+acc,damage=Object.values(s.damage||{});
 graze(d,layer,visible,t);
 waterArt(d,layer,visible,t);
 for(const f of damage)builderStage(f,layer,visible,t);
 if(!z||z.kind==='kitchen')return;
 const [x,y,dir]=raiderAt(z,t);
 if(z.actor)onStreet(layer,z,x,y,()=>covertActor(z,t));
 const guard=kin(s,z.guard),friend=kin(s,z.friend);
 if(guard)onStreet(layer,guard,guard.x,guard.y,()=>local(guard.x,guard.y,1.1,()=>{
  c.scale(guard.dir||1,1);dutyFigure50(guard,t,!z.booked);
  if(z.booked)line([4,-21,(x-guard.x)*guard.dir/1.1,y-guard.y-14],2.6)
 }));
 if(friend)onStreet(layer,friend,friend.x,friend.y,()=>local(friend.x,friend.y,1,()=>{
  c.scale(-1,1);
  if(z.kind==='gate')dutyFigure50(friend,t,false);
  else {dressResident(friend,true,false);line([-4,-9,-5,0,3,-8,6,0],2.25)}
  const give=smooth(z.contact,z.hit,t);line([5,-22,9+give*6,-18,14+give*4,-19],2.2);
  if(z.kind==='rumor')path('M11 -36l6 -3M13 -31l6 1',1.7);
  if(z.link&&t>=z.contact){
   const X=10+give*7,Y=-16-give*6;
   coinBag(X,Y);line([X,Y,X+8,Y-6],2.2);dot(X+8,Y-6,2.1)
  }
 }));
 if(z.kind==='convoy'){
  const seek=t<z.hit?z.wagon:z.delivery;
  const f=t<z.hit?smooth(z.start,z.contact,t):smooth(z.hit+.65,z.hit+z.run+1.2,t);
  const [u,v,side]=tread(seek,f);
  if(world.roads[z.road]?.trip)onStreet(layer,seek,u,v,()=>{markTransit(world.roads[z.road],{x:u,y:v});drawCart({x:u,y:v,dir:side,s:f*seek.total});if(z.struck&&!z.booked)line([u-10,v-17,u+4,v-9],3)},{left:35,right:35,half:15})
 }
 if(z.kind==='cattle'&&z.struck){
  for(let j=0;j<z.cows+z.horses;j++){
   const isHorse=j<z.horses,slot=isHorse?Math.min(4,stock(s,2)+z.horses)-1-j:4+Math.min(2,s.cows+z.cows)-1-j+z.horses;
   const u=z.booked?.87*(1-smooth(z.intercept,z.hit+z.run+1.2,t)):limit((t-z.hit)/z.run,0,1);
   const pos=tread(z.out,Math.max(0,u-.14*(j+1)));
   const orig=grazing(d,slot,z.booked?t:z.hit),blend=smooth(0,.22+j*.11,u);
   const a=tween(orig.x,pos[0],blend),b=tween(orig.y,pos[1],blend),f=blend<.9?(Math.sign(z.end[0]-orig.x)||1):pos[2];
   const [X,Y]=wallPose(d,a,b,39,39,49);
   onStreet(layer,"stolen"+j,X,Y,()=>inkBeast(X,Y,.76,z.booked?-f:f,t+j,isHorse,true,true),{left:37,right:37,half:15})
  }
 }
}

// Tools contact the ground at the end of the arm stroke. The work phase
// comes from villager(), so restarting or changing zoom never resets a swing.
function workDetail(p,t,q){
 if(p.phase!==1)return;
 const j=p.job,X=p.x,Y=p.y;
 local(X,Y,1,()=>{
  c.scale(p.dir||1,1);
  if([1,2,4,12].includes(j)){
   if(j===2)path('M9 0L16 -10L25 -12L33 -5L37 1Z M16 -10L21 -3L32 -4',1.75,paper);
   else if(j===4)path('M11 -3L34 -5L34 -10L10 -8ZM14 -4L12 1M31 -5L33 1',1.8,paper);
   else path('M13 0V-8Q22 -13 29 -8L30 0ZM13 -8Q20 -4 29 -8',1.85,paper);
   const u=limit((q-.46)*2.6,0,1);
   if(u>0&&u<1){
    c.globalAlpha*=1-u;
    for(let k=0;k<4;k++){
     const x=22+(k-1.15)*16*u,y=-8-u*(45+11*k)+88*u*u;
     line([x,y,x+2+k,y-3+k],1.85)
    }
   }
  }else if(j===0){
   if(season()===2){
    const cut=smooth(.34,.6,q);
    local(22,1,1,()=>{c.rotate(.95*cut);for(let i=-1;i<=1;i++){line([0,0,i*6,-19],1.4);line([i*6,-19,i*8,-26],3.1)}})
   }else for(let i=0;i<4;i++){
    const k=limit((q-.18-i*.08)*2,0,1);
    if(k>0)dot(13+k*(4+i*6),-16+k*16-18*k*(1-k),1.6)
   }
  }else if(j===11){
   dot(13+sin(t*3)*9,-4-Math.abs(sin(t*5))*12,3.6)
  }else if(j===14&&p.home===4){
   path('M12 1H32L30 -14H14ZM15 -7L31 -6',1.65,paper);
   line([8,-19,18,-13+sin(t*5)*4,23,-17+sin(t*5)*4],2)
  }
 })
}
function handover(q,seal=false){
 const a=smooth(.08,.88,q);
 const x=-12+a*24,y=-19-4*sin(a*Math.PI);
 line([-20,-22,-14,-15,Math.min(x,4),y],2.25);
 line([20,-22,14,-16,Math.max(x,-4),y],2.25);
 if(seal)local(x,y,1,()=>{path('M-9 -6H9V6H-9ZM-8 -5L0 1L8 -5',1.6,paper);dot(0,1,1.8,verm)});
 else coinBag(x,y)
}
function smallCourt(k,q,t,arm,face){
 const writing=['trial','oath','parley','measure'].includes(k);
 for(const side of [-1,1])local(side*25,0,1,()=>{
  if(!face((side+1)/2))return;
  c.scale(-side,1);c.rotate(.05*sin(t*4+side));
  {line([-4,-10,-6,0,3,-8,5,0],2.2);dressResident(face.people[(side+1)/2],true,false)}
  if(k==='feast'){
   const h=(1-cos(q*8+side))*.5;
   line([6,-18,13,-13,14-h*6,-17-9*h],2.2);
   local(14-h*6,-17-9*h,1,()=>{c.rotate(-h*.8);path('M-4 -6H4L3 4H-3Z',1.7,paper)})
  }else if(k==='quarrel'||k==='murmur'||k==='preach'){
   if((q<.5)===(side<0))handTalk(t);
   else line([6,-20,12,-14,3,-18],2.2)
  }
 });
 if(writing||['give','bribe','loot'].includes(k))handover(q,writing)
}
function otherAction(k,q,t,a,home,draw,face){
 if(['parley','oath','give','bribe','trial','measure','loot','crown','feast','quarrel','murmur','preach'].includes(k))
  draw(()=>smallCourt(k,q,t,home,face));
 else if(['build','fell','dig','plough'].includes(k))draw(()=>{
  const job=({build:4,fell:1,dig:2,plough:0})[k];
  for(const side of [-1,1])if(face((side+1)/2,side*33))villager({...face.people[(side+1)/2],x:side*33,y:0,phase:1,job,outwork:null,dir:-side});
  if(k==='build')for(let j=0;j<q*5;j++)line([-14,-4-j*6,14,-5-j*6],3.1)
 });
 else if(['muster','gather','cheer','yield','alarm'].includes(k))draw(()=>{
  for(let j=-1;j<=1;j++){
   const gap=32+(1-smooth(0,.7,q))*44;
   local(j*gap,j===0?4:0,1,()=>{
    if(!face(j+1))return;
    c.scale(j===1?-1:1,1);
    if(k==='muster'){dutyFigure50(face.people[j+1],t,q<.7);return}
    line([-4,-8,-5+sin(t*10)*2,0,4,-9,5,0],2.25);
    c.rotate(k==='yield'?smooth(.24,.68,q)*.5:.03*sin(t*5+j));dressResident(face.people[j+1],true,false);
    for(const n of [-1,1])line([n*6,-21,n*13,-20,n*18,k==='yield'?-14:-33+sin(t*8+j)*6],2.2)
   })
  }
 });
 else if(['shut','gateopen'].includes(k))draw(()=>{
  const raise=(k==='shut'?1-smooth(.14,.79,q):smooth(.14,.79,q))*53;
  for(const j of [-1,1]){line([j*36,0,j*36,-69],3.3);if(face((j+1)/2,j*49,0,"경비병"))local(j*49,0,1,()=>dutyFigure50(face.people[(j+1)/2],t,false,-j))}
  local(0,-raise,1,()=>{
   for(let i=-3;i<=3;i++)line([10*i,-51,10*i,-4,10*i+1,-1],2.45);
   for(const y of [-12,-38])line([-34,y,34,y],3)
  })
 });
 else if(k==='volley')draw(()=>{
  for(let i=0;i<5;i++){
   const u=limit((q-i*.055)*1.33,0,1);
   local(-126+u*239,-20-294*u*(1-u)-i*4,1,()=>{
    c.rotate(Math.atan((2*u-1)*1.23));path('M-18 0H11L5 -3V3L11 0M-16 -3L-11 0L-16 3',1.85)
   })
  }
 });
 else if(['scout','hide','ambush','patrol','charge','split','seize','sally','starve'].includes(k))draw(()=>{
  const strike=['ambush','charge','sally'].includes(k),u=smooth(.21,.79,q);
  if(k==='seize'&&face(2,0,7,'용의자'))inkAgent({id:0,kind:'strike'},0,7,1,1,false);
  for(const side of [-1,1]){
   const x=side*(23+(1-u)*(strike?117:49)+(k==='split'?u*110:0));
   local(x,2,1,()=>{
    if(!face((side+1)/2,0,0,'병사'))return;
    if(k==='hide'||k==='ambush')c.scale(1,.64+u*.36);
    dutyFigure50(face.people[(side+1)/2],t,u<.87,-side,false,strike&&u>.82?t%.86:5);
    if(k==='seize'&&q>.65)line([0,-21,-side*20,-14],2.35)
   })
  }
  if(strike&&u>.82)sparks(0,-30,t,0)
 });
 else if(['drive','graze'].includes(k))draw(()=>{
  for(const j of [-1,1])inkBeast(j*37+q*66-33,0,.87,1,t+j,false,k==='drive',true,k==='graze'?.87:0)
 });
 else if(k==='sick')draw(()=>{restingBed(0,0,1,t,face(0,0,0,'환자'));local(39,0,.91,()=>{if(!face(1,0,0,'간병인'))return;c.rotate(-.18+.18*sin(4*t));dressResident(face.people[1],true,false);line([-6,-21,-13,-15,-24,-19+sin(t*5)*4],2.1)})});
 else if(k==='launch')draw(()=>{ship(72*q-36,2*sin(q*7),.67);for(let i=0;i<3;i++)line([-43-i*7+q*35,i*4,-17+q*38,i*4],1.4)});
 else return false;
 return true
}
function spyGesture(z,x,y,t){
 const q=smooth(z.end-2.7,z.end,t);
 local(x,y,1,()=>{
  if(z.kind==='fund'){
   if(enlisted(z.counterpart))local(51,0,1,()=>{tagFace({person:enlisted(z.counterpart),role:"연락책",act:"밀서 인수 중"});c.scale(-1,1);dressResident(enlisted(z.counterpart),true,false);line([-5,-10,-4,0,3,-10,5,0],2.1)});
   local(25,0,1,()=>handover(q,true))
  }else if(z.kind==='scout'){
   line([4,-23,13,-27,8,-32],2);
   local(14,-15,1,()=>{path('M-5 -5L10 -7L14 4L-1 6Z',1.55,paper);line([2,-1,7+sin(t*9)*3,-10],1.7)})
  }else{
   if(enlisted(z.counterpart)){
    tagFace({person:enlisted(z.counterpart),role:"경비병",act:"잠입자 저지 중"},48-12*q,0);
    local(48-12*q,0,1,()=>dutyFigure50(enlisted(z.counterpart),t,false,-1,false,q>.42?t%.86:5))
   }
   local(9,-19,1,()=>{c.rotate(q*1.9-.4);path('M-2 3L0 -21L3 0ZM-4 0H6',2,paper)})
  }
 })
}
