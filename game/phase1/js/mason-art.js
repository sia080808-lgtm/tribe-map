// Art samples the saved order and its start time. No time advances in a draw call.
function cutBlock(x,y,z=1){
 local(x,y,z,()=>{
  path('M-11 0V-8L-6 -12H11V-4L7 0Z',1.65,paper);
  path('M-11 -8H6L11 -12M6 -8V0M-6 -5H-3',1.08)
 })
}
function stoneCart(t,walk,load){
 const y=walk?.65*sin(t*12):0;
 local(30,y,1,()=>{
  if(load){cutBlock(-6,-15,.81);cutBlock(8,-15,.68);cutBlock(0,-23,.71)}
  path('M-17 -16H18L14 -7H-13ZM-14 -11L-25 -14M-12 -7L-15 0',2,paper);
  local(5,-6,1,()=>{dot(0,0,7.3);dot(0,0,5.45,paper);c.rotate(walk?t*9:0);line([-5,0,5,0],1.5);line([0,-5,0,5],1.5);dot(0,0,1.9)})
 })
}
function drawMason(p,actor,wagon,rag,flecks){
 const a=p.outwork,t=s.t+acc,k=a.action,work=p.phase===1;
 const q=work?limit((t-a.at)/a.span,0,1):0,beat=q*2%1,hit=smooth(.14,.48,beat)-smooth(.59,.98,beat);
 const soil='#856443',dir=(work?a.dir:p.dir)||1;
 local(p.x,p.y,1,()=>{
  c.scale(dir*(1-(p.turn||0)),1);
  if(a.cargo){
   if(mountFor(s,p)){
    wagon(t,q<.8,'stone',!work);
    local(-10,5,.88,()=>actor(0,1,.14,.4,work?0:t,[5,-19,11,-15],()=>line([7,-18,26,-17,48,-25],1.25,soil)))
   }else{
    stoneCart(t,!work,q<.8);
    actor(0,1,.25,.4,work?0:t,[6,-14,11,-13])
   }
   return
  }
  if(!work){actor(0,1,.08,0,t);return}
  if(['base','middle','cap','tower','load','unload'].includes(k)){
   const lift=smooth(.03,.37,q),set=smooth(.42,.86,q),letgo=smooth(.86,1,q);
   const height={base:7,middle:17,cap:27,tower:36,load:15,unload:3}[k];
   if(k==='load'||k==='unload')stoneCart(t,false,false);
   const x=14+14*set,y=-2-(k==='unload'?14:0)*(1-lift)-18*lift+(20-height)*set;
   actor(0,1,.15+.62*(1-lift)+.17*set,4*(1-lift),0,[x-7-11*letgo,y-3,x+5-15*letgo,y-5],()=>{
    cutBlock(x,y,.95);if(q>.84)flecks(x,y,(q-.84)*3,3)
   });
   return
  }
  if(k==='strike'||k==='poles'||k==='bridge'||k==='gate'){
   const r=k==='strike'?1-q:q,u=smooth(.05,.8,r),a=-1.35*u;
   const x=14+8*u,y=-5-13*u;
   actor(0,1,.49-.39*u,2-2*u,0,[x-3,y+1,x+3,y-4],()=>{
    local(x,y,1,()=>{c.rotate(a);path('M-16 -2H20V2H-16Z',1.5,'#e6d3af',soil);line([-13,0,14,0],.75,soil)})
   });
   return
  }
  if(k==='grade'){
   const x=10+6*hit,b=-25+10*hit;
   path('M10 0L18 -9L30 -13L41 -2L42 1Z',1.6,'#e5dcc9',soil);
   actor(0,1,.1+.5*hit,hit*2,0,[x-4,b-3,x,b],()=>{
    local(x,b,1,()=>{c.rotate(-1.55+1.82*hit);line([-9,0,17,0],2.25,soil);path('M14 -9Q21 -3 14 10Q17 0 14 -9Z',1.65,ink)});
    flecks(28,-10,beat-.45,3)
   });return
  }
  if(k==='dig'||k==='foot'){
   const scoop=smooth(.34,.8,beat),x=15+7*hit,y=-18+11*hit-7*scoop;
   actor(0,1,.09+.58*hit,3*hit,0,[x-6,y-4,x,y],()=>{
    local(x,y,1,()=>{c.rotate(.2+.87*hit-.84*scoop);line([-15,0,13,0],2.45,soil);
     path('M10 -4H16Q24 0 16 4H10Z',1.5,paper)});
    flecks(24,-1,beat-.44,2)
   });
   return
  }
  if(k==='dress'){
   if(q<.6)rag(23,0,1.23);else cutBlock(23,0,1.16);
   line([19,-20,21,-9],2.1)
  }else{cutBlock(26,0);if(q<.7)cutBlock(25,-10)}
  const x=12+4*hit,y=-25+9*hit;
  actor(0,1,.08+.27*hit,hit*2,0,[17,-18,x,y],()=>{
   local(x,y,1,()=>{c.rotate(-1.67+1.47*hit);line([-4,0,11,0],2.18,soil);path('M7 -5H13V6H7Z',1.35,ink)});
   flecks(24,-14,beat-.46,3)
  })
 })
}
function masonOf(v,j){
 return v.people.find(p=>p.job===4&&p.outwork?.kind==='mason'&&p.outwork.lot===j&&!p.rescue&&!p.mission)
}
function orderFraction(p){
 if(!p||p.phase!==1)return 0;
 return smooth(p.outwork.at,p.until,s.t+acc)
}
function masonryReport(v){
 const z=v.build,y=z.yard,running=masonryOpen(v);
 let out=row(fortNames[y.level]+' · '+(running?'공사 중':'공사 중단'),z.done+' / '+z.need)+
 row('석재 반입',y.delivered+' / '+y.stone+(y.level===4?' · 재사용 '+y.reused+'회':''));
 for(const [j,q] of y.lots.entries()){
  const p=masonOf(v,j),k=wallJob(v,j);
  if(j===3&&y.lots.slice(0,3).some((_,n)=>wallJob(v,n)))break;
  const state=!k?'완공':q.park?'수레 회수':masonSteps[k][0];
  out+=row(sectionName(j),p?esc(p.name)+' · '+state+'　›':state+(k?' 대기':''),p?'trail'+p.id:'')
 }
 if(masonryCover(v))out+=row('공사 구간 방어력','+'+masonryCover(v));
 return out
}
function risingWall(seg,courses){
 const [x,y,X,Y]=seg,len=dist(seg,[X,Y]),n=Math.max(2,Math.ceil(len/21));
 const width=Math.abs(X-x)/len;
 const height=[28,30,22,25,28,19,34][chosen]/3;
 const pos=(f,h,r=0)=>[x+(X-x)*f+(Y-y)*r/len,y+(Y-y)*f-(X-x)*r/len-h];
 for(let k=0;k<3;k++){
  const u=limit(courses-k,0,1);
  if(!u)continue;
  for(let j=0;j<n+1;j++){
   const a=Math.max(0,(j-(k%2)*.5)/n),b=Math.min(1,(j+1-(k%2)*.5)/n);
   if(a>=b||a>=u)break;
   const h=height*(k+1),drop=(1-smooth(a,Math.min(b,a+.07),u))*7;
   const pt=(f,H,r)=>pos(f,H+drop,r),corners=[pt(a,k*height,-4),pt(b,k*height,-4),pt(b,h,-4),pt(b,h,4),pt(a,h,4),pt(a,h,-4)];
   path('M'+corners.map(p=>p.join(' ')).join('L')+'Z',1.38,paper);
   if(width>.26)line([...pt(a,h,-4),...pt(b,h,-4)],1.15);
   if(j%3===1&&width>.4)line([...pt(a+.013,h-3,-4),...pt((a+b)/2,h-3,-4)],.92,'#907f69')
  }
 }
}
function timberFrame(pt,q){
 if(q<=0)return;
 const [x,y]=pt,h=48*q,wood='#765437';
 for(const a of [-28,0,28])line([x+a,y+4,x+a,y-h],2.3,wood);
 for(const f of [.26,.66,.88])line([x-32,y-h*f,x+31,y-h*f],2,wood);
 line([x-28,y,x,y-h*.66,x+28,y],1.6,wood);
 for(let j=0;j<5;j++)line([x+13,y-h*j*.16,x+26,y-h*j*.16],1.45,wood);
 if(q>.8){line([x-30,y-h,x+8,y-h],2.3,wood);dot(x-14,y-h,3,wood);dot(x-14,y-h,1.45,paper)}
}
// In side elevation the lintel would project across both towers. Assemble
// the hinged leaves from the two jambs instead, on the actual gate axis.
function buildingGate(d,q,bridge){
 if(q<=0)return;
 if(bridge){
  for(let j=0;j<Math.ceil(9*q);j++){
   const n=j*5;line([...front(d,n,-22),...front(d,n,22)],4.2,'#b59973')
  }
  for(const a of [-18,18])line([...front(d,0,a),...front(d,42*q,a)],1.6);
  const chain=smooth(.6,1,q);
  if(chain)for(const a of [-18,18]){
   const [x,y]=front(d,39,a),[u,v]=offset(front(d,0,a*1.44),0,-42);
   line([x,y,tween(x,u,chain),tween(y,v,chain)],1.5)
  }
  return
 }
 const g=rampartShape(d).gates[d.walls.length-1];
 if(Math.abs(g.ax)<.42){
  const far=g.ay>0?-1:1;
  for(const sign of [far,-far]){
   const [x,y]=front(d,0,sign*g.span*.5*g.ay*d.out[0]);
   local(x,y,1,()=>{
    const h=28*smooth(0,.32,q);
    path('M-5 0V-'+h+'H5V0Z',1.5,'#e7d5b5');
    if(h>16)for(const a of [6,h-4])line([-5,-a,5,-a],2.3)
   })
  }
  posternAt(g,smooth(.3,.78,q)*(1-smooth(.82,1,q)),true);
  return
 }
 const pt=(a,h)=>offset(front(d,0,a),0,-h),span=g.span*.5-8;
 const rise=48*smooth(0,.3,q);
 for(const side of [-1,1]){
  const x=side*span;
  line([...pt(x,0),...pt(x,rise)],4,'#75553b');
  if(rise>22)line([...pt(x,rise-3),...pt(x-side*12,rise-17)],2,'#75553b')
 }
 if(q<=.3)return;
 line([...pt(-span,48),...pt(span,48)],3.6,'#75553b');
 const f=(q-.3)/.7;
 for(let j=0;j<Math.ceil(12*f);j++){
  const a=span*((j+.5)/6-1);
  line([...pt(a,48),...pt(a,16+f*18)],3.2);
  line([...pt(a,47),...pt(a,17+f*18)],1.35,paper)
 }
 line([...pt(-span,16+f*18),...pt(span,16+f*18)],2.55)
}
function workPosts(d,layer,visible,m){
 if(!d.workRuns)return;
 const completed=new Set(),towers=new Set();
 for(const [j,r] of m.layout.entries()){
  const n=s.build.yard.lots[j].n;
  if(n>m.steps.indexOf('cap'))for(const e of r.edges)completed.add(e);
  if(n>m.steps.indexOf('tower'))towers.add(r.post.join())
 }
 for(const run of d.workRuns)for(const [idx,pt] of run.entries()){
  if(!visible(...pt,56,105))continue;
  const near=d.added.filter(e=>dist(e,pt)<1||dist(e.slice(2),pt)<1);
  if(!near.length)continue;
  const end=idx===0||idx===run.length-1,full=near.some(e=>completed.has(e));
  const depth=Math.max(pt[1],...near.map(e=>(e[1]+e[3])/2));
  const gate=dist(pt,d.workRuns[0][0])<1||dist(pt,d.workRuns.at(-1).at(-1))<1;
  layer(depth+1,()=>{
   if(!full){if(end)wallPost(...pt,false,false,false);return}
   if(end||towers.has(pt.join())||chosen===6)wallPost(...pt,gate,true,towers.has(pt.join()));
   else local(...pt,1,()=>path('M-6 2L-6 -30L5 -30L6 2ZM-6 -26H6',1.5,paper))
  },true)
 }
}
function queueMasonry(d,layer,visible){
 const y=s.build?.yard;
 if(!y)return;
 const m=wallLayout(s.i,y.level);
 workPosts(d,layer,visible,m);
 for(let j=0;j<3;j++){
  const r=m.layout[j],q=y.lots[j],p=masonOf(s,j),f=(q.saved||0)+(1-(q.saved||0))*orderFraction(p),step=q.n+(wallJob(s,j)==='grade'?0:f);
  const prog=k=>limit(step-m.steps.indexOf(k),0,1);
  const courses=prog('base')+prog('middle')+prog('cap');
  const scaffold=prog('poles')-prog('strike');
  for(const seg of r.edges){
   const [x,a,u,b]=seg,len=dist(seg,[u,b]);
   if(!visible((x+u)/2,(a+b)/2,Math.abs(x-u)/2+70,Math.abs(a-b)/2+100))continue;
   layer((a+b)/2,()=>{
    if(courses>=3)curtain(seg,true);
    else{
     const n=Math.ceil(len/34);
     for(let k=0;k<n;k++){
      const t=k/n,X=x+(u-x)*t,Y=a+(b-a)*t;
      line([X,Y,X,Y-7],1.5,'#8f714b');
      if(prog('foot')>t)line([X,Y,X+(u-x)/n,Y+(b-a)/n],4.1,'#b9a68c')
     }
     if(courses)risingWall(seg,courses)
    }
   })
  }
  if(scaffold>0)layer(r.site[1]+1,()=>{
   timberFrame(r.site,scaffold);
   const lift=sin(Math.PI*(courses%1)),h=47*scaffold;
   if(h>38){
    const [x,b]=r.site,up=7+Math.min(30,courses*10)+5*lift;
    line([x-14,b-h,x-14,b-up],1.24,'#735032');
    if(courses<3)cutBlock(x-14,b-up,.87)
   }
  });
  const tower=prog('tower');
  if(tower&&(!d.workRuns||q.n<=m.steps.indexOf('tower')))layer(r.post[1]+2,()=>local(...r.post,1,()=>{
   c.save();c.beginPath();c.rect(-32,-82*tower,64,82*tower+7);c.clip();
   wallPost(0,0,false,true,true);c.restore()
  }));
  if(y.level===5&&wallJob(s,j)==='dig'&&f){
   for(const [x,a,u,b] of r.ditch)line([x,a,x+(u-x)*f,a+(b-a)*f],12,'#b7a086')
  }
  if(q.park)layer(q.park[1],()=>local(...q.park,1,()=>stoneCart(0,false,true)));
  if(prog('unload')&&courses<3){
   const [x,b]=blockSite(s,j,'unload'),side=x<r.site[0]?-1:1;
   const stash=paths(d).snap([x+side*54,b+8]);
   layer(stash[1],()=>{for(let k=0;k<Math.ceil(3-courses);k++)cutBlock(stash[0],stash[1]-8*k,.85)})
  }
 }
 if(m.steps.length===Math.min(...y.lots.slice(0,3).map(o=>o.n))){
  const p=masonOf(s,3),saved=y.lots[3].saved||0,f=saved+(1-saved)*orderFraction(p);
  const bridge=y.lots[3].n===1,target=!bridge&&m.to.inner?oldPlans[s.i]:m.to;
  if(f)layer(target.gate[1]+1,()=>buildingGate(target,f,bridge))
 }
}
