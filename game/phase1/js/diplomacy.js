// The engine owns decisions. The resident model owns supplies, losses and blessings.
let st;
function startPolitics(seed){
  st=SIM.create(seed,'seven');
  st.ext=true;st.plans=true;
  // SIM.feed excludes t=0. Initial weather is already rolled by SIM.create.
  world.lastId=st.nextEv-1;
  return SIM.view(st);
}
function applyClimate(){
  for(const v of world.v){
    v.factor=st.prov[v.i].wxf;
    v.weather=SIM.WX[st.wx.type].n;
  }
}
function villageInput(v){
  const n=count(v),b=v.b;
  return {people:n,foodMonths:v.food*3/n,order:v.order,silver:v.gold*10,
    attack:nArmy(v)+drillBonus(v)+3.5+(working(v,'forge')?2:0)+(stock(v,1)>0?2:0)+(stock(v,2)>0?2:0),
    defense:atVillage(v.i,()=>defense(null)),
    fort:v.gap?0:(b.fence?1:0)+(b.wall?2:0)+(b.tower?1:0),
    market:working(v,'market'),shrine:1,granary:working(v,'barn'),mill:working(v,'mill'),hungry:v.hunger>0};
}
function advanceMonth(){
  for(const v of world.v){
   const p=st.prov[v.i];
   if(v.t>=192){
    p.district=projectArea(v);p.strain=v.borough?.fatigue||0;
    p.reserves=v.food/count(v);
   }
   p.meetingsBanned45=barred45(v);
   SIM.sync(st,v.i,villageInput(v))
  }
  const previous=st.prov.map(p=>p.feast||0);
  SIM.step(st);
  for(const v of world.v)guildMonth57(v);
  politicsMonth();
  reckonWrongs();
  if(st.t%3===0)holyWar46();
  if(st.m===2)applyClimate(); // even normal years have a new local yield
  readEvents();realmGrants(previous);
}
function liveWar(id){return st.wars.find(w=>w.id===id&&!w.over)}
function blocked(r){
  return r.closed||r.embargo||r.atWar||!!r.war||
    world.pending.some(e=>e.roads.includes(r.id))||
    world.roads.some(edge=>edge.war?.roads.includes(r.id));
}
function leader(i){return st.lords[st.prov[i].owner]}
function treaty(a,b){return st.tr[SIM.key(a,b)]}
function bonded(t){return !!t&&(t.ally>st.t||!!t.marriage)}
function refreshLimits(){
  const snapshot=SIM.view(st);
  if(typeof indexScenes==='function')indexScenes(snapshot);
  for(const v of world.v){
    const info=snapshot.villages[v.i];
    landLimits.set(v,Math.round(info.living.cap));
    if(info.waste)ruins.set(v,info.wasteYears);else ruins.delete(v);
  }
  return snapshot;
}
function readEvents(){
  for(const l of st.lords)if(l.resident42&&!residentLord42(l))retire42(l,l.alive);
  const snapshot=refreshLimits(),changes=new Set();
  for(const e of SIM.feed(st,0,world.lastId)){
    applyFx(e);scheduleRaid(e);
    if(e.kind==='succ'&&e.lords.length===1){
     const l=st.lords[e.lords[0]];
     if(l?.alive&&leader(l.seat)===l)callCourt(V(l.seat),l.regent?'섭정 취임식':e.text?.includes('어른이 되어')?'친정 선포식':'영주 취임식')
    }
    world.lastId=e.id;
    if(e.shadow||e.quiet||!topics[e.kind])continue;
    if(e.kind==='war'&&liveWar(e.war))world.pending.push(e);
    if(['ally','marriage','betray','expire'].includes(e.kind))changes.add(SIM.key(...e.lords));
    tellEvent(e);
  }
  // A dead ruler or reunification can close a war without a peace event.
  for(const r of world.roads)if(r.war&&!liveWar(r.war.id))recall(r);
  world.pending=world.pending.filter(e=>liveWar(e.war));
  updateDiplomacy(changes,snapshot);
}
function updateDiplomacy(changes,snapshot){
  // Fall back to a local notice for a broken bond with no corresponding event.
  const prev=new Map(world.bonds.map(b=>[b.key,b])),next=[];
  for(const [key,t] of Object.entries(st.tr)){
    if(!bonded(t))continue;
    const [a,b]=key.split('-').map(id=>st.lords[id]);
    if(!a.alive||!b.alive||a.seat===b.seat||SIM.hostile(st,a.id,b.id))continue;
    next.push({key,a:a.seat,b:b.seat,married:!!t.marriage});
    if(!prev.has(key)&&changes.has(key))world.pacts++;
    prev.delete(key);
  }
  for(const {key,a,b} of prev.values()){
    if(!changes.has(key))broadcast(villages[a]+' · '+villages[b]+' 동맹 종료','외교',a,b);
  }
  world.bonds=next;
  for(const r of world.roads){
    const info=snapshot.roads[r.id],a=snapshot.villages[r.a].top,b=snapshot.villages[r.b].top;
    const t=a===b?null:treaty(a,b);
    r.trust=limit(info.trust/20,-5,5);
    r.atWar=!!info.war;
    r.ally=!r.atWar&&bonded(t);
    r.truce=info.truce;
    r.closed=info.closed;
    r.embargo=info.embargo||t?.embargo===0; // a numeric lord id can be zero
  }
}
function validPath(e){
  return e.route?.length>1&&e.route.at(-1)===e.target&&e.roads.length===e.route.length-1&&
    e.roads.every((id,i)=>world.roads[id]&&involved(world.roads[id],e.route[i])&&
      partner(world.roads[id],e.route[i])===e.route[i+1]);
}
function dispatchPending(){
  const waiting=[];
  let settled=false;
  for(const e of world.pending){
    const war=liveWar(e.war);
    if(!war)continue;
    // The engine settles field raids itself. Keep only the notice until peace.
    if(e.plan?.battle===false){waiting.push(e);continue}
    const a=e.route[0],b=e.target;
    // Wait for carts to arrive. Keep the original worker and escrow intact.
    const valid=validPath(e);
    const busy=V(a).rising||V(b).rising||V(a).occupation||V(b).occupation||conflict(a)||conflict(b)||e.roads.some(id=>world.roads[id]?.trip||
      world.roads.some(r=>r.war?.roads.includes(id)));
    if(!valid||!campaignTime(e,war).viable){
      const result=SIM.resolve(st,war.id,{win:'draw'});
      if(result.ok){
        world.standoffs=(world.standoffs||0)+1;
        minute(a,'회군',villages[b]+'에 가려던 군대가 돌아왔다. '+(!valid?'길이 끊겼다.':busy?'길이 막혔다.':'병사나 먹을 것이 모자랐다.'),b,true)
      }
      settled=true;
    }else if(busy||!march(e,war))waiting.push(e);
  }
  world.pending=waiting;
  if(settled)readEvents();
}
function encodeGame(chosen,view,atlasMode,paused=false){
  return JSON.stringify({world,engine:SIM.save(st),chosen,view,atlasMode,paused});
}
function decodeGame(raw){
  const data=JSON.parse(raw);
  // Reject incomplete records before replacing live state. Even a paused
  // first frame reads these arrays in the atlas, ticker and village HUD.
  const w=data?.world;
  if(w?.version!==4||!Array.isArray(w.v)||w.v.length!==7||!Number.isInteger(data.chosen)||!w.v[data.chosen]||
     !Array.isArray(w.news)||!Array.isArray(w.pending)||!Array.isArray(w.roads)||w.roads.length!==routes.length||
     w.roads.some(r=>!r||!w.v[r.a]||!w.v[r.b])||
     w.v.some((v,i)=>v?.i!==i||!Number.isFinite(v.t)||!Array.isArray(v.people)||!Array.isArray(v.log)||!v.b))return null;
  const engine=SIM.load(data.engine);
  if(!engine.ext||engine.world!=='seven'||engine.t!==Math.floor(data.world.v[0].t/8)||
     data.world.lastId>=engine.nextEv)return null;
  world=data.world;
  // Old saves could exceed the order ceiling after a prayer or construction.
  for(const v of world.v)v.order=limit(v.order,0,100);
  resetFortPlans(world.v);st=engine;st.plans=true;chosen=data.chosen;s=V(chosen);restoreEstates();adaptNames();refreshLimits();polityInit();setWatch();for(const v of world.v){readyHerd(v);initFamilies(v);if(v.damage&&!v.relief)reliefPlan(v,true)}
  if(!world.clearings){
   for(const v of world.v){
    const d=estates[v.i],before=d.district?{...d,fields:outerFields[v.i]}:d;
    for(const p of v.people){
     if(d.district)relocateWork(d,before,p);else retargetWildlife(d,p);
     if(p.rescue||p.mission||p.station)continue;
     if(p.outwork?.kind==='mason'&&p.phase===0&&!p.outwork.collect&&v.build?.yard)
      walkTo(p,blockSite(v,p.outwork.lot,p.outwork.action));
     else if((d.district||v.i===2)&&p.phase===0&&p.aim)walkTo(p,p.aim)
    }
   }
   world.clearings=1
  }
  // Existing expeditions keep their price, strength and settlement date.
  for(const r of world.roads)if(r.war&&!r.war.field){
   const z=r.war,b=V(z.b).b,wall=z.plan?.walls===0?0:b.wall?2:b.fence?1:0;
   z.field={wall,engine:'foot',price:[0,0,0],start:z.reach-6,end:z.end,
    advance:z.end-15,camp:false,sortie:0,strikes:[],hits:0,breach:0,supplied:true}
  }
  restoreAbilities();upgradeRosters();for(const v of world.v){prepareWater(v);foundChurch(v,true);if(v.b.market&&!v.fair55)openFair55(v,true)}beginFaith45();
  // Existing lots keep their recorded improvements. The old congregation
  // spire was derived at draw time, so carry it over once, on import.
  if(!world.works56){
   for(const v of world.v){
    gatheringWorks56(v,0);
    if(v.spire56)v.spire56.months=48
   }
   world.works56=1
  }
  return data;
}
