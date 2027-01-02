// The same drawing goes on the map and in the village's water ledger.
function drawSource(i,t,lifting=0){
 const timber='#decaab',stone='#ede4ce',wet='#819f9f',shade='#a5987a',blue='#466767';
 path('M-27 1Q-19 -4 7 -3L28 0Q19 7 -17 5Z',0,'#b29c712e');
 path('M-25 1l8 1m6 2h6M9 4l10 -2M21 0h5',1,'',shade);
 if([0,3,5].includes(i)){
  if(i===5)path('M-24 -5L-18 -11H16L24 -5V1L9 3H-15L-24 0ZM-23 -4L0 -1L23 -4M-13 -3V2M9 -2V2',1.6,stone);
  local(0,i===5?-5:0,1,()=>{
   path('M-18 -13V-38H-14V-13M14 -12V-38H18V-12',1.75,timber);
   path('M-20 -15Q0 -23 20 -15L19 -2Q0 5 -19 -2ZM-19 -8Q0 -2 19 -8M-12 -6V0M4 -5V1M-4 -12V-5M12 -13V-7',1.55,stone);
   path('M-21 -15Q-1 -23 21 -15L21 -11Q0 -4 -21 -11Z',1.65,paper);
   path('M-16 -14Q0 -19 16 -14Q0 -8 -16 -14Z',1.3,blue);
   path('M-20 -35H21V-31H-20ZM19 -33H23V-26H27',1.8,timber);
   for(let j=-4;j<=4;j+=2)line([j-1,-36,j,-30],1.15);
   const y=-16-8*lifting;
   line([0,-32,0,y-5],1.3);
   local(0,y,1,()=>{
    path('M-5 -2Q0 -9 5 -2M-5 -2H5L4 5H-4Z',1.4,timber);
    line([-4,1,4,1],1.18)
   });
   if(i!==0){
    path(i===3?'M-25 -37L-11 -50H9L24 -37L13 -35L-24 -34ZM-11 -50L-2 -36M9 -50L-2 -36':'M-23 -37L-9 -47H8L23 -37L9 -35H-22ZM-9 -47L9 -35',1.8,i===3?timber:stone);
    path('M-20 -37l7 -8M-13 -37l4 -5M12 -37l-3 -6M18 -38l-4 -5',1.1)
   }
  });
  if(i===5)tuft(-23,0,.59);
  return
 }
 const cistern=i===4||i===6;
 local(i===2?-9:0,-2,1,()=>{
  if(cistern){
   path('M-16 -12V-38L-11 -43L14 -42L19 -37V-12ZM-16 -36H19M14 -36V-13M-16 -27H14M-11 -35V-27M8 -35V-28M-6 -26V-20',1.6,stone);
   path(i===4?'M-20 -37L-5 -52L9 -51L22 -37L11 -36L-20 -37ZM-5 -52L11 -36M-13 -38L-6 -45':'M-18 -38V-48H-11V-43H-4V-48H4V-43H11V-48H18V-38Z',1.8,paper);
   path('M-6 -18V-27Q0 -39 6 -27V-18Z',1.4,shade)
  }else{
   path('M-16 -8V-23Q-15 -40 0 -41Q17 -39 16 -22V-7Z',1.8,stone);
   path('M-10 -12V-23Q-7 -40 6 -31Q10 -28 10 -20V-12Z',1.6,shade);
   path('M-16 -23H-10M10 -23H16M-14 -31L-9 -28M10 -29L14 -33M-4 -40L-3 -33M5 -40L4 -33',1.2);
   tuft(-16,-2,.76)
  }
  const width=i===2?.76:1;
  local(0,0,width,()=>{
   path('M-22 -12L-14 -18H14L23 -12L21 0H-19ZM-21 -10H22M-20 -5H21M-9 -5V0M10 -5V0M0 -9V-5',1.65,stone);
   path('M-19 -12L-12 -16H12L19 -12Z',1,wet,blue);
  });
  path('M-6 -22V-26H3V-22Z',1.4,timber);
  path('M-3 -22Q0 -21 0 -14',2.6,'',blue);
  path('M-3 -22Q0 -21 0 -15',1.2,'',paper);
  const a=1.7+(t*2%1)*4;
  line([-a,-13,a,-13],1.4,paper);
  if(i===2){
   path('M12 -10L25 -7L24 -4L12 -7ZM15 -5L21 -8H36L32 -4L31 2H17ZM16 -4H32',1.5,timber);
   line([21,-6,32,-6],1.5,blue)
  }
 })
}
function waterArt(d,layer,visible,t){
 const [x,y]=waterSite(d),p=waterHand(s),a=p&&waterPose(s.water.run,t);
 if(visible(x,y-20,48,60))layer(y,()=>local(x,y,1,()=>{drawSource(d.i,t,a?.act==='dip'?a.q:0);supply54(d.i,s.wards54?.well||1)}));
 if(!p)return;
 const q=interpolate(p);
 onStreet(layer,p,q.x,q.y,()=>emergencyFigure(q,t,a.act,a.q,a.act==='dip'?Math.sign(x-q.x)||1:q.dir),{left:16,right:16,half:15})
}
function supplyPage(v){
 const w=v.water,p=waterHand(v),f=Object.values(v.damage||{}).filter(q=>!q.out);
 const text=waterPlaces[v.i][2];
 let out='<div class="roll"><canvas width="212" height="174" id="wellPlate" style="flex:0 0 106px;width:106px;height:87px"></canvas><span>'+text+'</span></div>';
 out+=wide('findWater','지도에서 물 긷는 곳 보기','dark');
 if(p)out+=row(esc(p.name),p.rescue+'　›','trail'+p.id);
 else if(f.length)out+=row('화재 진압',f.reduce((n,e)=>n+e.team.length,0)+'명 동원');
 else out+='<small>낮에 일손이 비거나 해 질 무렵 집에 돌아갈 때 물을 길어요.</small>';
 if(w.last)out+=row('최근 물을 나른 주민',esc(w.last.name)+' · '+date(w.last.t).split(' · ')[0]);
 return out+row('집에 나른 물',w.trips+'동이')+row('진화에 쓴 물',w.fire+'동이')+wide('workplaces','일터 목록')
}
