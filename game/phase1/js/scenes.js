// Read-only staging. Time comes from the simulation, never a separate playback clock.
// Two seconds is a provisional beat for local events, not a change to the season clock.
const beatSeconds=2,sceneMargin=80;
const sceneBooks=new WeakMap(),stagePoints=new WeakMap();
function indexScenes(snapshot){
 // A settled war can leave st.wars before its last peace beat.
 const recent=new Map(sceneBooks.get(world)?.recent);
 for(const [id,w] of recent)if(st.t-w.end>3)recent.delete(id);
 for(const w of st.wars)if(w.over)recent.set(w.id,w);
 // A peace report may name the winner's seat. Its closing scene is at the battlefield.
 const spots=snapshot.spots.map(spot=>{
  if(spot.k!=='peace')return spot;
  const war=st.log.find(e=>e.id===spot.event)?.war;
  const at=recent.get(war)?.target??st.log.find(e=>e.kind==='war'&&e.war===war)?.target;
  return {...spot,at:at??spot.at,war}
 });
 sceneBooks.set(world,{spots,brewing:snapshot.brewing,town:-1,recent});
}
function scenePlaces(d){
 if(stagePoints.has(d))return stagePoints.get(d);
 // Gaps between the actual wall runs. Pick the far side of each settlement.
 let back=[[494,530],[956,622],[984,220],[760,665],[1110,332],[1228,606],[390,470]][d.i];
 if(d.inner)back=rampartShape(d).gates.slice(0,d.walls.length-1).map(g=>[g.x,g.y]).sort((a,b)=>dist(a,back)-dist(b,back))[0];
 const shore=[[1158,579],d.mill,d.work,d.mill,d.work,d.work,d.mill][d.i];
 const nav=paths(d);
 const places={home:offset(d.hall,-40,40),road:front(d,Math.min(132,dist(d.gate,d.exit)*.65)),
  field:d.fields[0],wood:d.wood,gate:front(d,25),wall:front(d,-25,38),back,
  square:d.square,hall:offset(d.hall,0,22),barn:offset(d.barn,0,25),church:offset(d.shrine,0,25),
  market:offset(d.market,0,27),house:offset(d.homes[0],0,25),site:offset(d.homes[3],0,34),shore};
 for(const k of Object.keys(places))places[k]=nav.snap(places[k]);
 stagePoints.set(d,places);return places
}
function sceneLevel(i,point,factor=1){
 if(view||chosen!==i)return 0;
 if(!point||zoom<1.6)return 1;
 const scale=sc*zoom*factor;
 return Math.abs(point[0]-cx)<=w/(2*scale)+sceneMargin&&Math.abs(point[1]-cy)<=h/(2*scale)+sceneMargin?2:0
}
function beatAt(beats,start,end,time,extra){
 if(!beats.length||time<start||time>=end)return null;
 const elapsed=(time-start)/(end-start)*beats.length,index=Math.min(beats.length-1,Math.floor(elapsed));
 return {...extra,beat:beats[index],previous:beats[index-1],next:beats[index+1],index,q:elapsed-index};
}
function campaignScene(book,i,time){
 const z=conflict(i)?.war;
 const raid=!z&&world.pending.find(e=>e.plan?.battle===false&&(e.target===i||e.route[0]===i));
 if(!z&&!raid)return null;
 const war=z?.id??raid.war;
 const from=z?.a??raid.route[0],at=z?.b??raid.target;
 const start=z?.at??raid.t*8,reach=z?.reach??(z?z.arrive:start+5);
 const arrive=z?.arrive??start+16,end=z?.end??arrive;
 // Some daytime attacks arrive immediately. Show the preparations on the
 // receiving side during the last steps of approach without delaying combat.
 const planStart=Math.max(start,Math.min(reach,arrive-6));
 let ph,t0,t1;
 if(i===from&&time<reach){ph='go';t0=start;t1=reach}
 else if(i===at&&time>=planStart&&time<arrive){ph='plan';t0=planStart;t1=arrive}
 else if(i===at&&time>=arrive&&time<end){ph='fight';t0=arrive;t1=end}
 else return null;
 if(book.war!==war){
  book.war=war;
  const script=SIM.script(st,raid||{kind:'war',war});
  book.phases={};
  for(const b of script?.beats||[])(book.phases[b.ph]??=[]).push(b);
 }
 return beatAt(book.phases[ph]||[],t0,t1,time,{war,from,at:i,ph,kind:'war'});
}
function localTimeline(book,i){
 // Keep only the observed town. A new feed or load replaces the derived index.
 const recent=[],times=new Map(world.news.filter(e=>e.eventId).map(e=>[e.eventId,e.t]));
 for(let j=st.log.length-1;j>=0;j--){
  const e=st.log[j];
  if(st.t-e.t>6)break;
  if(e.kind==='sabotage'&&world.covert)continue;
  if(!e.t||e.id>world.lastId||e.kind==='war')continue;
  // Native trade, building and prayer already have actors. Plague and revolt
  // are marked shadow by the external engine but still carry their own scenes.
  if(SIM.SHADOW.has(e.kind)&&!['revolt','plague'].includes(e.kind))continue;
  const peace=e.kind==='peace';
  const w=peace&&book.recent.get(e.war);
  const source=peace&&st.log.find(x=>x.kind==='war'&&x.war===e.war);
  const at=e.prov??(peace?(w?.target??source?.target):undefined)??st.lords[e.lords?.[0]]?.seat;
  if(at!==i)continue;
  const t=times.get(e.id)??e.t*8;
  const priority=book.spots.find(x=>x.event===e.id)?.pri??(e.big?45:10);
  const hint=book.brewing.find(x=>x.at===i&&x.k===e.kind);
  const start=(e.kind==='sabotage'||e.kind==='revolt')&&!darkAt(t)?t+(26-dayTime(t)+dayLength)%dayLength:t;
  recent.push({e,w,source,start,priority:peace?110:priority+(hint?.pct||0)/100});
 }
 const list=[];
 for(const x of recent.sort((a,b)=>a.start-b.start||b.priority-a.priority||a.e.id-b.e.id)){
  const {e,w,source}=x,from=source?.route?.[0]??st.lords[e.lords?.[0]]?.seat;
  let start=x.start;
  const push=(beats,ph)=>{
   if(!beats?.length)return;
   const end=start+beats.length*beatSeconds;
   list.push({start,end,beats,priority:x.priority,event:e.id,war:e.war,kind:e.kind,at:i,from,ph});
   start=end;
  };
  if(w&&w.over){
   const result={att:'attacker',def:'defender',none:'draw'}[w.over];
   const full=SIM.script({...st,wars:[w]},source||{kind:'war',war:e.war},result);
   push(full?.beats.filter(b=>b.ph==='end'),'end');
  }
  // No negotiation after an uncontested raid.
  if(e.field)continue;
  if(e.kind==='sabotage'||e.kind==='peace'||e.big||!SIM.QUIET.has(e.kind)||e.fx?.length){
   push(SIM.script(st,e)?.beats,e.kind==='peace'?'terms':'local');
  }
 }
 return list.sort((a,b)=>b.priority-a.priority||b.start-a.start);
}
function mapSiege(t){
 const z=conflict(chosen)?.war;
 if(z?.b===chosen&&z.field&&t>=z.field.start)return z;
 const last=visualWorld===world?routs.get(chosen)?.z:null;
 return last?.field&&t-last.end<4?last:null
}
// A 'lord' beat can also mean an envoy, a cart or a flag. Only personal
// appearances take the reigning lord away from the keep, at every zoom.
function lordOuting(part,t){
 const b=part?.beat;
 if(b?.who!=='lord'||leader(chosen).seat!==chosen||leader(chosen).regent||ruins.has(s))return '';
 if(sealed(s)||s.raid||s.raidAt>=t&&s.raidAt-t<6||mapSiege(t)||nearbyCare(t))return '';
 if(b.k==='crown')return '성 앞에서 즉위식 참석';
 if(b.k==='yield')return '성 앞에서 주민과 대화';
 if(b.k==='kneel')return b.at==='gate'?'성문에서 서약':'성 앞에서 서약';
 if(part.kind==='ally'&&['parley','oath'].includes(b.k))return '성문에서 동맹 회담';
 if(part.kind==='release'&&b.k==='arrive'||part.kind==='ransom'&&b.k==='home')return '성으로 돌아오는 중';
 return ''
}
function currentScene(time=clock()+acc){
 if(view)return null;
 const book=sceneBooks.get(world);
 if(!book)return null;
 const active=campaignScene(book,chosen,time);
 if(active)return active;
 const now=publicScene(s,time);if(now)return now;
 if(book.town!==chosen){book.town=chosen;book.list=localTimeline(book,chosen)}
 const entry=book.list.find(x=>x.start<=time&&time<x.end);
 return entry?beatAt(entry.beats,entry.start,entry.end,time,entry):familyMoment(s,time);
}

