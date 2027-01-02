// The inner fight uses the same participants, hit points and campaign deadline.
function openWard(z,t){
 const d=estates[z.b],v=V(z.b),nav=paths(d);
 const route=footway(d,d.gate,d.square);
 const rally=d.inner?nav.snap(offset(d.innerGate,-d.out[0]*26,-d.out[1]*26)):nav.snap(tread(route,Math.min(.78,198/route.total)));
 const near=dist(d.hall,d.gate)<=dist(d.shrine,d.gate)?'hall':'chapel';
 z.inner={at:t,rally,near,clashes:0};
 if(d.inner)z.inner.second=d.level;
 if(d.level===5){z.inner.barHits=0;z.inner.barAt=t}
 const a=v.alarm;
 if(a){
  a.inner=t;a.moves=0;
  // Leave the nearer refuge only when the far door is actually reachable.
  const far=near==='hall'?'chapel':'hall';
  const target=offset(far==='hall'?d.hall:d.shrine,0,23);
  const probe=nav.refugeRoutes([target],warHazards(d,z,t));
  const guests=refugeGuests(v,near);
  for(const [j,p] of guests.entries()){
   if(probe([p.x,p.y]).index<0)continue;
   p.flight.transfer=far;p.flight.depart=t+.12*(j%10)+.19*Math.floor(j/10)
  }
 }
 for(const u of z.line.units)if(u.hp){
  const side=(u.j%2?1:-1)*(13+19*Math.floor(u.j/2));
  const back=u.attack?14:u.ranged?-52:-14;
  const [x,y]=d.out;
  u.goal=nav.snap(offset(rally,x*back-y*side,y*back+x*side));
  u.phase='inner';u.next=t+.7;u.rethink=0;delete u.target;
  if(!u.attack){
   const p=kin(v,u.uid);if(p)p.rescue='성 안 수비'
  }
  // An attacker must pass the broken doorway before engaging the second line.
  const outside=(u.pt[0]-d.gate[0])*x+(u.pt[1]-d.gate[1])*y>0;
  u.through=(u.attack||u.special==='relief')&&outside;
  if(d.level===5&&u.attack)u.bar=nav.snap(offset(d.innerGate,19*x-12*y*Math.sign(side),19*y+12*x*Math.sign(side)));
  marchPath(d,u,u.through?front(d,-27,Math.sign(side)*12):u.bar||u.goal,u.mounted?114:u.attack?80:93,t)
 }
 atVillage(v.i,()=>add('성문이 뚫렸다. 수비대가 안쪽 길목으로 물러나 두 번째 방어선을 세운다.','성 안 전투'))
}
function wardReady(z,u,t){
 const d=estates[z.b];
 if(u.through){
  if(u.walking)return false;
  u.through=false;
  marchPath(d,u,u.bar||u.goal,u.mounted?112:83,t)
 }
 const h=z.inner;
 if(u.bar){
  if(u.walking)return false;
  if(!h.opened&&t>=h.barAt){
   h.barAt=t+.68;u.swing=t;
   if(++h.barHits>=3)h.opened=t
  }
  if(!h.opened)return false;
  delete u.bar;marchPath(d,u,u.goal,u.mounted?112:83,t)
 }
 if(h.second===5&&!h.opened&&!u.ranged)return false;
 if(u.attack&&dist(u.pt,h.rally)<78)h.entered??=t;
 if(!u.attack&&u.walking&&!u.posted)return false;
 if(!u.attack)u.posted=true;
 if(u.attack&&u.walking&&dist(u.pt,h.rally)>73&&!u.engaged)return false;
 if(!u.attack&&!h.entered&&!u.ranged)return false;
 u.engaged=true;
 return true
}
function innerHolds(z){
 if(z.inner.second===5&&!z.inner.opened)return true;
 const live=z.line.units.filter(u=>u.hp>0),def=live.filter(u=>!u.attack);
 const force=group=>group.reduce((sum,u)=>sum+u.hp/u.max,0);
 const enemy=live.filter(u=>u.attack&&!u.through&&dist(u.pt,z.inner.rally)<165);
 if(!enemy.length)return !z.inner.entered||!!def.length||!live.length;
 if(!def.length)return false;
 return force(def)+wallReserve57(V(z.b))*.18+(z.inner.second?.35:0)+.09*V(z.b).council.drill>=force(enemy)+Math.min(.48,z.size*.025)
}
function wardMessage(z){
 if(!z.line.units.some(u=>u.hp&&u.attack))return '수비대가 성 안으로 들어온 적을 막아냈어요.';
 if(z.inner.second===5&&!z.inner.opened)return '외성이 뚫렸어요. 내성문에서 적을 막고 있어요.';
 if(!z.inner.entered)return '성문이 뚫렸어요. 수비대가 안쪽 길목으로 물러나요.';
 if(!z.line.units.some(u=>u.hp&&!u.attack))return '안쪽 수비대가 쓰러졌어요. 적군이 대청으로 향해요.';
 return '안쪽 길목에서 수비대와 적군이 맞붙었어요.'
}
// Settlement is resolved once. Survivors still have to walk to their targets,
// take what is actually there and leave through the gate before the all-clear.
function seizedTown(z,owner,ransom){
 const v=V(z.b),d=estates[z.b],nav=paths(d),t=clock(),a=v.alarm;
 const live=z.line.units.filter(u=>u.attack&&u.hp);
 if(!live.length||!a)return;
 const squad=live.map(u=>({uid:u.uid,i:u.i,j:u.j,pt:u.pt,at:t,legs:[],ranged:u.ranged,armour:u.armour,attack:u.attack}));
 const o=v.occupation={war:z.id,from:z.a,at:t,squad};
 a.fell=t;a.gold=0;a.grain=0;a.ransom=0;
 const door=k=>nav.snap(offset(k==='hall'?d.hall:k==='chapel'?d.shrine:d.sites[k],0,24));
 const homes=homeKeys(v).filter(k=>working(v,k)&&!v.abandoned[k]);
 homes.sort((x,y)=>dist(door(x),d.gate)-dist(door(y),d.gate));
 const shelter=homes.length>1?homes.at(-1):null;
 const addLeg=(m,task,pt,wait,stay)=>{
  const start=Math.max(m.at,t+wait),route=footway(d,m.pt,pt);
  const arrive=start+Math.max(.5,route.total/103);
  const leg={task,start,route,arrive,until:arrive+stay};
  m.legs.push(leg);m.pt=route.nodes.at(-1);m.at=leg.until;return leg
 };
 const hall=door('hall');
 squad.sort((x,y)=>dist(x.pt,hall)-dist(y.pt,hall));
 const warned=!!(working(v,'tower')||activeLaw(v,'watch')||v.council.drill>=5);
 const chase=addLeg(squad[0],'hall',hall,warned?1.6:0,3.4);
 const extra=()=>squad.slice(1).sort((a,b)=>a.at-b.at)[0]||squad[0];
 const store=working(v,'barn')?'barn':working(v,'market')?'market':'square';
 a.store=store;
 addLeg(extra(),'loot',store==='square'?nav.snap(d.square):door(store),1.3,3.2);
 addLeg(extra(),'chapel',door('chapel'),2.4,2.9);
 if(homes.length){
  o.house=homes[0];addLeg(extra(),'torch',door(o.house),4,1.9)
 }
 for(const m of squad)if(!m.legs.length)addLeg(m,'patrol',nav.snap(offset(d.square,(m.j%3-1)*40,25)),0,3);
 // A lord can only be at their own seat. A remote manor has a steward.
 if(owner){
  const hide=shelter?door(shelter):door('chapel');
  const route=footway(d,hall,hide),start=t+(warned?.25:Math.max(.5,2.1-v.council.drill*.12));
  const caught=ransom||chase.arrive<=start+1.3||live.length>=4&&v.council.drill<4;
  const fate=ransom?'captive':caught?(v.gold>=3?'captive':'yield'):'escape';
  o.lord={record:owner.record,id:owner.id,name:owner.name,arm:owner.arm,fate,route,start,
   arrival:start+route.total/104,contact:chase.arrive,paid:ransom};
  a.ruler=owner.name;
 }else a.fate='steward';
 const leave=Math.max(...squad.map(m=>m.at))+.65;
 o.leave=leave;
 for(const [j,m] of squad.entries()){
  const e=addLeg(m,'withdraw',d.gate,leave-t+j*.27,0);
  m.exit=footway(d,m.pt,d.exit);m.end=e.until+Math.max(1,m.exit.total/89)
 }
 o.clear=Math.max(...squad.map(m=>m.at))+.5;
 if(o.lord&&o.lord.fate==='escape')o.clear=Math.max(o.clear,o.lord.arrival+.3);
 a.occupiedUntil=o.clear;
 broadcast(villages[z.b]+' 안쪽 방어선이 무너졌다. 주민들은 철수 신호를 기다린다.','점령',z.a,z.b)
}
function occupierPose(m,t){
 if(t>m.at)return {pt:tread(m.exit,(t-m.at)/(m.end-m.at)),leg:m.legs.at(-1),walking:true,age:t-m.at};
 const leg=m.legs.find(e=>t<e.until)||m.legs.at(-1);
 const q=(t-leg.start)/(leg.arrive-leg.start);
 return {pt:tread(leg.route,q),leg,walking:q>=0&&q<1,age:t-leg.arrive}
}
function fateLabel(fate){
 return ({escape:'뒷길로 탈출',yield:'항복',captive:'생포',steward:'관리인 항복',held:'수비 성공'})[fate]||'성 안에 머무름'
}
function occupationTick(v){
 const o=v.occupation,a=v.alarm,t=v.t,d=estates[v.i],w=V(o.from),lord=o.lord;
 if(lord&&!a.fate&&t>=(lord.fate==='escape'?lord.start:lord.contact)){
  a.fate=lord.fate;
  atVillage(v.i,()=>add(lord.name+' · '+fateLabel(a.fate),'영주'))
 }
 for(const m of o.squad)for(const leg of m.legs){
  if(leg.done||t<leg.arrive+.65)continue;
  leg.done=true;
  if(leg.task==='loot'){
   a.gold=Math.min(v.gold,7);a.grain=Math.min(v.food,Math.floor(count(v)*.85));
   v.gold-=a.gold;w.gold+=a.gold;v.food-=a.grain;w.food+=a.grain;
   a.looted=t;m.cargo=!!(a.gold+a.grain);
   broadcast(villages[v.i]+'에서 금화 '+a.gold+' · 식량 '+a.grain+' 약탈','약탈',o.from,v.i)
  }
  if(leg.task==='chapel'){
   a.chapel=t;
   atVillage(v.i,()=>add(refugeGuests(v,'chapel').length?'적군이 예배당에 들어오자 주민들이 몸을 낮추고 손을 들었다.':'적군이 빈 예배당을 수색했다.','점령'))
  }
  if(leg.task==='torch'&&working(v,o.house)){
   ignite(v,o.house);
   const f=v.damage[o.house];f.siege=o.war;f.checked=true;
   a.fire=o.house;
   atVillage(v.i,()=>add(homeName(o.house)+'에 불이 났다. 주민들은 화재 현장을 피해 대기한다.','화재'))
  }
 }
 if(lord&&lord.fate==='captive'&&!lord.released&&t>=o.leave){
  const n=lord.paid||Math.min(v.gold,Math.max(1,Math.ceil(v.gold*.2)),9);
  if(!lord.paid){v.gold-=n;w.gold+=n}
  a.ransom=n;lord.released=t;
  broadcast(lord.name+(n?' · 금화 '+n+'닢을 내고 풀려났다.':' · 항복을 조건으로 풀려났다.'),'석방',o.from,v.i)
 }
 if(t<o.clear)return;
 for(const m of o.squad){
  const p=kin(w,m.uid);if(p)p.rescue='귀환 중';
  (world.returning??=[]).push({uid:m.uid,i:m.i,b:v.i,j:m.j,path:m.exit,t:m.at,end:m.end,cargo:m.cargo,ranged:m.ranged,armour:m.armour,attack:m.attack})
 }
 if(lord?.fate==='escape'&&leader(v.i).id===lord.id&&!v.marchland?.exile){
  const path=footway(d,lord.route.nodes.at(-1),lord.route.nodes[0]);
  v.lordReturn={record:lord.record,name:lord.name,id:lord.id,arm:lord.arm,path,t,end:t+Math.max(1,path.total/72)}
 }
 delete v.occupation;liftAlarm(v)
}
