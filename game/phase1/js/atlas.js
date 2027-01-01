const towns=[[768,481,772,603],[288,323,297,408],[875,220,873,295],[1384,285,1393,367],[1166,696,1115,802],[457,729,468,799],[216,523,213,620]];
const ways=[
 [[695,444],[600,423],[547,363],[447,355],[362,334]],
 [[729,422],[667,386],[695,328],[713,263],[779,241]],
 [[885,508],[947,511],[1022,450],[1071,348],[1169,342],[1281,317]],
 [[913,510],[987,567],[1072,562],[1138,614],[1145,676]],
 [[717,562],[693,618],[614,689],[507,707]],
 [[635,526],[537,555],[449,537],[349,543],[276,549]],
 [[372,329],[426,301],[517,279],[579,230],[687,200],[781,222]],
 [[993,208],[1045,215],[1164,255],[1281,294]],
 [[1351,326],[1333,407],[1267,464],[1206,525],[1154,643]],
 [[1087,714],[974,744],[867,710],[728,726],[598,764],[519,735]],
 [[363,710],[332,671],[321,615],[282,575],[222,544]],
 [[169,462],[126,427],[136,383],[165,359],[211,342]]
];
function badge(x,y,w,h,f){
 c.beginPath();c.moveTo(x-w/2,y-h/2+1);c.lineTo(x-4,y-h/2-.5);c.lineTo(x+w/2,y-h/2);c.lineTo(x+w/2-1,y+h/2-1);c.lineTo(x+9,y+h/2+.5);c.lineTo(x-w/2,y+h/2);c.closePath();c.fillStyle=f;c.fill()
}
const aw=1672,ah=941;
let trans=null,groundId=-1,atlasMode=0;
function townAt(x,y,must=false){
 let k=-1,best=must?1.15:Infinity;
 towns.forEach(([a,b,u,v],i)=>{
 let score=Math.min(Math.hypot((x-a)/(i?129:165),(y-b)/93),Math.hypot((x-u)/126,(y-v)/53));
 if(score<best){best=score;k=i}
 });return k
}
function worldPoint(x,y){return [(x-w/2)/(sc*W/aw)+aw/2,(y-h/2)/(sc*H/ah)+ah/2]}
function mapLabel(i){
 let [x,y,u,v]=towns[i],a=V(i),active=conflict(i),val=atlasMode?items[i]+' '+stock(a,i):count(a)+'명',main=active||i===chosen;
 let z=h<570?1.36:1;
 local(u,v,z,()=>{
 c.font='25px Book';let tx=villages[i],ww=c.measureText(tx).width;
 c.font='19px Book';let lv=c.measureText(val).width,total=ww+lv+63,left=-total/2;
 const night=darkness(clock()+acc)>.78,bg=night?'#20334a':paper,fgInk=night?'#e4eff6':ink;
 c.shadowColor=bg;c.shadowBlur=7;badge(0,0,total+5,43,bg);c.shadowBlur=0;
 if(main)badge(0,0,total,42,night?'#ffe2a8':ink);
 let fg=main?(night?'#172435':paper):fgInk;
 c.font='25px Book';c.textAlign='left';c.textBaseline='middle';c.fillStyle=fg;c.fillText(tx,left+9,0);
 line([left+ww+16,-11,left+ww+16,11],1,fg);
 local(left+ww+21,-11,.68,()=>path(iconPaths[atlasMode?marks[i]:'people'],2.05,'',fg))
 c.font='19px Book';c.fillStyle=fg;c.fillText(val,left+ww+48,.2)
 if(a.pray){local(total/2+12,0,.55,()=>{path('M0 -17Q1 -2 12 0Q2 3 0 16Q-2 3 -12 0Q-1 -3 0 -17Z',1.6,night?'#ffcd89':'#805436',night?'#ffcd89':'#805436')})}
 })
}

