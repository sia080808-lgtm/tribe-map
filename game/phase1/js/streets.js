// World-space footprints. Draw the same seeded pen strokes, but sort the tree
// sprites by the ground below the trunk rather than baking them into the paper.
let stand=null;
function startGrove(d){
 const sheet=document.createElement('canvas');
 const n=d.trees.reduce((a,p)=>a+p[4],0);
 sheet.width=16*88;sheet.height=Math.ceil(n/16)*160;
 const pen=sheet.getContext('2d');pen.lineCap=pen.lineJoin='round';
 stand={sheet,pen,points:[],d};
}
function plantTree(x,y,z){
 const {sheet,pen,points,d}=stand,k=points.length,u=k%16*88,v=Math.floor(k/16)*160;
 const old=c;c=pen;c.clearRect(u,v,88,160);
 c.save();c.translate(u+44,v+154);c.scale(1.6,1.6);pine(0,0,z);c.restore();c=old;
 // Leave bridge approaches, thresholds and the actual gate free of trunks.
 const shape=rampartShape(d);
 if(d.district&&d.i!==2&&rangeCells(d).some(([a,b])=>Math.abs(x-a)<59&&Math.abs(y-b)<52))return;
 if((d.i===2&&x<=(westPaddock(d)?275:378)&&y>=274&&y<=600)||(d.yardLevel===4||d.level>=4)&&insideRing(d,[x,y])||
    (Math.abs(x-d.hunt[0])<88&&y>d.hunt[1]-18&&y<d.hunt[1]+101)||
    !clearProp(d,x,y,Math.max(5,z*13),z*54,3))return;
 if(d.i===1&&x<200&&y>354&&y<548&&x>27||cliffAt(d,x,y)||waterAt(d.i,x,y)||moatAt(d,x,y)||shape.gates.some(g=>Math.hypot(x-g.x,y-g.y)<49)||
    shape.blocks.some(([l,t,r,b])=>x>l-6&&x<r+6&&y>t-6&&y<b+8)||
    touchesCurtain(d,x,y,4,4,4,3,4))return;
 if(dist([x,y],waterSite(d))<68)return;
 points.push({x,y,z,u,v})
}
function drawGrove(layer,visible){
 const {sheet,points}=stand;
 for(const {x,y,u,v} of points)if(visible(x,y-45,31,56))layer(y,()=>{
  c.save();c.globalAlpha*=.77;c.drawImage(sheet,u,v,88,160,x-27.5,y-96.25,55,100);c.restore()
 })
}
// Rectangles cover foundations, not roofs. Trunks and shoulders have
// separate horizontal and depth radii. A covered roof can occlude a passerby.
function streetBlocks(d){
 const blocks=[],put=([x,y],r,h,b=3)=>blocks.push({l:x-r,r:x+r,t:y-h,b:y+b});
 put(d.hall,[85,114,74,84,40,74,89][d.i],48,5);
 if(d.i===4)put(offset(d.hall,-56,0),34,28);
 if(d.i===4){put(saltYard(d),48,43,4);for(const b of saltCasks(d))put(b,13,26,3)}
 put(d.shrine,38,33);put(waterSite(d),22,16,3);
 if(innSiteUsed(d))put(innLots[d.i],45,42,6);
 for(const [k,p] of Object.entries(d.sites)){
  if(k==='fence'||k==='wall'||k==='tower'&&s.b.wall||!s.b[k]&&s.build?.key!==k)continue;
  if(k[0]==='h')put(p,capacities[k]===8?54:capacities[k]===6?46:capacities[k]===2?26:d.i===3?41:36,capacities[k]>=6?37:d.i===5?37:28,d.i===6?12:4);
  else put(p,k==='tower'?19:k==='mill'?24:k==='market'?36:k==='barn'&&d.i===3?51:42,33)
 }
 if(s.b.barn&&!s.damage?.barn?.out)for(const p of barnPiles(d)){
  if(p.key==='grain'?s.food:p.key==='wood'?s.wood:s.stone)put([p.x,p.y],p.w,6,p.down)
 }
 for(const k of camps(s))put(tentSite(s,k),33,23);
 return blocks
}
const streetFrames=new WeakMap();
function onStreet(layer,key,x,y,paint,options={}){
 if(!layer.actors)return layer(y+(options.depth||0),paint);
 layer.actors.push({key,x,y,paint,left:11,right:11,half:12,priority:2,...options})
}
function streetPoint(key,x,y){
 const frame=streetFrames.get(s),p=frame?.points.get(key);
 return p&&Math.abs(frame.t-s.t-acc)<.22?[p.x,p.y]:[x,y]
}
function shownResident(p){
 const q=townPose(estate(),interpolate(p));
 const [x,y]=streetPoint(p,q.x,q.y);
 return {...q,x,y}
}
// Positive opt-in. Actors registered directly (cavalry, carriers, carts,
// siege formations, animals) always retain the full street footprint.
function civilian562(p){
 return !p.call&&!p.flight&&!p.mission&&!p.mounted&&!p.horse&&!p.custody&&
  !p.disability?.cane&&p.job!==5&&p.job!==8&&p.job!==13&&p.job!==20&&p.job!==10&&
  !p.outwork?.cargo&&!mountFor(s,p)
}
function walkingSpace(p){
 const a=p.outwork,role=a&&mountFor(s,p)?.role,k=a?.kind,work=p.phase===1;
 let l=15,r=15;
 if(p.job===8||p.call)l=r=11;
 if(p.job===5)r=39;
 if(p.phase===2)l=17;
 if(p.flight)l=r=14;
 if(p.disability?.cane)r=23;
 if(work&&a){l=16;r=k==='timber'||k==='stone'?65:k==='hunt'?22:47}
 if(role==='load'){l=work?119:57;r=work?r:53}
 if(role==='field')r=92;
 if(k==='catch'&&p.phase===2)l=94;
 if(k==='catch'&&(work||p.phase===3)||k==='train'&&work)r=108;
 if(k==='house'){l=16;r=p.phase===2?33:work&&a.step===1?45:19}
 if(k==='mason'){l=a.cargo?56:16;r=a.cargo?52:work?(a.action==='quarry'?66:39):15}
 if((work&&a?a.dir:p.dir)<0)[l,r]=[r,l];
 const z=1-(p.turn||0);
 const pedestrian=civilian562(p)&&!p.rescue&&Math.max(l,r)<=19&&p.phase!==3;
 return {pedestrian,striding:pedestrian&&!work,left:l*z,right:r*z,half:p.call||p.job===8?12:p.flight?16:21,priority:work||p.phase===3?1:2}
}
function walkOnStreet(layer,p,paint){
 const person=s.people.find(q=>q.id===p.id);
 onStreet(layer,person||p,p.x,p.y,paint,walkingSpace(p))
}
// Test a swept foot point against a rectangle already expanded by its radius.
function cutsBox(x,y,X,Y,l,t,r,b){
 if(Math.max(x,X)<=l||Math.min(x,X)>=r||Math.max(y,Y)<=t||Math.min(y,Y)>=b)return false;
 const dx=X-x,dy=Y-y;
 const cross=dx*(t+b-2*y)-dy*(l+r-2*x);
 return Math.abs(cross)<=Math.abs(dx)*(b-t)+Math.abs(dy)*(r-l)
}
const compass=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
// Find a route round a blocked corner, starting at the last footfall. Search
// only a small patch and only if the straight approach has stalled. Test every
// intervening segment against the trunk or foundation, not only the endpoints.
function aroundBlock(old,x,y,obstacles,count,d,walled,wide){
 const size=31,mid=15,root=mid*size+mid;
 const from=new Int16Array(size*size),queue=[root],stride=6;
 const X=i=>old.x+(i%size-mid)*stride,Y=i=>old.y+(Math.floor(i/size)-mid)*stride;
 let end=root,best=Math.hypot(x-old.x,y-old.y);
 from[root]=root;
 for(let head=0;head<queue.length&&best>4;head++){
  const k=queue[head],a=X(k),b=Y(k);
  for(const delta of [1,-1,size,-size,size+1,size-1,1-size,-size-1]){
   const i=k+delta;if(i<=0||i>=size*size||from[i])continue;
   const u=X(i),v=Y(i);
   if(Math.abs(a-u)>stride||u<12||u>1588||v<29||v>892)continue;
   let hit=wide&&cartRock(d,u,v)||roadRock(d,u,v)||waterAt(d.i,u,v)||moatAt(d,u,v)||walled&&touchesCurtain(d,u,v,10,10,6,5,4);
   for(let j=0;j<count&&!hit;j++)hit=cutsBox(a,b,u,v,...obstacles[j]);
   if(hit)continue;
   from[i]=k;queue.push(i);
   const distance=Math.hypot(x-u,y-v);
   if(distance<best){best=distance;end=i}
  }
 }
 if(end===root)return null;
 let at=end;
 while(at!==root){
  let clear=true;
  for(let j=0;j<count&&clear;j++)clear=!cutsBox(old.x,old.y,X(at),Y(at),...obstacles[j]);
  const steps=Math.ceil(Math.hypot(X(at)-old.x,Y(at)-old.y)/5);
  for(let k=1;k<steps&&clear;k++){
   const u=tween(old.x,X(at),k/steps),v=tween(old.y,Y(at),k/steps);
   if(roadRock(d,u,v)||wide&&cartRock(d,u,v)||waterAt(d.i,u,v)||moatAt(d,u,v))clear=false
  }
  if(clear)return [X(at),Y(at)];
  at=from[at]
 }
 return null
}
// The route remains authoritative. Ease the personal space back out when
// walkers arrive, independently of camera zoom and redraws while paused.
function stride562(a,old,dt,gates){
 if(!old||!old.pedestrian)a.stride=a.striding?1:0;
 else if(dt===0){a.stride=old.stride;a.squeeze=old.squeeze;return}
 else{
  const speed=a.striding?Math.hypot(a.x-old.ax,a.y-old.ay)/dt:0;
  const target=smooth(2,12,speed);
  a.stride=limit(target,Math.max(0,old.stride-dt*2.25),old.stride+dt*6)
 }
 a.squeeze=0;
 if(!a.stride)return;
 // Only the throat of an opening allows people to line up in projection.
 // Gate posts, closed spans, door clearance and moat tests are unchanged.
 if(gates)for(const g of gates){
  const x=a.x-g.x,y=a.y-g.y;
  if(Math.abs(x)>85||Math.abs(y)>85)continue;
  const across=Math.abs(g.ax*x+g.ay*y),along=Math.abs(g.ay*x-g.ax*y);
  if(across>g.span*.5+8)continue;
  a.squeeze=Math.max(a.squeeze,1-smooth(12,44,along))
 }
 // In a jam at a narrow bend, reduce the extra gap only while catching up.
 if(old&&old.pedestrian&&dt>0&&gates){
  const lag=Math.hypot(old.x-old.ax,old.y-old.ay);
  a.squeeze=Math.max(a.squeeze,Math.min(1,(old.squeeze||0)+dt*(lag>18&&a.stride===1&&a.striding?3:-3)))
 }
}
// Pairwise only. Never resize a resident's footprint against walls or
// against other types of traffic. The same envelope is used for intent,
// placed walkers, and the previous frame's reserved steps.
function passing562(a,b){
 if(!a.pedestrian||!b.pedestrian)return 0;
 const stride=Math.max(a.stride,b.stride);
 return stride+Math.min(a.stride,b.stride)*Math.min(a.squeeze,b.squeeze)
}
function span562(size,pass,normal){
 if(!pass)return size;
 const narrow=Math.min(size,normal);
 return pass<=1?tween(size,narrow,pass):narrow*(2-pass)
}
function trafficBox562(a,q,b=q){
 const pass=passing562(a,b),h=span562(a.half+q.half,pass,25);
 return [q.x-span562(q.left+a.right,pass,16),q.y-h,q.x+span562(q.right+a.left,pass,16),q.y+h]
}
function resolveStreet(d,layer,visible,fighting=false){
 const t=s.t+acc,previous=streetFrames.get(s),dt=t-(previous?.t??-1),recent=previous?.d===d&&dt>=0&&dt<.32;
 const points=new Map(),blocks=streetBlocks(d),trees=stand.points;
 const walled=s.b.wall||s.b.fence;
 const actors=layer.actors;
 const civil=!(fighting||s.alarm||s.raid||s.rising||s.occupation);
 const gates=civil&&walled?rampartShape(d).gates:null;
 for(const a of actors)if(a.pedestrian){
  if(!civil)a.pedestrian=false;
  else stride562(a,recent&&previous.points.get(a.key),dt,gates)
 }
 actors.sort((a,b)=>a.priority-b.priority||(a.stretcher&&b.stretcher?a.key.t-b.key.t:b.left+b.right-a.left-a.right));
 // Anticipate oncoming traffic before two ground contacts meet. Each
 // pedestrian keeps to their own right; a stopped worker keeps their place.
 if(recent&&dt>0)for(const a of actors){
  const last=previous.points.get(a.key);
  if(!last||a.priority<2)continue;
  const dx=a.x-last.ax,dy=a.y-last.ay,speed=Math.hypot(dx,dy);
  if(speed<.001||speed>35)continue;
  const vx=dx/speed,vy=dy/speed;
  let bias=0,near=0;
  for(const b of actors){
   if(a===b)continue;
   const past=previous.points.get(b.key);if(!past)continue;
   const ax=b.x-a.x,ay=b.y-a.y,along=ax*vx+ay*vy,side=ay*vx-ax*vy;
   if(Math.abs(ax)<54&&Math.abs(ay)<54)near++;
   const pass=passing562(a,b);
   const horizontal=span562(a.right+b.left,pass,16),vertical=span562(a.half+b.half,pass,25);
   const width=Math.abs(vx)*vertical+Math.abs(vy)*horizontal;
   const reach=Math.abs(vx)*horizontal+Math.abs(vy)*vertical;
   if(along>reach+34||along<-reach-16||Math.abs(side)>width)continue;
   const closing=(b.x-past.ax)*vx+(b.y-past.ay)*vy;
   if(closing>speed*.35)continue;
   const fraction=closing<-speed*.3?.56:1;
   const shift=Math.min(42,(width+(pass?1:3)-Math.abs(side))*fraction)*(side>3?-1:1);
   const strength=smooth(-reach-16,-reach+5,along)*(1-smooth(reach,reach+34,along));
   if(Math.abs(shift*strength)>Math.abs(bias))bias=shift*strength
  }
  if(near>1)bias=0;
  if(bias){a.dodgeX=-vy*bias;a.dodgeY=vx*bias}
 }
 // Compress only the extra personal space in a bottleneck; the body and
 // cargo stay solid. Keep each lane until the walker has caught up.
 if(recent)for(const a of actors){
  const q=previous.points.get(a.key);
  if(!q||a.priority!==2||a.half!==21)continue;
  const lag=Math.hypot(q.x-q.ax,q.y-q.ay);
  const tight=limit((q.tight||0)+dt*(lag>33?5:lag<10?-2:0),0,1);
  a.tight=tight;a.half-=tight*8;
  if(a.left===15)a.left-=tight*3;
  if(a.right===15)a.right-=tight*3
 }
 const placed=[];
 for(const a of actors){
  const {left:L,right:R,half:H,key}=a;
  const x=a.x+(a.dodgeX||0),y=a.y+(a.dodgeY||0);
  const old=recent&&previous.points.get(key);
  const keep=old&&(a.stretcher||Math.hypot(old.ax-a.x,old.ay-a.y)<52&&Math.hypot(old.x-a.x,old.y-a.y)<103);
  const dx=keep?a.x-old.ax:0,dy=keep?a.y-old.ay:0;
  const obstacles=[];
  for(const q of blocks)obstacles.push([q.l-R,q.t-6,q.r+L,q.b+7]);
  for(const q of trees){
   if(Math.abs(q.x-x)>200+Math.max(L,R)||Math.abs(q.y-y)>200)continue;
   const r=4+q.z*2.4;
   obstacles.push([q.x-r-R,q.y-12,q.x+r+L,q.y+15])
  }
  const staticN=obstacles.length;
  for(const q of placed)obstacles.push(trafficBox562(a,q));
  // Do not push an oncoming walker out of their last safe step. Let a
  // queue advance as a group when enough space opens ahead.
  const occupied=obstacles.length;
  if(keep&&dt>0)for(const b of actors){
   if(b===a||points.has(b.key)||b.priority!==a.priority)continue;
   const q=previous.points.get(b.key);
   if(!q||Math.abs(q.x-x)>95||Math.abs(q.y-y)>95)continue;
   if((b.x-q.ax)*dx+(b.y-q.ay)*dy>0&&Math.hypot(old.x-q.x,old.y-q.y)>64)continue;
   // Do not reserve a neighbour's *future* settling space at its old point.
   // It will choose a position against our actual, fully expanded box.
   obstacles.push(trafficBox562(a,q,b.pedestrian&&q.pedestrian&&q.stride>b.stride?q:b))
  }
  const ring=walled&&insideRing(d,[a.x,a.y]);
  const foot=Math.min(10,L,R),wide=Math.max(L,R)>26;
  // Wide teams may turn at a gate. Never allow their feet to jump the wall.
  function free(u,v,sweep,full=true){
   if(u<Math.min(60,L)||u>1600-Math.min(60,R)||v<29||v>892||wide&&cartRock(d,u,v)||roadRock(d,u,v)||waterAt(d.i,u,v)||moatAt(d,u,v))return false;
   for(let j=0;j<obstacles.length;j++){
    const q=obstacles[j];
    if(u>q[0]&&v>q[1]&&u<q[2]&&v<q[3])return false;
    if(sweep&&j<staticN&&cutsBox(old.x,old.y,u,v,...q))return false
   }
   if(walled){
    if(keep&&Math.hypot(u-old.x,v-old.y)<120&&wallCrossing(d,old.x,old.y,u,v))return false;
    if(touchesCurtain(d,u,v,full?L:foot,full?R:foot,wide&&full?13:6,5,4))return false;
    if((u!==a.x||v!==a.y)&&insideRing(d,[u,v])!==ring)return false
   }
   return true
  }
  let X,Y,best=Infinity;
  const traveled=Math.hypot(dx,dy);
  const step=keep?Math.max(.01,dt*(149+56*smooth(19,55,Math.hypot(old.x-x,old.y-y))),traveled*1.6):Infinity;
  function offer(u,v,mode=0){
   const move=keep?Math.hypot(u-old.x,v-old.y):0;
   if(mode===0&&move>step+.01)return;
   let score=(u-x)**2+(v-y)**2;
   if(keep)score+=.7*((u-old.x-dx)**2+(v-old.y-dy)**2)+.36*move*move;
   if(keep&&mode!==0&&a.pedestrian)score+=16*move*move;
   if(score>=best||!free(u,v,keep&&mode===0,mode<2))return;
   X=u;Y=v;best=score
  }
  // Advance toward the saved route with a bounded correction. Compare two
  // passing lanes before stopping, so opposing walkers can pass shoulder to shoulder.
  if(keep&&a.stretcher&&a.still&&old.stretcher&&old.still){
   X=old.x;Y=old.y
  }else if(keep&&dt===0&&dx===0&&dy===0&&free(old.x,old.y,false,false)){
   X=old.x;Y=old.y
  }else{
   offer(x,y);
   if(keep&&(X===undefined||traveled>0&&Math.hypot(old.x-old.ax,old.y-old.ay)>.1)){
    const distance=Math.hypot(x-old.x,y-old.y),q=Math.min(1,step/(distance||1));
    offer(a.x,a.y);offer(old.x+dx,old.y+dy);
    offer(tween(old.x,x,q),tween(old.y,y,q));
    offer(old.x,old.y);
    if(a.pedestrian&&a.stride<1&&X===undefined){
     // If neighbours are settling, step to the nearest expanding boundary.
     for(let j=staticN;j<obstacles.length;j++){
      const [l,t,r,b]=obstacles[j];
      offer(l,old.y);offer(r,old.y);offer(old.x,t);offer(old.x,b)
     }
    }
    for(const [u,v] of compass){
     offer(old.x+step*u,old.y+step*v);
     offer(old.x+step*.48*u,old.y+step*.48*v)
    }
   }
   let waypoint=keep&&old.waypoint;
   const gap=keep?Math.hypot(old.x-x,old.y-y):0;
   if(keep&&dt>0&&gap>10&&(!a.pedestrian||traveled>.01)&&(waypoint||!X||Math.hypot(X-x,Y-y)>gap-step*.45)){
    if(!waypoint||Math.hypot(old.x-waypoint[0],old.y-waypoint[1])<3||Math.hypot(x-waypoint[0],y-waypoint[1])>gap+28)
     waypoint=aroundBlock(old,x,y,obstacles,occupied,d,walled,wide);
    if(waypoint){
     const q=Math.min(1,step/(Math.hypot(old.x-waypoint[0],old.y-waypoint[1])||1));
     const u=tween(old.x,waypoint[0],q),v=tween(old.y,waypoint[1],q);
     if(free(u,v,true)){X=u;Y=v;a.waypoint=waypoint}
    }
   }
   if(X===undefined){
    obstacles.length=occupied;
    if(keep&&a.pedestrian&&dt>0){
     // A group converging on a common destination can leave no step
     // between reserved lanes. Try nearby edges before a full re-layout.
     offer(old.x,old.y);
     for(let j=staticN;j<occupied;j++){
      const [l,t,r,b]=obstacles[j];
      offer(l,old.y);offer(r,old.y);offer(old.x,t);offer(old.x,b);
      offer(l,t);offer(l,b);offer(r,t);offer(r,b)
     }
     for(const [u,v] of compass)offer(old.x+step*u,old.y+step*v)
    }
    // New arrivals, changed cargo and the first frame of an older save.
    for(let mode=1;mode<=2&&X===undefined;mode++){
     if(keep&&a.pedestrian){
      // Stay on the same side of the crowd if several walkers stop together.
      for(let r=2;r<=40&&16*r*r<best;r+=2)
       for(const [u,v] of compass)offer(old.x+u*r,old.y+v*r,mode)
     }
     offer(x,y,mode);
     for(const q of obstacles){
      if(x<=q[0]||y<=q[1]||x>=q[2]||y>=q[3])continue;
      offer(q[0],y,mode);offer(q[2],y,mode);offer(x,q[1],mode);offer(x,q[3],mode)
     }
     for(let r=4;r<=188&&r*r<=best;r+=4)for(const [u,v] of compass)offer(x+u*r,y+v*r,mode)
    }
   }
  }
  if(X===undefined){
   // Emergency overflow for very crowded gates. Stay on this side, even
   // when the nearest free place is farther away than a normal lane change.
   for(let r=192;r<=1600&&X===undefined;r+=12)
    for(const [u,v] of compass)offer(x+u*r,y+v*r,2);
   if(X===undefined){X=x;Y=y}
  }
  // A rigid team holds its lane. A second litter or a changing clearance
  // correction at a post must not kick it to the opposing side of the road.
  if(a.stretcher&&keep&&old.stretcher){
   const change=Math.hypot(X-old.x,Y-old.y),limitStep=dt*105;
   if(change>limitStep){
    const q=limitStep/change;
    X=tween(old.x,X,q);Y=tween(old.y,Y,q)
   }
  }
  // The last steps end within the reserved stretcher footprint.
  const join=a.join,bed=join&&points.get(join.event);
  if(bed&&join.amount){
   X=tween(X,bed.x+join.dx,join.amount);
   Y=tween(Y,bed.y+join.dy,join.amount)
  }
  a.xShown=X;a.yShown=Y;
  const record={pedestrian:a.pedestrian,stride:a.stride,squeeze:a.squeeze,stretcher:a.stretcher,still:a.still,tight:a.tight,waypoint:dt===0&&keep?old.waypoint:a.waypoint,x:X,y:Y,ax:a.x,ay:a.y,left:L,right:R,half:H};
  points.set(key,record);placed.push(record);
  if(visible(X,Y-22,Math.max(115,L+55,R+55),153)){
   layer(Y+(a.depth||0),()=>{
    c.save();c.translate(X-a.x,Y-a.y);markStreet(a);a.paint();c.restore()
   })
  }
 }
 streetFrames.set(s,{points,t,d})
}
