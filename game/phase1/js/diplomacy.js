// The engine owns decisions. The resident model owns supplies, losses and blessings.
let st;
const warGoals={raid:'약탈',subjugate:'굴복',conquer:'정복',claim:'영지 계승권',rebel:'반란 진압'};
const topics={war:'선전포고',peace:'강화',ally:'동맹',marriage:'혼인',betray:'파기',vassal:'봉신',
  rebel:'독립',tribute:'조공',succ:'계승',weather:'날씨',demand:'요구',spy:'첩보',church:'교회',omen:'점괘',fall:'몰락'};
function startPolitics(seed){
  st=SIM.create(seed,'seven');
  st.ext=true;
  // SIM.feed excludes t=0. Initial weather is already rolled by SIM.create.
  world.lastId=st.nextEv-1;
  applyClimate();
  readEvents();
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
    fort:(b.fence?1:0)+(b.wall?2:0)+(b.tower?1:0),
    market:b.market||0,shrine:1,granary:b.barn||0,mill:b.mill||0,hungry:v.hunger>0};
}
function advanceMonth(){
  for(const v of world.v)SIM.sync(st,v.i,villageInput(v));
  SIM.step(st);
  politicsMonth();
  if(st.m===2)applyClimate(); // even normal years have a new local yield
  readEvents();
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
function readEvents(){
  const changes=new Set();
  for(const e of SIM.feed(st,0,world.lastId)){
    world.lastId=e.id;
    if(e.shadow||!topics[e.kind])continue;
    const [a,b]=e.villages;
    const target=e.kind==='war'?e.target:b;
    if(e.kind==='war'&&liveWar(e.war))world.pending.push(e);
    if(['ally','marriage','betray'].includes(e.kind))changes.add(SIM.key(...e.lords));
    broadcast(chronicleText(e.text),topics[e.kind],a,target);
    Object.assign(world.news[0],{eventId:e.id,warId:e.war});
  }
  // A dead ruler or reunification can close a war without a peace event.
  for(const r of world.roads)if(r.war&&!liveWar(r.war.id))recall(r);
  world.pending=world.pending.filter(e=>liveWar(e.war));
  updateDiplomacy(changes);
}
function updateDiplomacy(changes){
  // No expiry event is emitted. Check treaty dates after consuming the feed.
  // In particular, SIM.view().ally stays truthy when an old end month is nonzero.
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
  const snapshot=SIM.view(st);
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
    const a=e.route[0],b=e.target;
    // Wait for carts to arrive. Keep the original worker and escrow intact.
    const valid=validPath(e);
    const busy=conflict(a)||conflict(b)||e.roads.some(id=>world.roads[id]?.trip||
      world.roads.some(r=>r.war?.roads.includes(id)));
    const duration=36+5*(e.roads.length-1);
    if(!valid||clock()+duration>(war.start+12)*8){
      const result=SIM.resolve(st,war.id,{win:'draw'});
      if(result.ok){
        world.standoffs=(world.standoffs||0)+1;
        minute(a,'회군',villages[b]+' 원정 중단 · '+(!valid?'경로 단절':busy?'행군로 정체':'병력이나 군량 부족'),b,true)
      }
      settled=true;
    }else if(busy||!march(e,war))waiting.push(e);
  }
  world.pending=waiting;
  if(settled)readEvents();
}
function encodeGame(chosen,view,atlasMode){
  return JSON.stringify({world,engine:SIM.save(st),chosen,view,atlasMode});
}
function decodeGame(raw){
  const data=JSON.parse(raw);
  if(data?.world?.version!==4||data.world.v.length!==7||!data.world.v[data.chosen])return null;
  const engine=SIM.load(data.engine);
  if(!engine.ext||engine.world!=='seven'||engine.t!==Math.floor(data.world.v[0].t/8)||
     data.world.lastId>=engine.nextEv)return null;
  world=data.world;st=engine;chosen=data.chosen;s=V(chosen);restoreEstates();adaptNames();polityInit();setWatch();
  return data;
}