function atlasRender(progress=0){
 let p=progress,z=1+p*p*3.65,[x,y]=towns[chosen];
 c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=paper;c.fillRect(0,0,w,h);
 c.translate(w/2,h/2);c.scale(sc*W/aw*z,sc*H/ah*z);c.translate(-(aw/2+(x-aw/2)*p),-(ah/2+(y-ah/2)*p));
 c.lineCap=c.lineJoin='round';drawLand();drawTravelers();
 for(const agent of world.politics.agents)if(clock()<agent.arrive)inkAgent(agent,...agentPoint(agent),1.12);
 twilight(true);
 if(!bare&&p<.67)for(let i=0;i<7;i++)mapLabel(i);
}
function setView(map,i=chosen,animate=true){
 if(i==null||!world.v[i])return;
 let prev=view;chosen=i;s=V(i);view=map?1:0;zoom=1;cx=800;cy=450;focus=-1;panelName='';$('pane').hidden=true;flashUntil=0;
 if(!map&&groundId!==chosen)makeGround();
 trans=animate&&prev!==view?{at:performance.now(),into:!map}:null;hud();render();save()
}
function render(){
 if(!world)return;
 if(trans){
 let p=limit((performance.now()-trans.at)/435,0,1);if(p>=1)trans=null;
 else{let r=p*p*(3-2*p);if(!trans.into)r=1-r;
 if(r<.82)atlasRender(r);
 if(r>.25){c.save();c.globalAlpha=limit((r-.25)/.57,0,1);localRender(.61+.39*r);c.restore()}
 return}
 }
 if(view)atlasRender();else localRender(1)
}
function spotTap(x,y){
 if(panelName)return hide();
 let [u,v]=worldPoint(x,y),hot=world.roads.find(r=>{
 return (r.trip||r.war)&&touchesJourney(r,u,v)
 });
 if(hot)return setView(false,(hot.trip||hot.war).b);
 for(const z of world.politics.agents)if(clock()<z.arrive){
  const [ax,ay]=agentPoint(z);
  if(Math.hypot(u-ax,v-ay+19)<37)return openPane('agent'+z.id)
 }
 let i=townAt(u,v,true);if(i>=0)setView(false,i)
}
function magnify(up,point=null){
 if(view){if(up)setView(false,point?townAt(...worldPoint(...point)):chosen);return}
 if(!up&&zoom<=1.01)return setView(true)
 focus=-1;let prev=zoom;zoom=limit(zoom+(up?.45:-.45),1,2.8);
 if(point){cx+=(point[0]-w/2)/sc*(1/prev-1/zoom);cy+=(point[1]-h/2)/sc*(1/prev-1/zoom)}
 bound();render()
}
function gestures(){
 let pts=new Map(),pinch=null,lock=false;
 let xy=e=>rot?[e.clientY,h-e.clientX]:[e.clientX,e.clientY];
 canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,xy(e));
 if(pts.size===1){lock=false;drag={pt:xy(e),cx,cy,move:false}}
 if(pts.size===2){let [a,b]=[...pts.values()];pinch={start:Math.max(18,dist(a,b)),pt:[(a[0]+b[0])/2,(a[1]+b[1])/2],zoom,cx,cy};drag=null}
 };
 canvas.onpointermove=e=>{
 if(!pts.has(e.pointerId)||lock)return;
 let p=xy(e);pts.set(e.pointerId,p);
 if(pts.size===2&&pinch&&!panelName){
 let r=dist(...pts.values())/pinch.start;
 if(view){if(r>1.19){lock=true;setView(false,townAt(...worldPoint(...pinch.pt)))}}
 else if(r*pinch.zoom<.83){lock=true;setView(true)}
 else{focus=-1;zoom=limit(r*pinch.zoom,1,2.8);cx=pinch.cx+(pinch.pt[0]-w/2)/sc*(1/pinch.zoom-1/zoom);cy=pinch.cy+(pinch.pt[1]-h/2)/sc*(1/pinch.zoom-1/zoom);bound()}
 return
 }
 if(!drag)return;
 if(dist(p,drag.pt)>7){drag.move=true;focus=-1;if(!view){cx=drag.cx-(p[0]-drag.pt[0])/sc/zoom;cy=drag.cy-(p[1]-drag.pt[1])/sc/zoom;bound()}}
 };
 canvas.onpointerup=e=>{if(!lock&&drag&&!drag.move)(view?spotTap:tap)(...xy(e));pts.delete(e.pointerId);drag=null;pinch=null};
 canvas.onpointercancel=e=>{pts.delete(e.pointerId);drag=null;pinch=null};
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
 const f=limit((clock()+acc-z.at)/((z.arrive??z.end)-z.at),0,1);
 const travel=f-.32*Math.sin(2*Math.PI*f)/(2*Math.PI);
 const inset=r.war?27:5;
 return inset+travel*(itinerary(r).total-2*inset);
}
function journeyPoint(r){return itinerary(r).at(progressOn(r))}
function travelers(r){
 const {at}=itinerary(r),s=progressOn(r);
 const ahead=at(s+28),behind=at(s-28);
 const dx=ahead[0]-behind[0],dy=ahead[1]-behind[1];
 const dir=Math.abs(dx)>5?Math.sign(dx):Math.sign(towns[(r.war||r.trip).b][0]-towns[(r.war||r.trip).a][0])||1;
 const [x,y]=at(s);
 if(!r.war)return [{x,y,dir,s}];
 if(clock()>=r.war.arrive)return [{x:x-18,y},{x:x+18,y}];
 // Stagger spearmen sideways on steep legs so the silhouettes remain distinct.
 const spread=dy/56;
 return [0,1,2].map(i=>{
  const offset=(1-i)*25,[u,v]=at(s+offset);
  return {x:u+(i===1?-11:9)*spread,y:v-(i===1?3:0),dir,s,i};
 }).sort((a,b)=>a.y-b.y);
}
function touchesJourney(r,u,v){
 return travelers(r).some(({x,y})=>Math.hypot(u-x,v-y+(r.war?17:9))<37);
}
function drawCart({x,y,dir,s}){
 local(x,y,1.44,()=>{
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
  if(r.trip)drawCart(units[0]);
  else if(clock()<r.war.arrive){
   for(const {x,y,dir,s,i} of units)local(x,y,.88,()=>{
    c.scale(dir,1);troop(0,0,false,false,i,s*.27,armsOf(r.war.a));
   });
  }else{
   units.forEach(({x,y},i)=>troop(x,y,!!i,true,i,undefined,armsOf(i?r.war.a:r.war.b)));
   if(sin((clock()+acc)*10)>0)local(...journeyPoint(r),1,()=>path('M0 -42l1 -10M-6 -40l-6 -6M6 -39l7 -6',2.4))
  }
 }
}
