// Outdoor animation poses are driven by saved work phases; painting never awards resources.
const workInk=(()=>{
const pi=Math.PI,soil='#846041',wheat='#b17c30',leaf='#536343';
let T=0,who;
const S=(a,b)=>smooth(a,b,T),pulse=(a,b,d)=>S(a,b)-S(b,d);
function fade(k,fn){c.save();c.globalAlpha*=limit(k,0,1);fn();c.restore()}
function stalk(x,y,z,a){
 local(x,y,z,()=>{
  c.rotate(a+.055*sin(T*2+x*.04));
  line([0,0,0,-16,-1,-26],1.1,soil);
  line([0,-8,-4,-15],1.12,wheat);line([0,-10,4,-17],1,wheat);
  for(let j=0;j<4;j++)line([-1,-18-j*2.1,-1+(j%2?1.55:-1.55),-21-j*2.1],1.85,wheat)
 })
}
function rag(x,y,z=1){local(x,y,z,()=>{path('M-10 -8L-7 -15L4 -16L11 -10L9 -2L-6 0Z',1.6,paper);path('M-7 -15L2 -10L11 -10M2 -10L0 -2',1)})}
function logPiece(x,y,a=0){
 local(x,y,1,()=>{c.rotate(a);path('M-17 -6L16 -6Q21 -4 17 5L-17 6Z',1.8,paper);path('M-10 -2L3 -3M0 2L14 1M11 -5L9 -2',1.1,'',soil);
 c.beginPath();c.ellipse(-17,0,4.3,6,0,0,7);c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();dot(-17,0,1.6,soil)})
}
function flecks(x,y,u,kind){
 if(u<0||u>.59)return;
 fade(1-u/.59,()=>{for(let j=0;j<7;j++){
  const dx=(j-3)*u*15,dy=-(28+j%3*23)*u+118*u*u;
  local(x+dx,y+Math.min(4,dy),.85,()=>{c.rotate(j+u*9);
   if(kind===2)path('M-3 0L2 0L1 2Z',.8,soil,soil);
   else path('M-2 0L0 -2L2 1L0 2Z',.82,paper,kind===3?ink:soil)
  })
 }})
}
function arm(x,y,X,Y,k=3){
 const coords=[x,y,(x+X)/2-k*.6,(y+Y)/2+k,X,Y];
 line(coords,3.62);line(coords,1.31,paper);dot(X,Y,1.55)
}
function actor(x,dir,lean,knee,stride,grip,gear){
 local(x,0,1,()=>{
  c.scale(dir,1);
  let step=sin(stride*11),up=stride?Math.abs(step)*1.65:0;
  for(let d of [-1,1]){
   const xx=d*(5+step*4.7),yy=stride?Math.min(0,cos(stride*11)*d*3):0;
   line([d*3,-10+knee-up,xx*.8+knee,-5+knee*.33,xx,yy,xx+2,yy],2.12)
  }
  const delta=knee-up;
  local(0,-9+delta,1,()=>{c.rotate(lean);c.translate(0,9);dressResident(who,true)});
  if(gear)gear(up);
  const ax=sin(lean)*12,ay=-9-12*cos(lean)+delta;
  if(grip){arm(ax-4,ay,grip[0],grip[1]-up,3.3);arm(ax+4,ay,grip[2],grip[3]-up,2)}
  else{line([ax-5,ay,-8,-16,-8+4*step,-12],2);line([ax+5,ay,9,-16,10-4*step,-12],2)}
 })
}
function evergreen(){
 const u=S(3.43,4.54),fall=1.49*u+.038*sin(24*(T-4.54))*pulse(4.52,4.64,4.98);
 path('M-4 0L-3 -9L1 -7L5 -10L8 0Z',1.65,paper);
 if(T<4.7)local(1,-8,1,()=>{
  c.rotate(fall+.024*sin(T*16)*S(1.53,2.2));
  path('M-4 0L-2 -53L2 -53L5 0Z',1.8,paper);line([1,-9,1,-38],1.1,soil);
  const nick=S(1.51,1.58)+S(2.39,2.45)+S(3.26,3.32);
  if(nick)path('M-5 -6L'+(-4+2*nick)+' -3L-5 0',1.36,paper);
  for(let j=0;j<5;j++){
   let a=-61+j*7,w=6+j*2.8;
   for(let d of [-1,1]){
    line([0,a,d*w*.36,a+5,d*w,a+11],1.97,leaf);
    line([0,a+4,d*w*.72,a+12],1.4,leaf)
   }
  }
 });
 if(T>=4.7){
  logPiece(50,-7,-.06);
  for(let j=0;j<3;j++)line([53+j*5,-7,60+j*7,-15,65+j*6,-16],1.6,leaf)
 }
 if(T>4.35&&T<5.02)for(let j=0;j<4;j++)flecks(j*14+8,-4,T-4.46-j*.033,2)
}
function hardWork(wood){
 const impacts=[1.53,2.4,3.27];
 const retreat=S(5.68,7.2),approach=1-S(0,.89),grab=S(4.4,4.93),lift=S(4.92,5.72);
 const walk=T<.89?T:retreat?T-5.68:0;
 const x=-30-35*approach+(wood?26:12)*(grab-lift)-54*retreat;
 if(wood)evergreen();
 else{
  path('M-3 -1L0 -16L9 -23L29 -18L42 -3L35 1Z',1.65,paper);
  path('M9 -23L16 -15L29 -18M16 -15L26 -9L25 -1M26 -9L37 -7',1.15);
  if(T>1.53)line([1,-15,8,-12,5,-9],1.56);
  if(T>2.4)line([5,-9,13,-6,11,-1],1.64);
  if(T>3.27){
   path('M.1 -16L11 -10L13 -6L10 1H-6Z',2,paper,paper);
   path('M0 -16L11 -10L13 -6L10 .2L20 .5',1.65)
  }
  if(T>3.27&&T<4.75)rag(3-5*S(3.27,3.91),-1-3*pulse(3.27,3.55,3.94),.86)
 }
 if(T<4.4){
  const q=limit(T-.91,0,2.62)%.87;
  const strike=smooth(.31,.62,q)-smooth(.66,.87,q);
  const hold=S(.84,1.17)-S(3.54,4.13),lean=.09+.27*strike;
  const hx=10+4*strike,hy=-16-9*hold+10*strike;
  const angle=.95-2.19*hold+1.38*strike;
  const tipX=hx+14.5*cos(angle),tipY=hy+14.5*sin(angle);
  actor(x,1,lean,1.7*strike,walk,[hx-3*cos(angle),hy-3*sin(angle),hx+4*cos(angle),hy+4*sin(angle)],up=>{
   line([hx-8*cos(angle),hy-8*sin(angle)-up,tipX,tipY-up],2.2);
   local(tipX,tipY-up,1,()=>{
    c.rotate(angle+pi*.5);
    path(wood?'M-5 3L-7 -5L1 -6L3 -1L3 3Z':'M-10 3Q0 -9 11 3Q0 -2 -10 3Z',1.35,ink)
   })
  });
  for(const at of impacts)flecks(-3,wood?-11:-15,T-at,wood?2:3)
 }else{
  const dir=T<5.68?1:-1,lean=.12+.64*(grab-lift);
  const px=wood?19-15*lift:16-1*lift,py=wood?-7-10*lift:-1-9*lift;
  actor(x,dir,lean,4*(grab-lift),walk,T<4.77?null:[px-6,py-(wood?0:4),px+6,py-(wood?0:4)],up=>{
   if(wood&&T>=4.7)logPiece(px,py-up,-.06+.16*lift);
   if(!wood&&T>=4.75)rag(px,py-up,.9)
  })
 }
}
function cropBundle(x,y,a,width,cut,tie){
 local(x,y,1,()=>{
  c.rotate(a);
  for(let j=-4;j<=4;j++)stalk(j*width,Math.abs(j)*-.28,.96+.055*cos(j*8),j*.056);
  if(tie>0){line([-9*tie,-9,8*tie,-11],2.2,verm);line([-8*tie,-12,8*tie,-8],1.8,verm)}
 })
}
function harvest(){
 const lean=S(.98,1.78)-S(4.51,5.65),cut=S(2.29,2.82),gather=S(1.39,2.24),tie=S(3.63,4.7),carry=S(4.56,5.66),walk=S(5.68,7.2);
 let x=-22-38*(1-S(0,.92))-39*walk;
 if(cut>.08)for(let j=-4;j<=4;j++)line([j*2,1,j*2+1,-3],1.38,soil);
 let a=-.16*gather+.26*cut+.94*carry;
 let px=22-1*cut-14*carry,py=-1-2*cut-7*carry;
 actor(x,T>=5.68?-1:1,.08+.35*lean,3*lean,T<.92?T:walk?T-5.68:0,
 T<.94?null:T<3.48?[18,-16,13-3*cut,-8]:[10+8*lean,-15+3*lean+sin(T*13)*lean,19+4*lean,-16+4*lean],up=>{
  if(T>=3.48)cropBundle(px,py-up,a,2-1.55*gather,cut,tie)
  else if(T>.92)local(13-3*cut,-8,1,()=>{
   c.rotate(.13+1.68*cut);
   line([-5,1,4,0],2.2);path('M3 0Q16 -8 13 -17Q20 -6 4 2Z',1.4,ink)
  })
 });
 if(T<3.48)cropBundle(-22+px,py,a,2-1.55*gather,cut,tie);
}
function sow(){
 const move=S(5.62,7.2),x=-25-34*(1-S(0,.93))+move*48;
 const q=limit(T-.97,0,1.65)%.84,k=smooth(.12,.48,q)-smooth(.56,.84,q);
 const put=pulse(3.85,4.91,5.66);
 const spread=S(2.59,3.27)-S(3.55,4.04);
 const dig=limit((T-1.41)/.92,0,1),cover=S(4.37,5.43);
 if(T>1.38)line([-8,2,4+14*dig,-2-2*dig],2.7,soil);
 for(let j=0;j<9;j++){
  let f=limit((T-2.95-j*.063)/.63,0,1);
  if(f>0&&cover<.88)dot(-7+(j*2.7+1)*f,-15+f*(16-j*.55)-36*f*(1-f),1.13,'#805625')
 }
 if(cover)line([19,-5,19-cover*27,-5+7*cover],3.75,'#b79d77');
 for(const t of [1.45,2.29])flecks(-2,0,T-t,0);
 actor(x,1,.09+.45*k+.31*put,2*k+put,T<.93||move?T:0,
 [8,-15,14+4*spread,-13-6*spread],up=>{
  let tilt=.43+1.07*k+.8*put;
  if(T<.96||T>5.65)tilt=.83;
  local(12,-14-up+1*k,1,()=>{
   c.rotate(tilt);line([-14,0,14,0],1.9,soil);path('M12 -1L15 0L14 7H11Z',1.5,ink)
  });
  path('M-11 -19L-2 -16L-4 -9L-12 -10Z',1.2,paper);
 })
}
function salt(){
 const leave=S(5.65,7.2),rake=S(1.16,1.88)+S(2.05,2.74)+S(2.95,3.63);
 const q=Math.max(0,T-1.04)%.91,pull=T<3.81?smooth(.02,.68,q)-smooth(.69,.91,q):0;
 const reach=1-pull,bag=S(3.77,4.61),raise=S(4.94,5.62),gather=bag-raise;
 const x=-25-33*(1-S(0,.93))-36*leave;
 for(let j=0;j<42;j++){
  const f=limit(rake-Math.floor(j/14),0,1);
  if(j/42<bag)continue;
  const xx=(j*17%31)+6,yy=sin(j)*5+1;
  dot(tween(xx,-2+sin(j*7)*6,f),tween(yy,-(8-j%9),f),1.25,'#697575')
 }
 actor(x,leave?-1:1,.14+.34*reach*(1-bag)+gather*.55,3*gather,
 T<.92||leave?T:0,[9,-14,16,-13+gather*3],up=>{
  if(T<3.85){
   const end=21+24*reach;
   line([1,-23,13,-14,end,-1],2.34,soil);
   line([end-4,4,end+4,-6],3);line([end-7,3,end+1,-7],1.12)
  }else{
   bundleSack(20-3*raise,1-7*raise-up,.35+.18*bag);
   if(bag>.91)line([16-3*raise,-17-7*raise-up,24-3*raise,-17-7*raise-up],1.55,verm)
  }
 })
}
function bow(t,draw,release){
 const pull=draw*(1-release),grip=14-19*pull;
 actor(0,1,.17-.26*draw,3*(1-draw),0,[grip,-18,16,-17],()=>{
  path('M13 -32Q26 -18 13 -3',1.9,'',soil);line([13,-32,grip,-18,13,-3],1);
  if(!release)line([grip,-18,28,-18,24,-20],1.45)
 })
}
function quarryAnimal(x,y,t,run,angle=0){
 local(x,y,.76,()=>{
  c.rotate(angle);c.translate(0,-Math.abs(sin(t*12))*run*4);
  for(const d of [-1,1])for(const i of [-1,1]){
   const k=sin(t*13+d)*i*run;
   line([d*11,-18,d*12+2*i+4*k,-9,d*12+4*i+11*k,-Math.max(0,k*5)],1.95)
  }
  path('M-19 -17L-25 -24L-17 -21Q-4 -20 10 -23L16 -37L28 -34L23 -30L18 -29L15 -15Q-4 -10 -19 -17Z',1.85,paper);
  dot(21,-34,1);path('M17 -36L11 -41L10 -50M12 -41L6 -45M20 -36L21 -47L24 -51M21 -45L17 -49',1.7)
 })
}
function stalkGame(hit){
 const draw=S(1.1,2.45),fire=S(2.5,2.63),flight=S(2.54,2.94);
 const run=hit?0:S(2.74,4.9),down=hit?S(2.94,3.6):0,pick=S(3.76,5.52);
 const approach=S(.91,1.52),x=-11+11*approach+48*pick;
 for(let i=0;i<4;i++)if(T>.9+i*.16)line([10+10*i,1,13+10*i,-1],1,soil);
 if(T<3.73)local(x,0,1,()=>bow(T,draw,fire));
 else actor(x,1,.38+.47*pulse(4.51,4.98,5.55),2,T<4.8?T:0,[10,-10,15,-11]);
 const dx=65+run*34,dy=-10*down-12*S(5,5.6);
 if(T<4.94||hit)quarryAnimal(dx,dy,T,run>0?1:0,down*1.37);
 if(fire>0&&flight<1){
  const ax=18+45*flight,ay=-18+(hit?4:-16)*flight-5*sin(pi*flight);
  line([ax-19,ay,ax,ay,ax-5,ay-2],1.7);line([ax-18,ay,ax-21,ay-3],1.8)
 }
 if(down>0)flecks(dx,-2,T-3.03,0)
}
function youngHorse(x,y,z,dir,t,pace,low=0){
 inkBeast(x,y,z,dir,t,true,pace,false,low)
}
function rope(x,y,r,dy,rot){
 c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.ellipse(0,0,r,dy,0,0,2*pi);
 c.strokeStyle=soil;c.lineWidth=1.75;c.stroke();c.restore()
}
function netHorse(t,a){
 const q=S(1.9,2.82),resist=pulse(2.82,3.6,5.55),dash=a.hit?0:S(2.46,5.2);
 const hx=59+8*resist+77*dash,hy=-4*resist*Math.abs(sin(T*7));
 const hand=12-10*resist+6*q,y=-32+15*q;
 actor(-5*resist,1,.13-.41*resist,2*resist,0,[9,-17,hand,y],()=>{
  rope(6,-13,6,7,.15);line([9,-17,hand,y],1.65,soil)
 });
 if(dash<1)local(hx,hy,.83,()=>{
  c.rotate(resist*.28);
  inkBeast(0,0,1,-1,t,true,dash>0||resist>.38,true,.79*(1-S(.9,1.85)))
 });
 const nx=tween(hand,hx-17,q),ny=tween(-46,-26,q)+sin(T*11)*(1-q)*4;
 if(q<1||a.hit){
  const x=hand-5*resist;
  line([x,y,(x+nx)/2,(y+ny)/2+q*5*(1-resist),nx,ny],1.72,soil);
  rope(nx,ny,15-6*q,5+5*q,(1-q)*sin(T*14)*.44+q*.92)
 }else line([hand,y,23,-7,34,-2],1.6,soil)
}
function schooling(t){
 c.scale(-1,1);
 const feed=pulse(.9,1.37,2.12),pet=pulse(1.7,2.23,2.71),jump=S(2.4,3.09);
 const rear=pulse(3.07,3.45,3.77),slip=pulse(3.4,3.92,4.64),ride=S(4.77,5.67);
 const x=46-33*ride,y=-5*rear;
 local(x,y,1,()=>{
  c.rotate(.41*rear);
  inkBeast(0,0,.83,-1,t,true,ride>0||rear>.1,!!rear,.43*feed);
  line([-23,-27,-15,-19,1,-27],1.36,soil);path('M-10 -27L10 -28L8 -17H-7Z',1.6,soil);
  line([-11,-26,10,-27],1.9,verm)
 });
 const seated=jump*(1-slip),reach=pet*5+sin(t*13)*pet;
 const dx=tween(8,x,seated),dy=seated*(-24-6*rear-2*Math.abs(sin(t*8)));
 local(dx,dy,1,()=>{
  if(seated<.68){
   actor(0,1,.12+.28*jump+.24*slip,4*slip,0,[9,-14,12,-17-reach],()=>{
    if(feed>.05){line([11,-15,18,-21],2,leaf);line([11,-15,15,-23],1.9,wheat)}
   })
  }else{
   c.scale(-1,1);c.rotate(.14-.55*rear);c.scale(.89,.89);
   dressResident(who,true);line([1,-11,10,-5,5,5,9,5],3);
   arm(4,-20,12,-11);line([12,-11,23,0],1.37,soil)
  }
 });
 if(T>3.6)flecks(17,-1,T-3.71,0)
}
function saw(p){
 const t=s.t+acc,stroke=sin(t*15),q=smooth(p.sawAt,p.until,t);
 who=p;
 local(p.x,p.y,1,()=>{
  c.scale(p.dir||1,1);
  path('M13 0L16 -11L22 0M34 0L38 -11L43 0',2.15);
  if(q<.73)logPiece(27,-13,0);
  else for(let j=0;j<3;j++)local(24,-10-4*j,.95,()=>path('M-16 0V-3L19 -4V-1Z',1.3,paper,soil));
  actor(0,1,.34+.09*stroke,1.2,0,[11,-15,14+stroke*4,-23+2*stroke],()=>{
   local(15+stroke*4,-23+stroke*2,1,()=>{
    path('M-4 -2H2V3H-4ZM2 -1L23 9L21 12L18 10L17 11L14 9L13 10L10 8L9 9L1 4Z',1.5,paper)
   });
   for(let n=0;n<4;n++){
    const u=(t*2+n*.22)%1;dot(29+u*(7+n),-12-8*sin(u*pi)+u*10,.99,soil)
   }
  })
 })
}
function wagon(t,load,kind,moving){
 const b=moving?sin(t*16)*.8:0;
 local(-31,b,1,()=>{
  if(load)for(let j=0;j<2;j++){
   if(kind==='timber')logPiece(0,-16-9*j,-.06);
   else if(kind==='stone')rag(-8+16*j,-10-j*2,.86);
   else bundleSack(j*14-7,-8,.48)
  }
  path('M-21 -17H20L16 -6H-17Z',1.8,paper);
  for(const j of [-12,11])local(j,-5,1,()=>{
   dot(0,0,6.6);dot(0,0,4.8,paper);c.rotate(moving?t*9:0);line([-5,0,5,0],1.5);line([0,-5,0,5],1.5)
  })
 });
 line([-15,-12,10,-13,24,-21],2.2,soil);
 inkBeast(15,0,.76,1,t,true,moving,false,0);
 path('M7 -24L11 -12M13 -24L17 -12',1.6,'',soil)
}
function carriage(m){
 local(m.x,m.y,1.17,()=>{c.scale(m.dir,1);wagon(clock()+acc,true,'sack',!m.held);
  local(-23,-23,.48,()=>{path('M-6 -19H5L10 0H-8Z',2,paper);dot(0,-24,7);line([3,-16,18,-12,57,-6],2,soil)})
 })
}
function courier(z,x,y,dir){
 const t=clock()+acc;
 local(x,y,.94,()=>{
  c.scale(dir,1);inkBeast(0,0,.88,1,t,true,true,true);
  local(0,-27-Math.abs(sin(t*13))*2,.84,()=>{
   path('M-4 -18L-21 -10L-12 -10L-22 -5L-3 -5Z',1.8,verm);
   path('M-7 -20L5 -21L9 -4L-8 -1ZM-8 -22Q-3 -38 7 -27L9 -20Z',2,ink);
   line([2,-24,7,-24],2,paper);line([-2,-8,8,-2,5,8,11,8],3.2);
   arm(4,-17,14,-11);line([14,-11,34,1],1.52,soil);
   path('M-12 -12H-1V-5H-12ZM-12 -12L-6 -8L-1 -12',1.25,paper)
  })
 })
}
function plough(t,work){
 const q=work?S(.9,2.6):0,x=43+12*q;
 inkBeast(x,0,.76,1,t,true,!work||q<.98,false,0);
 line([x-6,-22,x-2,-13,12,-11,3,-17],1.8,soil);
 line([8,-15,17+q*6,-1,12+q*6,-1],2.4,soil);
 if(work)line([12,1,16+q*7,-1],2.7,soil)
}
function cargo(k,x,y){
 if(k==='timber')logPiece(x,y,.08);
 if(k==='stone')rag(x,y+5,.91);
 if(k==='hunt')quarryAnimal(x,y,0,0,1.5);
 if(k==='wheat')cropBundle(x-5,y+6,.88,.45,1,1);
 if(k==='salt')bundleSack(x,y+7,.54)
}
function returnLoad(p,a,t,h){
 // A short breather after lowering the load.
 if(p.phase===3&&a.kind!=='hunt'&&a.kind!=='catch'&&t-a.unload>.55){
  const r=smooth(.55,.82,t-a.unload);
  if(h?.role==='load')local(4,0,1,()=>wagon(t,false,a.kind,false));
  if(h?.role==='field')plough(t,true);
  if(a.kind!=='sow')cargo(a.kind,h?-57:24,-4);
  actor(0,1,.68-.65*r,3*(1-r),0,[6,-12,14-10*r,-8-21*r]);
  if(r>.75){dot(12,-28,1,soil);line([11,-29,14,-32],1.1,soil)}
  return
 }
 const walk=p.phase===2?t:0,k=a.kind,u=walk?0:smooth(0,.77,t-a.unload);
 if(k==='catch'){
  const f=sin(t*9);
  actor(0,1,-.07,0,t,[-9,-16,6,-14]);
  inkBeast(-53,1,.82,1,t,true,true,false,.08);
  line([-9,-17,-16,-14+f,-26,-25,-19,-28],1.74,soil);
  rope(-31,-26,6,8,-.5);return
 }
 if(k==='sow'){
  if(h)plough(t,p.phase===3);
  actor(0,1,.15,.5,walk,[7,-14,12,-16],()=>line([5,-29,16,-6,12,-4],2,soil));return
 }
 if(h){
  local(4,0,1,()=>wagon(t,u<.6,k,!!walk));
  if(u>.6)cargo(k,-57,-4);
  local(-9,6,.87,()=>actor(0,1,.16+.17*u,0,walk,[5,-17,10,-13]));return
 }
 const lean=.12+.64*u,px=k==='timber'?4:14,py=k==='stone'?-16:k==='timber'?-18:-16;
 const cut=k==='hunt'&&u>=.95;
 actor(0,1,lean,3*u,walk,[px-5+9*u,py+2+9*u,px+5+6*u,py+10*u],up=>{
  if(!cut)cargo(k,px+(21-px)*u,py+(Math.abs(py)-5)*u-up);
  else{
   path('M11 -2L16 -11L21 -9L26 -14L31 -6L26 -2L19 -4Z',1.4,paper,soil);
   for(let i=0;i<3;i++)dot(37+i*4,-3-i%2*4,3,verm);
   const dy=sin(t*19)*4;line([10,-11,22,-9+dy],2);path('M22 -12L31 -10L22 -7Z',1.45,ink)
  }
 })
}
function draw(p){
 const a=p.outwork,k=a.kind,h=mountFor(s,p),t=s.t+acc;
 who=p;
 if(p.phase===0&&!h&&k!=='catch'&&k!=='train')return false;
 local(p.x,p.y,1,()=>{
  c.scale((p.phase===1?a.dir:p.dir||1)*(1-(p.turn||0)),1);
  if(p.phase===0){
   if(h?.role==='field')plough(t,false);
   if(h?.role==='load')wagon(t,false,k,true);
   if(k==='catch'||k==='train')rope(-11,-13,8,9,.1*sin(t*11));
   actor(0,1,.07,0,t,[8,-16,-9,-12]);return
  }
  if(p.phase===3&&k==='catch'||p.phase===1&&k==='train'){
   T=.91+4.77*limit((t-(a.unload??a.at))/5.6,0,1);schooling(t);return
  }
  if(p.phase>=2)return returnLoad(p,a,t,h);
  T=.91+4.74*limit((t-a.at)/a.span,0,1);
  if(k==='hunt')return stalkGame(a.hit);
  if(k==='catch')return netHorse(t,a);
  if(h?.role==='load')local(-67,0,.94,()=>wagon(t,false,k,false));
  if(h?.role==='field')plough(t,true);
  if(k==='sow'||k==='salt')c.translate(25,0);
  if(k==='wheat')c.translate(22,0);
  if(k==='timber'||k==='stone')c.translate(30,0);
  if(k==='sow')sow();else if(k==='wheat')harvest();else if(k==='salt')salt();else hardWork(k==='timber')
 });return true
}
function traces(d,layer,visible,t){
 const b=s.stud;if(!b)return;
 for(const m of b.marks){
  if(!visible(m.x,m.y,75,45))continue;
  layer(m.y-1,()=>local(m.x,m.y,1,()=>fade((m.end-t)*.55,()=>{
   c.scale(m.d,1);c.translate(26,0);
   if(m.k==='timber')path('M-1 0L1 -9L5 -7L9 -10L11 0Z',1.7,paper);
   if(m.k==='stone')path('M12 0L15 -7L6 -14L13 -22L32 -18L44 -4L38 1ZM13 -22L21 -14L16 -8M21 -14L40 -8',1.4,paper);
   if(m.k==='wheat')for(let j=-5;j<=5;j++)line([j*2,0,j*2-.5,-4],1.34,soil);
   if(m.k==='sow')for(let i=0;i<8;i++){
    line([i*3,-i*.55,i*3+2,-i*.55-.5],2,soil);
    if(m.end-t<12)line([i*3,-i*.55,i*3-2,-i*.55-3],1.42,leaf)
   }
  })))
 }
 if(s.b.barn&&!s.damage?.barn?.out&&visible(...d.barn,110,90)){
  for(const {key,x,y} of barnPiles(d))layer(y+1,()=>{
   if(key==='grain')for(let j=0;j<Math.min(4,Math.ceil(s.food/24));j++)
    bundleSack(x-7+j%2*14+(j<2?2:-1),y+(j<2?-7:0),.32);
   if(key==='wood')for(let j=0;j<Math.min(4,Math.ceil(s.wood/14));j++)local(x,y-4*j,.51,()=>logPiece(0,0));
   if(key==='stone')for(let j=0;j<Math.min(3,Math.ceil(s.stone/16));j++)rag(x-8+8*j,y,.48)
  })
 }
 if(d.i===2&&!sealed(s)&&!s.people.some(p=>p.job===14&&p.outwork?.kind==='catch'&&p.phase===1)){
  const [x,y]=wallPose(d,...wildPoint(d),101,170,55,32);
  if(t>=(b.next??0)-12||s.people.some(p=>p.job===14&&p.outwork?.kind==='catch'&&p.phase===0))
   onStreet(layer,"wildA",x-58,y,()=>youngHorse(x-58,y,.83,1,t,false,.39+.39*sin(t*1.6)),{left:41,right:41,priority:1});
  onStreet(layer,"wildB",x+126+sin(t)*8,y+28,()=>youngHorse(x+126+sin(t)*8,y+28,.67,1,t+2,true,.12),{left:33,right:33,priority:1})
 }
 if(!b.pair&&!b.young.length&&!b.sick.length)return;
 const {slots}=herdSlots(d,t);
 if(b.pair&&slots.has(b.pair)){
  for(const [j,id] of [b.pair,b.pair.dam].entries()){
   const [x,y]=slots.get(id),dir=j?-1:1,u=x+10+dir*14*smooth(0,3,t-b.pair.at);
   onStreet(layer,id,u,y,()=>inkBeast(u,y,.76,dir,t,true,t-b.pair.at<3,false,.4),{left:39,right:39,priority:0})
  }
 }
 for(const [j,f] of b.young.entries()){
  if(!slots.has(f))continue;
  const years=(t-f.birth)/96,z=.32+.34*limit(years,0,1),u=t+j*4,step=cos(u*.8);
  const [x,yy]=slots.get(f),xx=x+10+9*sin(u*.8);
  const dam=b.adults.find(h=>h.id===f.mother&&!h.role);
  if(dam&&slots.has(dam)){
   const [a,b]=slots.get(dam);
   onStreet(layer,dam,a+10,b,()=>youngHorse(a+10,b,.73,Math.sign(x-a)||1,t,false,.48+.31*sin(t*1.8)),{left:35,right:35,priority:0})
  }
  onStreet(layer,f,xx,yy,()=>local(xx,yy,1,()=>{
   const stand=smooth(0,3,t-f.birth);
   c.rotate((1-stand)*-.84);youngHorse(0,0,z,step>0?1:-1,t,stand>.95&&Math.abs(step)>.28,.57*(1-Math.abs(step)))
  }),{left:49*z,right:49*z,priority:0})
 }
 for(const f of b.sick){
  if(!slots.has(f))continue;
  const [x,y]=slots.get(f),a=x+10;
  onStreet(layer,f,a,y,()=>{
   youngHorse(a,y,.62,-1,t,false,.85);
   line([a-5,y-18,a+5,y-12],4,paper);line([a-6,y-18,a+5,y-12],1.15,verm);
   path('M'+(a-43)+' '+(y-7)+'h17l-2 7h-13Z',1.25,paper)
  },{left:42,right:31,priority:0})
 }
}
const titles={catch:'야생마 포획',train:'망아지 조련',salt:'소금 생산',timber:'벌목',stone:'채석',sow:'파종',wheat:'밀 수확',hunt:'사냥'};
function duty(p){
 if(p.outwork?.kind==='mason')return sectionName(p.outwork.lot)+' · '+masonSteps[p.outwork.action][0];
 if(p.job===4&&p.outwork?.kind==='house')return handTask(p);
 if(p.job===4&&dwellingKey(p.task)&&s.build?.key===p.task)return buildingSteps[houseStep(s.build)];
 if(p.job===4)return p.phase===1&&s.build?.timber?'판재 켜기':'건축';
 const a=p.outwork,k=a.kind,h=mountFor(s,p);
 if(k==='catch')return ['야생마 찾기','올가미 던지기','목장으로 인도','말 길들이기'][p.phase];
 if(k==='train')return p.phase?'첫 탑승 훈련':'목장 가는 길';
 if(k==='hunt')return ['발자국 추적','활 사냥','사냥감 운반','고기와 가죽 분리'][p.phase];
 const detail=p.phase===3?'정리 중':p.phase===2?(k==='sow'?'귀환':'운반 중'):titles[k];
 return detail+(h?' · '+ponyRole[h.role]:'')
}
function panel(){
 const b=s.stud,at=s.t,adults=b.adults,workers=s.people.filter(p=>(p.job===4||p.outwork&&p.job===p.outwork.job)&&!p.rescue&&!p.mission);
 let html=wide('pasture','목장 가까이 보기')+'<h3>주민 따라보기</h3>';
 html+=workers.map(p=>row(esc(p.name),duty(p)+'　›','trail'+p.id)).join('')||'<p>지금은 야외에서 일하는 주민이 없어요.</p>';
 html+='<h3>마구간</h3>'+row('조련된 말 '+adults.length+'마리','휴식 '+adults.filter(h=>!h.role).length+' · 일하는 중 '+adults.filter(h=>h.role).length);
 html+=row('망아지 '+b.young.length+'마리','회복 중 '+b.sick.length+'마리');
 if(b.pair)html+=row('새끼를 밴 암말','출산까지 약 '+Math.ceil((b.pair.due-at)/8)+'개월');
 for(const h of b.young)html+=row('망아지 · '+Math.floor((at-h.birth)/8)+'개월',at-h.birth>=96?'조련 대기':'성장 중');
 for(const h of adults)html+=row((h.mare?'암말':'수말')+' · '+Math.floor((at-h.birth)/96)+'세',(kin(s,h.owner55)?esc(kin(s,h.owner55).name)+' 소유 · ':'')+(ponyRole[h.role]||'방목 중'));
 for(const r of world.roads)if(r.war?.a===s.i&&r.war.charger)html+=row('군마 · 원정 중',villages[r.war.b]+' 방면');
 html+='<small>브린웰에서 야생마를 잡아요. 두 살 이상인 암수 한 쌍이 있으면 번식하고, 한 살이 된 망아지는 조련을 받아요. 겨울과 포위 중에는 사료가 필요해요.</small>';
 if(s.build?.timber)html+=row('공사장 목재 '+s.build.timber,'판재 가공 중 '+s.build.boards);
 html+='<h3>누적 기록</h3>'+row('가공한 목재 '+(b.boards||0),'제분한 밀 '+(b.flour||0))+row('출생 '+b.born+'마리','조련 '+b.trained+'마리')+row('사냥 성공 '+b.game+'회','빗나감 '+b.miss+'회')+row('농경마 밭갈이 '+b.plough+'회','짐수레 운반 '+b.freight+'회');
 for(const z of world.politics.agents)if(z.horse&&z.a===s.i&&at<z.arrive)html+=row('역마 · '+esc(z.name),'밀사 따라보기　›','relay'+z.id);
 for(const r of world.roads)if(r.trip?.horse&&r.trip.a===s.i)html+=row('운송마 · '+items[r.trip.g],'교역로 따라보기　›','wagon'+r.id);
 return html+wide('home','마을로 돌아가기')
}
function builder(p){who=p;builderInk(p,actor,flecks)}
function mason(p){
 who=p;const a=p.outwork;
 if(p.phase===1&&a.action==='quarry'){T=.91+4.74*limit((s.t+acc-a.at)/a.span,0,1);return local(p.x,p.y,1,()=>{c.scale(a.dir,1);c.translate(30,0);hardWork(false)})}
 if(p.phase===1&&a.action==='saw')return saw({...p,dir:a.dir});
 drawMason(p,actor,wagon,rag,flecks)
}
return {draw,traces,duty,panel,carriage,courier,saw,mason,builder}
})();
