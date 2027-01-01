// Preserve the same pen strokes above the cut. The foot of the ridge and
// the simulation grid use the same height profile at each world x coordinate.
let benchStamp='';
function benchPhases(d){
 if(d.yardLevel!==4||!s.build?.yard)return [];
 return s.build.yard.lots.slice(0,3).map((q,j)=>{
  if(!needsGrade(s.build.yard,d.i,j))return 0;
  const a=masonOf(s,j),h=q.saved||0;
  return Math.floor(12*(h+(1-h)*orderFraction(a)))/12
 })
}
function drawSlopes(d){
 const r=ridge(d),q=benchPhases(d);
 benchStamp=q.join('/');
 let face=r.toe;
 if(q.some(Boolean)){
  face=r.toe.slice();
  for(const [j,f] of q.entries())if(f)for(const [x,y] of slopeLots(d.i)[j].line){
   for(let a=Math.max(0,Math.floor(x-152));a<=Math.min(1600,x+152);a++){
    const cut=Math.max(18,y-72+Math.max(0,Math.abs(a-x)-62)*1.16);
    face[a]=Math.min(face[a],r.toe[a]*(1-f)+f*cut)
   }
  }
 }
 c.save();c.beginPath();c.moveTo(0,0);c.lineTo(1600,0);
 for(let x=1600;x>=0;x-=2)c.lineTo(x,face[x]+1);
 c.closePath();c.rect(0,480,1600,420);c.clip();
 for(const h of d.hills)hill(...h);
 c.restore();
 for(let x=0;x<1594;x+=6){
  const u=face[x],v=face[x+6];
  if(u<9||r.raw[x]-u<6||Math.abs(u-v)>14)continue;
  const deep=r.before[x]-u>4;
  const a=deep?Math.min(19,6+(r.before[x]-u)*.15):4;
  const y=u-a+sin(x*.1);
  path('M'+x+' '+y+'L'+(x+6)+' '+(v-a+sin((x+6)*.1))+'V'+v+'L'+x+' '+u+'Z',0,deep?'#e7ddc9':'#f3eddf');
  line([x,u,x+6,v],1.45,'#74634f');
  if(deep){
   line([x,y,x+6,v-a+sin((x+6)*.1)],1.3,'#796956');
   line([x+3,y+2,x,u-2],.98,'#988772');
   if(x%30===0)line([x-2,u+3,x+2,u+1,x+6,u+3],1.06,'#988772')
  }
 }
}
function gradedRoads(d){
 const y=s.build?.yard;
 if(!y||y.level!==4)return;
 const nav=freightRoad(d);
 c.save();c.globalAlpha=.58;
 for(const [j,lot] of y.lots.slice(0,3).entries()){
  if(!lot.graded||!slopeLots(d.i)[j].site||lot.n>6)continue;
  const start=blockSite(s,j,'load'),end=blockSite(s,j,'haul');
  const nodes=[start,...nav.pathFrom(start,end)];
  for(let n=1;n<nodes.length;n++){
   const [x,b]=nodes[n-1],[a,u]=nodes[n],w=Math.hypot(a-x,u-b);if(w<1)continue;
   const dx=(u-b)*5/w,dy=(x-a)*5/w;
   line([x,b,a,u],14,'#f2e7d2');
   for(const h of [-1,1])line([x+dx*h,b+dy*h,a+dx*h,u+dy*h],1.1,'#ac987b')
  }
 }
 c.restore()
}
function streetShop(x,y,i){
 local(x,y,.84,()=>{
  path('M-36 -32L-35 -3L9 1L37 -4V-34ZM-42 -31L-19 -66L19 -68L43 -35L9 -30Z',2.15,paper);
  shadeRoof('M-19 -66L19 -68L43 -35L9 -30Z',-20,-68,45,-30);
  path('M-41 -31L-18 -66L10 -30V1M-34 -24L8 -22M-30 -25V-32M-5 -23V-31',1.8);
  path('M-25 -2V-16Q-19 -25 -13 -16V-1ZM16 -25H28V-15H16Z',1.65,ink);
  path('M-38 -17L-32 -25H5L11 -16ZM-36 -17V-4M8 -16V1',1.8,paper);
  for(let j=0;j<5;j++)line([-30+j*8,-24,-34+j*9,-17],j%2?3:1.5);
  local(28,-34,.55,()=>{line([0,0,23,0,23,9],2);shield(armsOf(i),23,19,.73)})
 })
}
function atlasDistricts(){
 for(const [i,[x,y]] of towns.entries()){
  const v=V(i),n=homeKeys(v).filter(k=>!v.abandoned[k]).length;
  if(ruins.has(v))continue;
  for(let j=0;j<Math.min(5,Math.floor((n-3)/1.7));j++){
   const k=j%2===0?1:-1;
   local(x+k*(58+Math.floor(j/2)*20),y+44+Math.floor(j/2)*8,.37,()=>croft(0,0,1))
  }
 }
}
function townReport(v){
 const b=v.borough,old=b?.years?.[5],n=count(v),diff=old?n-old.n:0;
 let out='<h3>'+townRanks[townRank(v)]+' · 주민 '+n+'명</h3>';
 if(old)out+=row('5년 전보다',diff===0?'변동 없음':Math.abs(diff)+'명 '+(diff>0?'증가':'감소'));
 out+=row('살림집',houseCount(v)+'채 · 정원 '+housing(v)+'명')+row('부양 가능 인구',landLimit(v)+'명');
 if(b?.land)out+=row('최근 개발',farmWorks[b.land-1]);
 if(b)out+=row('전쟁 피로',b.fatigue>=21?'재정비 필요':b.fatigue>=10?'높음':b.fatigue?'회복 중':'안정');
 return out
}
function realmReport(){
 const g=realmGroups();
 let out='<h3>세력 판도 · '+g.length+'개 세력</h3>';
 for(const {head,villages:members,size} of g){
  const seat=members.find(v=>v.i===head.seat)||members[0];
  out+=row(villages[seat.i]+' · '+esc(head.nm),members.length+'개 영지 · '+size+'명');
  if(members.length>1)out+='<small>'+members.filter(v=>v!==seat).map(v=>villages[v.i]).join(' · ')+'</small>'
 }
 return out
}
