// Each section has one saved work order. Orders survive staff turnover, flight,
// and occupation. The stone budget is reserved once, before the first cut.
const masonSteps={
 grade:['비탈 깎기',3.4],quarry:['채석',2.85],dress:['석재 다듬기',1.9],load:['석재 싣기',1.15],haul:['석재 옮기기',1],
 unload:['석재 내리기',1.15],foot:['기초 다지기',1.65],saw:['비계용 판재 켜기',1.6],
 poles:['비계 세우기',1.8],base:['첫 단 쌓기',2.1],middle:['둘째 단 쌓기',2.05],cap:['여장 쌓기',2.1],
 salvage:['옛 성벽 해체',2.1],reuse:['회수한 돌 옮기기',1],tower:['성탑 쌓기',2.4],
 dig:['해자 파기',2.55],strike:['비계 철거',1.65],gate:['성문 달기',2.4],bridge:['도개교 조립',2.9]
};
const sectionList=l=>['quarry','dress','load','haul','unload','foot','saw','poles','base','middle','cap',
 ...(l===4?['salvage','reuse']:[]),'tower',...(l===5?['dig']:[]),'strike'];
const sectionName=j=>['첫째 구간','둘째 구간','셋째 구간','정문'][j];
const yardLayouts=new Map();
function wallLayout(i,l){
 const key=i*10+l;
 if(yardLayouts.has(key))return yardLayouts.get(key);
 const from=fortPlan(i,l-1),to=fortPlan(i,l),old=oldPlans[i],curtain=old.segments;
 const fresh=l===5?curtain:l===4?to.segments:old.segments;
 // Salvage both old gate shoulders with their courses. Rebuild the complete inner circuit at level five.
 const third=(edges,j)=>edges.slice(Math.floor(edges.length*j/3),Math.floor(edges.length*(j+1)/3));
 const mid=([x,y,X,Y])=>[(x+X)/2,(y+Y)/2];
 const layout=Array.from({length:3},(_,j)=>{
  const edges=third(fresh,j),removed=l===4?third(curtain,j):[],ditch=l===5?third(to.ditches.slice(0,-1),j):[];
  const edge=edges.reduce((a,b)=>dist(a,a.slice(2))>dist(b,b.slice(2))?a:b);
  const tower=edges.find(a=>to.walls.some(r=>dist(a,r[0])<1||dist(a,r.at(-1))<1))||edge;
  return {edges,removed,ditch,site:mid(edge),post:tower.slice(0,2),spoil:removed.length?mid(removed[0]):null,trench:ditch.length?mid(ditch[0]):null}
 });
 const plan={from,to,layout,steps:sectionList(l),last:l===5?['gate','bridge']:['gate']};
 yardLayouts.set(key,plan);return plan
}
function wallJob(v,j){
 const z=v.build,y=z.yard,m=wallLayout(v.i,y.level);
 if(needsGrade(y,v.i,j))return 'grade';
 return (j<3?m.steps:m.last)[y.lots[j].n]
}
function yardLot(v){
 const y=v.build.yard;
 let pick=-1,score=-1;
 for(let j=0;j<4;j++){
  const order=wallJob(v,j);
  if(!order)continue;
  if(j===3&&y.lots.slice(0,3).some((_,k)=>wallJob(v,k)))continue;
  if(v.people.some(p=>p.job===4&&p.outwork?.lot===j&&!p.rescue&&!p.mission))continue;
  const value=y.lots[j].n+(y.lots[j].park?100:0);
  if(value>score){pick=j;score=value}
 }
 return pick
}
function masonryOpen(v){
 if(!v.build?.yard)return false;
 return peaceForWorks(v,true)
}
function yardReady(v){
 const z=v.build;
 if(z?.key!=='wall'||z.yard||!peaceForWorks(v,true))return;
 const l=z.upgrade||3,m=wallLayout(v.i,l);
 const need=m.steps.length*3+m.last.length;
 // Old saves have a single progress counter. Carry over paid labour without
 // charging another bill or skipping the final gate installation.
 let credit=Math.min(need-m.last.length,Math.floor(z.done*need/z.need));
 const lots=Array.from({length:4},(_,j)=>({n:j===3?0:Math.floor((credit+2-j)/3)}));
 const bill=v.buildLedger?.find(x=>x.key==='wall'&&x.kind!=='수리')?.bill;
 z.yard={level:l,lots,stone:bill?.[1]??(l===3?23:l===4?6:12),delivered:0,reused:0};
 z.need=need;z.done=credit;
 for(let j=0;j<3;j++){
  const q=lots[j];if(q.n>0)q.graded=true;q.units=Math.floor((j+1)*z.yard.stone/3)-Math.floor(j*z.yard.stone/3);
  if(q.n>m.steps.indexOf('unload'))z.yard.delivered+=q.units;
  if(l===4&&q.n>m.steps.indexOf('reuse'))z.yard.reused++
 }
 for(const p of v.people)if(p.job===4&&!p.rescue&&!p.mission){p.phase=1;p.until=v.t;p.task=''}
 refreshYard(v);
}
function masonryCover(v){
 const y=v.build?.yard;
 if(!y)return 0;
 const steps=wallLayout(v.i,y.level).steps;
 const value=y.lots.slice(0,3).reduce((sum,q)=>sum+limit(q.n-steps.indexOf('base'),0,3),0);
 return Math.ceil(value*(y.level===3?3:1)/9)
}
function masonryPlan(v){
 const y=v.build.yard,m=wallLayout(v.i,y.level),from=m.from;
 const standing=from.segments.slice(),added=[],cuts=[];
 for(let j=0;j<3;j++){
  const q=y.lots[j],p=m.layout[j],past=k=>q.n>m.steps.indexOf(k);
  if(y.level===3&&past('foot')||y.level===4&&past('salvage')){
   const remove=y.level===3?p.edges:p.removed;
   for(const edge of remove){const at=standing.indexOf(edge);if(at>=0)standing.splice(at,1)}
  }
  if(past('base')||y.level===3&&past('foot'))added.push(...p.edges);
  if(y.level===5&&past('dig'))cuts.push(...p.ditch)
 }
 // At Brynwell both lot boundaries cut through a continuous section of
 // curtain. Tie the surviving course to its replacement until its neighbour
 // catches up. Never span a road opening or a channel.
 const ties=[];
 if(v.i===2&&y.level===4)for(let j=1;j<3;j++){
  const left=m.layout[j-1],right=m.layout[j];
  const a=left.removed.at(-1),b=right.removed[0],u=left.edges.at(-1),w=right.edges[0];
  if(dist(a.slice(2),b)||dist(u.slice(2),w))continue;
  if(standing.includes(a)!==standing.includes(b)&&added.includes(u)!==added.includes(w))
   ties.push([...b.slice(0,2),...w.slice(0,2)])
 }
 const workRuns=y.level===4?m.to.walls:y.level===5?m.to.inner:null;
 return {...from,nav:null,graded:y.lots.map(q=>!!q.graded),standing,added,workRuns,ties,
  segments:standing.concat(added,ties),fields:m.to.fields,hunt:m.to.hunt,
  district:m.to.district,mill:m.to.mill,sites:{...from.sites,mill:m.to.mill},wood:m.to.wood,ore:m.to.ore,
  yardLevel:y.level,ditches:cuts,excavated:cuts.length>0}
}
function refreshYard(v){
 const before=estates[v.i],d=estates[v.i]=masonryPlan(v),nav=paths(d);
 if(before.district!==d.district&&v.stud)v.stud.marks=[];
 for(const p of v.people){
  if(p.rescue||p.mission||p.station)continue;
  const here=[p.x,p.y],goal=p.aim||here;
  if(dist(nav.snap(here),here)>8)[p.x,p.y]=nav.snap(here);
  if(before.district!==d.district)relocateWork(d,before,p);
  if(p.outwork?.kind==='salt'&&dist(saltYard(before),saltYard(d))){
   if(p.phase===1){p.phase=0;delete p.outwork.at}
   if(p.phase===3)[p.x,p.y]=nav.snap(offset(saltYard(d),-18,15));
   else walkTo(p,p.phase===2?offset(saltYard(d),-18,15):offset(saltYard(d),0,30));
   continue
  }
  if(p.phase!==0&&p.phase!==2)continue;
  let dest=p.aim||goal;
  if(before.fields!==d.fields&&p.job===0&&p.phase===0&&dest===goal){
   const old=before.fields.reduce((a,b)=>dist(a,goal)<dist(b,goal)?a:b);
   dest=offset(d.fields[before.fields.indexOf(old)],goal[0]-old[0],goal[1]-old[1])
  }
  walkTo(p,dest)
 }
 if(v.marchland)v.marchland.patrol=footway(d,front(d,-42),d.square)
}
function blockSite(v,j,k){
 const m=wallLayout(v.i,v.build.yard.level),r=m.layout[j],nav=paths(estates[v.i]);
 if(j===3)return nav.snap(front(k==='gate'&&m.to.inner?oldPlans[v.i]:m.to,k==='gate'?-22:28,12));
 if(k==='grade')return nav.snap(slopeLots(v.i)[j].site);
 if(['quarry','dress','load'].includes(k))return freightRoad(estates[v.i]).snap(offset(m.to.ore,(j-1)*67,v.i===1?12:j===1?-19:25));
 const pt=k==='salvage'?r.spoil:k==='dig'?r.trench:k==='tower'||k==='reuse'?r.post:r.site;
 // Put the worker at the foot of the visible wall, not in its masonry.
 let best=nav.snap(offset(pt,-18,25)),cost=Infinity;
 for(const [x,y] of [[-19,28],[19,28],[-30,6],[30,6],[0,36],[0,-28]]){
  const a=offset(pt,x,y),b=nav.snap(a),value=dist(a,b)*4+Math.abs(dist(b,pt)-32)+Math.max(0,pt[1]-b[1]);
  if(value<cost){cost=value;best=b}
 }
 return ['haul','reuse','unload','salvage'].includes(k)?freightRoad(estates[v.i]).snap(best):best
}
function leaveStone(v,p){
 const a=p.outwork;
 if(a?.kind!=='mason')return;
 const q=v.build?.yard?.lots[a.lot];
 if(!q||wallJob(v,a.lot)!==a.action)return;
 if(a.cargo)q.park=[p.x,p.y];
 // Keep partly laid courses. A new crew still needs a shift to check and
 // finish the interrupted work, never erasing what is on the ground.
 if(a.at!=null&&!a.cargo){
  const t=limit((v.t-a.at)/a.span,0,1);
  q.saved=Math.min(.98,(q.saved||0)+(1-(q.saved||0))*t*t*(3-2*t))
 }
}
function startMason(v,p,j){
 const k=wallJob(v,j),q=v.build.yard.lots[j],moving=k==='haul'||k==='reuse';
 const pos=blockSite(v,j,k);
 const pickup=q.park?paths(estates[v.i]).snap(q.park):(moving?blockSite(v,j,k==='haul'?'load':'salvage'):pos);
 p.job=4;p.phase=0;p.task='wall';
 const a=p.outwork={job:4,kind:'mason',lot:j,action:k,span:masonSteps[k][1]};
 if(moving&&dist([p.x,p.y],pickup)<15){
  a.cargo=true;delete q.park;
  const h=freeHerd(v)[0];if(h){h.hand=p.id;h.job=4;h.role='load'}
  walkTo(p,pos)
 }else{
  if(moving)a.collect=true;
  walkTo(p,pickup)
 }
}
function atMasonry(p){
 const a=p.outwork;
 if(a.collect){startMason(s,p,a.lot);return}
 a.at=s.t;a.dir=p.dir||1;p.until=s.t+a.span;p.sawAt=s.t;
 if(a.lot<3&&!['quarry','dress','load'].includes(a.action)){
  const r=wallLayout(s.i,s.build.yard.level).layout[a.lot];
  const pt=a.action==='salvage'?r.spoil:a.action==='dig'?r.trench:['tower','reuse'].includes(a.action)?r.post:r.site;
  a.dir=Math.sign(pt[0]-p.x)||1
 }
}
function masonDone(p){
 const v=s,z=v.build,a=p.outwork,j=a.lot,k=a.action;
 if(!z?.yard||!masonryOpen(v)||wallJob(v,j)!==k){assign(p);return}
 const y=z.yard,q=y.lots[j];
 if(k==='grade'){
  q.graded=true;p.work++;trainCraft(p,3,1.6,s.t);cancelTask(v,p);delete q.saved;
  refreshYard(v);
  add(sectionName(j)+' 비탈을 깎아 석재 운반로와 성벽 터를 마련했다.','건축');
  if(curfew(v.t))assign(p);else startMason(v,p,j);
  return
 }
 if(k==='saw'){
  const left=y.lots.slice(0,3).filter((_,i)=>y.lots[i].n<=wallLayout(v.i,y.level).steps.indexOf('saw')).length;
  const used=Math.ceil(z.timber/left);z.timber-=used;z.boards+=used;v.stud.boards=(v.stud.boards||0)+used
 }
 if(k==='unload')y.delivered+=q.units;
 if(k==='reuse')y.reused++;
 if(k==='haul'||k==='reuse'){delete a.cargo;delete q.park;if(mountFor(v,p))v.stud.freight=(v.stud.freight||0)+1}
 q.n++;delete q.saved;z.done++;p.work++;trainCraft(p,3,1.6,s.t);cancelTask(v,p);
 if(k==='base'||k==='salvage'||k==='dig'||k==='foot'&&y.level===3)refreshYard(v);
 if(k==='strike')add(sectionName(j)+' 석벽 완공 · 비계를 걷었다.','건축');
 if(z.done===z.need){
  if(z.upgrade)completeFort(v,z);
  else{restWorks56(v);v.b.wall=1;v.build=null;v.order=Math.min(100,v.order+4);estates[v.i]=oldPlans[v.i];add('석조 성벽과 성문 완공 · 돌벽이 침입을 막는다.','건축')}
  if(v.marchland)v.marchland.patrol=footway(estates[v.i],front(estates[v.i],-42),estates[v.i].square);
  assign(p);return
 }
 if(k==='haul'||wallJob(v,j)&&!curfew(v.t)&&v.food>=count(v)*.6)startMason(v,p,j);
 else assign(p)
}
