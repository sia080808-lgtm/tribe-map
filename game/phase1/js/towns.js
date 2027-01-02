// A household still needs a free address as well as a livelihood.
const townRanks=['개척촌','농촌','장터 마을','성곽 도시','교역 중심지'];
const farmWorks=['공동 텃밭','물길 정비','공동 경작지','장터 확장'];
const wards=[[[545,710],[715,190],[845,200],[905,760]],[[305,250],[445,270],[635,240],[725,760]],[[505,580],[725,670],[905,450],[515,240]],[[445,270],[575,280],[635,680],[805,720]],[[495,670],[705,730],[945,200],[1095,230]],[[475,710],[825,710],[1085,670],[1145,290]],[[365,400],[485,690],[1155,330],[455,290]]];
function townRank(v){
 const n=count(v);
 return n>=32&&v.b.forge&&fortLevel(v)>=4?4:n>=23&&v.b.wall?3:n>=15&&working(v,'market')?2:n>=10?1:0
}
function borough(v){
 return v.borough??={land:0,fatigue:0,traffic:0,peak:count(v),years:[],old:count(v),quiet:0}
}
function projectArea(v){
 return (v.borough?.land||0)*2+(v.b.tower?2:0)+Math.max(0,fortLevel(v)-3)*2
}
function farmReserve(v,f){
 if(v.t<192||ruins.has(v)||sealed(v)||v.raid||v.rising)return;
 const m=borough(v),n=count(v),labor=v.people.filter(p=>able(p)&&p.child<=v.t).length;
 if(!labor)return;
 // Kitchen plots, river fishing and gleaning tide a village over during a
 // failed harvest. Their output depends on available hands and local climate.
 const crop=[.34,.53,.54,.17][f],fish=[0,4,5].includes(v.i)?.16:0;
 const yieldPer=(crop+fish+.035*m.land)*limit(v.factor,.6,1.24);
 const garden=Math.floor(labor*yieldPer);
 const extra=v.food<n*1.35&&n<14?Math.ceil(labor*.38):0;
 const qty=Math.min(garden+extra+spareLandYield(v),Math.max(0,(working(v,'barn')?155:Math.max(62,n*3))-v.food));
 v.food+=qty;v.harvest+=qty;
 // Larger towns pay to maintain roads and the supply of food.
 if(n>24){
  v.food=Math.max(0,v.food-Math.ceil((n-24)*.33));
  if(f===0){
   const cost=Math.ceil((n-24)/4);v.order=Math.max(0,v.order-2*Math.max(0,cost-v.gold));v.gold=Math.max(0,v.gold-cost)
  }
 }
 if(f===0&&n<14)v.wood+=Math.floor(labor/3);
 if(n<13&&v.food>=n*.8&&v.order<35)v.order+=6;
 if(v.food>=n&&v.order<65)v.order+=v.order<35?10:4;
 if(m.land<4&&f===3&&v.b.barn&&!v.build&&!v.damage&&!v.gap&&v.food>=n*1.7&&v.wood>=6+Math.ceil(n/3)&&v.gold>=6+m.land*2&&v.stone>=4){
  v.wood-=3;v.stone-=2;v.gold-=3+m.land*2;
  add(farmWorks[m.land++]+'에 투자해 더 많은 가구가 살 수 있게 됐다.','개발')
 }
}
function resettle(v,f){
 if(v.t<192||v.raid||v.risk||sealed(v)||ruins.has(v)||v.rising||v.hunger)return;
 const m=borough(v),n=count(v);
 if(f===1&&n<13&&v.food>=n*.96&&v.order>=22&&n<capacity(v)&&freeHome(v)){
  const p=person();add(p.name+' · 비어 있던 집에 새 일꾼이 정착했다.','이주')
 }else if(f===3&&working(v,'market')&&m.traffic>=2&&n<34&&v.food>=n*2&&v.order>=62&&n<capacity(v)&&freeHome(v)){
  const p=person();add(p.name+' · 장터의 일거리를 따라 이사 왔다.','이주')
 }
}
function civicSeason(v,f){
 if(v.t<192||ruins.has(v))return;
 const m=borough(v),n=count(v),war=conflict(v.i)||v.occupation||v.alarm||v.rising;
 m.peak=Math.max(n,m.peak);
 m.fatigue=limit(m.fatigue+(war?6:v.food>=n?-4:-2),0,36);
 m.quiet=war?0:m.quiet+1;
 if(m.fatigue>=16){v.order=Math.max(0,v.order-3);if(v.gold>=3&&war)v.gold--}
 if(m.quiet>=3&&v.food>n*1.3&&v.order<78)v.order+=4;
 if(f!==0)return;
 const rank=townRank(v),old=m.rank??1;
 if(old!==rank)add(townRanks[old]+'에서 '+townRanks[rank]+' 단계로 '+(rank>old?'성장했다.':'줄었다.'),'도시');
 m.rank=rank;
 m.years.unshift({year:villageYear(v),n,rank,trade:m.traffic,fort:fortLevel(v),house:SIM.top(st,leader(v.i)).house});
 m.years.length=Math.min(12,m.years.length);m.traffic=0
}
function realmGroups(){
 const groups=new Map();
 for(const v of world.v){
  const head=SIM.top(st,leader(v.i));
  if(!groups.has(head.id))groups.set(head.id,{head,villages:[],size:0});
  const g=groups.get(head.id);g.villages.push(v);g.size+=count(v)
 }
 return [...groups.values()].sort((a,b)=>b.size-a.size)
}
function realmSeason(){
 if(clock()<192||clock()%96)return;
 for(const {head,villages:members} of realmGroups()){
  const seat=V(head.seat);if(!seat||!members.includes(seat))continue;
  const capital=borough(seat),span=members.length;
  for(const v of members){
   const m=borough(v),before=m.sovereign;
   if(before!=null&&before!==head.house){
    const home=head.seat===v.i;
    broadcast(villages[v.i]+(home?' · 독립 통치를 회복했다.':' · '+villages[seat.i]+'의 통치를 받는다.'),'영토',v.i,seat.i)
   }
   m.sovereign=head.house;m.seat=seat.i;
   if(v===seat||ruins.has(v))continue;
   const calm=!v.marchland&&!sealed(v)&&!conflict(v.i);
   if(calm&&v.food<count(v)&&seat.food>2*count(seat)+6){
    seat.food-=6;v.food+=6;v.order=Math.min(100,v.order+6);
    broadcast(villages[seat.i]+'에서 '+villages[v.i]+'에 구휼미 6을 보냈다.','구휼',v.i,seat.i)
   }else if(calm&&v.gold>10&&v.food>=count(v)*1.5){
    const due=Math.min(v.gold-8,1+Math.floor(count(v)/16));
    v.gold-=due;seat.gold+=due
   }
  }
  const burden=Math.max(0,span-2)*2;
  if(burden){
   const shortage=Math.max(0,burden-seat.gold);
   seat.gold=Math.max(0,seat.gold-burden);
   if(shortage||seat.hunger||capital.fatigue>=16){
    for(const v of members)if(v!==seat){
     v.order=Math.max(0,v.order-4-shortage);
     if(v.marchland)v.marchland.anger=Math.min(100,v.marchland.anger+9);
     if(leader(v.i)!==head)SIM.like(leader(v.i),head.id,-4)
    }
    atVillage(seat.i,()=>add('원정과 통치 비용이 커져 속령의 불만이 높아졌다.','영토'))
   }
  }
  capital.span=span
 }
}
