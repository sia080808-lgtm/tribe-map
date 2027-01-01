// These are visual stand-ins. None belong to a census, mission or inventory.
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
 if(part.beat.who==='lord'&&rulerLocation(clock()+acc,part).place==='visit')return outdoorLord(d,part,layer,factor);
 if(!battle)paintActors(d,part,layer,factor,2)
}
function outdoorLord(d,part,layer,factor){
 const {beat:b,q}=part,t=clock()+acc,arm=armsOf(chosen),places=scenePlaces(d);
 const fade=smooth(0,.08,q)*(1-smooth(.9,1,q));
 if(b.k==='arrive'||b.k==='home'){
  // Both homecoming scripts approach the gate from the road.
  const track=sceneTrack(d,{beat:{k:"arrive",at:"road",who:"lord"}},places);
  const [x,y,dir]=track.point(track.total-Math.min(track.total,135)*(1-q));
  if(layer.actors||sceneLevel(chosen,[x,y],factor))onStreet(layer,"lord",x,y,()=>local(x,y,1,()=>{
   c.globalAlpha*=fade;
   showRuler('visit',()=>indoorWalk(0,0,dir,1,t,true,()=>lordFigure(arm,t,true)))
  }));
  return
 }
 const [x,y]=places[b.at];
 if(!sceneLevel(chosen,[x,y],factor))return;
 layer(y+3,()=>local(x,y,1,()=>{
  c.globalAlpha*=fade;
  showRuler('visit',()=>{
  if(b.k==='kneel'){
   const bend=smooth(.09,.67,q);
   line([-4,-10+6*bend,-5-10*bend,0,0,0,7,-10+6*bend,9,0,13,0],2.5);
   c.translate(0,5*bend);c.rotate(.38*bend);lordFigure(arm,t,true)
  }else if(b.k==='yield'){
   lordFigure(arm,t);handTalk(t);
   for(const side of [-1,1])local(side*40,3,1,()=>{c.scale(-side,1);civilianSample(chosen)})
  }else smallCourt(b.k,q,t,arm,true)
  })
 }))
}
function paintActors(d,part,layer,factor,detail){
 if(!part||view)return;
 const {beat:b,q}=part,t=clock()+acc,places=scenePlaces(d);
 const at=places[b.at]||places.square;
 const quality=sceneLevel(d.i,at,factor)?detail:0;
 const fade=smooth(0,.08,q)*(1-smooth(.90,1,q));
 if(inkAction(d,part,layer,at,fade,factor))return;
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
   troop(-20,0,false,detailed,0,0,defender,'halt');
   troop(20,0,true,detailed,0,0,attacker,'halt');
   if(detailed)sparks(0,-32,t,0);
  }));
  return
 }
 // Preserve the real departing soldiers while they can be seen walking to the exit.
 if(part.ph==='go'&&s.people.some(p=>p.mission==='army'&&!p.station))return;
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
   const moving=level===2&&(walking||q<.7);
   if(b.who==='folk'){
    villager({x:0,y:0,job:9,id:j+1,dir:facing,phase:moving?0:1,home:d.i,child:0});
   }else if(b.who==='lord'){
    // An official represents the household when the lord is in the keep.
    indoorWalk(0,0,facing,1,t,walking?q<.95:q<.74,()=>{
     civilian(d.i,1);line([6,-20,12,-15,15,-19],2)
    })
   }else{
    const enemy=b.who==='a'&&part.from!==chosen;
    c.scale(enemy?-facing:facing,1);
    troop(0,0,enemy,false,j,moving?t*(fast?15:9):0,enemy?attacker:defender,moving?(fast?'run':'march'):'halt')
   }
  }));
 }
}
