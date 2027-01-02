// Chronicle scenes are illustrations. Select only living, available people
// and suppress the matching street drawing for this frame. They do not
// award a second set of deeds or change the simulation from the renderer.
function sceneRoster(part,layer){
 const {k,who,at}=part.beat;
 const count=['burn','volley','launch','drive','graze'].includes(k)?0:
  ['ladder','camp','kneel','banner','cart','haul'].includes(k)?1:
  ['muster','gather','cheer','yield','alarm','seize'].includes(k)||k==='murmur'&&at==='square'?3:
  ['melee','ram','mourn','parley','oath','give','bribe','trial','measure','loot','crown','feast','quarrel','murmur','preach','build','fell','dig','plough','shut','gateopen','scout','hide','ambush','patrol','charge','split','starve','sally','sick'].includes(k)?2:
  who==='folk'&&part.kind==='revolt'?4:who==='folk'||['march','flee','rout'].includes(k)?3:1;
 const cast=[],taken=layer.cast=new Set();
 for(let j=0;j<count;j++){
  const opponent=['melee','ambush','charge','sally','seize'].includes(k)?j===1:who==='a';
  const v=opponent&&V(part.from)||s;
  const candidates=v.people.filter(p=>!taken.has(p.uid)&&able(p)&&!p.call&&!p.flight&&!p.custody&&!p.errand&&
    !medicalRole(v,p)&&!civicOf(v,p)&&!p.outwork?.cargo&&p.job!==10&&ageOf(p,v.t)>=18&&
    (v!==s||p.id!==focus&&!atPost(p)&&!inChapel(p)&&!indoors(v,p)&&!packingSalt(p)));
  const guards=['muster','sally','camp','charge','banner','shut','ambush','melee','patrol','gateopen'].includes(k)||who==='a';
  const p=candidates.find(p=>p.uid===part.a?.uid||p.uid===part.b?.uid)||candidates.find(p=>p.job===(guards?8:9))||candidates[0];
  if(!p)break;
  taken.add(p.uid);cast.push(p)
 }
 const face=(j,x=0,y=0,role='주민')=>{
  if(!cast[j])return false;
  tagFace({person:cast[j],role,act:'사건 기록 · '+(part.beat.say||part.line||'마을 소식')},x,y);return true
 };face.people=cast;return face
}
const scenePaths=new WeakMap();
function sceneTrack(d,part,places){
 const b=part.beat;
 const incoming=b.k==='arrive'||b.k==='haul'||b.k==='cart'&&b.at==='gate';
 const from=incoming?'road':b.k==='flee'&&b.at==='gate'?'field':
  part.previous?.who===b.who?part.previous.at:b.who==='a'?'road':b.who==='lord'?'hall':'square';
 const to=incoming&&b.at==='road'?'gate':b.at;
 const key=[from,to,b.k,incoming].join('/');
 if(!scenePaths.has(d))scenePaths.set(d,new Map());
 const cache=scenePaths.get(d);
 if(cache.has(key))return cache.get(key);
 const nav=paths(d),end=places[to]||places.square;
 let start=places[from]||places.square;
 if(incoming&&from===to)start=nav.snap(d.exit);
 if(dist(start,end)<12)start=nav.snap(offset(end,-105,16));
 const path=[start,...nav.pathFrom(start,end)],lengths=[0];
 for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+dist(path[i-1],path[i]));
 const total=lengths.at(-1);
 function point(distance){
  let j=1;
  while(j<path.length-1&&lengths[j]<distance)j++;
  const u=path[j-1],v=path[j],f=limit((distance-lengths[j-1])/(lengths[j]-lengths[j-1]||1),0,1);
  return [tween(u[0],v[0],f),tween(u[1],v[1],f),Math.sign(v[0]-u[0])||Math.sign(end[0]-start[0])||1];
 }
 const track={point,total};
 cache.set(key,track);return track
}
function stageActors(d,part,layer,factor,battle){
 if(!part||part.action)return;
 if(part.family)return familyActors(d,part,layer,factor);
 if(hallCeremony(part))return;
 // A domestic report has no separate stand-in walking around the keep.
 if(part.beat.who==='lord'&&['hall','home'].includes(part.beat.at)&&!['banner','burn','cart','haul','mourn'].includes(part.beat.k))return;
 if(!battle)paintActors(d,part,layer,factor,2)
}
function paintActors(d,part,layer,factor,detail){
 if(!part||view)return;
 const {beat:b,q}=part,t=clock()+acc,places=scenePlaces(d);
 const at=places[b.at]||places.square;
 const quality=sceneLevel(d.i,at,factor)?detail:0;
 const fade=smooth(0,.08,q)*(1-smooth(.90,1,q));
 if(part.ph==='go'&&s.people.some(p=>p.mission==='army'&&!p.station))return;
 const face=sceneRoster(part,layer);
 if(inkAction(d,part,layer,at,fade,factor,face))return;
 if(b.k==='burn'){
  if(!quality)return;
  const roof=b.at==='barn'?d.barn:b.at==='house'?d.homes[0]:null;
  const [x,y]=roof?offset(roof,0,-48):at;
  layer(roof?roof[1]+2:y,()=>local(x,y,1,()=>{
   c.globalAlpha*=fade;
   smoke(0,0);
   if(quality===2){
    smoke(-18,5);smoke(19,1);
    for(const i of [-1,0,1])local(12*i,0,.8,()=>{
     c.scale(1,1+.22*sin(10*t+i*4));
     path('M-3 0Q-12 -5 -6 -15L-3 -10Q1 -17 -1 -26Q11 -13 4 0Z',1.85,paper)
    })
   }
  }));
  return
 }
 const attacker=armsOf(part.from??chosen),defender=armsOf(chosen);
 if(b.k==='melee'){
  if(!quality)return;
  const [x,y]=at;
  layer(y,()=>local(x,y,1,()=>{
   c.globalAlpha*=fade;
   const detailed=quality===2;
   if(face(0,-20,0,'수비군'))local(-20,0,1,()=>dutyFigure50(face.people[0],t,false,1,false,detailed?t%.86:5));
   if(face(1,20,0,'공격군'))local(20,0,1,()=>dutyFigure50(face.people[1],t,false,-1,false,detailed?(t+.43)%.86:5));
   if(detailed)sparks(0,-32,t,0);
  }));
  return
 }
 const cart=b.k==='cart'||b.k==='haul';
 const walking=cart||['march','arrive','flee','rout','home','sally','sneak','exile'].includes(b.k);
 const fast=b.k==='flee'||b.k==='rout';
 const track=sceneTrack(d,part,places);
 const run=Math.min(track.total,walking?(fast?330:part.ph==='go'?650:215):54);
 const distance=track.total-run+run*smooth(0,walking?.95:.74,q);
 const [x,y,dir]=track.point(distance);
 const level=layer.actors||sceneLevel(d.i,[x,y],factor)?detail:0;
 if(!level)return;
 if(cart){
  onStreet(layer,"sceneCart",x,y,()=>local(x,y,1,()=>{
   c.globalAlpha*=fade;
   if(!face(0,0,0,'수레꾼'))return;
   if(b.k==='cart'&&b.at==='gate'&&part.kind==='war'&&level===2)hayWagon(dir,distance);
   else if(b.k==='cart')drawCart({x:0,y:0,dir,s:level===2?distance:0});
   else{carter(dir,level===2?distance:0);c.scale(dir,1);handCart(level===2?distance/5:0)}
  }),{left:44,right:44,half:16});
  return
 }
 const group=b.who==='folk'||b.k==='march'||fast||b.k==='muster';
 const n=level===2&&group?(part.kind==='revolt'&&b.who==='folk'?4:3):1;
 for(let j=0;j<n;j++){
  const gap=j*32;
  if(gap>distance)break;
  const [u,v,facing]=track.point(distance-gap);
  if(!layer.actors&&!sceneLevel(d.i,[u,v],factor))continue;
  onStreet(layer,"scene"+j,u,v,()=>local(u,v,1,()=>{
   c.globalAlpha*=fade;
   if(!face(j,0,0,b.who==='folk'?'주민':b.who==='lord'?'관리인':'병사'))return;
   const moving=level===2&&(walking||q<.7);
   if(b.who==='folk'){
    villager({...face.people[j],x:0,y:0,job:9,outwork:null,dir:facing,phase:moving?0:1});
   }else if(b.who==='lord'){
    // An official represents the household when the lord is in the keep.
    indoorWalk(0,0,facing,1,t,walking?q<.95:q<.74,()=>{
     dressResident(face.people[j],true,false);line([6,-20,12,-15,15,-19],2);writ(14,-15,.72)
    })
   }else{
    dutyFigure50(face.people[j],t,moving,facing)
   }
  }));
 }
}
