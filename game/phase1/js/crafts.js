// Pen studies of the six work stations, in 440 x 224 room coordinates.
// Bodies keep the same hats, clothes and proportions as the village map.
function workFrame(key,t){
 line([7,204,105,203,267,205,432,203],2.5);
 tradeRoom54(key,t,workshopStage54(s,key)||2)
}
function workerBody(p,x,t,dir,walk,lean=0,apron=false,z=1.68){
 indoorWalk(x,202,dir,z,t,walk,()=>{
  c.rotate(lean);dressResident(p,true);
  if(apron)path('M-6 -20L4 -21L8 -6L-7 -5ZM-6 -20L-4 -24M4 -21L2 -25',1.4,ink)
 })
}
function sleeve(x,y,X,Y,bend=7){
 const m=(x+X)/2-3,n=(y+Y)/2+bend;
 line([x,y,m,n,X,Y],5.4,ink);
 line([x,y,m,n,X,Y],1.9,paper);dot(X,Y,3)
}
function bundleSack(x,y,z=1){
 local(x,y,z,()=>{
  path('M-17 -3Q-22 -18 -7 -35L-11 -43L2 -41L10 -44L7 -35Q22 -19 16 -3Q5 2 -17 -3Z',2,paper);
  path('M-8 -34L8 -35M-5 -30L-11 -18M10 -8L13 -14M-13 -4L-9 -7',1.4)
 })
}
function dryRack(x,y){
 local(x,y,1,()=>{
  path('M-31 0V-69H30V0M-35 -24H34M-32 -3H32',2.8);
  for(const j of [-1,0,1])local(j*19,-16,.85,()=>bladeSample((s.styles.blade+(j===0?1:0))%4))
 })
}
function blacksmith(t,f){
 const {q,active,person:p}=f;
 const stage=workshopStage54(s,'forge')||2;
 if(stage>1)roomWindow(282,112,false);
 if(stage>=3)local(368,140,.82,()=>dryRack(0,0));
 path('M53 202V155H129L130 202ZM50 155H133V161H49ZM53 176H77V163M86 190H128M101 190V202',1.85,paper);
 local(91,155,1.07,()=>hearthDrawing(0,0,t,active));
 // Oak stump, anvil and quenching tub never move with the smith.
 path('M221 202L224 169H265L270 202ZM229 180L228 195M261 184L263 200M221 188L266 187',2,paper);
 path('M207 153L265 152L278 157L265 161H255Q249 165 262 171H225Q236 163 225 162Q212 162 207 153Z',1.6,ink);
 path('M307 171Q332 165 355 171L350 202H311ZM310 180H353M312 195H350M319 174L322 200M342 174L340 201',2,paper);
 if(!active)return;
 const step=smooth(1.58,2.45,q),toWater=smooth(5.5,6.35,q),back=smooth(8.3,9,q);
 const x=153+43*step+87*toWater-130*back;
 const face=q<1.82||q>=8.3?-1:1;
 const beat=limit((q-2.45)/.75,0,4),phase=beat%1;
 const strike=smooth(.43,.68,phase)-smooth(.71,1,phase);
 const dip=smooth(6.3,6.72,q)-smooth(7.12,7.62,q);
 const raise=smooth(7.45,7.82,q)-smooth(8,8.34,q);
 const hot=q<1.82,walk=q>1.58&&q<2.45||q>5.5&&q<6.35||q>=8.3;
 workerBody(p,x,t,face,walk,hot?.08:.02+.105*strike+.1*dip,true,1.88);
 if(q>=8.3){sleeve(x-3,168,x-18,177+sin(t*11)*5);return}
 const grip=x+face*24,gy=149+dip*8-raise*9-sin(step*Math.PI)*9;
 sleeve(x+face*6,168,grip,gy,6);
 local(grip,gy,1,()=>{
  c.scale(face,1);c.rotate((hot?.17:0)+dip*.52-raise*1.31);
  line([-5,-3,14,2,20,2],2.1);line([-5,3,14,-2,20,-2],2);
  const len=20+17*smooth(2.45,5.5,q)-11*dip;
  path('M16 -3L'+(16+len)+' -2L'+(22+len)+' 0L'+(16+len)+' 3H16Z',1.8,paper);
  if(raise>.2)line([15,-8,15,8],2.7)
 });
 if(q>=2.38&&q<5.55){
  const lift=smooth(2.38,2.7,q)-smooth(5.23,5.55,q);
  const a=-1.02*lift+1.47*strike,hx=x+27+3*strike,hy=149-27*lift+6*strike;
  const X=hx+24*cos(a),Y=hy+24*sin(a);
  // At contact the flat hammer face meets the bar on the anvil.
  const targetY=tween(Y,140,strike);
  sleeve(x+6,160,hx,hy,8);
  line([hx-5*cos(a),hy-5*sin(a),X,targetY],3.5);
  local(X,targetY,1,()=>{c.rotate(a*.64);path('M-6 -10H6V8H-6Z',1.5,ink)});
  if(phase>.645&&phase<.96){
   const u=(phase-.645)/.315;
   for(let j=0;j<5;j++){
    const a=-2.7+j*.59,r=8+u*(23+j%3*8);
    line([247+r*cos(a),146+r*sin(a)+9*u*u,247+(r+5)*cos(a),146+(r+5)*sin(a)+9*u*u],1.65)
   }
  }
 }else if(hot){
  const h=176+6*sin(q*8);
  path('M116 154L143 '+h+'L138 184Z',1.8,paper);
  sleeve(x+4,167,142,h)
 }
 if(dip>0){
  path('M308 174Q318 170 331 174T354 173L351 182H310Z',1.7,paper);
  for(let i=-1;i<=1;i++)local(331+10*i,165,1,()=>{
   c.globalAlpha*=dip;c.scale(1,.75+.22*sin(t*10+i));
   path('M0 0C10 -14 -9 -17 3 -34',1.7)
  })
 }
}
function cog(x,y,r,n,a){
 local(x,y,1,()=>{
  c.rotate(a);
  for(let j=0;j<n;j++){
   c.rotate(Math.PI*2/n);line([r-2,0,r+4,0],4.4)
  }
  dot(0,0,r,ink);dot(0,0,r-2.4,paper);
  for(let j=0;j<6;j++){c.rotate(Math.PI/3);line([0,0,r-2,0],2.65)}
  dot(0,0,5);dot(0,0,2,paper)
 })
}
function millRoom(t,f){
 const {q,person:p}=f,active=f.active&&!f.empty,a=active?millAngle(t):0;
 const stage=workshopStage54(s,'mill')||2;
 if(stage>1){
 roomWindow(90,132,false);
 path('M301 74V173H309V74M273 106H341M272 112H341M337 109V199',2,paper);
 cog(301,115,29,16,a);cog(254,115,14.5,8,-2*a+.24);
 if(hasMillRace54(s)){
  line([321,115,382,115],3);cog(371,117,26,12,a);
  line([336,151,401,149],2.3,'#5c7775')
 }else line([304,104,305,49,313,49,313,101],2.3);
 if(stage===3)path('M318 202V157H393V202M321 165H391M355 165V201',2);
 }else path('M250 144V114H271V119H256V144M267 114V104H275V119',2,paper);
 path('M248 144V151H258V144M178 202V152L284 151V202M187 170L191 201M276 168L275 201',2,paper);
 path('M171 143Q225 136 289 143V157Q226 163 171 158Z',2.3,paper);
 for(let i=0;i<9;i++){
  const x=179+(i*12+a*35)%108;
  line([x,145,x-3,155],1.65)
 }
 path('M184 126L204 139V141H221V137L239 126ZM181 121H241V127H181ZM203 129L212 137M221 129L216 136',1.9,paper);
 path('M190 159H210L201 171H171V168Z',1.8,paper);
 const lots=f.demo?3:Math.min(3,Math.ceil(unmilled(s)/6));
 for(let j=0;j<Math.min(2,lots);j++)bundleSack(72+j*34,202,.92);
 if(lots>2)bundleSack(370,202,1.08);
 if(f.empty){workerBody(p,131,t,1,false,.03*sin(t*3));sleeve(139,164,154,178)}
 if(active){
  const up=smooth(.1,.6,q)-smooth(1.25,1.86,q),bend=smooth(3.05,3.8,q)-smooth(5.55,6,q);
  const x=137+2*up-5*bend;
  workerBody(p,x,t,1,false,.05+.29*bend,false,1.86);
  if(q<1.86){
   const X=x+27+4*up,Y=173-61*up;
   local(X,Y,.88,()=>{c.rotate(.1+1.77*up);bundleSack(0,0)});
   sleeve(x+8,158,X,Y);sleeve(x+14,160,X+13*up,Y-15+25*up);
   if(up>.7)for(let j=0;j<12;j++)dot(210+4*sin(j*7+t),115+(t*62+3*j)%8,1.45)
  }else if(q<3.45){
   const X=165+7*sin(t*7);
   line([X,136,201,124],2.4);sleeve(x+6,166,X,136)
  }else sleeve(x+7,167,164+4*sin(t*7),177+4*cos(t*7));
  if(q>1.4&&q<4.9)for(let j=0;j<7;j++)dot(177+sin(j*3+t*7)*5,174+(t*65+j*2)%12,1.3)
 }
 if(lots)bundleSack(178,203,.65);
 if(active&&q<5)path('M166 180Q178 175 190 180L186 185H170Z',1.65,paper)
}
function writingRoom(t,f){
 const {q,person:p,active}=f;
 const shelves=workshopStage54(s,'book')||2;
 for(const x of shelves===1?[98]:[98,337])local(x,191,1,()=>{
  path('M-39 10V-102H38V10M-42 -104H41M-38 -73H38M-38 -44H38M-38 -12H38',2.2);
  for(let j=0;j<3;j++)for(let i=0;i<shelves*2;i++){
   const b=i*11-31,l=18+(i*7+j*3+chosen)%8;
   local(b,-74+j*30,1,()=>{
    c.rotate(i===5?.19:0);
    path('M-3 0V-'+l+'h8V0ZM-3 -6H4',1.35,(j+i)%5?paper:ink)
   })
  }
 });
 local(258,120,.83,()=>roomWindow(0,0,true));
 if(active)local(0,-37,1,()=>workerBody(p,176,t,1,false,.07+.06*sin(t*4),false,1.83));
 path('M148 202L151 160H273L276 202M153 170H273M165 172L186 201M262 173L239 202M144 164L155 146H267L279 164Z',2.25,paper);
 if(active)roomCandle(264,151,t);
 path('M192 160L196 142Q209 137 218 143Q227 138 242 142L246 160Q230 155 218 161Q206 156 192 160ZM218 144V160',1.7,paper);
 path('M161 157L160 151L164 148V145H171V148L175 152L174 157Z',1.4,ink);
 if(!active)return;
 const u=smooth(.45,.98,q),progress=limit((q-.98)/2.82,0,1)*3;
 for(let i=0;i<3;i++){
  const span=limit(progress-i,0,1);
  if(span)line([199,145+i*4,199+15*span,145+i*4+.65*sin(t)],1.3)
 }
 const turn=smooth(3.8,4.95,q);
 const X=tween(168,199+15*(progress%1),u)+20*turn,Y=145+Math.min(2,Math.floor(progress))*4+sin(t*19);
 sleeve(182,135,X+4,Y-9,7);
 local(X,Y,1,()=>{
  c.rotate(-.1+.13*sin(t*12));path('M0 0L15 -29Q19 -40 29 -41L22 -27L18 -26L17 -22L8 -16Z',1.6,paper);line([1,-2,22,-35],1.25)
 });
 if(turn>0&&turn<1){
  const end=23*cos(Math.PI*turn),lift=18*sin(Math.PI*turn);
  path('M218 160V143L'+(218+end)+' '+(142-lift)+'l1 17Z',1.5,paper)
 }
}
function barnRoom(t,f){
 const {q,person:p,active}=f;
 const stage=workshopStage54(s,'barn')||2;
 roomWindow(165,132,false);if(stage>1)roomWindow(272,132,false);
 if(stage>=2)path('M30 205L48 215L399 214L412 204M46 205V214M196 205V214M389 205V214',1.85);
 if(stage===3)path('M286 201V92H396V201M292 201V100H390V201M332 100V84H356V100',2);
 path('M47 202L49 107H118V202M46 150H120M309 202V106H384V202M305 155H389',2.4);
 const spots=[[68,202],[365,202],[100,202],[68,149],[365,154],[100,149],[330,154]];
 const bags=f.demo?8:Math.min(8,Math.ceil(unmilled(s)*8/foodCapacity(s)));
 const held=active&&!f.empty;
 for(const [x,y] of spots.slice(0,Math.max(0,bags-Number(held))))bundleSack(x,y,.89);
 if(!held&&bags===8)bundleSack(330,202,.86);
 if(f.empty){workerBody(p,190,t,1,false,.04*sin(t*3));sleeve(198,166,213,179+sin(t*3));return}
 if(!active)return;
 const u=smooth(1,3.5,q),v=smooth(4.4,6,q),lift=smooth(.1,.92,q)-smooth(3.55,4.38,q);
 const x=137+159*(u-v),y=201-25*lift+1.8*sin(12*t)*lift;
 const dir=q<.86||q>=4.4?-1:1;
 workerBody(p,x,t,dir,(u>0&&u<1)||(v>0&&v<1),.35*(1-lift)*(q<4.4?1:0));
 const bx=q<1?tween(114,167,smooth(.62,1,q)):q<3.5?x+30:330;
 bundleSack(bx,y,.86);
 if(q<4.4)sleeve(x-5*dir,168,bx-9*dir,y-9)
}
// Shoulder points are local to the dressed resident. Project the folded arm
// onto the counter plane, keeping both segments within a sleeve's reach.
function counterArm561(x,y,side,X,Y,unit=1){
 const len=16*unit,dx=X-x,dy=Y-y,d=Math.hypot(dx,dy),reach=Math.min(1,1.955*len/(d||1));
 const hx=x+dx*reach,hy=y+dy*reach;
 const bend=1-smooth(.52*len,1.85*len,d);
 const ex=(x+hx)*.5+(side<0?-.32:-.21)*len*bend;
 const height=a=>Math.sqrt(Math.max(0,len*len-a*a));
 const ey=Math.min(y+height(ex-x),hy+height(ex-hx));
 return {x,y,ex,ey,hx,hy,unit}
}
function counterSleeve561(a){
 const {x,y,ex,ey,hx,hy,unit:u}=a;
 c.save();c.lineJoin=c.lineCap='round';
 c.beginPath();c.moveTo(x,y);c.lineTo(tween(x,ex,.83),tween(y,ey,.83));
 c.quadraticCurveTo(ex,ey,tween(ex,hx,.17),tween(ey,hy,.17));c.lineTo(hx,hy);
 c.strokeStyle=ink;c.lineWidth=7.3*u;c.stroke();
 c.strokeStyle=paper;c.lineWidth=3.4*u;c.stroke();
 const l=Math.hypot(hx-ex,hy-ey)||1,dx=(hx-ex)/l*u,dy=(hy-ey)/l*u;
 c.beginPath();c.moveTo(hx-4*dx-2.3*dy,hy-4*dy+2.3*dx);
 c.lineTo(hx-4*dx+2.3*dy,hy-4*dy-2.3*dx);
 c.strokeStyle=ink;c.lineWidth=1.45*u;c.stroke();
 dot(hx,hy,3.3*u);c.restore()
}
// One five-second cycle. All offsets, including the return, depend on the
// same shift clock. This keeps the hands on the goods at every play speed.
function marketPose561(q){
 const u=(a,b)=>smooth(a,b,q);
 const weigh=u(0,.36)-u(1.03,1.45),take=u(1.25,2.26),fold=u(2.21,2.85);
 const knot=u(2.85,3.27),pull=u(3.21,3.56),push=u(3.58,4.28),back=u(4.3,5);
 const carry=Math.sin(Math.PI*take),nod=Math.sin(Math.PI*fold);
 const tip=.13*weigh*Math.sin(5.9*q)-.105*(u(1.27,1.78)-u(4.45,4.98));
 const x=207-3*weigh+16*take+4*fold+15*push-35*back;
 const y=170+1.7*weigh+1.5*nod+2.2*Math.sin(Math.PI*push);
 const lean=-.05-.043*weigh+.133*take+.037*nod+.047*push-.18*back;
 const sn=sin(lean),cs=cos(lean);
 function arm(side,X,Y){
  return counterArm561(x+side*10*cs+35*sn,y+side*10*sn-35*cs,side,X,Y)
 }
 const bx=239+34*push;
 const gripX=179+52*take+5*fold-5*pull+29*push;
 const gripY=tween(138+tip*30,154,take)-12*carry-11*fold-3*knot+4*pull+5*push;
 const left=arm(-1,tween(gripX,179,back),tween(gripY,138,back)-6*Math.sin(Math.PI*back));
 const right=arm(1,tween(bx-4+17*take-10*fold+7*pull-10*push,235,back),
  tween(155-10*fold-5*knot+4*pull+10*push,155,back)-2*nod);
 return {x,y,lean,left,right,bx,tip,take,fold,knot,push,back}
}
function parcel561(x,fold=1,knot=1){
 if(fold<=0)return;
 local(x,162,1,()=>{
  c.scale(1,.12+.88*fold);
  path('M-18 0L-15 -16L10 -19L17 0ZM-14 -16L1 -10L10 -19',1.85,paper);
  if(knot>0){
   line([0,-17,0,-17+17*knot],1.65);line([-16,-8,-16+30*knot,-8-knot],1.65);
   local(0,-17,knot,()=>path('M0 0Q-10 -10 -8 0H8Q10 -9 0 0',1.65))
  }
 })
}
function bazaar(t,f){
 const {person:p,active,q}=f;
 path('M45 203L47 78H392V203M52 203V84H386V203M48 130L91 84M348 84L389 128',2.65);
 canopy54(workshopStage54(s,'market')||2);
 const a=active?marketPose561(q):null;
 if(a)local(a.x,a.y,1.75,()=>{
  c.rotate(a.lean);dressResident(p,true);
  path('M-6 -20L4 -21L8 -6L-7 -5ZM-6 -20L-4 -24M4 -21L2 -25',1.4,ink)
 });
 if(merchant55(s))fairRoom55(t);
 else local(342,161,.91,()=>localTrade(0,0,chosen));
 path('M69 203V164H368V203M60 163H375V170H60ZM80 198V173M360 198V173M122 201V171M315 171V203',2,paper);
 local(87,161,.69,()=>localTrade(0,0,chosen));
 const tip=a?.tip||0;
 line([147,161,147,104],2.6);
 line([116,115-30*tip,178,115+30*tip],2.8);dot(147,115,4);
 for(const side of [-1,1])local(147+30*side,115+30*tip*side,1,()=>{
  path('M-17 28L0 0L17 28M-17 28Q0 48 17 28Z',1.6,paper);
  if(active&&side<0)dot(0,24,6)
 });
 if(a){
  const {left,right,bx,take,fold,knot,back}=a;
  // The next wrapper is laid out as the previous parcel slides onto the stack.
  path('M218 162L224 156H250L259 162Z',1.55,paper);
  if(take<1||fold<1){
   dot(tween(left.hx-2,235,take),tween(left.hy+3,157,fold),4.2*(1-fold))
  }
  if(back>0)dot(177,141+30*tip,4.2*back);
  if(bx<273)parcel561(bx,fold,knot);
  parcel561(273);
  counterSleeve561(left);counterSleeve561(right)
 }
 path('M61 163H374V169H61ZM183 170H244V202H183Z',2,paper)
}
function towerRoom(t,f){
 const {active,q}=f;
 path('M75 203V78L218 15L365 78V203ZM57 80L218 8L383 80ZM76 84H364M220 17V78M82 89L133 166M358 89L306 165',2.45,paper);
 const wn=workshopStage54(s,'tower')||2;
 line([58,80,218,10,380,79],5,tint54(chosen,wn));
 if(wn===3)path('M76 86H109V99H123V85H149M284 86H315V99H331V85H362',2.2);
 path('M86 88V166H354V88H86ZM106 90V166M332 90V166M217 86V165H224V87Z',2);
 for(const x of [128,274])local(x,157,.68,()=>path('M-28 0L8 -27L31 -6L55 -37L84 -3M37 -13L56 -31L67 -15',1.7));
 if(active){
  const u=smooth(2,5,q),x=153+133*u,dir=q<2?-1:1;
  local(x,195,1.68,()=>{
   tagFace({person:f.person,role:"망루 경비",act:f.line});c.scale(dir,1);dutyFigure50(f.person,t,u>0&&u<1);
   if(q<2||q>5)sleeve(-3,-19,10,-31+sin(t*3),0)
  })
 }
 path('M68 204V172H108V186H141V172H181V186H215V172H255V186H287V172H328V186H345V172H372V204Z',2.2,paper);
 line([75,198,364,198],1.5)
}
const stations={forge:blacksmith,mill:millRoom,book:writingRoom,barn:barnRoom,market:bazaar,tower:towerRoom};
function workshopPlate(t,f){
 workFrame(f.key,t);
 if(f.damage){
  for(const x of [69,149,229,309]){
   line([x,203,x+49,108,x+77,203],2.7);
   if(!f.damage.out)smallFlame(x+37,202,1.6,t+x)
  }
  if(f.damage.out&&f.damage.builder){
   const p=kin(s,f.damage.builder);
   if(p&&t>=f.damage.ready)tagFace({person:p},201,201);
   if(p&&t>=f.damage.ready)emergencyFigure({...p,x:201,y:201},t,'hammer',t*1.27%1,1)
  }
 }else stations[f.key](t,f)
}
