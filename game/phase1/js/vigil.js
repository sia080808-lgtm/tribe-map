// The map draws each combatant once. This file reads the saved positions;
// no random choices, attacks, extra deaths or payments happen in a frame.
function battleFoot(d,u){
 const dt=limit(10*acc,0,1),w=u.mounted?46:14;
 return portalPose(d,tween(u.prev[0],u.pt[0],dt),tween(u.prev[1],u.pt[1],dt),w,w,u.mounted?58:15,6)
}
function onMapArmy(d,z,layer,visible){
 const t=clock()+acc,l=z.line,f=z.field,b=lineOfBattle(z,t);
 if(!l)return;
 const paint=(pt,w,fn,depth=0)=>{
  if(visible(...pt,w,w+30))layer(pt[1]+depth,()=>local(...pt.slice(0,2),1,fn))
 };
 const crew=j=>enlisted(z.assistants?.[j]);
 const support=(j,name)=>tagFace({person:crew(j),role:'공성 지원',act:name,z});
 const decoy=z.plan?.a==='ruse'&&b.charge<3;
 const attack=l.units.filter(u=>u.hp&&u.attack);
 if(f.camp&&b.age>5){
  for(const [j,pt] of l.camps.entries()){
   const build=b.age-5-j*1.7;
   if(build<=0)continue;
   paint(pt,78,()=>{
    inkTent(0,0,limit(build/7,0,1));
    if(build>5&&j===0)standard(z.a,7,-35,.88,t,true);
    if(build<6&&crew(j)&&(j||!decoy))local(22,1,.83,()=>{support(j,"야영지 설치 중");c.rotate(-.33+.29*sin(t*6));dressResident(crew(j),true,false);line([-2,-12,-6,0,3,-10,7,0],1.9);line([-7,-22,-17,-11+sin(t*6)*7],2)})
   })
  }
  if(b.age>10)paint(l.fire,47,()=>{
   line([-9,-2,9,-6],3);line([-9,-6,8,-1],3);
   smallFlame(0,-6,.55,t)
  })
 }
 if(z.siege){
  const orient=d.out[0]||d.out[1],A=l.engine;
  const travel=smooth(0,8,b.age),ram=f.engine==='ram';
  if(ram&&f.strikes.length)b.charge=t-f.strikes[0]+6;
  const p=ram?formationSiteForDrawing(d,b,A):A;
  const pos=[tween(d.exit[0],p[0],travel),tween(d.exit[1],p[1],travel)];
  paint(pos,86,()=>{
   c.scale(orient,1);
   local(0,0,.62,()=>ram?batteringRam(b):throwingArm(t,b));
   if(!z.inner&&attack.length&&travel===1&&crew(0)&&!decoy&&(!f.camp||b.age>=11))local(39,5,.81,()=>{support(0,"공성 장비 운용 중");
    c.rotate(-.2+.18*sin(t*3));dressResident(crew(0),true,false);
    line([-3,-12,-6,0,3,-10,7,0],2);line([-6,-21,-14,-17,-23,-23+sin(t*3)*5],2)
   })
  });
  if(!ram&&attack.length&&b.impact>=-1.62&&b.impact<0&&visible(...d.gate,510,430)){
   layer(1200,()=>missile(pos[0]-26*orient,pos[1]-75,d.gate[0],d.gate[1]-30,1+b.impact/1.62,95,5))
  }
  if(attack.length&&b.impact>=0&&b.impact<1&&visible(...d.gate,85,115)){
   const k=b.impact;
   for(let j=0;j<8;j++){
    const x=d.gate[0]+52*k*cos(j*4),dy=Math.min(0,-32+100*k*k-67*k*Math.abs(sin(j)));
    const chip=()=>local(x,d.gate[1]+dy,1,()=>{
     c.rotate(j+k*7);path('M-4 -2L2 -5L5 2L-3 3Z',1.7,paper)
    });
    if(dy===0)layer.ground.push(chip);
    else layer(d.gate[1]+120,chip)
   }
  }
 }
 if(decoy&&crew(0)){
  const wagon=front(d,Math.max(48,dist(d.exit,d.gate)*(1-smooth(0,8,b.age))));
  paint(wagon,78,()=>{support(0,"위장 수레 운전 중");hayWagon(-(d.out[0]||1),Math.min(8,b.age)*27)})
 }
 for(const u of l.units){
  if(!u.hp||t<u.enter)continue;
  const [x,y,turn]=battleFoot(d,u);
  const action=t-u.swing,dodge=t-u.struck;
  onStreet(layer,u,x,y,()=>local(x,y,1,()=>{
   tagFace({u,z},0,0,u.mounted?60:42);
   if(turn)c.scale(1-turn,1);
   if(z.plan?.a==='ruse'&&u.attack&&b.charge<0){
    c.scale(u.face,1);disguise50(u);
    const step=u.walking?sin(t*11+u.j):0;
    for(const side of [-1,1])line([3*side,-12,side*(5+4*step),0],2);
    return
   }
   if(dodge<.38)c.rotate(-u.face*.27*sin(Math.PI*dodge/.38));
   if(u.special==='relief'&&u.j===6)standard(armsOf(u.i),-u.face*11,-17,.93,t,true);
   if(u.special==='return'&&!u.j)standard(s.marchland?.exile?.arm??u.i,-u.face*11,-16,.9,t,true);
   if(u.special==='post'&&!u.j)standard(s.marchland?.arm??u.i,-u.face*11,-16,.86,t,true);
   if(u.special==='rebel')rebelArt(u,t,action);else fieldSoldier(u.i,u.attack,t,u.j,u.walking,action<.86,u.attack?u.face>0:u.face<0,u.ranged,u.mounted,u.armour>0,action);
   if(z.inner||u.special)wardClash(u,t);
   if(dodge<.35){
    const q=dodge/.35;
    for(let j=-1;j<=1;j++)line([u.face*(11+q*7),-21+12*j,u.face*(18+q*8),-21+17*j],2*(1-q))
   }
  }),{left:u.mounted?36*(1-turn):11,right:u.mounted?36*(1-turn):11,half:u.mounted?16:11})
 }
 for(const a of l.shots)if(a.ranged&&t>=a.at+.26&&t<a.hit&&visible(...a.from,304,310)){
  layer(1100,()=>missile(a.from[0],a.from[1]-26,a.to[0],a.to[1]-22,(t-a.at-.26)/(a.hit-a.at-.26),43,0))
 }
}
function formationSiteForDrawing(d,b,A){
 const k=smooth(-2,6,b.charge),end=front(d,51);
 return [tween(A[0],end[0],k),tween(A[1],end[1],k)]
}
function restingFigure(e,t,bandage){
 const coat=e.attack?ink:paper,trim=e.attack?paper:ink;
 path('M-18 -7L6 -10L14 -6L16 0L-19 0Z',1.9,coat);
 line([-18,-5,-24,-2,-26,-6],2.4);
 if(e.dead){
  path('M-23 -7Q5 -11 16 -14L23 -7V0L-23 0Z',1.8,paper);
  path('M-13 -7L-10 0M0 -9L4 -1M9 -11L15 -2',1.2)
 }else{
  const part=e.injury?.part;
  local(16,-7-Math.abs(sin(t*(e.injury?.infected?4:2)))*.68,1,()=>{
   dot(0,0,7);dot(0,0,5.15,paper);line([-4,-1,-2,0],1.4);
   if(bandage&&(!part||part==='head'))path('M-7 -3L6 -7L7 -3L-5 1Z',1.25,paper)
  });
  line([-4,-4,3,-6,9,-4],1.45,trim);
  if(bandage&&part==='leg')path('M-22 -7L-14 -9L-13 0L-21 0ZM-18 -7L-17 -1',1.4,paper);
  else if(bandage&&part==='arm')path('M-6 -7L6 -9L8 -3L-5 -1ZM-2 -7L0 -2',1.4,paper);
  else if(bandage&&part!=='head')path('M0 -10L6 -10L3 0H-3Z',1.3,paper)
 }
}
function bearers(e,t,up,walk,coffin=false,turn=0){
 const angle=-turn*Math.PI/2;
 const sway=walk?sin((t-(coffin?e.gather:e.pickup))*10):0;
 const carrier=side=>{
  const person=kin(V(e.home),coffin?e.pall?.[side===1?0:1]:e.crew?.find(m=>m.sign===side)?.uid);
  if(!person){
   // borrowHands와 조용한 장례가 부른 손. 명단에 없는 같은 편 병사를 투구와 겉옷만으로 그린다.
   if(coffin?e.quiet:e.borrowed)local(33*side*cos(angle),30*side*sin(angle),.9,()=>{
    const coat=e.attack?ink:paper,trim=e.attack?paper:ink;
    c.scale(-side,1);c.translate(0,8*(1-up));
    for(const k of [-1,1])line([k*3,-12,k*(5+4*sway),-8*(1-up)],2.5);
    c.rotate(.32*(1-up));
    path('M-8 -28L7 -27L10 -8L-9 -7Z',2.35,coat);helm(e.home,coat,trim);line([-6,-15,7,-15],1.5,trim);
    line([1,-21,7,-14,10,-13-4*(1-up)],2.2)
   });
   return
  }
  local(33*side*cos(angle),30*side*sin(angle),.9,()=>{
   tagFace({person,act:coffin?"운구 중":"부상자 이송 중"});c.scale(-side,1);c.translate(0,8*(1-up));
   for(const k of [-1,1])line([k*3,-12,k*(5+4*sway),-8*(1-up)],2.5);
   c.rotate(.32*(1-up));dressResident(person);
   line([1,-21,7,-14,10,-13-4*(1-up)],2.2)
  })
 };
 carrier(1);
 local(0,-2-up*13-.33*Math.abs(sway),1,()=>{
  c.scale(1,1-.26*turn);c.rotate(angle);
  c.translate(0,turn*6);
  if(turn>.05){
   const w=16*turn;
   path('M-26 1V-'+w+'H26V1Z',1.55,paper);
   line([-34,-w,34,-w],1.9)
  }
  line([-34,0,34,0],2.5);
  if(coffin){
   path('M-25 -12L-19 -16H18L24 -12V0H-25ZM-25 -11H24',1.85,paper);
   path('M-5 -6H5M0 -10V-2',1.8)
  }else restingFigure(e,t,false)
 });
 carrier(-1)
}
function graveMarker(k){
 line([-15,0,1,-4,16,0],2);
 path('M-2 -2V-17H-9V-21H-2V-28H2V-21H9V-17H2V-3Z',1.65,paper);
 if(k){line([5,-1,11,-10,17,-11],1.55);dot(11,-9,2.5,verm);dot(15,-12,1.9,verm)}
}
function tender(e,t){
 const dip=.5+.5*sin(t*3.1),band=t-(e.nurseAt||e.start);
 path('M-23 1V7M21 1V7M-25 -1H25',2.25);
 restingFigure(e,t,band>2.1||e.injury?.doctor?.seen);
 wardArt(e,t);
 if(band>=0&&e.helper&&kin(s,e.helper)){
  local(28,-1,1,()=>{
   c.scale(-1,1);line([-7,0,2,-8,10,-1],2.4);
   c.rotate(.17+.29*dip);
   tagFace({person:kin(s,e.helper),role:'간병인',act:'부상자 돌보기'});dressResident(kin(s,e.helper));
   line([1,-20,10,-15,18,-10+5*dip],2.3);
   path('M13 -13L21 -14L21 -8L14 -7Z',1.25,paper)
  })
 }
 if(e.herbs&&!e.injury?.doctor?.seen){
  path('M-40 4L-46 -5L-29 -4L-32 4ZM-36 -6L-39 -19L-32 -13L-36 -6L-27 -15',1.7,paper)
 }
}
function tendingIn(e,t){
 if(e.b!==e.home&&t<e.leave)return e.b;
 return e.b!==e.home&&t<e.leave+3?-1:e.home
}
function mournFigure(p,x,y,t,walking,prayer){
 if(limitedWork(p))return survivorInk(p,x,y,t,walking,p.dir||1,.96);
 local(x,y,ageOf(p)<18?.79:.94,()=>{
  const step=walking?sin(t*9+p.id):0;
  for(const k of [-1,1])line([k*3,-12,k*(5+step*4),0],2.35);
  if(p.dir<0)c.scale(-1,1);
  c.rotate(prayer?(.21+.23*sin(t*1.45+p.id)):.04*step);
  dressResident(p,true);line([1,-20,9,-14,prayer?8:12,prayer?-23:-13],2.1)
 })
}
function aftermath(d,layer,visible){
 const t=clock()+acc;
 for(const a of s.debris||[]){
  const [x,y]=a.pt;
  if(!visible(x,y,38,42))continue;
  layer(y-5,()=>local(x+9,y+3,1,()=>{
   c.globalAlpha*=1-smooth(53,64,t-a.t);
   if(a.kind==='shield'){
    c.rotate(.44);line([-12,5,12,-2,17,-5],2.2);
    line([6,-5,8,3],1.65);c.scale(1,.57);shield(a.i,18,5,.56)
   }else if(a.kind==='wheel'){
    line([-27,0,9,-16,24,0,-19,-9],3.5);siegeWheel(-12,-9,9,2)
   }else path('M-13 0L12 -7M-14 -6L10 0M-5 -1L-7 -8',2)
  }))
 }
 for(const g of s.graves||[])if(visible(...g.pt,30,50))layer(g.pt[1],()=>local(...g.pt,.81,()=>graveMarker(true)));
 for(const r of world.returning||[])if(r.b===chosen){
  const [u,v,dir]=tread(r.path,(t-r.t)/(r.end-r.t)),w=r.mounted?46:14;
  const [x,y,turn]=portalPose(d,u,v,w,w,r.mounted?58:15,6);
  onStreet(layer,r,x,y,()=>local(x,y,1,()=>{
   if(turn)c.scale(1-turn,1);
   tagFace({person:kin(V(r.i),r.uid),i:r.i,role:"귀환병",act:"귀환 중",military:true});
   dutyFigure50(kin(V(r.i),r.uid),t,true,dir);
   if(r.cargo)lootSack(-dir*11,-25,1,t)
  }),{left:r.mounted?34:12,right:r.mounted?34:12})
 }
 for(const e of world.aid||[]){
  const grips=[];
  if(t<e.lift)for(const m of e.crew||[]){
   const site=handSite(e,m,t),person=kin(V(e.home),m.uid);
   if(site?.i!==chosen||!person)continue;
   const [a,b,dir]=site.pt;
   const [X,Y]=wallPose(d,a,b,13,13);
   const join={event:e,amount:smooth(m.ready-.3,m.ready+.38,t),sign:m.sign};
   grips.push(join);
   onStreet(layer,person,X,Y,()=>indoorWalk(X,Y,dir,.92,t,t<m.ready,()=>{
    dressResident(person);line([-5,-19,2,-13,12,-16],2.2)
   }),{priority:-1,join})
  }
  if(tendingIn(e,t)!==chosen)continue;
  const layout=aidLayout(e),[raw,v]=aidSite(layout,t),age=t-e.t;
  const [u,width48]=!e.walkHome&&(e.crew||e.borrowed)&&t<e.arrive?litterLane48(d,raw,v):[raw,1];
  const [X,Y,angle=0]=e.walkHome?wallPose(d,u,v,14,14):portalPose(d,u,v,51,51,40,8,true);
  const settle=!e.walkHome&&bedFits(d,[u,v])?1-smooth(0,30,dist([u,v],layout.bed)):0;
  const x=tween(X,u,settle),y=tween(Y,v,settle);
  const turn=angle*(1-settle);
  for(const g of grips){g.dx=g.sign*33*width48*cos(-turn*Math.PI/2);g.dy=g.sign*30*sin(-turn*Math.PI/2)}
  const span=e.walkHome?11:(49-33*turn)*width48;
  onStreet(layer,e,x,y,()=>local(x,y,1,()=>{
   if(width48<1)c.scale(width48,1);
   tagFace({care:e},0,0,e.walkHome?40:23,e.walkHome?24:43);
   if(age<.8){
    const k=smooth(0,.8,age);
    c.rotate((e.attack?1:-1)*k*1.53);c.translate(0,-6*k);
    local(0,0,.9,()=>fieldSoldier(e.home,e.attack,t,e.j,false,false));
   }else if(age<.9||e.waiting||t<e.lift)restingFigure(e,t,false);
   else if(t<e.arrive)bearers(e,t,smooth(e.lift??e.pickup-1.2,e.pickup,t)*(1-smooth(e.arrive-.82,e.arrive,t)),t>=e.pickup,false,turn);
   else if(!e.dead){
    if(e.walkHome){
     const p=kin(s,e.uid);if(p)mournFigure(p,0,0,t,true,false)
    }else tender(e,t)
   }else if(!e.start||t<e.gather-1.3)restingFigure(e,t,false);
   else if(t<e.bury+1.4)bearers(e,t,smooth(e.gather-1.3,e.gather,t)*(1-smooth(e.bury,e.bury+1.4,t)),t>=e.gather&&t<e.bury,true,turn);
   else{
    const k=smooth(e.bury+1.4,e.bury+3.4,t);
    c.scale(1,.17+.83*k);graveMarker(t>e.bury+4.2)
   }
  }),{left:span,right:span,half:14+18*turn,priority:-2,depth:5,stretcher:!e.walkHome,still:t<=e.pickup||t>=e.arrive&&(!e.procession||t<=e.gather||t>=e.bury)});
  if(chosen!==e.home)continue;
  approachingCare(e,t,layer,d);
  const helper=kin(s,e.helper);
  if(helper&&t<e.nurseAt){
   const [a,b]=tread(layout.approach,(t-(e.nurseStart??e.start))/(e.nurseAt-(e.nurseStart??e.start)||1));
   const [X,Y]=wallPose(d,a,b,14,14);
   onStreet(layer,helper,X,Y,()=>mournFigure(helper,X,Y,t,true,false),{
    join:{event:e,amount:smooth(Math.max(e.nurseStart??e.start,e.nurseAt-.65),e.nurseAt,t),dx:28,dy:-1}
   })
  }
  for(const m of (e.mourners||[]).concat(e.porters||[])){
   if(e.pall?.includes(m.uid)&&t>=e.gather-1.3&&t<e.bury+1.4)continue;
   const p=kin(s,m.uid);if(!p)continue;
   onStreet(layer,p,p.x,p.y,()=>mournFigure(p,p.x,p.y,t,t<e.start+m.duration||t>e.gather&&t<e.bury,t>e.bury))
  }
 }
}
let mapWatch=null;
function careLabel(e,t){
 if(t<e.pickup)return e.dead?'전사':'부상';
 if(t<e.arrive)return e.dead?'고향으로':'후송';
 if(e.dead)return !e.start?'추모':t<e.bury?'장례':'작별';
 return e.walkHome?'귀가':e.injury?.infected&&!e.outcome?'감염':'치료'
}
function careText(e,t){
 const prefix=e.name+' · ';
 if(e.waiting)return prefix+'구조대가 접근할 길과 일손을 기다려요.';
 if(e.borrowed&&t<e.arrive)return prefix+(t<e.pickup?'함께 싸운 병사들이 들것을 들어요.':'함께 싸운 병사들이 옮기고 있어요.');
 if(e.quiet&&e.dead&&e.start)return prefix+'함께 싸운 병사들이 장례를 도와요.';
 if(t<e.lift)return prefix+'이웃 두 명이 들것을 들고 와요.';
 if(t<e.pickup)return prefix+(e.dead?'전사했어요.':'다쳐서 쓰러졌어요.');
 if(e.crew&&!e.dead&&t<e.arrive)return prefix+e.crew.map(m=>kin(V(e.home),m.uid)?.name).join(' · ')+' 후송 중';
 if(t<e.arrive)return prefix+(e.dead?'마지막 길을 함께해요.':'들것으로 옮기고 있어요.');
 if(e.diedAt&&!e.start)return prefix+'치료 중 세상을 떠났어요.';
 if(e.dead)return prefix+(!e.start?'장례를 기다려요.':(e.kin?'가족':'이웃')+(t<e.bury?'이 모였어요.':'이 마지막 인사를 해요.'));
 if(e.injury){
  const a=e.injury,m=a.doctor;
  if(e.outcome)return prefix+e.outcome+(e.walkHome?' · 집으로 돌아가요.':' · 대피 중이에요.');
  if(m&&!m.done)return prefix+woundLabel(e)+' · '+careRoles[m.role]+' '+(kin(V(e.home),m.uid)?.name||'')+(t<m.at?' 방문 중':t-m.at<1.85?' 약 준비 중':' 처치 중');
  if(a.infected)return prefix+woundLabel(e)+' · 열이 내리길 기다려요.';
  if(!e.helper)return prefix+woundLabel(e)+(m?.seen?' · 치료를 받고 쉬어요.':' · 진료를 기다려요.')
 }
 if(!e.walkHome&&!e.helper)return prefix+'간병할 사람이 올 때까지 쉬고 있어요.';
 if(t<e.nurseAt)return prefix+(kin(V(e.home),e.helper)?.name||'이웃')+' · 간병하러 오는 중';
 return prefix+(e.walkHome?'나아서 집에 돌아가요.':e.herbs?'약초를 바르고 붕대를 감아요.':'상처를 씻고 붕대를 감아요.')
}
function nearbyCare(t=clock()+acc){
 const events=(world.aid||[]).filter(e=>tendingIn(e,t)===chosen);
 return events.find(e=>e.dead&&e.start)||events.find(e=>t<e.pickup)||events[0]
}
function warMenu(){
 const rows=(world.aid||[]).map(e=>row(villages[e.home]+' · '+esc(e.name),careLabel(e,clock())+'　›','care'+e.war+'/'+e.uid));
 return rows.length?'<h3>전투 뒤의 사람들</h3>'+rows.join(''):''
}
function watchAction(z,e,uid){
 const i=e?(tendingIn(e,clock())<0?e.home:tendingIn(e,clock())):z.b;
 stopDirector();covertWatch=null;setView(false,i,false);
 mapWatch={war:z?.id??e.war,b:z?.b??e.b,e,uid};
 panWar(true);hud();render()
}
function panWar(immediate=false){
 const shot=mapWatch;if(!shot)return;
 if(shot.revenge!=null)return followReprisal(shot);
 if(shot.border!=null)return followBorder(shot,immediate);
 const t=clock()+acc,z=world.roads.find(r=>r.war?.id===shot.war)?.war;
 director.last=performance.now();
 if(shot.e&&!(world.aid||[]).includes(shot.e))shot.e=null;
 const unit=shot.uid&&z?.line?.units.find(u=>u.uid===shot.uid&&u.hp);
 if(shot.uid&&!unit&&!shot.e){
  shot.e=world.aid?.find(e=>e.war===shot.war&&e.uid===shot.uid);
  if(!shot.e){mapWatch=null;return}
 }
 if(!shot.e&&!z&&chosen===shot.b){
  const obj=s.occupation?.war===shot.war?occupationShot(s,t):s.lastSiege?.id===shot.war&&recoveryShot(s);
  if(obj){
   const blend=immediate?1:.17;
   zoom=tween(zoom,2.45,blend);cx=tween(cx,obj.pt[0],blend);cy=tween(cy,obj.pt[1]-34,blend);return
  }
 }
 if(!shot.e&&!z){
  const story=(world.aid||[]).filter(e=>e.war===shot.war);
  shot.e=story.find(e=>e.dead&&e.home===shot.b)||story.find(e=>e.home===shot.b)||story.find(e=>e.dead)||story[0];
  if(!shot.e){mapWatch=null;return}
 }
 let pt,k;
 if(shot.e){
  const e=shot.e,i=tendingIn(e,t);
  if(i<0)return;
  if(i!==chosen){setView(false,i,false);mapWatch=shot;immediate=true}
  pt=streetPoint(e,...aidSite(aidLayout(e),t));k=t>=e.arrive?2.8:2.47
 }else if(unit){
  const dt=limit(10*acc,0,1);
  pt=unit.pt.map((x,i)=>tween(unit.prev[i],x,dt));k=2.83
 }else{
  const d=estate(),f=z.field,reach=dist(d.exit,d.gate);
  pt=front(d,reach*(.61-.29*smooth(f.start,f.start+10,t)));k=d.out[0]?(f.camp?1.92:2.27):1.88;
  if(z.inner){
   const soldiers=z.line.units.filter(u=>u.hp&&u.attack),q=smooth(0,2.7,t-z.inner.at);
   const center=soldiers.length?[0,1].map(i=>soldiers.reduce((sum,u)=>sum+u.pt[i],0)/soldiers.length):z.inner.rally;
   pt=z.inner.rally.map((n,i)=>tween(d.gate[i],tween(n,center[i],soldiers.some(u=>!u.engaged)?.38:.7),q));k=2.32
  }
  if(s.alarm&&t<f.start){
   const move=s.people.filter(p=>p.flight&&!p.flight.inside);
   const center=move.length?[0,1].map(i=>move.reduce((sum,p)=>sum+(i?p.y:p.x),0)/move.length):d.square;
   const q=smooth(f.start-2.4,f.start,t);
   pt=pt.map((n,i)=>tween(center[i],n,q));k=tween(1.6,k,q)
  }
 }
 if(z?.reprisal&&!unit&&!shot.e&&z.line){
  const contact=z.line.units.filter(u=>u.hp&&(t-u.swing<2.6||t-u.struck<2.6));
  if(contact.length){
   pt=[0,1].map(i=>contact.reduce((sum,u)=>sum+u.pt[i],0)/contact.length);
   k=contact.some(u=>!u.ranged&&t-u.swing<2.6)?2.72:2.21
  }
 }
 const ease=immediate?1:.23;
 zoom=tween(zoom,k,ease);cx=tween(cx,pt[0],ease);cy=tween(cy,pt[1]-18,ease);
 // Keep tents near a map edge clear of the lower caption and controls.
 cx=limit(cx,0,W);cy=limit(cy,0,H)
}
