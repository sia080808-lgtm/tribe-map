// Positions are shared with the small map. All distances are measured from
// the same gate, even during night sorties and the final withdrawal.
function lineOfBattle(z,t){
 const f=z.field,age=t-f.start,charge=t-f.advance;
 const out=f.sortie?t-f.sortie:-1;
 const sortie=smooth(0,4,out)-smooth(5,9,out);
 const raise=f.camp?smooth(6,14,age):0;
 const assault=smooth(0,10,charge),end=t-z.end;
 const retreat=smooth(0,4,end);
 const strike=f.strikes.find(q=>q>=t-1.5);
 const impact=t-(strike??-100);
 const fallen=f.breach&&t>=f.breach;
 const melee=charge>=9.7&&end<0;
 const arch=age>11&&charge<8&&end<0;
 let line=age<0?'원정대가 들판으로 향해요.':age<7?'들판을 가로질러 다가와요.':
  f.camp&&age<14?'병사들이 천막을 세워요.':f.short?'군량이 모자라 공격이 약해졌어요.':f.camp?'포위를 풀지 않고 보초를 세워요.':'대열을 가다듬어요.';
 if(f.engine==='light'&&age>=7)line=z.plan?.a==='ruse'?'수레 뒤에 몸을 숨겨요.':'기회를 기다리는 기습대예요.';
 if(arch&&f.engine==='stone'&&age>15)line=f.hits===f.strikes.length?'마지막 돌을 쐈어요. 돌격을 준비해요.':'투석기에 돌을 싣고 줄을 당겨요.';
 if(out>=0&&out<9)line=out<4.5?'수비대가 밤을 틈타 적진으로 달려요.':f.repulsed?'보급품을 부수고 돌아와요.':'보초에게 들켜 성으로 물러나요.';
 if(charge>=0)line=melee?fallen?'무너진 틈을 놓고 맞붙었어요.':f.wall?'성 입구에서 맞붙었어요.':'들판에서 맞붙었어요.':fallen?'무너진 곳으로 달려요.':'병사들이 일제히 달려요.';
 if(impact>=-1.65&&impact<=1.4)line=f.engine==='stone'?'투석기가 쏜 돌이 날아가요.':'공성추로 문을 두드려요.';
 if(impact>=0&&impact<=1.4)line=f.engine==='stone'?'돌이 벽에 부딪혀요.':'성문이 흔들려요.';
 if(fallen&&t-f.breach<3)line=f.engine==='stone'?'벽이 무너져 길이 열렸어요.':'성문이 부서졌어요.';
 if(end>=0)line=z.held?'수비대가 막아냈어요. 적이 물러나요.':'공격대가 마을로 들어가요.';
 return {age,charge,out,sortie,raise,assault,retreat,impact,fallen,melee,arch,line}
}
function formation(z,t,b,j){
 const f=z.field,n=z.n;
 const row=j%2,lane=Math.floor(j/2),rear=j>=Math.max(2,n-2);
 const gate=f.wall?f.engine==='ram'?354:274:435;
 const rally=617+lane*60+row*26;
 const travel=smooth(j*.44,6.8+j*.46,b.age);
 const approach=f.start<=z.at?1:smooth(z.at,f.start,t),lead=982-115*approach+j*37;
 const wait=z.plan?.a==='ruse'?tween(974,509,smooth(0,9,b.age))+j*7:tween(lead,rally,travel);
 const rush=smooth(j*.35,9.65+j*.35,b.charge);
 let x=tween(wait,gate+lane*48+row*6,rush);
 if(z.plan?.a==='feint'&&row)x-=72*Math.sin(Math.PI*rush);
 const stand=gate-46;
 const walkOut=smooth(1,7,b.age);
 let homeX=tween(f.wall?169:105,stand,walkOut)+b.sortie*(603-stand);
 if(b.retreat){
  homeX=tween(homeX,z.held?stand+65:24,b.retreat);
  x=tween(x,z.held?1050+j*26:85+lane*48,b.retreat)
 }
 const y=tween(169+approach*44+row*19,268+row*43-lane*2,travel);
 return {x,y,homeX,scale:.6+.18*approach+.22*travel,travel,rush,rear,going:travel<1||rush>0&&rush<1||b.retreat>0,engaged:lane===0&&(b.melee||b.out>=3.65&&b.out<5)}
}
function fieldSoldier(i,dark,t,j,walking,fighting,back=false,ranged=false,ride=false,heavy=false){
 const coat=dark?ink:paper,trim=dark?paper:ink;
 const kind=companies[i][3],beat=exchangeBeat(t,j),swing=dark===!!(Math.floor(t*.82+j*.367)%2);
 const gait=t*(walking?10:3)+j*1.71,step=walking?sin(gait):0;
 const draw=swing?beat.thrust:beat.recoil;
 if(ride)inkBeast(0,0,.92,dark!==back?-1:1,t,true,walking,true);
 local(0,ride?-23:0,1,()=>{
  if(dark!==back)c.scale(-1,1);
  if(!ride)for(const d of [-1,1]){
   const x=d*(4+step*5),y=walking?Math.min(0,cos(gait)*d*4):0;
   line([d*3,-10,d*4+step*d*3,-5+y,x,y,x+3,y],2.55)
  }
  c.translate(fighting?(swing?draw*6-beat.draw*3:-draw*4):0,-Math.abs(step)*(ride?3:2)+.55*sin(t*2+j));
  c.rotate(fighting?(swing?.2:-.15)*draw:.04*step);
  if(kind==='bow'||kind==='short')path('M-7 -27L-17 -8L-4 -9Z',1.75,coat);
  path('M-8 -28L7 -27L10 -8L-9 -7Z',2.35,coat);helm(i,coat,trim);
  if(heavy||i===6||i===1)path('M-10 -24Q0 -18 9 -24M-8 -16L0 -13L8 -16',1.45,'',trim);
  else line([-6,-15,7,-15],1.5,trim);
  if(ranged){
   const pull=smooth(.05,.54,beat.f)-smooth(.54,.61,beat.f);
   line([3,-22,16,-24,19,-26],2.4);
   if(kind==='cross')path('M4 -20L31 -28M21 -33Q31 -26 25 -20',2.3);
   else{
    const h=kind==='short'?13:20;
    path('M13 '+(-26-h)+'Q32 -26 17 '+(-26+h),2.2);
    line([13,-26-h,13-12*pull,-25,17,-26+h],1.3);
    line([-4,-21,4,-18,13-12*pull,-25],2.1);
    if(beat.f<.56)line([13-12*pull,-25,32-12*pull,-30],1.8)
   }
   return
  }
  line([4,-22,10,-16,14,-20],2.3);
  local(14,-20,1,()=>{
   c.rotate(fighting?(swing?-1*beat.draw+1.24*draw:.29*draw):walking?.3+step*.1:.08);
   if(kind==='hammer'||kind==='axe'){
    line([-2,6,4,-21],2.65);
    path(kind==='axe'?'M1 -23L14 -25Q17 -18 12 -13L0 -18Z':'M-4 -24L12 -20L11 -14L-5 -18Z',1.8,ink)
   }else if(kind==='pike'||kind==='horse'){
    c.rotate(ride?.73:0);line([-3,14,4,-33],2.3);path('M1 -31L6 -42L7 -30Z',1.3,ink)
   }else path('M-2 3L4 -19L7 -24L8 -17L2 3ZM-5 -3L7 -1',1.95,paper)
  });
  shield(i,-6,-16,i===6?.66:.53,dark)
 })
}
function siegeWheel(x,y,r,angle){
 local(x,y,r/10,()=>{
  dot(0,0,11);dot(0,0,8.5,paper);c.rotate(angle);
  for(let j=0;j<4;j++){c.rotate(Math.PI/4);line([-9,0,9,0],1.45)}
  dot(0,0,2.4)
 })
}
function throwingArm(t,b){
 const a=b.impact,release=smooth(-2.02,-1.62,a)-smooth(.08,1.45,a);
 const angle=.38-release*2.6;
 path('M-55 -13H52V-22H-55ZM-37 -22L-5 -82H4L35 -22H24L0 -68L-26 -22Z',2.5,paper);
 line([-32,-26,18,-43,29,-24,-15,-44,-29,-23],1.75);
 local(0,-78,1,()=>{
  c.rotate(angle);
  path('M-26 -3H70L72 2L-25 4Z',2.2,paper);
  local(-21,0,1,()=>{c.rotate(-angle);path('M0 0L-10 15H10ZM-12 15H12L9 33H-10Z',2,paper);line([-9,21,10,21],1.6)});
  if(a< -1.62||a>1.05)dot(68,0,7);
  dot(0,0,5);dot(0,0,2,paper)
 });
 for(const x of [-37,34])siegeWheel(x,-12,11,b.age<9?b.age*3:27)
}
function batteringRam(b){
 const angle=b.charge<5?0:(b.charge-6)*Math.PI*2/1.65;
 const x=-13*cos(angle);
 path('M-40 -12H42L35 -54H-29ZM-49 -53L-36 -72H39L50 -53Z',2.25,paper);
 for(let i=-34;i<40;i+=12)line([i,-55,i+7,-69],1.3);
 for(const d of [-1,1]){
  line([d*21,-53,d*21+x,-33],2);siegeWheel(d*30,-10,10,(1-smooth(-1,6,b.charge))*15)
 }
 local(x,-30,1,()=>path('M-61 -6H46V6H-61ZM-62 -8H-51V8H-62Z',2.5,paper))
}
function fieldGate(z,t,b){
 const f=z.field;
 if(!f.wall){
  house(61,268,1.5);house(144,248,1.18,'barn');standard(z.b,183,240,1.32,t);return
 }
 if(f.wall===2){
  keep(83,259,1.37);
  standard(z.b,80,76,1.24,t);
  path('M119 269L119 149H133V161H147V149H163V160H181V149H201L211 269Z',2.5,paper);
  for(const x of [137,164,188])line([x,177,x,188],4);
  line([121,168,201,169],1.7);line([122,247,203,244],1.85)
 }else{
  house(60,251,1.62,'book');
  for(let x=14;x<197;x+=12)local(x,270,1,()=>path('M-6 0V-74L-1 -84L5 -75L6 0Z',2,paper));
  for(let y of [207,251])line([8,y,191,y+1],4);
  standard(z.b,111,189,1.45,t)
 }
 if(b.fallen){
  path('M150 270V236L158 230L165 243L179 239L188 254L202 248L212 269Z',2,paper);
  for(let j=0;j<8;j++)local(162+j*8,267-4*(j%3),1,()=>{c.rotate(sin(j)*.5);path('M-7 0V-8H6L8 1Z',1.8,paper)})
 }else{
  const shake=b.impact>=0?4*sin(b.impact*28)*Math.exp(-4*b.impact):0;
  local(178+shake,270,1,()=>{
   path('M-26 0V-48Q-5 -86 18 -48L21 0Z',2.6,ink);
   for(let i=-17;i<20;i+=9)line([i,-45,i+1,-4],1.6,paper);
   line([-22,-14,17,-14],2,paper);line([-22,-38,16,-38],2,paper)
  });
  if(f.hits)line([202,180,189,190,196,194,181,203,187,210],2.6)
 }
}
function fieldSky(z,t){
 const old=seed;seed=143+z.b;
 c.save();c.globalAlpha=.4;
 for(const [x,y,r] of [[314,174,.59],[405,167,.85],[507,177,.55],[818,149,.61],[915,155,.91]])hill(x,y,r);
 for(const a of [248,300,490,564,743,860,960])for(let j=0;j<3;j++)pine(a+fr()*52,180+fr()*20,.43+fr()*.5);
 c.restore();seed=old;
 path('M-30 214Q128 177 283 199T644 195Q790 169 1040 193',1.6,'','#93816a');
 for(let i=0;i<13;i++){
  const x=252+(i*193)%715,y=203+(i*51)%117;
  tuft(x,y,.56+i%3*.17)
 }
 line([-22,276,69,271,192,272,290,265,397,266,492,260,653,266,807,257,1030,263],1.9);
 line([186,309,378,308,581,301,782,304,1035,297],1.32,'#897963');
 for(const x of [45,93,760,922,979])tuft(x,319+7*sin(x),1.05)
}
function missile(x,y,u,v,k,h,r){
 const px=tween(x,u,k),py=tween(y,v,k)-4*h*k*(1-k);
 if(r){dot(px,py,r);return}
 local(px,py,1,()=>{
  c.rotate(Math.atan2(v-y-4*h*(1-2*k),u-x));
  line([-17,0,6,0],1.95);path('M9 0L3 -3V3Z',1,ink)
 })
}
function siegePanorama(z,t){
 const f=z.field,b=lineOfBattle(z,t);
 fieldSky(z,t);fieldGate(z,t,b);
 if(b.raise){
  for(const [j,x] of [925,842,751].entries())if(b.age>6+j*1.7)local(x,208+j*14,1.27-j*.08,()=>inkTent(0,0,limit((b.age-6-j*1.7)/6,0,1)));
  local(893,175,b.raise,()=>standard(z.a,0,0,1.49,t,true));
  if(b.age<15){
   const k=smooth(7,14,b.age);
   local(882-96*k,240,.85,()=>{
    c.rotate(-.34+.3*sin(t*5));fieldSoldier(z.a,true,t,2,true,false);
    line([-12,-21,-29,-14+7*sin(t*5)],2.8)
   })
  }
  if(b.raise>.8){
   const fire=832;
   line([fire-12,251,fire+10,245],4);line([fire+11,250,fire-10,245],3);
   smallFlame(fire,244,.66,t);
   local(892+sin(t*.69)*36,258,.94,()=>fieldSoldier(z.a,true,t,1,true,false,cos(t*.69)>0))
  }
 }
 if(f.engine==='stone'){
  const x=tween(1108,534,smooth(.5,9,b.age));
  local(x,253,1,()=>throwingArm(t,b));
  if(b.impact>=-1.62&&b.impact<0)missile(x-41,121,195,194,1+b.impact/1.62,99,7);
  if(b.age>6)local(x-73,254,.91,()=>{
   const pull=smooth(-3.1,-2,b.impact)-smooth(-2,-1.4,b.impact);
   c.globalAlpha=smooth(6,8,b.age);c.rotate(.18-.47*pull);fieldSoldier(z.a,true,t,1,false,false,true);
   line([6,-22,18,-16,29,-24],2.3);
   line([29,-24,49,-32+pull*8],1.65)
  })
 }
 if(f.engine==='ram')local(tween(1080,660,smooth(1,9,b.age))-387*smooth(-1,6,b.charge),271,1,()=>batteringRam(b));
 if(b.impact>=0&&b.impact<.99)for(let j=0;j<10;j++){
  const k=b.impact;
  local(198+sin(j*7)*65*k,Math.min(271,(f.engine==='stone'?189:241)+146*k*k-75*k*Math.abs(cos(j))),1,()=>{
   c.rotate(j+k*7);path('M-4 -3L2 -6L5 1L-1 4Z',1.8,paper)
  })
 }
 const archer=f.wall&&!b.fallen;
 const ax=archer?154:83,ay=archer?f.wall===2?151:188:282;
 const descend=b.fallen?smooth(0,2,t-f.breach):0;
 local(ax-48*descend,tween(ay,279,descend),.98,()=>fieldSoldier(z.b,false,t,0,descend>0&&descend<1,false,false,true));
 if(b.arch){
  const k=((t*.82)%1-.56+1)%1;
  missile(ax+23-48*descend,tween(ay,279,descend)-26,649,257,k,58,0);
  if([3,4,5].includes(z.a))missile(615,235,ax,ay-12,k,73,0)
 }
 if(z.plan?.a==='ruse'&&b.retreat===0)local(tween(974,509,smooth(0,9,b.age)),275,1,()=>hayWagon(-1,t*22));
 for(const row of [0,1]){
  for(let j=z.n-1;j>=0;j--){
   if(j%2!==row)continue;
   const p=formation(z,t,b,j);
   const armed=[3,4,5].includes(z.a)&&b.arch&&!p.going&&!p.engaged;
   if(j<2){
    local(p.homeX,268+row*43,1.07,()=>fieldSoldier(z.b,false,t,j,b.age<7||b.sortie>0||!!b.retreat,p.engaged,b.out>4.9&&b.out<9||b.retreat&&!z.held));
    if(p.engaged)sparks((p.x+p.homeX)/2,p.y-32,t,j)
   }
   if(z.plan?.a==='ruse'&&b.charge<j*.35)continue;
   local(p.x,p.y,1.08*p.scale,()=>fieldSoldier(z.a,true,t,j,p.going,p.engaged,b.retreat&&z.held,armed,f.warhorse&&j===0,f.heavy))
  }
 }
 return b
}
// At estate scale, compress the field along the outward normal. The open
// ground in the full view always has defenders on the left.
function frontier(d,z,layer,visible){
 const t=clock()+acc,b=lineOfBattle(z,t),f=z.field;
 const L=dist(d.gate,d.exit),orient=d.out[0]||d.out[1];
 const point=(x,y)=>{
  const u=x<200?(x-200)*.42:(x-200)*(L-12)/800;
  let side=(y-282)*(d.out[0]?.91:1.37);
  if(d.i===0)side*=.25+.75*smooth(0,70,Math.abs(u-125));
  if(d.i===5)side*=.46;
  return front(d,u,side)
 };
 function addUnit(x,y,scale,draw){
  const [u,v]=point(x,y);
  if(!visible(u,v,96,116))return;
  layer(v+1,()=>local(u,v,scale,()=>{if(orient<0)c.scale(-1,1);draw()}))
 }
 if(b.raise){
  for(const [i,x] of [876,704].entries())addUnit(x,198,.98,()=>inkTent(0,0,b.raise));
  addUnit(803,216,.63,()=>smallFlame(0,0,1,t))
 }
 if(f.engine==='stone'){
  const x=tween(1108,534,smooth(.5,9,b.age));
  addUnit(x,227,.69,()=>throwingArm(t,b));
  if(b.impact>=-1.62&&b.impact<0)layer(1200,()=>{
   const A=point(x,227),B=point(195,264);
   missile(A[0]-27*orient,A[1]-75,B[0],B[1]-26,1+b.impact/1.62,85,5)
  })
 }
 if(f.engine==='ram')addUnit(tween(1080,660,smooth(1,9,b.age))-387*smooth(-1,6,b.charge),281,.61,()=>batteringRam(b));
 if(b.arch){
  const A=point(175,241),B=point(651,265);
  layer(1200,()=>missile(A[0],A[1]-38,B[0],B[1]-6,(t*.82+.44)%1,58,0))
 }
 const ruse=z.plan?.a==='ruse';
 if(ruse&&b.retreat===0)addUnit(tween(974,509,smooth(0,9,b.age)),276,.81,()=>hayWagon(-1,t*22));
 for(let j=0;j<Math.min(z.n,d.out[0]?6:4);j++){
  const p=formation(z,t,b,j),k=Math.floor(j/2),y=p.y+((j%2)*2-1)*k*10;
  if(j<2)addUnit(p.homeX,268+43*(j%2),.96,()=>fieldSoldier(z.b,false,t,j,b.age<7||b.sortie>0||!!b.retreat,p.engaged,b.out>4.9&&b.out<9||b.retreat&&!z.held));
  if(ruse&&b.charge<j*.35)continue;
  addUnit(p.x+k*29,y,.95,()=>fieldSoldier(z.a,true,t,j,p.going,p.engaged,b.retreat&&z.held,[3,4,5].includes(z.a)&&b.arch&&!p.going,f.warhorse&&j===0,f.heavy))
 }
}
let fieldWatch=null;
function openField(z){
 if(!z?.field)return;
 covertWatch=null;focus=-1;
 stopDirector();panelName='';$('pane').hidden=true;main.classList.remove('reading');trans=null;
 const demo=!!z.demo;
 fieldWatch={z,demo,t:0,paused:false,speed:1};
 $('fieldView').hidden=false;$('hud').hidden=true;
 $('fieldL').textContent=villages[z.b]+'  ·  수비';
 $('fieldR').textContent=villages[z.a]+'  ·  공격';
 $('fieldStep').hidden=!demo;
 drawField()
}
function sampleSiege(){
 const z={a:1,b:6,n:6,at:0,reach:6,arrive:12,demo:true,held:false,plan:{a:'storm'}};
 z.field=expedition(z,{wall:2,engine:'stone',heavy:true},96);
 z.end=z.field.end;openField(z)
}
function leaveField(){
 fieldWatch=null;$('fieldView').hidden=true;$('hud').hidden=bare;director.last=performance.now();hud();render()
}
function fieldCommand(k){
 const a=fieldWatch;
 if(k==='fieldExit')return leaveField();
 if(k==='fieldStep'&&a.demo)a.t=[8,20,28,40,55,63,73,80,0].find(q=>q>a.t+.04)||0;
 if(k==='fieldRate'){if(a.demo)a.speed=a.speed===1?3:1;else speed=speed===1?3:speed===3?8:1}
 if(k==='fieldPause'){if(a.demo)a.paused=!a.paused;else{paused=!paused;save()}}
 drawField()
}
function drawField(dt=0){
 const a=fieldWatch,z=a.z,f=z.field;
 if(a.demo&&!a.paused&&!document.hidden)a.t=(a.t+dt*a.speed)%(z.end+5);
 const t=a.demo?a.t:clock()+acc;
 if(a.demo){
  f.hits=f.strikes.filter(x=>t>=x).length;f.breach=f.hits>=4?f.strikes[3]:0;
  f.repulsed=true
 }else if(!world.roads.some(r=>r.war===z)){
  if(!z.resolved||t>=z.end+4.5)return leaveField()
 }
 const cv=$('fieldCanvas'),W=cv.clientWidth,H=cv.clientHeight;
 if(!W||!H)return;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)
 }
 const old=c;c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
 c.lineCap=c.lineJoin='round';c.fillStyle=paper;c.fillRect(0,0,W,H);
 const scale=Math.min(W/1000,H/351);
 c.save();c.translate((W-1000*scale)/2,(H-351*scale)/2);c.scale(scale,scale);
 const state=siegePanorama(z,t);c.restore();
 // Invert the ink on the same moving twilight edge as the estate.
 const shade=darkness(t);
 if(shade>.01){
  c.save();
  const x=(1.32*shade-.16)*W;
  for(const [op,rgb] of [['difference','255,255,255'],['screen','33,54,81']]){
   const g=c.createLinearGradient(x-.16*W,0,x+.16*W,0);
   g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(1,'rgba('+rgb+',0)');
   c.globalCompositeOperation=op;c.fillStyle=g;c.fillRect(0,0,W,H)
  }
  c.restore();
  if(state.raise>.8){
   c.save();c.translate(W/2,H/2);c.scale(scale,scale);
   c.globalAlpha=shade;smallFlame(332,68,.66,t);candle(332,61,41+sin(t*4)*4);c.restore()
  }
 }
 c=old;main.classList.toggle('moonlit',shade>.58);
 roomText($('fieldDay'),(a.demo?'미리 보기　':'')+hourName(t)+' · '+(t<f.start?'진군':t>=z.end?'결말':f.camp?'포위 '+(1+Math.floor((t-f.start)/dayLength))+'일째':'전투'));
 roomText($('fieldText'),state.line);
 roomText($('fieldRate'),(a.demo?a.speed:speed)+'×');
 const pause=a.demo?a.paused:paused;
 if($('fieldPause').dataset.on!==String(pause)){
  $('fieldPause').dataset.on=String(pause);$('fieldPause').innerHTML=ic(pause?'play':'pause')
 }
}
function wireField(){
 main.insertAdjacentHTML('beforeend','<section id="fieldView" hidden><header><b id="fieldL"></b><span id="fieldDay"></span><b id="fieldR"></b><button id="fieldExit" aria-label="전장 닫기">'+ic('close')+'</button></header><canvas id="fieldCanvas"></canvas><footer><span id="fieldText"></span><button id="fieldStep">다음 장면</button><button id="fieldRate"></button><button id="fieldPause" aria-label="전투 재생 또는 정지"></button></footer></section>')
}
