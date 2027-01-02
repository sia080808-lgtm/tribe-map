// Distances here are in village coordinates, never screen pixels. A wall run
// ends at the post. The line across an opening is NOT an obstacle.
const rampartInfo=new WeakMap();
function rampartShape(d){
 syncInnLot(d);
 if(rampartInfo.has(d))return rampartInfo.get(d);
 const edges=d.segments.map(([x,y,u,v])=>{
  const dx=u-x,dy=v-y;
  return {x,y,u,v,dx,dy,len2:dx*dx+dy*dy,west:Math.min(x,u),east:Math.max(x,u),north:Math.min(y,v),south:Math.max(y,v)}
 });
 const outline=d.walls.flat();
 const gaps=runs=>runs.map((run,j)=>{
  const a=run.at(-1),b=runs[(j+1)%runs.length][0],span=dist(a,b);
  return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,ax:(b[0]-a[0])/span,ay:(b[1]-a[1])/span,span}
 });
 const gates=gaps(d.walls);if(d.inner)gates.push(...gaps(d.inner));
 // Wall runs end at road openings. Exclude the main gate, marsh
 // channels and unfinished spans with no posts to support a door.
 const attached=p=>!d.standing||d.segments.some(([x,y,u,v])=>
  (p[0]===x&&p[1]===y)||(p[0]===u&&p[1]===v));
 const posterns=gates.slice(0,d.walls.length-1).filter((g,j)=>
  !waterAt(d.i,g.x,g.y)&&attached(d.walls[j].at(-1))&&attached(d.walls[j+1][0]));
 const doors=d.inner?posterns.concat(gaps(d.inner).slice(0,-1).filter(g=>!waterAt(d.i,g.x,g.y))):posterns.slice();
 // A replacement circuit can have working side doors before the main
 // gate job. Keep the old main gate index stable for the siege controller.
 if(d.workRuns)for(const [j,g] of gaps(d.workRuns).slice(0,-1).entries()){
  if(!waterAt(d.i,g.x,g.y)&&attached(d.workRuns[j].at(-1))&&attached(d.workRuns[j+1][0]))doors.push(g)
 }
 const shape={edges,outline,gates,posterns,doors,blocks:foundations(d)};
 rampartInfo.set(d,shape);return shape
}
function insideRing(d,[x,y]){
 const p=rampartShape(d).outline;
 let odd=false;
 for(let j=0,k=p.length-1;j<p.length;k=j++){
  const [a,b]=p[k],[u,v]=p[j];
  if((b>y)!==(v>y)&&x<a+(y-b)*(u-a)/(v-b))odd=!odd
 }
 return odd
}
// Separating-axis test against the whole horizontal span of a rigid group.
function touchesCurtain(d,x,y,left,right,up,down=6,pad=8){
 const lo=x-left-pad,hi=x+right+pad,top=y-up-pad,bottom=y+down+pad;
 for(const e of rampartShape(d).edges){
  if(hi<e.west||lo>e.east||bottom<e.north||top>e.south)continue;
  const a=e.dx*((bottom+top)*.5-e.y)-e.dy*((lo+hi)*.5-e.x);
  if(Math.abs(a)<=.5*(Math.abs(e.dx)*(bottom-top)+Math.abs(e.dy)*(hi-lo)))return true
 }
 return false
}
// Choose a reachable, sheltered berth for a litter, its carriers and the medic.
// Prefer the shrine side, even if the nearest cell to the old offset is outside.
const wardSites=new WeakMap();
function wardBays(d){
 syncInnLot(d);
 if(wardSites.has(d))return wardSites.get(d);
 const nav=paths(d),list=[],blocks=rampartShape(d).blocks;
 for(let y=100;y<830;y+=10)for(let x=100;x<1520;x+=10){
  const p=[x,y];
  if(Math.abs(x-waterSite(d)[0])<84&&Math.abs(y-waterSite(d)[1])<59)continue;
  if(!insideRing(oldPlans[d.i],p)||touchesCurtain(d,x,y,54,54,46,10,14))continue;
  if(blocks.some(([a,b,u,v])=>x+48>=a&&x-48<=u&&y+4>=b&&y-10<=v))continue;
  if(dist(p,nav.snap(p))||[-46,-24,24,46].some(k=>waterAt(d.i,x+k,y)))continue;
  if(rampartShape(d).gates.some(g=>Math.hypot(g.x-x,g.y-y)<80))continue;
  list.push(p)
 }
 wardSites.set(d,list);return list
}
function wardBerth(d,preferred,taken){
 const available=wardBays(d),town=V(d.i);
 // Care takes longer than a walk past the eaves. Prefer a clear view of
 // the whole team, including the assistant kneeling in front of the bed.
 const chapel=profile51(d.i,churchStage(town));
 const hall=hallDims53(d.i,fortLevel(town));
 const roofs=[[...d.shrine,Math.ceil(chapel.wide),Math.ceil(chapel.roof*chapel.scale)],[...d.hall,hall.wide+4,Math.ceil(hall.mast+hall.banner*52)]];
 if(innSiteUsed(d))roofs.push([...innLots[d.i],47,85]);
 for(const [k,xy] of Object.entries(d.sites)){
  if(['fence','wall'].includes(k)||!town.b[k]&&town.build?.key!==k)continue;
  roofs.push([...xy,k[0]==='h'?43:46,k==='mill'||k==='tower'?104:70])
 }
 let best,score=Infinity;
 for(const pt of available){
  let cost=dist(pt,preferred)+dist(pt,d.shrine)*.72;
  for(const [x,y,w,h] of roofs){
   const dx=Math.abs(pt[0]-x),dy=y-pt[1];
   if(dx<50+w&&dy>-49&&dy<h+25)cost+=380+(50+w-dx)*1.25;
  }
  for(const other of taken){
   const dx=Math.abs(other[0]-pt[0]),dy=Math.abs(other[1]-pt[1]);
   if(dx<106&&dy<54)cost+=3000+(106-dx)*(54-dy)
  }
  if(cost<score){best=pt;score=cost}
 }
 if(!best)throw Error('No stretcher space in '+d.name);
 return best.slice()
}
// Ground the complete pose against the same side of each nearby wall as
// its path node. Use a fixed swept envelope, so a nod, tail flick or breath
// cannot push the animal back and forth. End caps stay round at a gate.
function bodyPlace(d,x,y,left,right,up=14,down=5){
 const g=rampartShape(d),extent=Math.hypot(Math.max(left,right),Math.max(up,down))+24;
 if(!touchesCurtain(d,x,y,left,right,up,down,9))return [x,y];
 let X=x,Y=y;
 for(let pass=0;pass<4;pass++){
  let moved=false;
  for(const e of g.edges){
   if(x<e.west-extent||x>e.east+extent||y<e.north-extent||y>e.south+extent)continue;
   const f=limit(((x-e.x)*e.dx+(y-e.y)*e.dy)/e.len2,0,1);
   const a=e.x+f*e.dx,b=e.y+f*e.dy;
   const r=Math.hypot(x-a,y-b);
   if(r>extent)continue;
   const nx=r?(x-a)/r:0,ny=r?(y-b)/r:1;
   const need=Math.max(0,nx*left,-nx*right)+Math.max(0,ny*up,-ny*down)+(f===0||f===1?13:8);
   const delta=need-((X-a)*nx+(Y-b)*ny);
   // At the end of a segment we can clear the post on either axis.
   // Prefer the smallest translation around the corner.
   if((f===0||f===1)&&delta>0){
    const dx=x>e.east?e.east+left+8-X:x<e.west?e.west-right-8-X:Infinity;
    const dy=y>e.south?e.south+up+8-Y:y<e.north?e.north-down-8-Y:Infinity;
    if((x-e.east>0&&dx<=0)||(x-e.west<0&&dx>=0)||(y-e.south>0&&dy<=0)||(y-e.north<0&&dy>=0))continue;
    if(Math.abs(dy)<delta&&Math.abs(dy)<=Math.abs(dx)){Y+=dy;moved=true;continue}
    if(Math.abs(dx)<delta){X+=dx;moved=true;continue}
   }
   if(delta<=.01)continue;
   X+=nx*delta;Y+=ny*delta;moved=true
  }
  if(!moved)break
 }
 X=limit(X,left+2,1598-right);Y=limit(Y,up+2,895-down);
 const side=insideRing(d,[x,y]);
 if(!touchesCurtain(d,X,Y,left,right,up,down,7)&&insideRing(d,[X,Y])===side)return [X,Y];
 // Concave returns, short segments and narrow doorposts may impose conflicting
 // normals. Search on the original side so the pose never snaps through stone.
 for(let radius=4;radius<=extent*2;radius+=4){
  for(let j=0;j<16;j++){
   const a=x+radius*Math.cos(Math.PI*j/8),b=y+radius*Math.sin(Math.PI*j/8);
   if(a<left+2||a>1598-right||b<up+2||b>895-down)continue;
   if(!touchesCurtain(d,a,b,left,right,up,down,8)&&insideRing(d,[a,b])===side)return [a,b]
  }
 }
 return [X,Y]
}
function bedFits(d,pt){
 return insideRing(oldPlans[d.i],pt)&&!touchesCurtain(d,...pt,54,54,46,10,14)
}
// The simulation owns event times, injuries and diplomatic outcomes. This
// layout owns the complete trip to/from a physical bed, including old saves.
const wardLayout=new WeakMap();
function aidLayout(e){
 if(e.sent!=null)return e;
 const d=estates[e.home];
 let v=wardLayout.get(e);
 if(!v){
  const taken=[];
  for(const other of world.aid||[]){
   if(other===e)break;
   if(other.home===e.home)taken.push(aidLayout(other).bed)
  }
  const bed=bedFits(d,e.bed)&&taken.every(p=>Math.abs(p[0]-e.bed[0])>=106||Math.abs(p[1]-e.bed[1])>=54)
   ?e.bed:wardBerth(d,e.bed,taken);
  v={bed};
  if(e.b!=null&&e.b!==e.home)v.back=footway(d,d.exit,bed);else v.path=footway(d,e.pt,bed);
  wardLayout.set(e,v)
 }
 if(e.walkHome&&!v.walkHome)v.walkHome=footway(d,v.bed,e.walkHome.nodes.at(-1));
 if(e.approach&&!v.approach)v.approach=footway(d,e.approach.nodes[0],offset(v.bed,27,-7));
 if(e.procession&&!v.procession)v.procession=footway(d,v.bed,e.grave);
 return {...e,...v}
}
function wallPose(d,x,y,l,r,h=14,b=6){
 return s.b.wall||s.b.fence?bodyPlace(d,x,y,l,r,h,b):[x,y]
}
function townPose(d,p){
 if(!s.b.wall&&!s.b.fence)return p;
 let l=14,r=14,h=15;
 const a=p.outwork;
 if(a){
  const role=mountFor(s,p)?.role,work=p.phase===1,k=a.kind;
  if(work){r=k==='catch'?119:k==='hunt'?108:78;l=34}
  if(role==='load'){l=work?124:61;r=work?r:55;h=49}
  if(role==='field'){r=95;h=49}
  if(k==='catch'&&p.phase===2){l=94;h=52}
  if(k==='catch'&&p.phase===3||k==='train'&&work||k==='catch'&&work){r=124;h=60}
  if(k==='house'){l=16;r=p.phase===2?33:work&&a.step===1?45:19}
  if(k==='mason'){l=a.cargo?56:16;r=a.cargo?52:work?(a.action==='quarry'?66:39):15;h=a.cargo?38:18}
  if((work?a.dir:p.dir)<0)[l,r]=[r,l]
 }
 const [x,y,turn]=a&&p.phase!==1&&p.phase!==3&&Math.max(l,r)>32?
  portalPose(d,p.x,p.y,l,r,h,6):wallPose(d,p.x,p.y,l,r,h);
 return x===p.x&&y===p.y&&!turn?p:{...p,x,y,turn}
}
// Use the clear chord between the two posts. At a north/south crossing the
// carriers turn the poles end-on. At a side gate they keep the normal grip.
function portalPose(d,x,y,l,r,h,b,litter=false){
 const span=Math.max(l,r);
 let turn=0;
 if(V(d.i).b.wall||V(d.i).b.fence){
  let best=Infinity,crossing;
  for(const g of rampartShape(d).gates){
   const side=Math.abs(g.ax)<.55,along=(x-g.x)*g.ax+(y-g.y)*g.ay,depth=(x-g.x)*g.ay-(y-g.y)*g.ax;
   const width=g.span*Math.abs(side?g.ay:g.ax)/2;
   const radius=side?span+49:Math.max(h,64)+57;
   if(Math.abs(along)>width+17||Math.abs(depth)>radius)continue;
   const score=along*along+depth*depth;
   if(score<best){best=score;crossing={g,side,along,depth,width,radius}}
  }
  if(crossing){
   const {g,side,along,depth,width,radius}=crossing;
   const q=(1-smooth(radius-40,radius,Math.abs(depth)))*(1-smooth(width-5,width+17,Math.abs(along)));
   if(side){
    x+=(g.x+Math.sign(g.ay)*depth-x)*q;
    y+=(g.y+(h-b)*.5-y)*q
   }else{
    x+=(g.x-x)*q;
    y+=(g.y-Math.sign(g.ax)*depth-y)*q;
    turn=q;
    if(litter){
     const a=turn*Math.PI*.5;
     l=r=15+36*Math.cos(a);h+=26*Math.sin(a);b+=23*Math.sin(a)
    }else{
     const scale=1-(1-Math.min(1,Math.max(14,width-13)/span))*turn;
     l*=scale;r*=scale;turn=1-scale
    }
   }
  }
 }
 const [u,v]=wallPose(d,x,y,l,r,h,b);
 return [u,v,turn]
}

