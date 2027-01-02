// Real time controls the cut. Only the simulation clock chooses the beat.
const director={enabled:true,last:0,origin:null,shot:null,recent:new Map(),run:0,
 held:new Set(),intercept:null,intro:'',until:0,lastFrame:0};
function wireDirector(){
 $('hud').insertAdjacentHTML('beforeend','<span id="sceneCaption" hidden></span><button id="directorOff" hidden>감독 카메라　× 끄기</button>');
 try{director.enabled=localStorage.getItem('tribemap.director')!=='off'}catch{}
 director.last=performance.now();
 window.addEventListener('pointerdown',e=>{
  director.held.add(e.pointerId);
  const trackingRoad=view&&(mapWatch?.border!=null||mapWatch?.revenge!=null);
  if(!e.target.closest("#speed,#pause")){covertWatch=null;mapWatch=null}
  director.intercept=(director.origin||trackingRoad)&&e.target===canvas?e.pointerId:null;
  if(!e.target.closest('#directorOff'))stopDirector();
 },true);
 for(const k of ['pointerup','pointercancel'])window.addEventListener(k,e=>{
  director.held.delete(e.pointerId);director.last=performance.now();
 },true);
 for(const k of ['keydown','wheel'])window.addEventListener(k,stopDirector,true);
 document.addEventListener('visibilitychange',()=>{
  director.held.clear();director.last=performance.now();director.lastFrame=director.last;
 });
}
function stopDirector(){
 director.last=performance.now();
 if(director.origin)trans=null;
 director.origin=director.shot=null;director.until=0;
 $('directorOff').hidden=true;
 updateCaption()
}
function setDirectorEnabled(enable){
 stopDirector();director.enabled=enable;
 try{localStorage.setItem('tribemap.director',enable?'on':'off')}catch{}
}
function updateCaption(){
 const el=$('sceneCaption');if(!el)return;
 let line='';
 if(!panelName&&!bare&&!view&&(zoom>=1.6||director.origin||s.alarm)){
  const part=currentScene(),pt=part&&(part.pt||scenePlaces(estate())[part.beat.at]);
  const onScreen=pt&&Math.abs(pt[0]-cx)*sc*zoom<w/2&&Math.abs(pt[1]-cy-20)*sc*zoom<h/2;
  const z=conflict(chosen)?.war;
  const aid=mapWatch?.e||nearbyCare();
  const tracking=s.people.find(p=>p.id===focus&&p.flight);
  if(tracking)line=tracking.name+' · '+tracking.rescue;
  else if(s.occupation&&!mapWatch?.e)line=occupationShot(s,clock()+acc).say;
  else if(z?.b===chosen&&z.inner&&!mapWatch?.e)line=wardMessage(z);
  else if(!mapWatch?.e&&recoveryShot(s)&&(mapWatch||dist([cx,cy],recoveryShot(s).pt)<165))line=recoveryShot(s).say;
  else if(s.alarm&&(s.alarm.clear||clock()<s.alarm.closed||!mapWatch&&(!s.raid||!director.origin)))line=flightSummary();
  else if(aid&&(mapWatch?.e||dist([cx,cy],aidSite(aid,clock()+acc))<181))line=careText(aid,clock()+acc);
  else if(covertWatch){
   const p=covertPosition(covertWatch,clock()+acc);
   line=clock()<covertWatch.arrive?'아직 마을에 도착하지 않았어요.':p.cover?'짐꾼으로 변장해 문을 지나가요.':p.climb?'줄을 잡고 담을 넘어요.':p.progress===1?'성 안에 도착했어요.':'들키지 않게 이동해요.'
  }else if(z?.b===chosen&&z.field&&clock()+acc>=z.field.start&&(director.origin||dist([cx,cy],estate().gate)<420))line=lineOfBattle(z,clock()+acc).line;
  else if(part?.action)line=part.justice?part.beat.say:'';
  else if(performance.now()<director.until)line=director.intro;
  else if(part&&(onScreen||director.origin))line=part.beat.say;
  else if(!part&&director.shot?.spot?.k==='brewing'){
   const hint=stageHint(estate());
   if(hint?.k===director.shot.spot.what)line=hint.say;
  }
 }
 if(!panelName&&!bare){
  const revenge=revengeCaption();
  if(revenge)line=revenge;
  else if(mapWatch?.border!=null)line=borderLine(V(mapWatch.border));
  else if(!view&&(s.rising||s.returnParade))line=borderLine(s);
 }
 if(el.textContent!==line)el.textContent=line;
 el.hidden=!line;
 $('hud').classList.toggle('captioned',!!line);
}
function spotMarks(){
 const used=new Set(),marks=[];
 for(const spot of visibleStories()){
  if(used.has(spot.at)||!towns[spot.at])continue;
  used.add(spot.at);
  const [x,y]=towns[spot.at];
  marks.push({spot,x:x+63,y:y-91,size:limit(10/sc,17,33)});
 }
 return marks
}
function drawSpotMarks(){
 for(const {spot,x,y,size} of spotMarks())local(x,y,size/13,()=>{
  dot(0,0,13,paper);
  if(spot.k==='festival')path('M-8 5L-10 -6L-4 -2L0 -9L5 -2L10 -6L8 5ZM-7 8H7',1.7,verm);
  else if(spot.k==='war')path('M-7 -8L-6 -4L6 8M1 6L6 2M7 -8L6 -4L-6 8M-6 2L-1 6',2);
  else if(['sabotage','revolt','ruin'].includes(spot.k))path('M-3 7Q-10 4 -5 -4L-3 0Q1 -3 0 -10Q12 2 3 7L1 2Z',1.6,ink);
  else path('M-7 4Q-5 2 -5 -2Q-5 -7 0 -7Q5 -7 5 -2Q5 2 7 4ZM-1 7H1M0 -7V-9',1.9);
 })
}
function spotKey(s){return s.k+'/'+s.at}
function selectSpot(spots,t){
 for(const [key,until] of director.recent)if(t>=until)director.recent.delete(key);
 return spots.find(x=>towns[x.at]&&!director.recent.has(spotKey(x))&&
  !(director.kind===x.k&&director.run>=2));
}
function shotTown(spot){
 if(spot.k==='war'){
  const z=world.roads.find(r=>r.war?.id===spot.war)?.war;
  if(z&&clock()+acc<Math.min(z.reach??z.arrive,z.arrive-6))return z.a;
  const raid=!z&&world.pending.find(x=>x.war===spot.war&&x.plan?.battle===false);
  if(raid&&clock()+acc<raid.t*8+5)return raid.route[0];
 }
 return spot.at
}
function shotPoint(spot,part){
 const d=estate(),places=scenePlaces(d);
 const z=conflict(chosen)?.war;
 if(z?.field&&z.b===chosen&&clock()+acc>=z.field.start)return front(d,dist(d.gate,d.exit)*.36);
 if(part)return part.pt||places[part.beat.at]||places.square;
 if(spot.k==='brewing')return places[warningSite(stageHint(d)?.k||spot.what)];
 if(spot.k==='works'&&s.build)return [s.build.x,s.build.y];
 return places[({war:'gate',garrison:'gate',works:'site',ruin:'hall',succ:'hall',peace:'hall',famine:'barn',faith:'church'})[spot.k]]||places.square;
}
function intro(spot,t){
 director.intro=chronicleText(spot.say||'').replace(/부역/g,'영주를 위한 일').replace(/섭정이 다스린다/g,'다른 어른이 다스린다');
 director.until=t+Math.min(2300,1200+director.intro.length*25);
}
function followRaid(i){
 setView(false,i,!!view);
 director.origin={chosen:i,view:0};director.until=0;
 director.shot={spot:{at:i,k:'sabotage',live:true},since:performance.now()};
 $('directorOff').hidden=false;
 const part=publicScene(s,clock()+acc);
 if(part){[cx,cy]=part.pt;cy-=32;zoom=2.62;bound();render()}
}
function visitMark(spot){
 if(spot.k==='festival'){setView(false,spot.at,false);return openPane('room','hall')}
 if(spot.live)return followRaid(spot.at);
 if(spot.k==='war'){const z=world.roads.find(r=>r.war?.id===spot.war)?.war;if(z)return watchAction(z)}
 setView(false,shotTown(spot));
 const part=currentScene();
 [cx,cy]=shotPoint(spot,part);cy-=28;zoom=2.16;bound();
 if(!part)intro(spot,performance.now());
 render()
}
function beginShot(t){
 const D=director,spot=selectSpot(visibleStories(),t);
 if(!D.origin)D.origin={view,chosen};
 $('directorOff').hidden=false;
 D.shot={spot,since:t};D.until=0;
 if(!spot){
  // Follow a real villager between stories, never issue them an order.
  D.run=0;
  const town=world.v.find(v=>v.i===chosen&&v.people.some(p=>!p.station&&!p.rescue&&!indoors(v,p)))||
   world.v.find(v=>v.people.some(p=>!p.station&&!p.rescue&&!indoors(v,p)));
  const i=town?.i??chosen;
  if(view||chosen!==i)setView(false,i,!!view,true);
  D.shot.resident=s.people.find(p=>!p.station&&!p.rescue&&!indoors(s,p))?.id;
  return
 }
 D.run=spot.k===D.kind?D.run+1:1;D.kind=spot.k;
 D.recent.set(spotKey(spot),t+55000);
 const i=shotTown(spot);
 if(view||chosen!==i)setView(false,i,!!view,true);
 intro(spot,t);
}
function directorUpdate(t){
 const D=director;
 if(!D.enabled||D.held.size||paused||bare||panelName||focus>=0||document.hidden){D.last=t;return}
 if(!D.origin&&t-D.last<20000)return;
 const dt=limit(t-D.lastFrame,0,80);D.lastFrame=t;
 let shot=D.shot,part=currentScene(),age=shot?t-shot.since:0;
 if(shot?.spot?.k==='war'&&shotTown(shot.spot)!==chosen){
  setView(false,shotTown(shot.spot),false,true);part=currentScene()
 }
 const urgent=world.v.find(v=>v.incident&&!v.incident.struck&&clock()-v.incident.start<1.3);
 if(urgent&&shot?.spot?.k!=='war'&&shot?.spot?.k!=='revolt'&&!shot?.spot?.live&&part?.ph!=='fight'&&part?.kind!=='revolt'){
  D.recent.delete('sabotage/'+urgent.i);D.run=0;shot=null
 }
 const done=shot?.played&&(!part||(!part.action&&(shot.war!=null?part.war!==shot.war:part.event!==shot.event)));
 const waiting=shot?.spot?.k==='war'&&liveWar(shot.spot.war);
 if(!shot||age>=40000&&!waiting||(!waiting&&(done||(!shot.played&&age>=10000&&(!shot.spot||!part))))){
  if(shot?.spot)D.recent.set(spotKey(shot.spot),t+55000);
  if(shot?.terms)D.recent.set('peace/'+chosen,t+55000);
  beginShot(t);shot=D.shot;part=currentScene()
 }
 let target;
 if(shot.spot){
  if(part){
   shot.played=true;shot.event=part.event;shot.war=part.war;
   if(part.kind==='peace')shot.terms=true;
   // Never let an establishing caption cover a complete short beat.
   if(shot.first===undefined){shot.first=part.beat;D.until=Math.min(D.until,t+720*(1-part.q)/speed)}
   if(shot.first!==part.beat)D.until=0;
  }
  target=shotPoint(shot.spot,part)
 }else{
  const p=s.people.find(p=>p.id===shot.resident&&!p.station&&!p.rescue&&!indoors(s,p));
  target=p?[p.x,p.y]:estate().square;
 }
 const ease=1-Math.exp(-dt*(shot.spot?Math.min(10,5*speed):2.4)/1000);
 zoom=tween(zoom,part?.action?2.62:shot.spot?2.16:1.78,ease);
 cx=tween(cx,target[0],ease);cy=tween(cy,target[1]-30,ease);bound()
}
