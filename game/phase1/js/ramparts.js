// Draw the wall as a continuous curtain with a cap of constant ground width.
// The vertical faces narrow naturally as the wall turns away from the viewer.
function curtain([x,y,u,v],stone){
 if(x>u||x===u&&y>v){[x,u]=[u,x];[y,v]=[v,y]}
 const dx=u-x,dy=v-y,len=Math.hypot(dx,dy),a=dx/len,b=dy/len;
 const height=stone?[28,30,22,25,28,19,34][chosen]:17,thick=stone?6-3.5*a:2;
 const p=(f,h=0,l=0)=>[x+dx*f-b*l,y+dy*f+a*l-h];
 if(!stone){
  const n=Math.max(1,Math.round(len/13));
  for(const h of [5,13])line([...p(0,h),...p(1,h)],1.6);
  for(let i=0;i<=n;i++){
   const [sx,sy]=p(i/n),z=height+Math.sin(i*13.91+x)*1.7;
   path('M'+(sx-1.9)+' '+sy+'v-'+z+'l2 -4 2.5 4v'+z+'Z',1.33,paper)
  }
  return
 }
 const poly=(pts,stroke=1.8,fill=paper)=>path('M'+pts.map(pt=>pt.join(' ')).join('L')+'Z',stroke,fill);
 const H=height;
 poly([p(0,0,thick),p(1,0,thick),p(1,H,thick),p(0,H,thick)]);
 if(Math.abs(b)>.05){
  const front=b>0?1:0;
  poly([p(front,0,thick),p(front,0,-thick),p(front,H,-thick),p(front,H,thick)]);
 }
 poly([p(0,H,thick),p(0,H,-thick),p(1,H,-thick),p(1,H,thick)],1.55,'#eee7d9');
 const n=Math.max(2,Math.round(len/(chosen===6?29:34)));
 if(a>.24){
  line([...p(0,H-5,thick),...p(.5,H-5.7,thick),...p(1,H-5,thick)],1.2);
  for(let i=0;i<n;i++){
   const f=(i+.29)/n;
   if(i%3===0){
    const h=7+(i%2)*5;
    line([...p(f,h,thick),...p(f+.34/n,h,thick)],1);
    line([...p(f+.14/n,h,thick),...p(f+.14/n,h+4,thick)],1)
   }
  }
 }
 for(let i=0;i<n;i++){
  const f=(i+.12)/n,g=(i+.64)/n,h=H+(chosen===5?8:12)+Math.sin(i+u)*.45;
  if(a>.3){
   poly([p(f,H,thick),p(f,h,thick),p(g,h,thick),p(g,H,thick)],1.6);
   const t=b>0?g:f;
   poly([p(t,H,thick),p(t,h,thick),p(t,h,-.25),p(t,H,-.25)],1.25);
  }else{
   poly([p(f,H,4.8),p(f,H,-4.8),p(g,H,-4.8),p(g,H,4.8)],1.25,paper);
   line([...p(f,H,4.8),...p(g,H,4.8)],2.45)
  }
 }
}
function wallPost(x,y,gate,stone,watch){
 local(x,y,gate?1:.74,()=>{
  if(!stone){
   path('M-4 0L-4 -27L0 -33L4 -27L4 0ZM-5 -22H5M-4 -17H4',1.8,paper);return
  }
  const h=gate?49:43;
  path('M-14 1L-12 -'+(h-15)+'H12L14 1Q0 6 -14 1Z',2,paper);
  local(0,-h,1,()=>{
   if(watch&&workshopStage54(s,'tower')===1){
    path('M-16 13L-16 3H16V13L12 17Q0 20 -16 13Z',2,'#e7d4b2');
    path('M-17 3V-9M-8 4V-8M0 4V-8M8 4V-8M17 3V-9M-18 -8L0 -6L18 -8M-16 8L16 9',1.9)
   }else if(watch||gate&&[2,3,5].includes(chosen)){
    path('M-15 16V-3H15V16Q0 19 -15 16ZM-19 -2L0 -28L19 -2Q0 1 -19 -2Z',2,paper);
    path('M0 -27L5 -1M-5 4L-5 11H5V4Z',1.4,ink);
    path('M0 -28L19 -2L10 -1L1 -19Z',1.55,roofInk53[chosen]);
    path('M6 0L15 -2L14 15L6 17Z',1.4,'#d9cbb3');
    if(watch&&workshopStage54(s,'tower')>=3)path('M-16 13L14 12L19 8M-16 10V17M11 10V17M-13 4H-9V10H-13Z',1.5,ink)
   }else path('M-16 13V-2L-10 -2V4H-3V-3H4V4H10V-2H16V13L12 17Q0 20 -12 17ZM-16 12Q0 16 16 12',2,paper);
   line([0,23,0,30],3);
  });
  path('M-11 -9h8m-4 0v5M6 -13l6 -1',1.16)
 })
}
function queueWalls(d,layer,visible){
 const stone=!!s.b.wall;
 if(!stone&&!s.b.fence)return;
 for(const seg of d.standing||d.segments){
  const [x,y,u,v]=seg;
  if(visible((x+u)/2,(y+v)/2,Math.abs(x-u)/2+32,Math.abs(y-v)/2+64))
   layer((y+v)/2,()=>curtain(seg,stone));
 }
 if(stone)for(const [j,run] of d.walls.entries()){
  const A=run.at(-1),B=d.walls[(j+1)%d.walls.length][0];
  if(d.yardLevel===4&&(!d.standing.some(e=>dist(e.slice(2),A)<1)||!d.standing.some(e=>dist(e,B)<1)))continue;
  const mainGate=dist(A,d.gate)<57;
  if(mainGate&&s.gap||Math.abs(A[0]-B[0])<38||d.i===5)continue;
  const [[x,y],[u,v]]=A[0]<B[0]?[A,B]:[B,A],m=(x+u)/2,h=(y+v)/2;
  if(!visible(m,h,Math.abs(x-u)/2+66,Math.abs(y-v)/2+120))continue;
  const lift=mainGate?12:0;
  layer(h,()=>{
   const crest=h-35-lift;
   path('M'+x+' '+(y-15-lift)+'L'+x+' '+(y-32-lift)+'L'+m+' '+crest+'L'+u+' '+(v-32-lift)+'V'+(v-15-lift)+'Q'+m+' '+(h-43-lift)+' '+x+' '+(y-15-lift)+'Z',1.7,paper);
   path('M'+x+' '+(y-32-lift)+'L'+m+' '+crest+'L'+u+' '+(v-32-lift)+'l5 -5L'+(m+4)+' '+(crest-6)+'L'+(x+5)+' '+(y-37-lift)+'Z',1.42,roofInk53[d.i]);
   line([x,y-28-lift,m,crest+4,u,v-28-lift],1.14);
   if(mainGate)standard(armsOf(chosen),m,crest,.75,s.t)
  })
 }
 if(s.gap&&visible(...d.gate,95,92)){
  const pt=front(d,0,40);
  layer.ground.push(()=>{
   for(let j=0;j<9;j++){
    const [x,y]=front(d,11*sin(j*4),j*8-30);
    local(x,y,1,()=>{c.rotate(j*.52);path('M-7 -4L2 -7L8 -2L6 4L-6 4Z',1.7,paper)})
   }
  });
  // The repair frame still stands upright. Sort it at its actual footing.
  if(s.gap.work>0)layer(pt[1],()=>local(...pt,1,()=>path('M-18 0V-36H17V0M-18 -4L17 -35M-18 -25H17',2)))
 }
 for(const seg of d.ties||[])layer((seg[1]+seg[3])/2,()=>curtain(seg,false));
 const closest=watchPost(d);
 for(const run of d.walls)for(const [idx,pt] of run.entries()){
  if(d.yardLevel===4&&!d.standing.some(e=>dist(e,pt)<1||dist(e.slice(2),pt)<1))continue;
  const end=idx===0||idx===run.length-1,gate=dist(pt,d.gate)<57,watch=pt===closest&&s.b.tower;
  if((end||stone)&&visible(...pt,66,136)){
   if(gate&&s.gap&&dist(pt,front(d,0,40))<25){
    layer.ground.push(()=>local(...pt,.64,fallenFrame));
    continue
   }
   const depth=Math.max(pt[1],...run.filter((_,i)=>Math.abs(idx-i)===1).map(a=>(a[1]+pt[1])/2));
   layer(depth+1,()=>{
    if(end||chosen===6)wallPost(...pt,gate,stone,watch);
    else if(stone)local(...pt,1,()=>path('M-6 2L-6 -30L5 -30L6 2ZM-6 -26H6',1.5,paper));
    if(watch){
     const plain=workshopStage54(s,'tower')===1;
     flag(...offset(pt,0,(plain?-49:-76)*(gate?1:.74)),s.t,plain?.6:.78)
    }
   },true)
  }
 }
}