// Small domestic scenes yield to military and political scenes. No simulation
// events are replayed and opening a register never consumes a random number.
function familyMoment(v,time){
 const e=v.familyScene;
 if(!e||time<e.t||time>=e.t+4*beatSeconds||ruins.has(v))return null;
 const q=(time-e.t)/(4*beatSeconds);
 const event='family/'+v.i+'/'+e.t;
 const a=kin(v,e.a),b=kin(v,e.b);
 const pt=e.at[0]==='h'&&e.at!=='hall'?
  paths(estates[v.i]).snap(offset(estates[v.i].sites[e.at],0,25)):scenePlaces(estates[v.i])[e.at];
 return {kind:e.kind,event,q,ph:'local',family:true,pt,a,b,beat:{k:e.kind,at:e.at,say:e.text,who:'folk'}}
}
function visibleStories(){
 const base=(sceneBooks.get(world)?.spots||[]).filter(x=>x.k!=='sabotage'||!world.covert),extra=[];
 for(const v of world.v){
  const action=publicScene(v,clock()+acc);
  if(action)base.push({at:v.i,k:'sabotage',pri:action.beat.k==='repair'?49:70,live:true,say:''})
 }
 base.sort((a,b)=>b.pri-a.pri);
 for(const v of world.v){
  const e=v.familyScene;
  if(!e||v.t<e.t||v.t>=e.t+4*beatSeconds||ruins.has(v))continue;
  extra.push({k:e.kind,at:v.i,pri:({walk:33,wedding:63,birth:45,farewell:40,petition:53})[e.kind],say:e.text})
 }
 // Several villages may celebrate on the same day. Leave the map quiet.
 if(!extra.length)return base;
 const best=extra.sort((a,b)=>b.pri-a.pri||(a.at+st.t)%7-(b.at+st.t)%7)[0];
 return [...base,best].sort((a,b)=>b.pri-a.pri)
}
