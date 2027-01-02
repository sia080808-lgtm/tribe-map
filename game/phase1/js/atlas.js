// Each horizontal deck supplies the same anchor to water, road and artwork.
// A full wagon length of straight approach keeps the axle and team on deck.
const crossings=[[665,238],[915,506],[932,711]];
function deckPass(i){
 const [x,y]=crossings[i];return [-76,-38,0,38,76].map(d=>[x+d,y])
}
function openLane(x,y){
 let q=1;
 for(const [a,b] of crossings)q=Math.min(q,smooth(50,95,Math.hypot(x-a,y-b)));
 return q
}
const ways=[
 [[633,453],[565,407],[530,345],[454,324]],
 [[639,442],[561,375],[539,292],...deckPass(0),[790,246],[826,259]],
 [...deckPass(1),[1073,484],[1185,475],[1260,430],[1287,377],[1307,329]],
 [...deckPass(1),[1040,563],[1038,613],[1060,661]],
 [[655,544],[616,589],[593,638],[565,672]],
 [[621,539],[529,550],[441,522],[340,513],[285,541]],
 [[449,290],[510,261],...deckPass(0),[790,246],[826,259]],
 [[1033,229],[1100,219],[1188,246],[1275,291]],
 [[1461,323],[1433,389],[1404,427],[1358,476],[1283,511],[1248,554],[1222,631]],
 [...deckPass(2).reverse(),[744,693],[653,722],[587,728]],
 [[407,667],[369,635],[302,615],[247,587]],
 [[106,484],[102,423],[136,369],[197,361],[244,343]]
];
const aw=1672,ah=941;
let mountWatch='',trans=null,groundId=-1,atlasMode=0;
function townAt(x,y,must=false){
 let k=-1,best=must?1.15:Infinity;
 towns.forEach(([a,b,u,v],i)=>{
 let score=Math.min(Math.hypot((x-a)/(i?129:165),(y-b)/93),Math.hypot((x-u)/126,(y-v)/53));
 const [mx,my]=mapCentres[i];
 if(V(i).b.mill){
  const [dx,dy]=atlasTrades.mill;
  score=Math.min(score,Math.hypot((x-mx-dx)/31,(y-my-dy+16)/38))
 }
 // Include the roof of a mature seat in the town's touch target.
 if(fortLevel(V(i))>=3&&!ruins.has(V(i))&&y<=my)
  score=Math.min(score,Math.hypot((x-mx)/72,(y-my+57)/84));
 if(score<best){best=score;k=i}
 });return k
}
function worldPoint(x,y){return [(x-w/2)/(sc*W/aw)+aw/2,(y-h/2)/(sc*H/ah)+ah/2]}
function atlasRender(progress=0){prayerPins45.length=0;
 mapFaces=[];
 let p=progress,z=1+p*p*3.65,[x,y]=towns[chosen];
 c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=paper;c.fillRect(0,0,w,h);
 c.translate(w/2,h/2);c.scale(sc*W/aw*z,sc*H/ah*z);c.translate(-(aw/2+(x-aw/2)*p),-(ah/2+(y-ah/2)*p));
 const watch=!p&&mapWatch?.border!=null&&travelParty(V(mapWatch.border));
 const chase=!p&&mapWatch?.revenge!=null&&world.roads.find(r=>r.war?.id===mapWatch.revenge);
 const rider=mountWatch&&world.politics.agents.find(o=>'relay'+o.id===mountWatch&&o.arrive>clock());
 const cart=mountWatch&&world.roads.find(r=>'wagon'+r.id===mountWatch&&r.trip||'march'+r.id===mountWatch&&r.war);
 if(mountWatch&&!rider&&!cart)mountWatch='';
 if(mountWatch){
  const [px,py]=rider?agentPoint(rider):journeyPoint(cart);
  c.translate(aw/2,ah/2);c.scale(3.6,3.6);c.translate(-px,-py+22)
 }else if(watch||chase){
  const [px,py]=chase?journeyPoint(chase):roadMark(watch.trip,clock()+acc);
  c.translate(aw/2,ah/2);c.scale(2.38,2.38);c.translate(-limit(px,365,aw-365),-limit(py-30,201,ah-201))
 }
 c.lineCap=c.lineJoin='round';drawLand();atlasStock(clock()+acc);drawTravelers();frontierAtlas(clock()+acc);pilgrimsInk46(clock()+acc);
 for(const agent of world.politics.agents)if(clock()<agent.arrive){
  const [x,y]=agentPoint(agent);tagFace({agent},x,y,agent.horse?61:48,32);
  if(agent.horse)workInk.courier(agent,...agentPoint(agent));else inkAgent(agent,...agentPoint(agent),1.12)
 }
 twilight(true);
 if(!mountWatch&&!chase&&!watch&&!bare&&p<.22){for(let i=0;i<7;i++)mapLabel(i);drawSpotMarks()}
}
function setView(map,i=chosen,animate=true,automatic=false){
 mountWatch='';mapWatch=null;readingPane('');
 if(i==null||!world.v[i])return;
 let prev=view;chosen=i;s=V(i);view=map?1:0;zoom=1;cx=800;cy=450;focus=-1;panelName='';$('pane').hidden=true;flashUntil=0;
 if(!map&&groundId!==chosen)makeGround();
 trans=animate&&prev!==view?{at:performance.now(),into:!map}:null;hud();render();if(!automatic)save()
}
function render(){
 if(!world)return;
 sc=view?Math.min(w/W,h/H)*.96:townScale();
 if(main.classList.contains('reading')&&!view&&zoom===1)cx=800+$('pane').offsetWidth*.44/sc;
 else if(!view&&zoom===1)bound();
 updateCaption();
 if(trans){
 let p=limit((performance.now()-trans.at)/575,0,1);if(p>=1)trans=null;
 else{let r=p*p*(3-2*p);if(!trans.into)r=1-r;
 if(r<.68)atlasRender(r);
 if(r>.32){ctx.save();ctx.globalAlpha=smooth(.32,.68,r);localRender(.68+.32*r);ctx.restore()}
 return}
 }
 if(view)atlasRender();else localRender(1)
}
function spotTap(x,y,hits){
 if(!panelName&&!bare){
  const pin=prayerPins45.find(q=>Math.hypot(x-q.x,y-q.y)<13);
  if(pin)return command((pin.trial?'q47:open:':'hear')+pin.i)
 }
 if(!panelName&&!bare&&inspectFaces(hits??hitFaces(mapFaces,x,y)))return;
 if(mountWatch){mountWatch='';render();return}
 if(panelName)return hide();
 let [u,v]=worldPoint(x,y),hot=world.roads.find(r=>{
 return (r.trip||r.war)&&touchesJourney(r,u,v)
 });
 for(const town of world.v){const party=travelParty(town);if(party&&dist([u,v],roadMark(party.trip,clock()+acc))<48)return trackBorder(town.i)}
 if(hot?.trip?.ambush&&V(hot.trip.b).incident)return followRaid(hot.trip.b);
 if(hot?.war?.reprisal)return patrolWatch(hot.war.id);
 if(hot?.war?.field){
  const hit=hot.war.line&&atlasBattle(hot.war).sort((a,b)=>Math.hypot(a.x-u,a.y-v-12)-Math.hypot(b.x-u,b.y-v-12))[0];
  return watchAction(hot.war,null,hit?.unit.uid)
 }
 if(hot)return setView(false,(hot.trip||hot.war).b);
 for(const z of world.politics.agents)if(clock()<z.arrive){
  const [ax,ay]=agentPoint(z);
  if(Math.hypot(u-ax,v-ay+19)<37)return openPane('agent'+z.id)
 }
 const mark=spotMarks().find(m=>Math.hypot(u-m.x,v-m.y)<m.size*1.65);
 if(mark)return visitMark(mark.spot);
 let i=townAt(u,v,true);if(i>=0)setView(false,i)
}
function magnify(up,point=null){
 if(view){if(up)setView(false,point?townAt(...worldPoint(...point)):chosen);return}
 if(!up&&zoom<=townFit()+.001)return setView(true);
 focus=-1;const prev=zoom;
 zoom=limit(zoom+(up?.45:-.45),townFit(),2.8);
 if(point){cx+=(point[0]-w/2)/sc*(1/prev-1/zoom);cy+=(point[1]-h/2)/sc*(1/prev-1/zoom)}
 bound();render()
}
function gestures(){
 let pts=new Map(),pinch=null,lock=false;
 // Android can interrupt a gesture without delivering the final pointerup.
 const clearTouches=()=>{pts.clear();drag=pinch=null;lock=false;director.held.clear();director.intercept=null};
 window.addEventListener('blur',clearTouches);
 window.addEventListener('resize',clearTouches);
 document.addEventListener('visibilitychange',clearTouches);
 let xy=e=>rot?[e.clientY,h-e.clientX]:[e.clientX,e.clientY];
 canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,xy(e));
 if(pts.size===1){
  const hits=panelName||bare||trans?[]:hitFaces(mapFaces,...xy(e));
  lock=false;drag={pt:xy(e),cx,cy,hits,move:!hits.length&&e.pointerId===director.intercept}
 }
 if(pts.size===2){let [a,b]=[...pts.values()];pinch={start:Math.max(18,dist(a,b)),pt:[(a[0]+b[0])/2,(a[1]+b[1])/2],zoom,cx,cy};drag=null}
 };
 canvas.onpointermove=e=>{
 if(!pts.has(e.pointerId)||lock)return;
 let p=xy(e);pts.set(e.pointerId,p);
 if(pts.size===2&&pinch&&!panelName){
 let r=dist(...pts.values())/pinch.start;
 if(view){if(r>1.19){lock=true;setView(false,townAt(...worldPoint(...pinch.pt)))}}
 // Only a fresh, deliberate pinch from the entry scale can leave it.
 else if(pinch.zoom<=townFit()+.001&&r<.78){lock=true;setView(true)}
 else{focus=-1;zoom=limit(r*pinch.zoom,townFit(),2.8);cx=pinch.cx+(pinch.pt[0]-w/2)/sc*(1/pinch.zoom-1/zoom);cy=pinch.cy+(pinch.pt[1]-h/2)/sc*(1/pinch.zoom-1/zoom);bound()}
 return
 }
 if(!drag)return;
 if(dist(p,drag.pt)>7){drag.move=true;focus=-1;if(!view){cx=drag.cx-(p[0]-drag.pt[0])/sc/zoom;cy=drag.cy-(p[1]-drag.pt[1])/sc/zoom;bound()}}
 };
 canvas.onpointerup=e=>{if(!pts.has(e.pointerId))return;if(!lock&&drag&&!drag.move)(view?spotTap:tap)(...xy(e),drag.hits);pts.delete(e.pointerId);drag=null;pinch=null};
 canvas.onpointercancel=clearTouches;
 canvas.onlostpointercapture=e=>{if(pts.has(e.pointerId))clearTouches()};
 let wheelAt=-300;canvas.onwheel=e=>{e.preventDefault();if(!panelName&&performance.now()-wheelAt>130){wheelAt=performance.now();magnify(e.deltaY<0,xy(e))}}
}
// Cache geometry by trip, outside the save. Interpolate by distance across the
// entire itinerary so a change of road never snaps the column to a new position.
const journeys=new WeakMap();
function itinerary(r){
 const z=r.war||r.trip;
 if(journeys.has(z))return journeys.get(z);
 const points=[];
 for(const [j,id] of (z.roads||[r.id]).entries()){
  const forward=world.roads[id].a===(z.route?.[j]??z.a);
  const leg=forward?ways[id]:ways[id].slice().reverse();
  for(const p of leg)if(!points.length||dist(points.at(-1),p)>1)points.push(p);
 }
 const track=[points[0]],lengths=[0];
 for(let i=0;i<points.length-1;i++){
  const a=points[i-1]||points[i],b=points[i],d=points[i+1],e=points[i+2]||d;
  for(let j=1;j<=24;j++){
   const t=j/24;
   const p=b.map((v,k)=>v+.5*((d[k]-a[k])*t+(2*a[k]-5*v+4*d[k]-e[k])*t*t+
     (3*v-3*d[k]+e[k]-a[k])*t*t*t));
   lengths.push(lengths.at(-1)+dist(track.at(-1),p));track.push(p);
  }
 }
 const total=lengths.at(-1);
 function at(s){
  s=limit(s,0,total);
  let lo=0,hi=lengths.length-1;
  while(hi-lo>1){
   const i=(lo+hi)>>1;
   if(lengths[i]<s)lo=i;else hi=i;
  }
  const t=(s-lengths[lo])/(lengths[hi]-lengths[lo]||1);
  return track[lo].map((v,k)=>v+(track[hi][k]-v)*t);
 }
 const path={at,total};
 journeys.set(z,path);
 return path;
}
function progressOn(r){
 const z=r.war||r.trip;
 const f=limit((clock()+acc-z.at)/((z.reach??z.arrive??z.end)-z.at),0,1);
 const travel=r.trip?.held ? .84 : f-.32*Math.sin(2*Math.PI*f)/(2*Math.PI);
 const inset=r.war?27:5;
 return inset+travel*(itinerary(r).total-2*inset);
}
// Both views use the same interpolated feet, facing and combat clock.
// Project against the town's actual perimeter. Compression past the wall
// keeps soldiers near the map symbol without putting them in a river.
const battleScales=new WeakMap();
function atlasFoot(d,x,y){
 let scale=battleScales.get(d);
 if(!scale){
  const points=d.walls.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...ys),b=Math.max(...ys);
  scale=[(l+r)/2,(a+b)/2,(r-l)/2,(b-a)/2];battleScales.set(d,scale)
 }
 const [cx,cy,w,h]=scale,[X,Y]=mapCentres[d.i];
 const project=(v,r,extra)=>Math.sign(v)*(Math.min(1,Math.abs(v))*r+extra*Math.tanh(Math.max(0,Math.abs(v)-1)*1.9));
 const size=d.level>=4?1:.89;
 return [X+project((x-cx)/w,108*size,29),Y+project((y-cy)/h,47*size,23)]
}
function atlasBattle(z){
 const d=estates[z.b],t=clock()+acc,live=[];
 for(const unit of z.line.units){
  if(unit.hp<=0||t<unit.enter)continue;
  const [x,y]=atlasFoot(d,...battleFoot(d,unit));
  live.push({unit,x,y,dir:unit.face,action:t-unit.swing})
 }
 return live
}
function journeyPoint(r){
 if(r.war?.line){
  const live=atlasBattle(r.war),mark=live.find(p=>p.unit.attack&&p.action<.86)||live.find(p=>p.unit.attack)||live[0];
  if(mark)return [mark.x,mark.y]
 }
 return itinerary(r).at(progressOn(r))
}
function drawAtlasBattle(z,marks){
 const t=clock()+acc,l=z.line,d=estates[z.b],field=z.field;
 if(field?.camp&&t>l.started+5)for(const [j,pt] of l.camps.entries()){
  const f=smooth(5+j*1.7,12+j*1.7,t-l.started);
  if(f)local(...atlasFoot(d,...pt),.5,()=>inkTent(0,0,f))
 }
 for(const {x,y,unit:u,dir,action} of marks.sort((a,b)=>a.y-b.y)){
  local(x,y,u.mounted?.52:.65,()=>{
   tagFace({z,u},0,0,u.mounted?59:41);
   if(z.plan?.a==='ruse'&&u.attack&&t<field.advance){c.scale(dir,1);disguise50(u);return}
   fieldSoldier(u.i,u.attack,t,u.j,u.walking,action<.86,u.attack?dir>0:dir<0,u.ranged,u.mounted,u.armour>0,action)
  })
 }
 for(const shot of l.shots){
  const [x,y]=atlasFoot(d,...shot.to);
  if(shot.ranged&&t>shot.at+.26&&t<shot.hit){
   const [a,b]=atlasFoot(d,...shot.from);
   missile(a,b-17,x,y-15,(t-shot.at-.26)/(shot.hit-shot.at-.26),14,0)
  }
  if(shot.contact&&t>=shot.hit&&t-shot.hit<.16)local(x,y-15,.64,()=>path('M-8 -2L-3 0M-3 -8L0 -3M7 -6L3 -2M6 5L3 2',2))
 }
}
function travelers(r){
 if(r.war?.line)return atlasBattle(r.war);
 const {at}=itinerary(r),s=progressOn(r);
 const ahead=at(s+28),behind=at(s-28);
 const dx=ahead[0]-behind[0],dy=ahead[1]-behind[1];
 const dir=Math.abs(dx)>5?Math.sign(dx):Math.sign(towns[(r.war||r.trip).b][0]-towns[(r.war||r.trip).a][0])||1;
 const [x,y]=at(s);
 if(!r.war||(r.war.plan?.a==='ruse'&&clock()<(r.war.field?.advance??r.war.arrive)))return [{x,y,dir,s}];

 // Stagger spearmen sideways on steep legs so the silhouettes remain distinct.
 const spread=dy/56*openLane(x,y);
 return [0,1,2].map(i=>{
  const offset=(1-i)*25,[u,v]=at(s+offset);
  return {x:u+(i===1?-11:9)*spread,y:v-(i===1?3:0),dir,s,i};
 }).sort((a,b)=>a.y-b.y);
}
function touchesJourney(r,u,v){
 return travelers(r).some(({x,y,dir})=>Math.hypot(u-x,v-y+(r.war?17:9))<37||(!r.war&&Math.hypot(u-x-dir*33,v-y+16)<23));
}
function drawCart({x,y,dir,s}){
 local(x,y,1.44,()=>{
  carter(dir,s);
  c.scale(dir,1);
  c.save();c.translate(0,.62*sin(s*.31));c.rotate(.028*sin(s*.19));
  path('M-13 -3L-11 -12Q-2 -25 8 -12L10 -3Z',1.8,paper);
  path('M-14 -7L10 -7L15 -3L20 -3M-5 -16Q-1 -14 -2 -8',1.55);
  c.restore();
  for(const a of [-8,6])local(a,0,1,()=>{
   dot(0,0,4.8);dot(0,0,3.15,paper);c.rotate(s/6.91);
   line([-3,0,3,0],1);line([0,-3,0,3],1);
  });
 })
}
function drawTravelers(){
 for(const r of world.roads){
  if(!r.trip&&!r.war)continue;
  const units=travelers(r);
  if(r.war?.line){drawAtlasBattle(r.war,units);continue}
  if(r.trip||units.length===1){
   markTransit(r,units[0]);
   if(r.trip?.horse)workInk.carriage({...units[0],held:r.trip.held});else drawCart(units[0]);
   if(r.trip?.escort){
    const m=units[0],p=kin(V(r.trip.a),r.trip.escort),path=itinerary(r);
    if(p?.mission==='escort57'&&m.s>33){
     const [x,y]=path.at(m.s-32);
     tagFace({person:p,trip:r.trip,r,i:r.trip.a,role:'상단 호위병',military:true},x,y);
     local(x,y,.84,()=>dutyFigure50(p,clock()+acc,!r.trip.held,m.dir))
    }
   }
   if(r.trip?.herd)r.trip.herd.forEach((h,j)=>{
    // Follow the bends in single file. Lateral offsets put trailing horses in the river.
    const path=itinerary(r),m=units[0],u=m.s-48-j*39;
    if(u<0)return;
    const [x,y]=path.at(u),dir=Math.sign(path.at(u+4)[0]-path.at(u-4)[0])||m.dir;
    inkBeast(x,y+4*openLane(x,y),.59,dir,clock()+acc+j,true,!r.trip.held)
   });
   if(r.trip?.ambush&&V(r.trip.b).incident?.actor){
    const p=units[0];tagFace({person:kin(V(V(r.trip.b).incident.actor.i),V(r.trip.b).incident.actor.uid),role:"습격자",act:"수레 습격 중",action:"justice"+r.trip.b,i:r.trip.b},p.x-p.dir*31,p.y+8);inkAgent({kind:'strike',id:2},p.x-p.dir*31,p.y+8,p.dir,1.08);
   }
  }
  else{
   const f=r.war.field;
   if(f?.camp&&clock()>f.start+7){
    const p=units[1];markTransit(r,{x:p.x,y:p.y});local(p.x,p.y,.9,()=>inkTent(0,0,smooth(f.start+7,f.start+12,clock()+acc)));
    continue
   }
   const soldiers=V(r.war.a).people.filter(p=>p.mission==="army"&&p.route===r.id);
   const group=units.filter(m=>m.i<soldiers.length);
   for(const m of group)markTransit(r,m);
   for(const {x,y,dir,s,i} of group)local(x,y,.88,()=>{
    dutyFigure50(soldiers[i],clock()+acc,true,dir);
   });
  }
 }
}