// An avoidance correction may slide along a curtain, never across its face.
function wallCrossing(d,x,y,u,v){
 const dx=u-x,dy=v-y;
 for(const e of rampartShape(d).edges){
  if(Math.max(x,u)<e.west||Math.min(x,u)>e.east||Math.max(y,v)<e.north||Math.min(y,v)>e.south)continue;
  const den=dx*e.dy-dy*e.dx;
  if(!den)continue;
  const a=((e.x-x)*e.dy-(e.y-y)*e.dx)/den,b=((e.x-x)*dy-(e.y-y)*dx)/den;
  if(a>0&&a<1&&b>=0&&b<=1)return true
 }
 return false
}

// World-space ink bounds, including the stack at full capacity. A wall's
// visible face extends upward from its ground segment, as do its end towers.
function clearProp(d,x,y,w,up,down,host=null){
 const shape=rampartShape(d),l=x-w,r=x+w,t=y-up,b=y+down;
 if(l<12||r>1588||t<8||b>890||touchesCurtain(d,x,y,w,w,up,down+39,5))return false;
 for(const g of shape.gates.concat(shape.doors)){
  if(Math.abs(g.x-x)<w+29&&Math.abs(g.y-y)<42)return false;
  for(const f of [-g.span/2,g.span/2]){
   const u=g.x+g.ax*f,v=g.y+g.ay*f;
   if(u>=l-18&&u<=r+18&&v>=t-5&&v<=b+68)return false
  }
 }
 if(shape.blocks.some(([a,c,e,f])=>!(host&&a+e===host[0]*2&&f===host[1]+8)&&l<=e&&r>=a&&t<=f&&b>=c-17))return false;
 if(d.fields.some(([u,v])=>Math.abs(x-u)<w+84&&v>=t-44&&v<=b+46))return false;
 for(const a of [l,x,r])for(const u of [t,y,b])if(waterAt(d.i,a,u)||moatAt(d,a,u)||cliffAt(d,a,y))return false;
 return true
}
const supplySites=new WeakMap();
function barnPiles(d){
 const shape=rampartShape(d);
 if(supplySites.has(shape))return supplySites.get(shape);
 const [x,y]=d.barn,piles=[];
 // Reserve the door on the left. If all stacks cannot fit, keep the
 // excess indoors. Storage and production never depend on the picture.
 for(const [key,w,up,down,places] of [
  ['grain',16,22,2,[[16,6],[16,1],[51,3],[28,8],[-57,6],[55,-20],[-56,-15]]],
  ['wood',12,16,4,[[46,1],[55,3],[12,2],[-54,2],[72,3],[53,-24],[-55,-23]]],
  ['stone',14,9,1,[[74,5],[43,6],[13,6],[-54,5],[19,20],[82,-22],[-84,-22]]]
 ]){
  for(const [dx,dy] of places){
   const u=x+dx,v=y+dy;
   if(piles.some(p=>Math.abs(p.x-u)<p.w+w+2&&p.y+p.down>=v-up&&v+down>=p.y-p.up))continue;
   if(!clearProp(d,u,v,w,up,down,d.barn))continue;
   piles.push({key,x:u,y:v,w,up,down});break
  }
 }
 supplySites.set(shape,piles);return piles
}
