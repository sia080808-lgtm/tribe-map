// Incidents run on the same tenth-second clock as residents, even off screen.
// Everything needed to resume (including the escape path and cargo) is saved.
function working(v,key){return v.b[key]&&!v.damage?.[key]?v.b[key]:0}
function covertRoll(){
 const n=world.covert??={seed:(world.seed^7153391)>>>0,serial:0,queue:[],stats:{}};
 n.seed=(Math.imul(n.seed,1664525)+1013904223)>>>0;
 return n.seed/4294967296
}
function tallyRaid(k){const a=world.covert.stats;a[k]=(a[k]||0)+1}
function footway(d,a,b){
 const nav=paths(d),pt=nav.snap(a),nodes=[pt,...nav.pathFrom(pt,b)],length=[0];
 for(let j=1;j<nodes.length;j++)length.push(length[j-1]+dist(nodes[j],nodes[j-1]));
 return {nodes,length,total:length.at(-1)}
}
function tread(route,u){
 const {nodes:p,length:l,total}=route,at=limit(u,0,1)*total;
 let j=1;while(j<l.length-1&&at>l[j])j++;
 const a=p[j-1],b=p[j],f=(at-l[j-1])/(l[j]-l[j-1]||1);
 return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.sign(b[0]-a[0])||Math.sign(p.at(-1)[0]-p[0][0])||1]
}
function scheduleRaid(e){
 if(e.kind!=='sabotage'||!['granary','rumor','gate','cattle'].includes(e.sub))return;
 if(!world.covert)covertRoll();
 const t=clock(),hour=dayTime(t);
 const start=t+(hour>=21&&hour<28?0:(21-hour+40)%40);
 world.covert.queue.push({b:e.place,a:st.lords[e.by]?.seat??-1,kind:e.sub,caught:!!e.caught,event:e.id,start})
}
function crew(v,at,job,guard=false){
 const score=p=>dist(at,[p.x,p.y])+(p.job===8?(guard?-1600:700):0);
 const p=v.people.filter(p=>able(p)&&!p.call&&!p.flight&&!p.custody&&!p.errand&&ageOf(p,v.t)>=18).sort((a,b)=>score(a)-score(b))[0];
 if(p){cancelTask(v,p);p.rescue=job;p.phase=0;p.job=guard?8:9;p.task='';p.path=[];p.aim=[p.x,p.y]}
 return p
}
function releaseCrew(v,p){
 if(!p)return;
 delete p.rescue;p.job=9;p.phase=0;p.aim=[p.x,p.y];p.path=[];
 if(sealed(v)){startFlight(p,v.t);return}
 atVillage(v.i,()=>assign(p))
}
function setFoot(p,pt){
 p.x=pt[0];p.y=pt[1];p.dir=pt[2]||p.dir;p.aim=[p.x,p.y]
}
function westPaddock(d){return d.i===2&&(d.level>=4||d.yardLevel===4)}
function pasture(d){return d.i===2?paddock(d).feed:d.district?rangeCells(d)[0]:paths(d).snap(offset(d.fields[0],0,-68))}
function beginRaid(spec){
 const {a,b,kind}=spec,v=V(b),d=estates[b],nav=paths(d);
 if(v.incident||ruins.has(v))return false;
 if(!world.covert)covertRoll();
 const actor=kind==='kitchen'?null:V(a)?volunteers(V(a),1,'raider',b)[0]:takeVisitor(v,'raider');
 if(kind!=='kitchen'&&!actor)return false;
 const target=spec.key||(working(v,'barn')?'barn':'h1');
 const roof=d.sites[target];
 const place=kind==='convoy'?front(d,Math.min(139,dist(d.gate,d.exit)*.57)):
  kind==='cattle'?pasture(d):kind==='gate'?front(d,15):
  kind==='rumor'?offset(working(v,'market')?d.market:d.square,0,27):offset(roof,-18,18);
 const end=nav.snap(place);
 const grove=d.trees.map(([x,y])=>[x,y]).sort((x,y)=>dist(x,end)-dist(y,end))[0];
 const ranch=kind==='cattle'&&b===2;
 const entry=ranch?paddock(d).entry:grove;
 const path=footway(d,entry,end),out=footway(d,end,entry);
 if(ranch){
  const beyond=footway(d,entry,westPaddock(d)?[270,205]:[355,205]);
  for(let j=1;j<beyond.nodes.length;j++){
   out.nodes.push(beyond.nodes[j]);out.length.push(out.total+beyond.length[j])
  }
  out.total+=beyond.total;
  path.nodes=out.nodes.slice().reverse();path.length=out.length.map(x=>out.total-x).reverse();path.total=out.total
 }
 const contact=clock()+limit(path.total/108,3.2,7),hit=contact+1.5;
 const z=v.incident={...spec,actor,name:enlisted(actor)?.name,id:++world.covert.serial,start:clock(),contact,hit,target,end,path,out,
   run:limit(out.total/102,3.5,7),flame:['fire','granary','wreck','kitchen'].includes(kind)};
 if(kind==='kitchen'){z.hit=clock()+.1;z.contact=clock();z.run=0}
 if(kind==='convoy'){
  const trip=world.roads[z.road].trip;
  trip.ambush=z.id;trip.end=z.hit+z.run+1.2;
  z.wagon=footway(d,d.exit,end);z.delivery=footway(d,end,front(d,-32));
 }
 if(spec.link||kind==='gate'||kind==='rumor'){
  const who=crew(v,end,kind==='gate'?'문지기':kind==='rumor'?'소문 듣기':'내통',kind==='gate');
  if(who){
   z.friend=who.uid;z.meet=footway(d,[who.x,who.y],offset(end,31,0));
   if(spec.link)tallyRaid('inside')
  }
 }
 tallyRaid(kind);
 return true
}
// Independent lords prefer wealthier rivals. A compact force may raid instead
// of challenging a stronger army. Respect treaties and the existing spy network.
function chooseRaid(convoy){
 if(!convoy&&world.roads.some(r=>r.war))return;
 const options=[];
 for(const v of world.v){
  const b=v.i,m=leader(b);
  if(st.log.some(e=>e.prov===b&&e.kind==='revolt'&&st.t-e.t<4))continue;
  if(v.incident||sealed(v)||v.raid||ruins.has(v)||m.seat!==b||(v.safeUntil||0)>clock())continue;
  const wagon=convoy&&world.roads.find(r=>r.trip?.b===b&&!r.trip.ambush&&r.trip.end-clock()>=5&&r.trip.end-clock()<=11);
  if(convoy&&!wagon)continue;
  for(const r of world.roads.filter(r=>involved(r,b))){
   const a=partner(r,b),u=V(a),l=leader(a);
   if(l===m||l.seat!==a||l.liege!=null||u.gold<3||u.raid||ruins.has(u)||u.incident||
      (u.raidAgain||0)>clock()||wagon&&wagon.trip.a===a||SIM.sameRealm(st,l,m))continue;
   const link=sourceLink(a,b),rel=connection(a,b),weak=nArmy(u)+u.council.drill<nArmy(v)+v.council.drill;
   if(r.truce||rel==='동맹'||rel==='우호'||rel==='중립'&&!link&&!(weak&&v.gold>u.gold+6))continue;
   const score=covertRoll()*3+(weak?3:0)+(link?3:0)+(rel==='적대'?3:0)+Math.min(3,v.gold/12)+(reportAt(a,b)?2:0)-watchmen(v)*.6;
   options.push({a,b,score,link:!!link||Math.max(...v.council.anger)>60&&v.order<65,road:wagon?.id})
  }
 }
 const pick=options.sort((a,b)=>b.score-a.score)[0];if(!pick)return;
 const {a,b}=pick,u=V(a),v=V(b);
 const works=['forge','mill','market','barn','book'].filter(k=>working(v,k));
 const key=works[Math.floor(covertRoll()*works.length)]||['h1','h2','h3'].find(k=>working(v,k));
 if(!convoy&&!key)return;
 const kind=convoy?'convoy':clock()>40&&(v.cows||stock(v,2))&&covertRoll()<(stock(v,2)?.47:.2)?'cattle':key==='forge'||key==='mill'&&covertRoll()<.5?'wreck':'fire';
 if(!beginRaid({...pick,kind,key}))return;
 u.gold-=2;u.raidAgain=clock()+192;v.safeUntil=clock()+165
}
function ignite(v,key,secondary=false){
 if(!v.b[key]||v.damage?.[key])return;
 const d=estates[v.i],t=clock(),roof=d.sites[key],nav=paths(d);
 cancelWater(v);
 const well=waterSite(d),door=nav.snap(offset(roof,0,20));
 const f=(v.damage??={})[key]={key,at:t,water:0,need:secondary?2:3,secondary,work:0,well,door,team:[]};
 if(secondary)tallyRaid('spread');
 reliefPlan(v);
 if(!sealed(v))sendWater(v,f)
}
function sendWater(v,f){
 const {well,secondary}=f;
 for(let i=f.team.length;i<(secondary?1:2);i++){
  const p=crew(v,well,'물 긷기');if(!p)break;
  f.team.push(bucketRoute(v,p,f,i))
 }
}
function bucketPose(b,t){
 const q=t-b.begin,approach=Math.max(.6,b.fetch.total/124);
 if(q<approach)return {pt:tread(b.fetch,q/approach),act:'run'};
 const cycle=2*b.leg+1.92,n=(q-approach)/cycle,k=(q-approach)%cycle;
 if(k<1)return {pt:tread(b.carry,0),act:'dip',q:k};
 if(k<1+b.leg)return {pt:tread(b.carry,(k-1)/b.leg),act:'carry'};
 if(k<1.92+b.leg)return {pt:tread(b.carry,1),act:'pour',q:(k-1-b.leg)/.92,round:Math.floor(n)+1};
 const pt=tread(b.carry,1-(k-1.92-b.leg)/b.leg);pt[2]*=-1;return {pt,act:'run'}
}
function fireTick(v,f){
 const d=estates[v.i],t=clock(),age=t-f.at;
 if(!f.out){
  if(f.siege&&!sealed(v)&&f.team.length<2)sendWater(v,f);
  for(const b of f.team){
   const p=kin(v,b.uid);if(!p)continue;
   const a=bucketPose(b,t);setFoot(p,a.pt);
   p.rescue=a.act==='pour'?'불 끄기':a.act==='carry'?'물 나르기':'물 긷기';
   if(a.act==='pour'&&a.q>.58&&b.done!==a.round){f.water++;v.water.fire++;b.done=a.round;tallyRaid('bucket')}
  }
  if(!f.secondary&&!f.checked&&age>=4.3){
   f.checked=true;
   const key=Object.keys(v.b).filter(k=>/^(h\d+|barn|forge|mill|market|book)$/.test(k)&&!v.damage[k]&&!v.abandoned[k]&&dist(d.sites[k],d.sites[f.key])<195).sort((x,y)=>dist(d.sites[x],f.door)-dist(d.sites[y],f.door))[0];
   if(key&&f.water<2&&covertRoll()<(v.factor<1?.76:.48))f.spark=key
  }
  if(f.spark&&age>=5.5){
   if(f.water<f.need)ignite(v,f.spark,true);
   delete f.spark
  }
  if(f.water>=f.need||age>=32||!v.b[f.key]){
   f.out=t;f.burnt=f.water<f.need;
   for(const b of f.team)releaseCrew(v,kin(v,b.uid));
   f.team=[];tallyRaid(f.burnt?'burnt':'extinguished')
  }
  return
 }
 if(ruins.has(v)||!v.b[f.key]){
  releaseCrew(v,kin(v,f.builder));delete v.damage[f.key];reliefPlan(v);return
 }
 // Pause at night. The village pays once, even across several work days.
 if(t-f.out<1||curfew(t)||v.raid||sealed(v)){
  if(f.builder){releaseCrew(v,kin(v,f.builder));delete f.builder}
  return
 }
 if(!payForRepair(v,f))return;
 let p=kin(v,f.builder);
 if(!p){
  p=crew(v,f.door,'목재 운반');if(!p)return;
  f.builder=p.uid;f.began=t;
  f.route=footway(d,[p.x,p.y],f.door);
  f.ready=t+Math.max(.85,f.route.total/93);
 }
 setFoot(p,tread(f.route,(t-f.began)/(f.ready-f.began)));
 if(t<f.ready)return;
 p.rescue='수리 중';f.work+=.1/(f.burnt?48:f.secondary?14:28);
 if(f.work>=1){
  releaseCrew(v,p);delete v.damage[f.key];tallyRaid('rebuilt');
  reliefPlan(v);
  atVillage(v.i,()=>add(buildings[f.key][0]+' 수리를 마쳤다.','건축'))
 }
}
function raiderAt(z,t){
 if(z.kind==='kitchen')return [...z.end,1];
 if(z.caught&&t>=z.intercept)return tread(z.out,.87);
 if(t<z.contact)return tread(z.path,(t-z.start)/(z.contact-z.start));
 if(t<z.hit)return [...z.end,1];
 return tread(z.out,(t-z.hit)/z.run)
}
function raidTick(v,z){
 const t=clock(),d=estates[v.i],u=V(z.a);
 if(z.friend){
  const p=kin(v,z.friend);
  if(t<z.hit)setFootIfPresent(p,tread(z.meet,(t-z.start)/(z.contact-z.start)));
  else {releaseCrew(v,p);delete z.friend}
 }
 if(!z.struck&&t>=z.hit){
  z.struck=true;
  const guard=z.kind!=='kitchen'&&crew(v,z.end,'추격',true);
  if(guard){
   const reach=footway(d,[guard.x,guard.y],z.end);
   z.guard=guard.uid;z.approach=reach;
   const ready=limit(reach.total/158,.48,4.2);
   z.delay=z.link?1.15:.28;
   z.caught??=covertRoll()<limit(.44+.095*watchStrength(v)-.06*ready-(z.link?.27:0),.08,.9);
   z.arrive=z.hit+z.delay+Math.min(ready,z.run*(z.caught?.36:.62));
   z.intercept=z.hit+z.run*.87
  }
  if(z.caught&&!guard)z.intercept=z.hit+z.run*.87;
  if(z.kind==='convoy'){
   const trip=world.roads[z.road].trip;
   if(trip?.ambush===z.id){
    const protectedLoad=trip.escort&&kin(V(trip.a),trip.escort)?.mission==='escort57';
    z.loot=Math.ceil(trip.n/(protectedLoad?4:2));trip.n-=z.loot;trip.stolen=z.loot;
    z.cargo=trip.g
   }
  }
  if(z.kind==='cattle'){
   z.horses=Math.min(2,freeHerd(v).length);z.cows=Math.min(2-z.horses,v.cows??2);
   z.herd=freeHerd(v).slice(0,z.horses).map(h=>takeHorse(v,h));v.cows=(v.cows??2)-z.cows
  }
  if(z.flame){
   if(z.kind==='fire'&&z.target==='barn')v.food=Math.max(0,v.food-Math.ceil(v.food*.08));
   ignite(v,z.target)
  }
 }
 if(z.guard){
  const p=kin(v,z.guard);
  if(p)setFoot(p,pursuit(z,t));
 }
 if(z.caught&&!z.booked&&t>=z.intercept){
  z.booked=true;tallyRaid('captured');
  if(z.kind==='convoy'){
   const trip=world.roads[z.road].trip;
   if(trip?.ambush===z.id&&u){
    trip.n+=z.loot;trip.stolen=0
   }
  }
  // Engine sabotage already applied its diplomatic consequences exactly once.
  const seized=raiderAt(z,t).slice(0,2),escortAt=z.hit+z.run+1.25;
  const crime=({convoy:'상단 약탈',cattle:'가축 절도',granary:'곳간 방화',gate:'문지기 매수',rumor:'유언비어 유포',fire:'방화',wreck:'시설 파괴'})[z.kind]||'습격';
  const name=z.name||'습격자';
  if(!z.event&&u&&leader(z.a)!==leader(v.i)){
   detain({a:z.a,b:v.i,name,uid:z.actor?.uid,kind:z.kind==='fire'?'arson':'raid',party:2,source:holder(z.a),target:holder(v.i),seized,escortAt},crime)
  }else holdVisitor(v,z.actor,crime,z.flame?'arson':'raid',seized,{start:escortAt,proof:z.kind!=='rumor'})
 }
 if(t>=z.hit+z.run+(z.caught?1.25:.35)){
  if(z.kind==='convoy'&&z.loot&&!z.caught&&u)change(u,z.cargo,z.loot);
  if(z.kind==='cattle'){
   const dest=z.caught||!u?v:u;
   if(z.herd)z.herd.forEach(h=>stableHorse(dest,h));else change(dest,2,z.horses);dest.cows=(dest.cows??2)+z.cows;
   tallyRaid(z.caught?'rescued':'rustled')
  }
  const guard=kin(v,z.guard);
  if(guard&&z.booked)noteLife(guard,'습격자를 쫓아 체포했다.',t);
  sendHome(z.actor,villages[v.i]+' 습격을 마치고 귀환했다.');
  releaseCrew(v,guard);delete v.incident;
  if(z.kind!=='kitchen')tallyRaid(z.caught?'caught':'escaped')
 }
}
function setFootIfPresent(p,pt){if(p)setFoot(p,pt)}
function pursuit(z,t){
 if(t<z.arrive)return tread(z.approach,(t-z.hit-z.delay)/(z.arrive-z.hit-z.delay));
 const u=(t-z.arrive)/((z.caught?z.intercept:z.hit+z.run)-z.arrive);
 return tread(z.out,u*(z.caught?.87-Math.min(.12,21/(z.out.total||1)):.70))
}
function incidentTick(){
 const t=clock(),hour=dayTime(t);
 if(!world.covert)covertRoll();
 if(t===.1||hour===0||Math.round(t*10)%960===0)for(const v of world.v){
  v.cows??=2;
  if(Math.round(t*10)%960===0&&v.cows>0&&v.cows<4&&v.food>=count(v)*2)v.cows++
 }
 const q=world.covert.queue;
 for(let j=q.length-1;j>=0;j--){
  const e=q[j];
  if(e.start<=t&&!V(e.b).incident){beginRaid(e);q.splice(j,1)}
 }
 if(hour===21&&(t===21||covertRoll()<.47))chooseRaid(false);
 if(hour===12&&t>40&&covertRoll()<.48)chooseRaid(true);
 for(const v of world.v){
  if(v.incident)raidTick(v,v.incident);
  if(v.damage)for(const f of Object.values(v.damage))fireTick(v,f);
  if(v.relief)reliefPlan(v)
 }
}
