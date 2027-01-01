const towns=[[768,481,772,603],[288,323,297,408],[875,220,873,295],[1384,285,1393,367],[1166,696,1115,802],[457,729,478,824],[216,523,213,620]];
const ways=[
 [[695,444],[600,423],[547,363],[447,355],[362,334]],
 [[793,396],[792,366],[729,333],[737,251],[781,237]],
 [[920,499],[998,474],[1098,382],[1189,364],[1281,317]],
 [[934,518],[987,567],[1072,562],[1138,614],[1145,676]],
 [[717,562],[693,618],[614,689],[507,707]],
 [[663,518],[537,544],[467,492],[366,504],[241,520]],
 [[341,305],[426,301],[517,279],[579,230],[687,200],[781,222]],
 [[946,213],[1045,215],[1164,255],[1281,294]],
 [[1351,326],[1333,407],[1267,464],[1206,525],[1178,670]],
 [[1087,714],[974,744],[867,710],[728,726],[598,764],[519,735]],
 [[402,732],[321,700],[302,635],[282,575],[222,544]],
 [[222,482],[252,448],[213,405],[207,370],[246,344]]
];
const centers=ways.map(pts=>{
 let m=[];for(let i=0;i<pts.length-1;i++){
 let a=pts[Math.max(i-1,0)],b=pts[i],d=pts[i+1],e=pts[Math.min(i+2,pts.length-1)];
 for(let j=0;j<18;j++){let t=j/18;m.push(b.map((p,k)=>p+.5*((-a[k]+d[k])*t+(2*a[k]-5*p+4*d[k]-e[k])*t*t+(-a[k]+3*p-3*d[k]+e[k])*t*t*t)))}}
 m.push(pts.at(-1));let samples=[],acc=0;for(let i=1;i<m.length;i++){let u=m[i-1],v=m[i],d=Math.hypot(u[0]-v[0],u[1]-v[1]);while(acc<d){samples.push([u[0]+(v[0]-u[0])*acc/d,u[1]+(v[1]-u[1])*acc/d]);acc+=1}acc-=d}
 return samples
});
function badge(x,y,w,h,f){
 c.beginPath();c.moveTo(x-w/2,y-h/2+1);c.lineTo(x-4,y-h/2-.5);c.lineTo(x+w/2,y-h/2);c.lineTo(x+w/2-1,y+h/2-1);c.lineTo(x+9,y+h/2+.5);c.lineTo(x-w/2,y+h/2);c.closePath();c.fillStyle=f;c.fill()
}
function cart(x,y,dir){
 c.save();c.translate(x,y);c.scale(dir,1);c.fillStyle=paper;c.strokeStyle=ink;c.lineWidth=1.7;c.beginPath();c.moveTo(-13,-3);c.lineTo(-11,-12);c.quadraticCurveTo(-2,-25,8,-12);c.lineTo(10,-3);c.closePath();c.fill();c.stroke();line([-14,-7,10,-7,15,-3,20,-3]);for(let a of [-8,6]){dot(a,0,4.6);dot(a,0,2.5,paper)}c.restore()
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
 c.shadowColor=paper;c.shadowBlur=7;badge(0,0,total+5,43,paper);c.shadowBlur=0;
 if(main)badge(0,0,total,42,ink);
 let fg=main?paper:ink;
 c.font='25px Book';c.textAlign='left';c.textBaseline='middle';c.fillStyle=fg;c.fillText(tx,left+9,0);
 line([left+ww+16,-11,left+ww+16,11],1,fg);
 local(left+ww+21,-11,.68,()=>path(iconPaths[atlasMode?marks[i]:'people'],2.05,'',fg))
 c.font='19px Book';c.fillStyle=fg;c.fillText(val,left+ww+48,.2)
 if(a.pray){local(total/2+12,0,.55,()=>{path('M0 -17Q1 -2 12 0Q2 3 0 16Q-2 3 -12 0Q-1 -3 0 -17Z',1.6,'#805436','#805436')})}
 })
}

function atlasRender(progress=0){
 let p=progress,z=1+p*p*3.65,[x,y]=towns[chosen];
 c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=paper;c.fillRect(0,0,w,h);
 c.translate(w/2,h/2);c.scale(sc*W/aw*z,sc*H/ah*z);c.translate(-(aw/2+(x-aw/2)*p),-(ah/2+(y-ah/2)*p));
 c.lineCap=c.lineJoin='round';drawLand();drawRoutes();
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
 return (r.trip||r.war)&&dist([u,v],journeyPoint(r))<37
 });
 if(hot)return setView(false,(hot.trip||hot.war).b);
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
// Use the same curve for the drawing and the touch target, including intermediate towns.
function journeyPoint(r,offset=0){
 const z=r.war||r.trip,roads=z.roads||[r.id],route=z.route||[z.a,z.b];
 const f=limit((clock()-z.at)/((z.arrive||z.end)-z.at),0,1);
 const pos=limit(.09+f*(roads.length-.2)+offset,0,roads.length-.001);
 const i=Math.floor(pos),q=centers[roads[i]],along=pos-i;
 const point=t=>q[Math.round((world.roads[roads[i]].a===route[i]?t:1-t)*(q.length-1))];
 if(i>0&&along<.1||i<roads.length-1&&along>.9){
   const k=along<.1?i:i+1,other=centers[roads[k]],prev=centers[roads[k-1]];
   const a=prev[world.roads[roads[k-1]].b===route[k]?prev.length-1:0];
   const b=other[world.roads[roads[k]].a===route[k]?0:other.length-1];
   const amount=(pos-k+.1)*5;
   return a.map((v,j)=>v+(b[j]-v)*amount);
 }
 return point(along);
}
function ringMark(x,y,z=1){
 local(x,y,z,()=>{
  badge(0,0,35,22,paper);c.rotate(-.65);
  for(const k of [-6,6]){
   c.beginPath();c.ellipse(k,0,8,4.8,0,0,2*Math.PI);c.strokeStyle=ink;c.lineWidth=2;c.stroke()
  }
 })
}
function drawRoutes(){
 for(const r of world.roads){
  const q=centers[r.id],fight=world.roads.some(edge=>edge.war?.roads.includes(r.id));
  c.beginPath();for(const [x,y] of q)c.lineTo(x,y);
  c.strokeStyle=paper;c.lineWidth=6;c.stroke();
  c.lineWidth=fight?3:r.trip?2.7:2.1;
  c.strokeStyle=fight?'#923d29':r.trip?ink:r.ally?'#745d41':'#968974';
  c.setLineDash(fight?[7,6]:r.trip?[4,7]:r.ally?[]:[1,9]);c.stroke();c.setLineDash([]);
  const [mx,my]=q[q.length>>1];
  if(r.ally&&!fight)ringMark(mx,my);
 }
 for(const r of world.roads){
  if(!r.trip&&!r.war)continue;
  const [x,y]=journeyPoint(r),dir=journeyPoint(r,.025)[0]<x?-1:1;
  if(r.trip)local(x,y,1.43,()=>cart(0,0,dir));
  else if(clock()<r.war.arrive){
   for(let k=2;k>=0;k--){
    const [u,v]=journeyPoint(r,-k*.075);
    local(u,v+k*5,.92,()=>{c.scale(dir,1);troop(0,0,false,false,k)})
   }
  }else{
    badge(x,y-17,73,43,paper);troop(x-18,y,false,true,0);troop(x+18,y,true,true,1);
    if(sin(clock()*10)>0)local(x,y,1,()=>path('M0 -42l1 -10M-6 -40l-6 -6M6 -39l7 -6',2.4))
  }
 }
}
