// Reserve complete footprints, including the future ditch, before staking out
// an expansion. Both building stages and a restored save share this exact plan.
// Keep usable land first, then try the surveyed alternative, then nearby ground.
const holdings=new Map();
function districtPlan(d){
 if(holdings.has(d.i))return holdings.get(d.i);
 const base=oldPlans[d.i],i=d.i,land={...d,level:3,segments:d.walls.flatMap(run=>run.slice(1).map((p,j)=>[...run[j],...p]))};
 const lots=[],moves=[];
 function reserve(key,p,w,north,south){
  const [x,y]=p;lots.push({key,p,l:x-w,r:x+w,t:y-north,b:y+south});return p
 }
 reserve('hunt',d.hunt,88,44,54);
 if(i===2){
  reserve('pen',[146,435],116,148,149);
  reserve('wild',[184,642],143,45,43)
 }
 if(i===4){
  reserve('salt',saltYard(d),121,60,80);
  for(const [l,y,r] of saltBerths)reserve('pier',[(l+r)/2,y],(r-l)/2,25,25)
 }
 function fit(key,[x,y],w,h,b){
  if(x-w<22||x+w>1578||y-h<78||y+b>870||insideRing(land,[x,y]))return false;
  if(lots.some(q=>q.l<x+w+3&&q.r>x-w-3&&q.t<y+b+3&&q.b>y-h-3))return false;
  if(touchesCurtain(land,x,y,w,w,h,b+12,33))return false;
  for(const g of rampartShape(land).gates)if(Math.abs(g.x-x)<w+38&&g.y>y-h-46&&g.y<y+b+56)return false;
  for(const u of [x-w,x-w*.5,x,x+w*.5,x+w]){
   if(cliffAt(base,u,y)||waterAt(i,u,y)||waterAt(i,u,y+b)||waterAt(i,u,y-Math.min(h,34)))return false
  }
  return !roadRock(base,x,y)
 }
 function place(key,origin,alternate,w,h,b){
  const tryAt=p=>fit(key,p,w,h,b)&&reserve(key,p,w,h,b);
  if(tryAt(origin))return origin;
  moves.push(key);
  if(tryAt(alternate))return alternate;
  for(let r=10;r<=1550;r+=10){
   let best=null,cost=Infinity;
   for(let a=-r;a<=r;a+=10)for(const [u,v] of [[a,-r],[a,r],[-r,a],[r,a]]){
    const p=[Math.round(alternate[0]/10)*10+u,Math.round(alternate[1]/10)*10+v];
    const score=dist(p,alternate)+dist(p,origin)*.25;
    if(score<cost&&fit(key,p,w,h,b)){cost=score;best=p}
   }
   if(best)return reserve(key,best,w,h,b)
  }
  throw Error('No dry site for '+i+'/'+key)
 }
 const mill=place('mill',base.mill,base.mill,48,100,5);
 const fields=base.fields.map((p,j)=>place('field'+j,p,outerFields[i][j],76,37,32));
 const wood=place('wood',base.wood,base.wood,53,40,22);
 const ore=place('ore',base.ore,i===1?[200,580]:base.ore,59,28,28);
 const plan={lots,moves,mill,wood,ore,fields,hunt:d.hunt};
 holdings.set(i,plan);return plan
}
function applyDistrict(d){
 const plan=districtPlan(d);
 d.district=plan;d.sites.mill=plan.mill;
 for(const k of ['mill','wood','ore','fields','hunt'])d[k]=plan[k]
}
// The enclosure, feed gate, raid entrance and grazing lanes are a single lot.
// Its south opening stays clear for carts. The enlarged yard adds a fourth row.
const paddocks=[
 {edge:[[74,462],[122,315],[302,309],[363,380],[363,463],[309,550],[130,544],[74,462]],
  feed:[234,426],entry:[364,422],rows:3,origin:[158,365],step:[121,69]},
 {edge:[[32,475],[38,277],[218,276],[254,355],[254,487],[235,584],[46,584],[32,475]],
  feed:[158,423],entry:[255,427],rows:4,origin:[99,340],step:[101,65]}
];
function paddock(d){return d.i===2?paddocks[Number(westPaddock(d))]:null}
function penSlot(d,j){
 const p=paddock(d);return offset(p.origin,j%2*p.step[0],Math.floor(j/2)*p.step[1])
}
function penFence(d){
 const p=paddock(d);if(!p)return [];
 const out=[];
 for(let j=1;j<p.edge.length;j++){
  if(j===4)continue;
  const [x,y]=p.edge[j-1],[a,b]=p.edge[j];
  if(j!==6)out.push([x,y,a,b]);
  else{
   const at=u=>[u,y+(b-y)*(u-x)/(a-x)];
   out.push([x,y,...at(x-57)],[...at(a+13),a,b])
  }
 }
 return out
}
function relocateWork(d,before,p){
 if(p.mission||p.station||p.rescue)return;
 const k=p.outwork?.kind;
 if(k==='catch'&&p.phase===2){walkTo(p,offset(pasture(d),-29,24));return}
 if(retargetWildlife(d,p))return;
 if(p.phase>1)return;
 let goal=p.aim||[p.x,p.y],to;
 if(p.job===0){
  const fields=before.fields,j=fields.reduce((a,q,i)=>dist(q,goal)<dist(fields[a],goal)?i:a,0);
  to=d.fields[j]
 }else if(k==='timber'||k==='stone'||p.job===17){
  to=d[k==='timber'?'wood':k==='stone'?'ore':'mill']
 }
 if(!to||dist(goal,to)<65)return;
 p.phase=0;walkTo(p,to)
}
// Common grazing clearances outside the planned line. The first cell also
// anchors the stable view, horse trainer, and cattle raid path.
function rangeCells(d){
 const plan=d.district;
 if(plan.range)return plan.range;
 const ground=fortPlan(d.i,5),points=[],origin=plan.fields[0];
 for(let y=120;y<=850;y+=20)for(let x=80;x<=1520;x+=20){
  if(insideRing(ground,[x,y])||touchesCurtain(ground,x,y,58,58,55,34,27))continue;
  if(rampartShape(ground).gates.some(g=>Math.hypot(g.x-x,g.y-y)<105))continue;
  if(plan.lots.some(q=>x+51>q.l&&x-51<q.r&&y+6>q.t&&y-45<q.b))continue;
  if([-50,-20,0,20,50].some(a=>waterAt(d.i,x+a,y)||cliffAt(oldPlans[d.i],x+a,y)||moatAt(ground,x+a,y)))continue;
  points.push([x,y])
 }
 const cells=[];
 for(const p of points.sort((a,b)=>dist(a,origin)-dist(b,origin))){
  if(!cells.some(q=>Math.abs(p[0]-q[0])<100&&Math.abs(p[1]-q[1])<60))cells.push(p);
  if(cells.length===6)break
 }
 plan.range=cells;return cells
}
