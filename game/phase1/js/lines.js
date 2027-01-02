// The village grid is the battlefield. Each token is keyed to a living resident.
// A fixed 0.1 s step owns movement, damage and treatment, including off screen.
const able=p=>!p.rescue&&!p.mission&&!p.station;
function marchPath(d,u,to,speed,t){
 const path=footway(d,u.pt,to);
 path.nodes[0]=u.pt.slice();
 u.road=path;u.depart=t;u.due=t+path.total/speed;u.walking=path.total>1
}
function walkLine(u,t){
 u.prev=u.pt;
 if(!u.road)return;
 const [x,y,d]=tread(u.road,(t-u.depart)/(u.due-u.depart||1));
 u.pt=[x,y];if(Math.abs(x-u.prev[0])>.1)u.face=d;
 if(t>=u.due){u.walking=false;delete u.road}
}
function formationSite(d,depth,lateral){
 return paths(d).snap(front(d,depth,lateral))
}
function formationKit50(i,j,size,attack,field){
 const mounted=!!(attack&&field?.warhorse&&!j);
 const ranged=!mounted&&([3,4,5].includes(i)?j%3!==0:j===size-1&&j>=2);
 const armour=Number(i===1||i===6)+Number(!!working(V(i),'forge'));
 return {mounted,ranged,armour}
}
function musterLine(r){
 const z=r.war,d=estates[z.b],v=V(z.b),f=z.field,L=dist(d.gate,d.exit),t=clock();
 const soldiers=V(z.a).people.filter(p=>p.mission==='army'&&p.route===r.id);
 const defenders=sealed(v)?v.people.filter(p=>p.call):guardRoster(v,z,t);
 const units=[],pt=(n,side)=>formationSite(d,n,side);
 const camps=[pt(L*.8,-120),pt(L*.86,125),pt(L*.62,-187)];
 const engine=pt(L*.63,63),fire=pt(L*.74,-75);
 for(const attack of [true,false]){
  const list=attack?soldiers:defenders,i=attack?z.a:z.b;
  for(const [j,p] of list.entries()){
   const side=j%2?1:-1,rank=Math.floor(j/2);
   const {mounted,ranged,armour}=formationKit50(i,j,list.length,attack,f);
   const max=17+armour*2+(mounted?3:0)+combatBonus(p,t);
   const position=attack?pt(L,side*rank*17):[p.x,p.y];
   const flank=(z.plan?.gate==='both'||f.camp)&&j>1;
   const stand=attack?pt(L*(.45+.09*rank),side*(26+rank*33)):
      pt(f.wall?-26:27,side*(21+rank*40));
   const goal=attack?pt(f.wall?20:55,side*(flank?92+rank*17:21)):
     pt(f.wall?-19:38,side*(flank?88:19));
   const u={uid:p.uid,i,attack,j,mounted,ranged,armour,max,hp:max,stand,goal,pt:position,prev:position,
    face:(attack?-1:1)*(d.out[0]||d.out[1]),enter:t+(attack?j*.64:0),next:t+1.2+j*.37};
   units.push(u);
   if(attack)p.station=true;
   else{delete p.call;p.rescue='성문 수비';p.job=8;p.phase=1;p.path=[];p.task=''}
  }
 }
 const g=v.marchland;
 if(g)for(let j=0;j<g.post;j++){
  const u=hiredUnit(g.posts[j].i,g.posts[j].uid,false,4+j,tread(g.patrol,(j+.5)/g.post).slice(0,2),'post',t,18);
  u.stand=pt(-38,j*24-37);u.goal=pt(f.wall?-21:34,j*28-39);units.push(u)
 }
 z.line={units,camps,engine,fire,shots:[],started:t,fallen:[],first:t,loss:[0,0]}
}
function aimLine(z,u,t){
 const d=estates[z.b],f=z.field,l=z.line;
 const speed=u.mounted?95:u.armour>0?49:58;
 let phase=t<f.advance?'hold':'attack';
 if(f.sortie&&t>=f.sortie&&t<f.sortie+9&&u.j<2)phase=t<f.sortie+5?'sortie':'return';
 if(u.special==='relief'&&!z.inner){
  if(u.phase==='flank'&&u.walking)return;
  phase='attack'
 }
 if(z.inner){
  if(!wardReady(z,u,t))return;
  phase='inner'
 }
 if(u.phase!==phase){
  u.phase=phase;
  const raid=u.attack?u.stand:l.fire;
  const to=phase==='sortie'?raid:phase==='attack'?u.goal:u.stand;
  marchPath(d,u,to,phase==='hold'?44:speed,t)
 }
 const melee=phase==='inner'||phase==='attack'||phase==='sortie';
 if(!melee&&(!u.ranged||t<z.arrive||t<l.started+9||u.walking||u.hp<=5))return;
 const foes=l.units.filter(q=>q.attack!==u.attack&&q.hp>0&&q.enter<=t);
 if(!foes.length){
  if(z.inner){
   if(u.attack&&!u.inside){
    u.inside=true;marchPath(d,u,offset(d.hall,(u.j%3-1)*33,47+26*Math.floor(u.j/3)),speed,t)
   }
   return
  }
  if(u.attack&&melee&&!u.inside&&(!f.wall||V(z.b).gap)){
   u.inside=true;marchPath(d,u,front(d,-63,(u.j%3-1)*26),speed,t)
  }
  return
 }
 const cost=q=>dist(u.pt,q.pt)+(q.uid===u.target?-18:0);
 const enemy=foes.reduce((p,q)=>cost(p)<cost(q)?p:q);
 u.target=enemy.uid;
 const gap=dist(u.pt,enemy.pt),reach=u.ranged?(z.inner?135:248):u.i===0||u.mounted?48:39;
 if(gap>reach){
  if(melee&&t>=(u.rethink||0)&&(!u.walking||t>(z.inner?.at??f.advance)+4)){
   u.rethink=t+1.1;
   marchPath(d,u,enemy.pt,speed,t)
  }
  return
 }
 if(!melee&&(gap<55||t<f.advance-7&&enemy.hp<=7))return;
 u.face=Math.sign(enemy.pt[0]-u.pt[0])||u.face;
 u.walking=false;delete u.road;
 if(t<u.next)return;
 if(z.inner)z.inner.clashes++;
 u.swing=t;u.next=t+(u.ranged?3.8:u.i===1?2.45:2.05)+.09*(u.j%3);
 const participant=kin(V(u.i),u.uid),discipline=u.ranged?5:4;
 const advantage=participant?aptitude(participant,discipline,t):40;
 trainCraft(participant,discipline,1.8,t);
 if(u.mounted)trainCraft(participant,6,1.4,t);
 const harm=Number(advantage>=58)+(u.ranged?u.i===4?5:4:u.i===1||u.i===6?6:5)+Number(u.mounted)+Number(V(u.i).council.drill>=6);
 l.shots.push({at:t,hit:t+(u.ranged?.52+gap/410:.39),from:u.pt,to:enemy.pt,uid:enemy.uid,
   source:u.uid,ranged:u.ranged,harm})
}
// The road network itself stays open for peace and for the garrison.
// Do not let a pursuit waypoint pull an attacker through a shut gate.
function stopAtGate(d,u){
 const [dx,dy]=d.out,x=u.pt[0]-d.gate[0],y=u.pt[1]-d.gate[1];
 const depth=x*dx+y*dy;
 if(depth>=12||Math.abs(x*dy-y*dx)>52)return;
 u.pt=[u.pt[0]+dx*(12-depth),u.pt[1]+dy*(12-depth)];
 u.walking=false;delete u.road
}
// A main-gate breach does not unlock the other entrances. Intersect
// the actual swept step, including oblique gateways and fast mounted units.
function stopAtPostern(d,u){
 const [x,y]=u.prev,[X,Y]=u.pt;
 if(x===X&&y===Y)return;
 for(const g of rampartShape(d).doors){
  const a=(x-g.x)*g.ay-(y-g.y)*g.ax,b=(X-g.x)*g.ay-(Y-g.y)*g.ax;
  if(a*b>0||a===b)continue;
  const q=a/(a-b),dx=X-x,dy=Y-y;
  if(Math.abs((x+dx*q-g.x)*g.ax+(y+dy*q-g.y)*g.ay)>g.span/2+1)continue;
  const k=Math.max(0,q-8/Math.hypot(dx,dy));
  u.pt=[x+dx*k,y+dy*k];u.walking=false;delete u.road;return
 }
}
function tickLine(r){
 const z=r.war,f=z.field,d=estates[z.b],t=clock();
 if(!f||t<f.start)return;
 if(!z.line)musterLine(r);
 if(!z.inner&&f.breach&&V(z.b).gap)openWard(z,t);
 const l=z.line;
 for(const u of l.units){
  if(u.hp<=0||t<u.enter)continue;
  walkLine(u,t);
  if(f.wall&&!u.attack&&!u.special&&!V(z.b).gap&&u.phase!=='sortie'&&insideRing(d,u.prev)&&!insideRing(d,u.pt)){
   u.pt=u.prev;u.walking=false;delete u.road
  }
  if(u.attack&&f.wall){
   if(!V(z.b).gap)stopAtGate(d,u);
   stopAtPostern(d,u)
  }
  aimLine(z,u,t);
  if(!u.attack&&u.i===z.b&&!u.special||u.special==='rebel'||u.special==='loyal'){
   const p=kin(V(z.b),u.uid);
   if(p)setFoot(p,[...u.pt,u.face])
  }
 }
 for(const shot of l.shots)if(!shot.done&&t>=shot.hit){
  shot.done=true;
  const u=l.units.find(p=>p.uid===shot.uid),a=l.units.find(p=>p.uid===shot.source);
  if(!u||u.hp<=0||!shot.ranged&&(!a?.hp||dist(a.pt,u.pt)>57)||shot.ranged&&dist(u.pt,shot.to)>36)continue;
  const cover=Number(!u.attack&&f.wall&&!V(z.b).gap&&shot.ranged)+
   Number(!u.attack&&fortLevel(V(z.b))>=4&&(shot.ranged||!!z.inner)&&!z.civil);
  u.hp=Math.max(0,u.hp-Math.max(1,shot.harm-u.armour-cover));u.struck=t;shot.contact=true;
  if(!u.hp){
   if(a&&a.hp>0)commend(V(a.i),kin(V(a.i),a.uid),"arms",null,z.b);
   if(!u.special)casualty(z,u,t);
   else{
    u.down=t;
    if(u.special==='relief'){
     tally('reliefLost');z.extra=Math.max(0,z.extra-1);
     if(V(z.b).raid)V(z.b).raid.extra=z.extra;
     if(kin(V(u.i),u.uid)){casualty(z,u,t);continue}
    }
    if(['post','return','rebel','loyal'].includes(u.special)&&kin(V(u.i),u.uid)){
     if(u.special==='post')removeGarrison(V(z.b),u);
     casualty(z,u,t);continue
    }
    (V(z.b).debris??=[]).push({pt:u.pt,t,kind:'shield',i:u.i})
   }
  }
 }
 l.shots=l.shots.filter(q=>q.hit+.25>t)
}
function lineHolds(z,power){
 if(z.inner)return innerHolds(z);
 const l=z.line;if(!l)return power>=z.size;
 const left=l.units.filter(u=>u.hp>0);
 if(!left.some(u=>u.attack))return true;
 if(!left.some(u=>!u.attack)&&(!z.field.wall||V(z.b).gap))return false;
 const effective=attack=>l.units.filter(u=>u.attack===attack).reduce((n,u)=>n+u.hp/u.max,0);
 return power+effective(false)>=Math.max(0,z.size-l.loss[1]*2)+effective(true)
}
function breakLine(z){
 if(!z.line)return;
 const d=estates[z.b],t=clock();
 for(const u of z.line.units){
  if(!u.hp)continue;
  const p=kin(V(u.i),u.uid);
  if(u.special==='post')continue;
  if(u.special==='relief'){
   const path=footway(d,u.pt,d.exit);
   (world.returning??=[]).push({uid:u.uid,i:u.i,b:z.b,j:u.j,path,t,ranged:u.ranged,armour:u.armour,attack:u.attack,relief:true,end:t+Math.max(3,path.total/77)})
  }else if(!u.attack){
   if(p)releaseCrew(V(u.i),p)
  }else{
   if(p){p.mission='';p.rescue='귀환 중';p.station=false;p.job=9;p.phase=0}
   if(V(z.b).occupation?.war===z.id){
    if(p)p.rescue='성 안 점령';
    continue
   }
   const path=footway(d,u.pt,d.exit);
   (world.returning??=[]).push({uid:u.uid,i:u.i,b:z.b,j:u.j,path,t,end:t+Math.max(3,path.total/77),mounted:u.mounted,ranged:u.ranged,armour:u.armour,attack:u.attack})
  }
 }
 if(z.field.camp||z.siege){
  const rubble=V(z.b).debris??=[];
  if(z.siege)rubble.push({pt:z.line.engine,kind:'wheel',t});
  if(z.field.camp)rubble.push({pt:z.line.fire,kind:'ash',t})
 }
}
function rollLoss(z,u){
 // Independent of the camera, speed and render frequency.
 let a=((Number.isFinite(z.id)?z.id:V(z.b).marchland?.war||z.b)*10937+Math.round(z.at*10)*3191+u.j*337+u.i*6271)>>>0;
 a=Math.imul(a^(a>>>16),0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);
 return ((a^(a>>>16))>>>0)/4294967296
}
function recordWarDeath(v,p,e,t){
 v.deaths++;v.fallen=(v.fallen||0)+1;
 leaveResident(v,p,'전사');
 if(v.elder===p.uid)v.elder=null;
 if(v.relief)reliefPlan(v);
 for(const q of v.people)if(e.family.includes(q.uid))noteLife(q,p.name+'을 기억하며 기도했다.',t);
 v.order=Math.max(0,v.order-3)
}
function casualty(z,u,t){
 const v=V(u.i),p=kin(v,u.uid),d=estates[z.b],home=estates[u.i];
 if(!p)return;
 const risk=.22+.08*Number(!!z.field.camp)+.07*Number(u.attack&&z.field.short>0)-.045*u.armour;
 const lethal=count(v)>6&&v.people.filter(q=>ageOf(q,t)>=18).length>3&&rollLoss(z,u)<risk;
 const spared=lethal&&shelter45(v,p,t),dead=lethal&&!spared;
 const close=q=>q.uid===p.spouse||p.parents.includes(q.uid)||q.parents.includes(p.uid)||q.parents.some(x=>p.parents.includes(x));
 const family=v.people.filter(q=>q!==p&&close(q)).map(q=>q.uid);
 const taken=(world.aid||[]).filter(q=>q.home===v.i).map(q=>q.bed);
 const spots=Array.from({length:12},(_,j)=>paths(home).snap(offset(home.shrine,(dead?-1:1)*(70+(j%3)*84),32+Math.floor(j/3)*47)));
 const bed=wardBerth(home,spots[0],taken);
 const path=footway(d,u.pt,v.i!==z.b?d.exit:bed),pickup=t+3.6,leave=pickup+Math.max(3,path.total/64);
 const back=v.i!==z.b?footway(home,home.exit,bed):null,arrive=leave+(back?3+back.total/64:0);
 const event={waiting:true,uid:p.uid,name:p.name,age:ageOf(p,t),home:v.i,b:z.b,war:z.id,pt:u.pt,t,pickup,leave,back,arrive,
  path,bed,dead,family,friend:p.friend,house:p.house,attack:u.attack,j:u.j};
 (world.aid??=[]).push(event);
 z.line.loss[Number(u.attack)]++;
 (V(z.b).debris??=[]).push({pt:u.pt,t,kind:'shield',i:u.i});
 if(u.special)delete p.route;
 p.mission='';p.station=false;p.job=9;p.phase=0;p.path=[];
 if(dead){
  recordWarDeath(v,p,event,t)
 }else{
  event.injury=newWound(event,p,u.armour);if(spared)event.injury.grade=2;
  p.rescue='부상';p.wounds=(p.wounds||0)+1;
  noteLife(p,villages[z.b]+' 전투 · '+woundLabel(event),t)
 }
 atVillage(v.i,()=>add(p.name+' · '+(dead?'전사':'부상')+' · '+villages[z.b],'전투'))
}
function serviceFor(v,e,t){
 const d=estates[v.i],nav=paths(d);
 const adults=v.people.filter(p=>able(p)&&ageOf(p,t)>=18&&!limitedWork(p));
 // 어른 둘이 없는 마을에서는 하루를 기다린 뒤 남은 사람과 병사들이 장례를 치른다.
 if(adults.length<2){if(t<(e.diedAt??e.arrive)+riteWait)return;e.quiet=true}
 v.burials=(v.burials||0)+1;
 e.grave=nav.snap(offset(d.shrine,-67+((v.burials-1)%3)*42,92));
 e.procession=footway(d,e.bed,e.grave);
 const family=v.people.filter(q=>e.family.includes(q.uid)&&able(q)&&ageOf(q,t)>=5);
 const attendees=family.length?family:v.people.filter(q=>able(q)&&ageOf(q,t)>=18).sort((a,b)=>Number(b.uid===e.friend)-Number(a.uid===e.friend));
 e.kin=!!family.length;
 e.pall=attendees.slice(0,3).filter(p=>ageOf(p,t)>=18&&!limitedWork(p)).slice(0,2).map(p=>p.uid);
 const extras=adults.filter(p=>!e.pall.includes(p.uid)).slice(0,2-e.pall.length);
 e.pall.push(...extras.map(q=>q.uid));
 const group=attendees.slice(0,3);
 const gather=(q,j)=>{
  assignHand(v,q,'장례 참석');
  const grip=e.pall.indexOf(q.uid);
  const to=nav.snap(grip<0?offset(e.bed,32*j-32,36):offset(e.bed,grip?-33:33,0));
  const route=footway(d,[q.x,q.y],to);
  return {uid:q.uid,route,duration:Math.max(1,route.total/76),
   walk:footway(d,to,nav.snap(offset(e.grave,34*(j%3)-34,37+35*Math.floor(j/3))))}
 };
 e.mourners=group.map(gather);
 e.porters=extras.map((q,k)=>gather(q,k+group.length));
 e.start=t;e.gather=t+Math.max(3,...e.mourners.concat(e.porters).map(a=>a.duration+1.3));
 e.bury=e.gather+Math.max(4,e.procession.total/34);e.end=e.bury+8;
 atVillage(v.i,()=>add(e.name+'의 장례를 치른다.','추모'))
}
function aidSite(e,t){
 if(t<e.pickup)return e.pt;
 if(t<e.leave)return tread(e.path,(t-e.pickup)/(e.leave-e.pickup));
 if(t<e.arrive&&e.back)return tread(e.back,(t-e.leave-3)/(e.arrive-e.leave-3));
 if(e.procession&&t>e.gather)return tread(e.procession,(t-e.gather)/(e.bury-e.gather));
 if(e.walkHome)return tread(e.walkHome,(t-e.recovered)/(e.end-e.recovered));
 return e.bed
}
function aidTick(){
 const t=clock();
 if(world.returning?.length)world.returning=world.returning.filter(r=>{
  if(t<r.end)return true;
  const v=V(r.i),p=kin(v,r.uid);
  if(p){if(t-p.soul.lastAt<96)record45(v,'귀환',p.name+' · 전장에서 돌아왔다.',p);
   if(r.relief)noteLife(p,villages[r.b]+'에서 원군 임무를 마치고 귀환했다.',t);
   setFoot(p,paths(estates[r.i]).snap(estates[r.i].exit));releaseCrew(v,p)}
  return false
 });
 for(const v of world.v)if(v.debris?.length&&Number.isInteger(t))v.debris=v.debris.filter(a=>t-a.t<64);
 if(!world.aid?.length)return;
 // Admit all arrivals before assigning beds to the most serious cases.
 const towns=new Set();
 for(const e of world.aid){
  const v=V(e.home);handleTransport(e,v,t);
  if(e.dead||t<e.arrive||e.walkHome)continue;
  if(e.start==null)startTreatment(v,kin(v,e.uid),e,t);
  if(e.injury&&!e.outcome)towns.add(v)
 }
 for(const v of towns)for(const e of triage(v))callHealer(v,e,t);
 world.aid=world.aid.filter(e=>{
  const v=V(e.home),p=e.dead?null:kin(v,e.uid);
  if(p){
   p.rescue=t<e.pickup?'부상':t<e.arrive?'후송 중':e.walkHome?'회복 후 귀가':'치료 중';
   if(t>=e.leave||e.home===e.b)setFoot(p,aidSite(e,t))
  }
  if(t<e.arrive)return true;
  if(!e.dead){
   findNurse(v,e,t);woundReview(v,p,e,t);
   if(e.dead)return true
  }
  if(e.dead&&!e.start){
   if((sealed(v)||v.raid)&&t<(e.diedAt??e.arrive)+litterLimit||world.aid.some(o=>o!==e&&o.home===v.i&&o.mourners&&t<o.end))return true;
   serviceFor(v,e,t);if(!e.start)return true
  }
  for(const a of (e.mourners||[]).concat(e.porters||[])){
   const q=kin(v,a.uid);
   if(!q)continue;
   setFoot(q,t<e.gather?tread(a.route,(t-e.start)/a.duration):tread(a.walk,(t-e.gather)/(e.bury-e.gather)));
   if(t>=e.end)releaseCrew(v,q)
  }
  const nurse=kin(v,e.helper);
  if(nurse&&!e.walkHome)setFoot(nurse,tread(e.approach,(t-(e.nurseStart??e.start))/(e.nurseAt-(e.nurseStart??e.start)||1)));
  if(!e.dead&&!e.walkHome&&t>=e.recovered&&!sealed(v)){
   if(nurse){commend(v,nurse,"care",p);releaseCrew(v,nurse)}
   e.walkHome=footway(estates[v.i],e.bed,doorOf(v,p));
   e.recovered=t;e.end=t+Math.max(1,e.walkHome.total/(51*paceOf(p)))
  }
  if(!e.end||t<e.end)return true;
  if(p){
   noteLife(p,'치료를 마치고 집으로 돌아왔다.',t);
   releaseCrew(v,p)
  }else if(e.dead){
   const stones=v.graves??=[];
   stones.unshift({uid:e.uid,name:e.name,pt:e.grave,t});
   if(stones.length>3)stones.pop()
  }
  return false
 })
}
