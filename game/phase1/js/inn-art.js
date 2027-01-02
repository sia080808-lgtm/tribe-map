// Hanging ale stake, second entrance, and the purpose-built brewhouse.
function cupBoard(x,y,z,t,leaf=false){
 local(x,y,z,()=>{
  path('M12 -4L-11 -4M3 -4L10 3M-9 -4V2M1 -4V2',1.85);
  c.translate(-4,1);c.rotate(.09*sin(t*2.12));
  if(leaf){
   path('M0 0V7M0 3L-6 2L-4 7L-9 9L-4 13V18L1 15L6 18L5 12L11 9L5 6L7 2Z',1.6,paper);
   line([0,4,0,14,-4,10],1.15,verm)
  }else{
   path('M-10 0H10V16L0 20L-10 16Z',1.6,verm);
   path('M-5 4L-4 14H3L4 4ZM4 6Q10 5 5 11H3M-2 6V12M1 6V12',1.4,'',paper)
  }
 })
}
function tapFront(v,x,y,t){
 const h=homeProfile(v,v.ale.key);
 local(x,y,h.scale*h.wide,()=>{
  if(pubStage(v)===2){
   path('M8 0V-16Q15 -25 22 -16V0Z',1.7,paper);
   path('M11 -1V-14Q15 -20 19 -14V-1Z',1.4,ink);
   path('M4 -19L9 -26H26L31 -19ZM8 -20L12 -26M16 -19L18 -25M24 -19V-26',1.5,paper);
   local(32,4,.53,saltBarrel);local(23,6,.42,saltBarrel)
  }
  cupBoard(-27,-22,1,t,pubStage(v)===1)
 })
}
function innFacade(v,t,small=false){
 const upper=pubStage(v)===4,top=upper?-44:-28;
 path('M-38 0L-38 '+top+'H35V-4L-12 1Z',2,paper);
 local(0,top,1,()=>{
  path('M26 -11V-27H33V-8M24 -28H35V-25H24Z',1.8,paper);
  path('M-44 2L-23 -26L20 -27L42 -3L0 1L-23 -26L-4 1Z',1.95,paper);
  path('M-23 -26L20 -27L42 -3L0 1Z',1.85,tint54(v.i,upper?3:2));
  for(let j=0;j<8;j++)line([-17+5*j,-24,2+5*j,-3],1.12,paper);
  path('M-37 0L-24 -24L-6 0M-23 -22V-2M-34 -4H-9',1.7);
  if(v.i===3)line([-29,-32,-17,-19],2.5);
  if(v.i===1||v.i===6)path('M-34 -5h11v-6h5v-6',1.9);
  if(v.i===5)line([-2,5,41,1],2.3);
  if(upper){
   path('M-38 18L36 15M-7 0V17M14 -1V16M-37 1L-26 18L-14 1M16 0L33 14M15 14L34 -1',1.6);
   path('M-4 3H10V13H-4ZM3 3V13M-4 8H10',1.55,paper)
  }
 });
 path('M-24 0V-15Q-16 -28 -8 -15V0Z',1.65,ink);
 path('M-28 0V-16Q-16 -35 -5 -16V0M-2 -5L35 -7M1 -9V-19H10V-9ZM17 -10V-20H26V-10Z',1.75);
 path('M-4 -18L2 -26L31 -27L36 -20ZM4 -19L8 -26M14 -19L16 -26M26 -20V-26',1.6,paper);
 cupBoard(-35,-25,.93,t);
 local(35,1,.67,saltBarrel);local(23,4,.55,saltBarrel);
 if(!small&&darkAt(t)&&(v.ale.visitors?.length||v.people.some(p=>atAlehouse(p,t)))){
  for(const x of [3,19])path('M'+x+' -17v6h5v-6Z',1.1,'#f6ca75')
 }
}
function tapSiteArt(layer,t){
 const a=s.ale;if(!a)return;
 const [x,y]=innLots[s.i];
 if(ownPub(s))layer(y,()=>local(x,y,1,()=>innFacade(s,t)));
 else if(pubUsable(s)&&s.build?.key!==a.key)layer(estate().sites[a.key][1]+6,()=>tapFront(s,...estate().sites[a.key],t));
 if(a.project){
  const [X,Y]=a.project.stage===2?estate().sites[a.key]:[x,y];
  const worker=s.people.find(p=>p.errand?.kind==='tapBuild')?.errand;
  const step=worker?limit((t-worker.at)/(worker.end-worker.at),0,1):0;
  layer(Y+7,()=>local(X,Y,a.project.stage===2?.72:1,()=>{
   const height=a.project.stage===4?54:23+step*13;
   for(const k of [-34,1,34])line([k,2,k,-height],2);
   line([-36,-height+5,36,-height+5],2);
   if(step>.24)line([-34,0,1,-height,34,0],1.65);
   if(step>.6)line([-40,-height,-19,-height-19,17,-height-19,40,-height],2);
   for(let i=0;i<3;i++)line([-37,-2+i*3,-12,-2+i*3],2,'#94744b')
  }))
 }
 for(const g of a.visitors||[]){
  const p=kin(V(g.from),g.uid),now=g.pause||t;
  if(!p||now>=g.at&&!g.end)continue;
  const [u,w,dir]=g.end?tread(g.back,(now-g.leave)/(g.end-g.leave)):tread(g.route,(now-g.start)/(g.at-g.start));
  const [X,Y]=wallPose(estate(),u,w,18,14);
  onStreet(layer,p,X,Y,()=>indoorWalk(X,Y,dir,.95,t,!g.pause,()=>{
   dressResident(p,true);path('M-9 -22Q-22 -25 -17 -9L-9 -10ZM-7 -21L6 -10',1.7,paper);
   line([5,-20,11,-15,15,-28,15,0],2)
  }),{left:20,right:20})
 }
}
function tapLife(t){
 const a=s.ale;
 const people=s.people.filter(p=>atAlehouse(p,t)).map((p,slot)=>({p,slot,seat:slot,act:'talk',visit:true}));
 const visitors=(a?.visitors||[]).filter(g=>g.paid&&!g.end);
 const line=!ownPub(s)?'가게가 아직 문을 열지 않았어요.':pubStatus({key:'inn',people},t)||(a.project?'위층에 묵을 방을 만들고 있어요.':s.alarm?'성문이 닫혀 손님을 받지 않아요.':people.some(q=>q.p.errand.kind==='brew')?'가마솥에 곡물을 넣고 에일을 빚어요.':people.length?'이웃들이 모여 술잔을 기울여요.':visitors.length?'먼 길을 온 상인이 위층에서 쉬어요.':'손님을 기다리며 술통을 갈아 두었어요.');
 return {key:'inn',people,visitors,group:[],line}
}
function tapInterior(f,t){
 const rooms=pubStage(s)===4;
 path('M10 208H431M27 207V70L103 18H336L412 70V208ZM10 74L102 14H338L430 74ZM28 73H414M105 17L196 73L330 17M223 19V73',2.15,paper);
 roomAccent54(chosen,rooms?3:2);
 for(let x=120;x<=310;x+=19)line([x,21,x+12,31],1.1,'#ad9779');
 for(const x of [34,406])line([x,74,x,207],2.1);
 line([36,75,71,105],2);line([405,75,370,105],2);
 if(rooms){
  path('M35 133H91M122 133H405M35 137H91M122 137H405M251 76V102M256 76V101',2);
  for(const x of [165,337])local(x,82,1,()=>{
   path('M-13 20V3L0 -4L13 3V20ZM0 -4V20M-13 9H13',1.3,paper);
   path('M-23 -3H23M-19 -3Q-12 5 -19 17L-27 26V-3ZM19 -3Q12 5 19 17L27 26V-3Z',1.35,paper)
  });
  for(const [j,x] of [165,337].entries()){
   const g=f.visitors.find(h=>h.slot===j),now=g?.pause||t;
   const arrival=g?smooth(g.at,g.at+1.9,now):0,departure=g?smooth(g.leave-1.9,g.leave,now):0;
   restingBed(x,132,1.25,t,!!g&&arrival===1&&departure===0&&kin(V(g.from),g.uid));
   if(g&&(arrival<1||departure>0)){
    const p=kin(V(g.from),g.uid),q=arrival-departure;
    if(p){
     const X=tween(100+6*smooth(0,.61,q),x-43,smooth(.61,1,q)),Y=tween(204,132,smooth(0,.61,q));
     walkingGuest(p,X,Y,.79,departure>0?-1:1,t)
    }
   }
  }
  for(const x of [94,119])line([x,133,x-7,207],1.8);
  for(let i=0;i<8;i++)line([94-i,139+i*9,119-i,139+i*9],1.35)
 }else{
  for(const x of [113,208,302])local(x,106,.86,()=>{
   path('M-14 12V-10L0 -22L14 -10V12ZM0 -20V12M-13 -4H13',1.75,paper)
  });
  for(const x of [159,256])line([x,74,x,102],1.4)
 }
 for(const x of [49,68])local(x,207,.77,saltBarrel);
 local(58,185,.78,saltBarrel);
 path('M340 207V185L351 175H388L399 185V207ZM348 206Q365 174 389 206Z',1.9,paper);
 smallFlame(368,205,.52,t);
 path('M342 164Q345 189 371 186Q392 185 396 164ZM340 164H398',1.9,paper);
 const brew=f.people.find(q=>q.p.errand.kind==='brew');
 if(brew){
  indoorWalk(320,206,1,1.1,t,false,()=>{dressResident(brew.p,true);line([4,-21,17,-15,31,-31],2.1)});
  line([344+sin(t*4)*6,158,367+sin(t*4)*6,177],2.3);
  for(const j of [-1,1])line([369+8*j,159,368+8*j+sin(t*4)*2,151,370+8*j,144],1.25,'#987d5f')
 }
 const people=f.people.filter(q=>q!==brew),fight=s.ale?.fight;
 if(fight){
  const bystanders=people.filter(q=>![fight.first,fight.second].includes(q.p.uid));
  for(const q of people){
   const p=q.p;
   if(fight.first===p.uid||fight.second===p.uid)quarrelPose(p,fight.first===p.uid?1:2,t,fight);
   else{
    const j=bystanders.indexOf(q),side=j%2?1:-1;
    indoorWalk(218+side*(93-41*smooth(1,2.8,t-fight.start)+Math.floor(j/2)*40),206,-side,.92,t,true,()=>{
     dressResident(p);line([4,-19,11,-13,19,-19+sin(t*7)*2],2)
    })
   }
  }
  if(t-fight.start<1.2)diningTable(218,206,96)
 }else{
  for(const [j,q] of people.entries()){
   const x=232+(j-(people.length-1)/2)*43;
   atSupper(q,t,x,206,1,x>232?-1:1,Math.floor(t/2)%people.length===j)
  }
  diningTable(232,206,202)
 }
 cupBoard(58,140,.94,t)
}
function tapRoster(f){
 const b=s.ale;if(!b)return '';
 let out='<h3>술과 숙박</h3>'+row('양조장 · '+b.mugs+'잔','장부와 영업 방침　›','commons');
 const owner=kin(s,b.owner);if(owner)out+=row('주인 '+esc(owner.name),duty(owner)+'　›','bio'+owner.id);
 if(pubStage(s)===4){
  out+=row('여관 · '+f.visitors.length+' / 2명','숙박 '+(b.nights||0)+'회');
  for(const g of f.visitors){const p=kin(V(g.from),g.uid);if(p)out+=row(esc(p.name),villages[g.from]+' 상인 · 숙박 중　›','relative'+g.from+'-'+p.id)}
 }
 out+='<h3>오늘의 손님</h3>';
 for(const {p} of f.people)if(p.errand.kind==='ale')out+=row(esc(p.name)+' · '+(p.errand.cups||0)+'잔',esc(duty(p))+'　›','bio'+p.id);
 if(!f.people.some(q=>q.p.errand.kind==='ale'))out+='<small>아직 술자리에 온 이웃이 없어요.</small>';
 return out+tapDetails(s)
}
function tapDetails(v){
 const a=v.ale,stage=pubStage(v);
 let html=row('단골 '+regulars(a)+'명','방문 상인 '+(a.calls||0)+'명');
 if(stage===4)return html+row('숙박료 '+(a.nights||0)+'닢','숙박세 '+(a.roomTax||0)+'닢');
 const needs=tapNeeds(v);
 return html+row('공사 적립금',(a.reserve||0)+'닢')+'<small>다음 공사 · '+tapSteps[stage+1].name+'<br>'+(a.project?'공사 중':needs.join(' · ')||'일손을 기다려요.')+'</small>'
}
