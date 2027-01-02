// Original estate plans remain immutable across saves, resets and different
// worlds. Occupied estates inherit the masonry, not the conqueror's floor plan.
const oldPlans=estates.slice(),outerPlans=new Map();
const fortNames=['','목조 영주관','목책과 감시탑','석조 성채','확장 석벽','이중 성곽'];
const fortStyles=['강변 수성','벼랑 성채','평야 성곽','숲길 요새','항만 성곽','수로 요새','계단식 산성'];
const ditchNames=['강물 해자','마른 해자','해자','마른 해자','바닷물 해자','수로 해자','마른 해자'];
function fortLevel(v){return v.b.wall?Math.max(3,v.fort?.level||3):v.b.fence?2:1}
// Openings follow the local roads. In the marsh both walls leave a gap for
// each channel. The eastern bank and the cliff face never cross deep water.
const extensions=[
 [[[1154,474],[1146,274],[984,175],[702,144],[548,203]],[[486,268],[462,368],[462,493]],[[459,567],[444,697],[681,816],[1039,789],[1154,672],[1154,566]]],
 [[[347,525],[190,504],[104,400],[113,256],[324,195],[489,228]],[[566,213],[759,150],[1043,144],[1141,192]],[[1203,248],[1286,427],[1142,575],[1058,642]],[[1000,717],[844,802],[516,809],[347,615]]],
 [[[750,803],[571,788],[410,710],[320,572],[307,483]],[[316,397],[371,261],[529,174],[655,133],[882,113],[984,131]],[[1054,168],[1186,241],[1242,391]],[[1218,474],[1219,617],[1134,730],[1001,791],[850,803]]],
 [[[752,228],[562,240],[389,224]],[[315,264],[222,377],[252,548],[504,668],[695,735]],[[789,747],[1022,738],[1280,679],[1398,598]],[[1404,512],[1366,326],[1212,225],[1111,204]],[[1020,201],[848,228]]],
 [[[342,412],[321,300],[390,204]],[[460,172],[657,139],[815,147]],[[902,146],[1155,198],[1168,305]],[[1182,390],[1187,429],[1152,527],[981,659],[816,780],[645,752]],[[561,716],[417,686],[342,508]]],
 [[[321,457],[352,298],[417,190]],[[507,191],[552,194]],[[717,202],[771,208]],[[865,218],[940,223]],[[1128,246],[1191,251],[1392,336],[1422,532],[1330,665]],[[1254,698],[1093,703]],[[930,731],[806,741]],[[721,747],[714,747]],[[542,750],[432,739],[417,694]],[[376,602],[364,543]]],
 [[[1304,458],[1304,286],[1178,286],[1178,162]],[[1095,102],[763,102],[763,140],[632,140],[632,238],[616,238]],[[530,238],[403,238],[403,359],[303,359],[303,431]],[[303,507],[303,719],[512,719]],[[599,732],[1180,732],[1180,680],[1304,680],[1304,552]]]
];
// Move cultivated plots to the next open strip when the outer bailey is built.
// No harvest or stored grain is lost during the transfer.
const outerFields=[
 [[206,516],[332,566],[177,628],[319,679]],
 [[1174,650],[1278,545],[1098,737],[1280,727]],
 [[1362,370],[1345,546],[1444,605],[1310,699]],
 [[679,801],[841,824],[998,803],[1145,838]],
 [[139,515],[257,571],[145,638],[324,737]],
 [[412,828],[523,815],[784,828],[887,810]],
 [[299,810],[454,826],[618,825],[772,810]]
];
// Forest clearings outside the full outer circuit, including the moat.
// Move when the ground is staked out, before the first stone is delivered.
const outerHunt=[[1400,340],[1390,450],[250,220],[680,140],[170,280],[130,210],[190,520]];
function fortPlan(i,level){
 if(level<4)return oldPlans[i];
 const key=i*10+level;
 if(outerPlans.has(key))return outerPlans.get(key);
 const base=oldPlans[i],walls=extensions[i],A=walls[0][0],B=walls.at(-1).at(-1);
 const gate=[(A[0]+B[0])/2,(A[1]+B[1])/2],out=base.out;
 const inner=level===5?base.walls:null;
 const d={...base,nav:null,level,hunt:outerHunt[i],fields:outerFields[i],gate,walls,inner,innerGate:base.gate,segments:[],ditches:[],sites:{...base.sites,wall:B,fence:A}};
 for(const run of walls.concat(inner||[]))for(let j=1;j<run.length;j++){
  const a=run[j-1],b=run[j];
  d.segments.push([...a,...b]);
  if(level===5&&walls.includes(run)){
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   if(len<30)continue;
   const side=[0,3,6].includes(i)?-18:18;const shift=p=>[p[0]+dy*side/len,p[1]-dx*side/len];
   d.ditches.push([...shift(a),...shift(b)])
  }
 }
 if(level===5)d.ditches.push([...front(d,18,-47),...front(d,18,47)]);
 d.touch=front(d,Math.min(45,dist(d.exit,gate)*.48));
 d.tower=offset(A,-out[0]*14,-out[1]*14);d.sites.tower=d.tower;
 d.homes=base.homes.concat(wards[i]);
 wards[i].forEach((pt,j)=>d.sites['h'+(9+j)]=pt);
 applyDistrict(d);outerPlans.set(key,d);return d
}
function moatAt(d,x,y){
 if(d.level!==5&&!d.excavated)return false;
 const along=(x-d.gate[0])*d.out[0]+(y-d.gate[1])*d.out[1];
 const side=(y-d.gate[1])*d.out[0]-(x-d.gate[0])*d.out[1];
 if(along>=-5&&along<=42&&Math.abs(side)<=23)return false;
 for(const [a,b,u,v] of d.ditches){
  if(x<Math.min(a,u)-10||x>Math.max(a,u)+10||y<Math.min(b,v)-10||y>Math.max(b,v)+10)continue;
  const dx=u-a,dy=v-b,f=limit(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
  if((x-a-f*dx)**2+(y-b-f*dy)**2<=100)return true
 }
 return false
}
function resetFortPlans(towns){
 for(let i=0;i<7;i++)estates[i]=towns?.[i].build?.yard?masonryPlan(towns[i]):towns?fortPlan(i,fortLevel(towns[i])):oldPlans[i]
}
function peaceForWorks(v,started=false){
 return !v.fair55?.guest&&!v.ale?.visitors?.length&&!v.alarm&&!v.raid&&!v.gap&&!v.risk&&!v.rising&&!v.occupation&&!v.returnParade&&!v.lordReturn&&!v.incident&&
  (started||!v.marchland)&&!conflict(v.i)&&!ruins.has(v)&&!Object.keys(v.damage||{}).length&&
  !world.aid?.some(e=>e.home===v.i||e.b===v.i)&&!world.returning?.some(r=>r.b===v.i)&&
  !world.politics?.agents?.some(a=>a.b===v.i)&&!world.v.some(u=>u.marchland?.exile?.here===v.i)
}
function fortGoal(v){
 const level=fortLevel(v),wars=v.raids+v.def;
 if(level<3||level>=5)return null;
 const last=level===3?v.fort?.at??v.buildLedger?.find(e=>e.key==='wall'&&e.kind==='신축')?.t??0:v.fort.at;
 const start=Math.max(last+96*(level===3?2:4),level===3?96*20:96*30);
 const need=level===3?17:32,bonus=wars>=4?2:wars>=1?1:0;
 const bill=level===3?[4,6,4]:[8,12,5];
 if([1,6].includes(v.i))bill[1]-=3;
 if(v.i===3)bill[0]-=2;
 return {level:level+1,start,pop:need-bonus,bill,need:level===3?9:11}
}
function planFort(v){
 const g=fortGoal(v);
 if(!g||v.t<g.start||count(v)<g.pop||!v.b.tower||v.food<count(v)||!peaceForWorks(v))return false;
 const [wood,stone,coin]=g.bill;
 if(v.wood<wood||v.stone<stone||v.gold<coin)return false;
 const [x,y]=front(fortPlan(v.i,g.level),-8,32);
 recordBuild(v,'wall',fortNames[g.level],g.bill);
 v.wood-=wood;v.stone-=stone;v.gold-=coin;
 v.build={key:'wall',upgrade:g.level,x,y,timber:wood,boards:0,done:0,need:g.need};
 add(fortNames[g.level]+' 증축을 시작했다.','건축');return true
}
function completeFort(v,z){
 restWorks56(v);
 const d=fortPlan(v.i,z.upgrade);
 v.fort={level:z.upgrade,at:v.t};v.build=null;
 estates[v.i]=d;
 const nav=paths(d);
 for(const p of v.people){
  let goal=p.aim||[p.x,p.y];
  [p.x,p.y]=nav.snap([p.x,p.y]);
  if(p.station||p.rescue)continue;
  if(p.phase===0||p.phase===2){
   p.aim=nav.snap(p.job===8?front(d,-30):goal);
   p.path=nav.pathFrom([p.x,p.y],p.aim)
  }else if(p.job===8)p.until=v.t
 }
 v.order=Math.min(100,v.order+4);
 add(fortNames[z.upgrade]+' 완공 · '+(z.upgrade===5?ditchNames[v.i]+'와 도개교를 갖췄다.':'새 성문까지 외성을 넓혔다.'),'건축')
}

// Keep skyline and ward placement in the same coordinate system.
const height53=(i,h)=>h*[1,.875,1,1,1,1,.825][i];
function hallDims53(i,n){
 const [height,w]=hallExtent54[i][n-1],scale=n===1?.99:.87;
 return {scale,mast:Math.ceil(height*scale),wide:Math.ceil(w*scale),banner:.11}
}
