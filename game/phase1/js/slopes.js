// Ground contacts are shared by the path grid and the ink landscape.
// Heights vary with x. Northern crests are closed to traffic up to the map edge.
const profileCache=new WeakMap();
function hillToe(i,x){
 let y=0;
 for(const [a,b,r] of oldPlans[i].hills){
  if(b>500)continue;
  const w=Math.abs(a-x)/r;
  if(w<177)y=Math.max(y,b+6-Math.max(0,w-132)*r*.62)
 }
 return y
}
function gradeTargets(i){
 const out=[],plan=wallLayout(i,4);
 for(const [j,lot] of plan.layout.entries()){
  let best=0,site=null;
  const line=[];
  for(const [x,y,a,b] of lot.edges){
   const n=Math.ceil(Math.hypot(a-x,b-y)/14);
   for(let k=0;k<=n;k++){
    const u=x+(a-x)*k/n,v=y+(b-y)*k/n,h=hillToe(i,u);
    if(!h||h<v-60)continue;
    line.push([u,v]);
    const height=h-v+62;
    if(height>best){best=height;site=[u,h+20]}
   }
  }
  if(line.length===1&&j<2){site=null;line.length=0}
  if(i===1&&j===0)site=[112,379];
  if(i===1&&j===1)site=[485,277];
  out.push({site,line})
 }
 return out
}
const gradePlans=new Map();
function slopeLots(i){
 if(!gradePlans.has(i))gradePlans.set(i,gradeTargets(i));
 return gradePlans.get(i)
}
function ridge(d){
 if(profileCache.has(d))return profileCache.get(d);
 const raw=new Float32Array(1601),toe=new Float32Array(1601);
 for(let x=0;x<=1600;x++)raw[x]=toe[x]=hillToe(d.i,x);
 // The founding road and the first bailey already occupy a natural terrace.
 function trim(x,y,w){
  for(let a=Math.max(0,Math.floor(x-w-90));a<=Math.min(1600,x+w+90);a++)
   toe[a]=Math.min(toe[a],Math.max(18,y+Math.max(0,Math.abs(a-x)-w)*1.16))
 }
 for(const [x,y,a,b] of oldPlans[d.i].segments){
  const n=Math.ceil(Math.hypot(x-a,y-b)/16);
  for(let k=0;k<=n;k++)trim(x+(a-x)*k/n,y+(b-y)*k/n-46,40)
 }
 const before=toe.slice();
 if(d.level>=4||d.graded){
  for(const [j,lot] of slopeLots(d.i).entries())if(d.level>=4||d.graded?.[j])
   for(const [x,y] of lot.line)trim(x,y-72,62)
 }
 const mask={raw,toe,before};
 profileCache.set(d,mask);return mask
}
function cliffAt(d,x,y,pad=0){
 const {toe}=ridge(d);
 for(const dx of pad?[-pad,0,pad]:[0])if(y<toe[limit(Math.round(x+dx),0,1600)]+6)return true;
 for(const [u,v,z] of d.hills){
  if(v>500&&y<v+8&&Math.abs(x-u)<158*z+pad&&y>v-z*141+Math.max(0,Math.abs(x-u)-pad)*.78-7)return true
 }
 // Mine headframe, adit, ore rails and crane have solid bases even at low zoom.
 if(d.i===1){
  if(x>164-pad&&x<377+pad&&y>303&&y<408)return true;
  if(x>239-pad&&x<367+pad&&y>=408&&y<482)return true;
  if(x>368-pad&&x<426+pad&&y>228&&y<364)return true;
  if(x>146-pad&&x<419+pad&&y>285&&y<352)return true;
  if(x>482-pad&&x<702+pad&&y>729&&y<794)return true;
  if(x>1225-pad&&x<1385+pad&&y>396&&y<447)return true
 }
 if(d.i===6&&((x>218-pad&&x<344+pad&&y>327&&y<454)||(x>133-pad&&x<377+pad&&y>321&&y<392)))return true;
 return false
}
function roadRock(d,x,y){return cliffAt(d,x,y,14)}
function needsGrade(y,i,j){
 return y.level===4&&j<3&&!y.lots[j].graded&&!!slopeLots(i)[j].site
}
// A cart and a draught horse need more space than a single walker.
const cartGrids=new WeakMap();
function freightRoad(d){
 syncInnLot(d);
 if(!cartGrids.has(d))cartGrids.set(d,navigatorFor(d,true));
 return cartGrids.get(d)
}
function cartRock(d,x,y){return cliffAt(d,x,y-8,56)}
function adoptGround(){
 if(world.topography===2)return;
 const upgraded=world.topography===1;world.topography=2;
 if(!upgraded)for(const v of world.v){
  if(v.build?.yard?.level===4)for(const q of v.build.yard.lots)q.graded=true
 }
 resetFortPlans(world.v);
 for(const v of upgraded?[world.v[4]]:world.v)for(const p of v.people){
  if(p.rescue||p.station||p.mission)continue;
  const d=estates[v.i],nav=paths(d),a=p.outwork;
  if(v.i===4&&a?.kind==='salt'){
   p.aim=nav.snap(p.phase>=2?offset(saltYard(d),-18,15):offset(saltYard(d),0,30));
   if(p.phase===1||p.phase===3)[p.x,p.y]=p.aim
  }
  if(roadRock(d,p.x,p.y)||v.i===4&&dist([p.x,p.y],saltYard(d))<117)[p.x,p.y]=nav.snap([p.x,p.y]);
  if(p.phase===0||p.phase===2){
   const moving=a?.kind==='mason'&&!a.collect&&v.build?.yard;
   walkTo(p,moving?blockSite(v,a.lot,a.action):p.aim||[p.x,p.y])
  }
 }
}
