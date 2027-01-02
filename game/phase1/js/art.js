const $=k=>document.getElementById(k),canvas=$('land'),ctx=canvas.getContext('2d'),main=$('main'),ink='#27231e',paper='#fcf8f0',W=1600,H=900;
let c=ctx,seed=18,surface=null,cache='',rot=false,dpr=1,w,h,sc,zoom=1,cx=800,cy=450,focus=-1;
const fr=()=>((seed=(seed*16807)%2147483647)/2147483647),sin=Math.sin,cos=Math.cos;
function local(x,y,size,fn){c.save();c.translate(x,y);c.scale(size,size);fn();c.restore()}
function path(d,b=1.85,f='',k=ink){let a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(b){c.strokeStyle=k;c.lineWidth=b;c.stroke(a)}}
function dot(x,y,r=1.2,k=ink){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function tuft(x,y,d=1){local(x,y,d,()=>path('M-8 0l-3 -4M-4 0q-5 -14 -6 -10M-1 0q-1 -9 3 -13M3 0q2 -7 6 -6M9 0l3 -2',1.3))}
function water(){
 for(let d of [-1,1]){local(31*d,0,1,()=>{
 path(elmStream,2)
 path('M1248 -20Q1251 42 1205 80M1170 139q-19 43 3 95M1197 277q16 18 33 32M1263 369q9 66 -32 134M1220 584q1 15 14 32M1260 672q1 55 -64 118M1159 822l-34 33',.9)
 })}
 for(let [x,y] of [[1222,75],[1179,136],[1178,215],[1211,282],[1259,350],[1264,399],[1247,460],[1226,569],[1257,664],[1249,721],[1194,792],[1139,853]])local(x,y,1,()=>path('M-5 -14q-5 8 -5 16M-3 -4l-2 10M6 4l-3 12',1.3))
 for(let p of [[1117,179],[1152,306],[1215,424],[1170,599],[1297,615],[1296,731],[1349,687],[1172,742],[1046,818],[1287,226],[1161,666]])tuft(...p,1.3)
 local(1225,520,1,()=>{path('M-59 -13Q-4 -29 58 -14L58 16Q4 0 -59 17Z',2,paper);
 for(let x=-50;x<55;x+=10){let y=x*x/430;line([x,-20+y,x+1,9+y],1)}
 for(let y of [-13,17]){path('M-60 '+(y-12)+'q55 -18 120 0',2);for(let x of [-58,-30,0,30,58]){let b=y-9+x*x/390;line([x,b,x+.6,b-17],3)}}})
}
function flag(x,y,t,z=1){standard(armsOf(chosen),x,y,z,t)}
function altar(){local(...estate().shrine,1,()=>parishFront(s))}
function blade(x,y){local(x,y,1,()=>yardFront54(s,'mill',workshopStage54(s,'mill')||1,s.t+acc))}
function build(k,m=null){
 const [x,y]=site(k);
 if(k==='wall'||k==='fence')return;
 if(trades[k])return local(x,y,1,()=>yardFront54(s,k,workshopStage54(s,k)||1,s.t+acc));
 if(k[0]==='h'){
  if(s.abandoned[k])return local(x,y,1,()=>path('M-34 0V-25L-13 -38L-8 -22L7 -15L16 -30L31 -20L33 -2ZM-33 -19L-8 -3M-8 -18L-27 1M12 -14L19 -8L12 -3',2,paper));
  const h=homeProfile(s,k);
  h.light49=litHome49(s,k,s.t+acc);homePrint(h,x,y);
  if(current47(s))local(x,y,h.scale,()=>chargeMark48(k,h));
  if(m?.key===k)local(x,y,h.scale,()=>{c.scale(h.wide,1);meetingFront45(m,h,s.t+acc)});
  return
 }
}
let groundInn=false;
function makeGround(){
 groundInn=innSiteUsed(estate());
 groundId=chosen;groundSeason=season();seed=4332+chosen*137;let a=document.createElement('canvas');a.width=W*1.6;a.height=H*1.6;c=a.getContext('2d');c.scale(1.6,1.6);c.lineCap=c.lineJoin='round';c.fillStyle=paper;c.fillRect(0,0,W,H);
 for(let i=0;i<5500;i++){c.globalAlpha=.024+fr()*.04;dot(fr()*W,fr()*H,fr()*.94)}c.globalAlpha=1;
 const d=estate();
 c.globalAlpha=.77;drawSlopes(d);
 startGrove(d);
 if(d.district)for(const dx of [-38,-13,12,35])plantTree(d.wood[0]+dx,d.wood[1]-13+dx%7,.72);
 for(const [x,y,rx,ry,n,z] of d.trees)grove(x,y,rx,ry,n,z,plantTree);
 for(let i=0;i<185;i++){
  const x=fr()*1580,y=fr()*700+104;
  if(waterAt(chosen,x,y)||dist([x,y],d.square)<160||dist([x,y],d.hall)<106||
   Object.values(d.sites).some(pt=>dist([x,y],pt)<60)||d.fields.some(pt=>dist([x,y],pt)<65))continue;
  if(fr()>.75)tuft(x,y,.46+fr()*.44);
  else for(let j=0;j<4;j++)dot(x+fr()*18,y+fr()*6,.7+fr()*.5)
 }
 // Low cover behind the herd. Keep the foliage out of its walking strip.
 for(const dx of [-66,-44,58,75])plantTree(d.hunt[0]+dx,d.hunt[1]-22-Math.abs(dx)%17,.52+fr()*.24);
 c.globalAlpha=1;terrain(d);gradedRoads(d);surface=a;c=ctx
}
function deer(x,y,size,dir){local(x,y,size,()=>{c.scale(dir,1);let walk=sin(s.t*2.7+x)*2;
 path('M-19 -17L-25 -24L-17 -21Q-4 -20 10 -23L16 -37L28 -34L23 -30L18 -29L15 -15Q-4 -10 -19 -17Z',1.85,paper)
 path('M17 -36L11 -41L10 -50M12 -41L6 -45M20 -36L21 -47L24 -51M21 -45L17 -49',1.7)
 for(let i of [-1,1]){line([-14,-16,-13+i*4+walk,0]);line([10,-16,10-i*4+walk,0])}
})}
// Bounds include roofs, smoke, tools and the distance a foot can travel between ticks.
function townClip(factor){
 const halfW=w/(2*sc*zoom*factor),halfH=h/(2*sc*zoom*factor);
 return (x,y,rx,ry)=>Math.abs(x-cx)<=halfW+rx+sceneMargin&&Math.abs(y-cy)<=halfH+ry+sceneMargin;
}
function localRender(factor){
 flames48.length=0;
 const gathering=meeting45(s);
 mapFaces=[];
 if(groundInn!==innSiteUsed(estate())||groundId!==chosen||groundSeason!==season()||stand?.d!==estate()||benchStamp!==benchPhases(estate()).join("/"))makeGround();
 c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=paper;c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(sc*zoom*factor,sc*zoom*factor);c.translate(-cx,-cy);c.lineJoin=c.lineCap='round';
 const d=estate(),part=currentScene(),visible=townClip(factor);
 liveRuler=rulerLocation(clock()+acc);
 c.drawImage(surface,0,0,W,H);
 currents(false,visible);
 for(let i=0;i<4;i++)if(visible(...d.fields[i],90,65))field(...d.fields[i],i);
 drawMoat(d);
 const layers=[],posts=[];
 const layer=(y,draw,post=false)=>(post?posts:layers).push({y,draw});
 // Flat debris belongs on the road, above the bridge but below every foot.
 layer.ground=[];
 layer.actors=[];drawGrove(layer,visible);
 queueWalls(d,layer,visible);
 queueMasonry(d,layer,visible);
 fortDefenses(d,layer,visible);
 for(const p of posts)layers.push(p);
 if(visible(...d.hall,170,245)||chosen===2)layer(d.hall[1],()=>townCenter(chosen));
 if(visible(...d.shrine,96,141))layer(d.shrine[1],altar);
 for(const k in s.b){
  if(k==='wall'||k==='fence'||k==='tower'&&s.b.wall||s.build?.key===k&&dwellingKey(k)&&!s.damage?.[k])continue;
  const [x,y]=site(k);
  if(!visible(x,y-56,100,101))continue;
  layer(y,()=>{
   const damage=s.damage?.[k];
   if(damage?.out&&damage.work<.84){local(x,y,1,fallenFrame);return}
   if(k==='mill'&&damage)local(x,y,1,fallenFrame);
   else if(k==='mill')blade(x,y);
   else build(k,gathering);

   if(!(gathering?.key===k&&gathering.tier)&&!damage&&k[0]==='h'&&!s.abandoned[k]&&occupants(s,k).length&&(season()===3||k==='h1'||k==='h3')){
    const h=homeProfile(s,k);smoke(x+(h.loft?12:-6)*h.scale,y-(h.cap+(h.loft?14:0))*h.scale)
   }
   if(k==='tower')flag(...offset(d.tower,-10,-78),s.t,.66)
  })
 }
 for(const k of camps(s)){
  const [x,y]=tentSite(s,k);
  if(visible(x,y,48,62))layer(y,()=>tentMark(x,y,s.t+acc))
 }
 if(dwellingKey(s.build?.key)){if(!s.damage?.[s.build.key])stockAndFrame(s,layer,clock()+acc)}
 else if(s.build&&!s.build.yard&&visible(s.build.x,s.build.y,50,60)){
  let {x,y,done,need}=s.build;layer(y,()=>local(x,y,1,()=>{path('M-32 -2L-32 -31M30 -4L30 -39M-31 -23L31 -26M-30 -2L30 -4M-20 -1L-18 -29M25 -4L-16 -21',1.7);for(let j=0;j<done/need*6;j++)line([-31,-3-j*4,29,-4-j*4],2)}))
 }
 estateTrades54(d,layer,visible,s.t+acc);
 workInk.traces(d,layer,visible,s.t+acc);
 if(visible(...d.hunt,130,80))for(let i=0;i<3;i++)if(!s.people.some(p=>p.job===3&&p.outwork&&(p.phase===1||p.outwork.slot===i&&p.phase>0))){
  const [x,y]=herdPoint(d,i,s.t+acc);
  layer(y,()=>deer(x,y,.63+i*.08,cos((s.t+acc)*.32+i)<0?-1:1))
 }
 if(!curfew(s.t))for(let i=0;i<4;i++){const x=(s.t*12+i*37+272)%1550,y=122+sin(s.t*.7+i)*13+i*4;if(visible(x,y,14,13))local(x,y,.85,()=>{let v=sin(s.t*3+i)*4;path('M-12 '+(v-3)+'Q-5 -7 0 0Q4 -6 12 '+(v-4),1.7)})}
 hoistArt(d,layer,visible,clock()+acc);frontierArt(d,layer,visible);refugeArt(d,layer,visible);insideArt(d,layer,visible);
 if(chosen===4)saltLayers(d,layer);
 commonsArt(layer,clock()+acc);justiceArt(layer,clock()+acc);visitors(layer,visible);incidentArt(d,layer,visible);
 // One fight per town. Use the original gate duel only when its location matches.
 const siegeNow=mapSiege(clock()+acc);
 if(siegeNow?.line&&!siegeNow.resolved)onMapArmy(d,siegeNow,layer,visible);
 aftermath(d,layer,visible);
 const gateDuel=part?.beat.k==='melee'&&part.beat.at==='gate'&&part.ph==='fight';
 const retreat=part?.ph==='end'&&part.beat.k==='rout'&&routs.get(chosen)?.plan?.gate==='main'&&routs.get(chosen).plan.walls;
 const battle=!siegeNow&&(!part||gateDuel||retreat)&&sceneLevel(chosen,d.gate,factor)?gateStage(d):null;
 const stage=!s.rising&&!s.occupation&&!['parade','return'].includes(liveRuler.place)&&!s.alarm&&!siegeNow&&!nearbyCare()&&!part?.action;
 const family=stage&&part?.family&&[part.a,part.b].every(p=>!p||p.id!==focus&&!civicOf(s,p)&&!p.station&&!p.flight&&!p.rescue&&!p.mission&&!packingSalt(p)&&!atPost(p)&&!inChapel(p)&&!indoors(s,p));
 if(stage&&(!part?.family||family))stageActors(d,part,layer,factor,battle);
 for(const p of figures()){

  if(layer.cast?.has(p.uid))continue;
  if(family&&(part.a?.uid===p.uid||part.b?.uid===p.uid))continue;
  if(battle?.active&&dist([p.x,p.y],d.gate)<102&&p.job===8&&p.id!==focus)continue;
  walkOnStreet(layer,p,()=>villager(p))
 }
 resolveStreet(d,layer,visible,!!(battle?.active||siegeNow?.line&&!siegeNow.resolved||gateDuel));movingDoors(d,layer,visible,clock()+acc);
 for(const paint of layer.ground)paint();
 for(const item of layers.sort((a,b)=>a.y-b.y))item.draw()
 if(s.feud>s.t){local(...offset(d.square,0,-30),1,()=>path('M0 -1L-2 -12M7 1L13 -6M-10 0L-17 -7',2.1))}
 
 if(battle)gateBattle(d,battle);
 if(season()===3){
 c.fillStyle='#e4eef52b';c.fillRect(0,0,W,H)
 for(let i=0;i<190;i++){let x=(i*71.42+sin(i*31)*7+sin(s.t+i)*15)%W,y=(i*i*71.37+s.t*29)%H;if(visible(x,y,3,3)){c.globalAlpha=.3;dot(x,y,1.9,'#797e82')}}
 c.globalAlpha=1}
 liveRuler=null;
 twilight(false,visible);lightTorches48();
 if(focus>=0){let p=s.people.find(p=>p.id===focus);if(p&&!p.station&&!p.custody){p=atPost(p)?{...p,x:shopSite(s,postOf(p))[0],y:shopSite(s,postOf(p))[1]-25}:inChapel(p)?{...p,x:d.shrine[0],y:d.shrine[1]-25}:indoors(s,p)?{...p,x:doorOf(s,p)[0],y:doorOf(s,p)[1]-25}:shownResident(p);c.textAlign='center';c.font='21px Book';c.fillStyle=paper;const dy=p.outwork?-111:-85;c.fillRect(p.x-101,p.y+dy,202,32);c.fillStyle=ink;c.fillText(p.name+' · '+duty(p),p.x,p.y+dy+23,196)}}
}
// Use the original entry scale even in an expanded estate. Reserve a
// little travel on wide screens where the map already fits horizontally.
function townScale(){return Math.min(w/W,h/H)*1.035}
function townInset(){return bare?0:limit(h*.108,36,56)+12}
function townFit(){return 1}
function bound(){
 if(!view)zoom=limit(zoom,townFit(),2.8);
 const scale=townScale()*zoom;
 const halfW=Math.min(W/2-76,Math.max(1,w-16)/(2*scale));
 const halfH=Math.min(H/2-56,Math.max(1,h-2*townInset())/(2*scale));
 cx=limit(cx,halfW,W-halfW);cy=limit(cy,halfH,H-halfH)
}
function resize(){
 rot=innerWidth<innerHeight;w=rot?innerHeight:innerWidth;h=rot?innerWidth:innerHeight;sc=Math.min(w/W,h/H);dpr=Math.min(2.6,devicePixelRatio);
 main.classList.toggle('narrow',w<740);
 main.classList.toggle('tiny',w<620);
 main.style.setProperty('--bar',limit(h*.108,36,56)+'px');
 main.style.setProperty('--fs',limit(Math.min(w/62,h/28),11,19)+'px');
 main.style.setProperty('--leafH',h+'px');main.classList.toggle('short40',h<=365);main.style.width=w+'px';main.style.height=h+'px';main.style.transform=rot?'translateX('+h+'px) rotate(90deg)':'none';
 main.style.setProperty('--u',Math.min(w/1600,h/900)*(h<580?1.32:1.04)+'px');
 canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+'px';canvas.style.height=h+'px';bound();if(ready||$('doors'))render()
}
