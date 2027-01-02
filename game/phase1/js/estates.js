// Each estate owns its settlement, workplaces, approaches and defensive perimeter.
// Positions are ground contacts in the 1600 x 900 drawing. Gaps between wall runs are gates.
const estates=[
 {name:'강변 성곽',entrance:'나루 다리',hall:[802,389],square:[786,462],shrine:[995,354],
  homes:[[640,402],[894,558],[653,581],[990,455],[568,550],[991,640],[674,303],[718,662]],
  barn:[563,465],book:[897,293],market:[996,549],mill:[380,419],tower:[1102,465],forge:[821,645],
  fields:[[240,536],[376,574],[202,632],[336,677]],wood:[446,252],ore:[262,338],hunt:[970,140],work:[240,535],
  gate:[1110,520],out:[1,0],exit:[1500,520],touch:[1225,520],
  walls:[[[1110,478],[1096,310],[962,238],[730,215],[610,260]],[[556,316],[494,397],[494,493]],[[494,567],[510,640],[713,736],[1000,717],[1110,622],[1110,562]]],
  hills:[[108,260,1.28],[259,236,1],[407,185,.65],[1464,292,.96],[1545,295,1.27],[1394,803,.92],[1511,813,1.4]],
  trees:[[116,378,85,76,19],[466,214,91,53,14],[639,159,61,42,7],[1072,164,92,38,12],[1498,380,119,80,25],[1388,676,104,80,14],[482,764,128,54,17],[1011,807,75,31,7]]},
 {name:'산비탈 광산촌',entrance:'서쪽 갱도 입구',hall:[674,379],square:[722,459],shrine:[979,305],
  homes:[[577,485],[839,356],[925,543],[689,572],[1031,472],[797,663],[637,684],[1105,395]],
  barn:[879,610],book:[958,413],market:[536,623],mill:[1376,618],tower:[432,523],forge:[510,408],
  fields:[[1085,618],[1214,580],[1174,698],[1308,678]],wood:[1224,277],ore:[307,512],hunt:[1040,130],work:[215,438],
  gate:[436,570],out:[-1,0],exit:[65,570],touch:[375,570],
  walls:[[[436,528],[444,383],[557,328]],[[610,283],[783,228],[994,217],[1076,251]],[[1135,303],[1188,405],[1065,534],[985,583]],[[930,663],[837,716],[573,730],[436,614]]],
  hills:[[58,353,1.46],[251,303,1.72],[418,256,1.27],[579,193,.84],[738,174,.75],[1479,306,1.45],[1334,354,.94],[1520,421,1.02],[142,816,1.27]],
  trees:[[1198,221,110,46,19],[1403,362,73,50,11],[939,151,88,38,9],[58,457,42,38,7],[439,756,61,38,10]]},
 {name:'목장과 장원',entrance:'남쪽 깃발문',hall:[786,395],square:[789,472],shrine:[786,594],
  homes:[[587,389],[995,389],[943,578],[631,574],[675,295],[894,295],[559,490],[1014,489]],
  barn:[1090,598],book:[799,243],market:[929,673],mill:[1390,473],tower:[706,714],forge:[598,677],
  fields:[[1222,403],[1172,487],[1307,564],[1244,650]],wood:[372,226],ore:[1340,298],hunt:[1090,150],work:[304,446],
  gate:[800,739],out:[0,1],exit:[800,874],touch:[800,742],
  walls:[[[754,739],[607,718],[492,652],[418,552],[404,485]],[[412,404],[470,307],[580,245],[680,206],[840,185],[956,203]],[[1024,237],[1106,296],[1155,392]],[[1131,468],[1147,583],[1075,661],[960,719],[846,739]]],
  hills:[[1319,222,.78],[1439,256,1.2],[1552,314,.95]],
  trees:[[347,177,103,33,11,.84],[116,682,75,31,6,.82],[1059,136,54,26,4,.77],[1466,708,50,24,5,.75]]},
 {name:'숲길 목책촌',entrance:'북쪽 숲길',hall:[986,469],square:[822,521],shrine:[460,496],
  homes:[[535,405],[713,590],[1142,505],[697,410],[1042,591],[575,546],[1220,399],[882,628]],
  barn:[386,405],book:[1076,355],market:[854,389],mill:[1181,747],tower:[735,331],forge:[1250,532],
  fields:[[749,723],[878,774],[959,700],[1056,772]],wood:[321,305],ore:[1365,581],hunt:[1060,180],work:[323,310],
  gate:[800,314],out:[0,-1],exit:[800,93],touch:[800,272],
  walls:[[[758,314],[555,328],[430,310]],[[365,344],[304,400],[336,501],[541,610],[718,657]],[[801,673],[1006,655],[1221,609],[1310,564]],[[1315,488],[1287,360],[1151,304],[1084,288]],[[1011,287],[844,314]]],
  hills:[[90,245,1.22],[242,195,.93],[400,201,.62],[1307,209,.78],[1498,278,1.3]],
  trees:[[94,418,100,160,34,1.44],[224,278,125,76,24,1.23],[485,205,115,64,26,1.23],[645,236,97,52,17,1.18],[958,198,104,65,24,1.3],[1250,265,68,45,10],[1449,389,149,125,37,1.33],[1501,657,109,117,29,1.45],[1347,756,97,72,20,1.3],[488,745,123,70,26,1.45],[236,675,112,119,33,1.39],[49,758,75,84,21,1.34]]},
 {name:'항구와 소금 창고',entrance:'서문',hall:[1100,469],square:[804,443],shrine:[672,321],
  homes:[[910,378],[815,541],[556,404],[999,550],[716,616],[857,301],[658,529],[483,322]],
  barn:[537,580],book:[1023,327],market:[923,490],mill:[279,381],tower:[437,412],forge:[827,655],
  fields:[[168,523],[302,551],[213,622],[356,665]],wood:[356,222],ore:[611,196],hunt:[820,130],work:[576,714],
  gate:[432,460],out:[-1,0],exit:[60,460],touch:[389,460],
  walls:[[[432,415],[409,326],[457,270]],[[514,242],[662,216],[818,227]],[[897,222],[1104,256],[1122,305]],[[1149,390],[1159,415],[1137,524],[1008,615],[836,721],[682,673]],[[610,638],[507,626],[432,506]]],
  hills:[[87,268,1.16],[203,203,.78],[479,170,.55]],
  trees:[[337,173,93,36,14],[96,353,74,53,11],[922,150,63,29,6,.84]]},
 {name:'수상 마을',entrance:'서쪽 나무다리',hall:[786,448],square:[790,498],shrine:[1199,437],
  homes:[[471,412],[909,501],[1125,554],[540,530],[869,367],[842,612],[1257,525],[738,344]],
  barn:[527,616],book:[1102,390],market:[719,562],mill:[340,648],tower:[391,460],forge:[489,307],
  fields:[[422,723],[534,776],[771,729],[887,772]],wood:[565,219],ore:[921,212],hunt:[730,180],work:[1243,669],
  gate:[384,500],out:[-1,0],exit:[76,500],touch:[252,500],
  walls:[[[384,460],[392,330],[467,254]],[[550,254],[594,255]],[[711,270],[781,273]],[[859,281],[957,291]],[[1090,308],[1143,313],[1306,373],[1335,509],[1263,596]],[[1193,615],[1082,633]],[[949,659],[802,666]],[[734,676],[696,679]],[[559,677],[508,673],[403,611],[384,542]]],
  hills:[[221,195,.86],[356,187,.63],[1453,251,.78]],
  trees:[[511,179,93,42,15,.96],[826,153,80,19,8,.88],[1408,318,92,54,11,.86]]},
 {name:'계단식 산성',entrance:'동쪽 돌문',hall:[938,315],square:[817,497],shrine:[542,397],
  homes:[[617,502],[1000,458],[757,633],[868,410],[565,616],[1125,427],[690,389],[1017,619]],
  barn:[924,624],book:[768,315],market:[1106,567],mill:[932,796],tower:[1195,447],forge:[457,568],
  fields:[[353,707],[494,761],[598,704],[743,770]],wood:[1212,245],ore:[296,495],hunt:[1310,450],work:[293,485],
  gate:[1212,506],out:[1,0],exit:[1540,506],touch:[1274,506],
  walls:[[[1212,462],[1212,357],[1101,357],[1101,213]],[[1021,157],[833,157],[833,208],[693,208],[693,311],[625,311]],[[548,311],[479,311],[479,433],[390,433]],[[390,506],[390,649],[521,649]],[[601,663],[1107,663],[1107,624],[1212,624],[1212,548]]],
  hills:[[87,306,1.4],[256,264,1.46],[415,261,1.02],[576,186,.76],[1158,198,.73],[1323,319,1.17],[1489,347,1.65],[1397,802,1.24],[1522,752,1.45]],
  trees:[[1219,195,89,34,11],[539,165,68,35,10,.87],[1376,366,59,44,10],[134,612,72,55,13]]}
];
function offset([x,y],a=0,b=0){return [x+a,y+b]}
function front(d,along,across=0){
 const [x,y]=d.out;
 return offset(d.gate,x*along-y*across,y*along+x*across);
}
function estate(){return estates[s.i]}
function site(k){return estate().sites[k]}
for(const [i,d] of estates.entries()){
 d.i=i;d.segments=[];
 for(const run of d.walls)for(let j=1;j<run.length;j++)d.segments.push([...run[j-1],...run[j]]);
 d.sites={barn:d.barn,book:d.book,market:d.market,mill:d.mill,tower:d.tower,forge:d.forge,
  fence:d.walls[0][0],wall:d.walls.at(-1).at(-1)};
 d.homes.forEach((p,j)=>d.sites['h'+(j+1)]=p);
}
const wetChannels=[[252,500,64],[638,460,32],[1009,502,37]];
function streamX(u,y){const t=(y-500)/100;
 if(u===252)return u+48*Math.sin(t*1.6)-Math.max(0,t)*20+10*Math.sin(t*3);
 return u+13*Math.sin(t*2.2)+8*Math.sin(t*3.4)+(y<250?(250-y)*(u===638?-.68:.56):0)}
function coastline(y){return 1207+65*Math.cos((y-406)/116)-Math.max(0,y-506)*.73+19*Math.sin(y/30)+7*Math.sin(y/12)}
function waterAt(i,x,y){
 if(i===0)return Math.abs(x-1235)<60&&Math.abs(y-520)>19;
 if(i===4)return x>coastline(y)-5;
 if(i===5)return wetChannels.some(([u,v,w])=>Math.abs(x-streamX(u,y))<w+4&&Math.abs(v-y)>18);
 return false;
}
// Reuse a coarse walkability grid for every resident in an estate. The fields,
// gates, water and bridge spans use the same ground coordinates as the drawing.
// A footprint covers the foundation plus walking clearance. Roofs project
// upwards in screen space and occlude people who pass behind them.
function saltYard(d){return d.level>=4||d.yardLevel===4?[565,808]:[581,689]}
function saltCasks(d){return [[-91,47],[-62,52],[-35,56],[39,55],[67,59],[93,67],[-73,22]].map(q=>offset(saltYard(d),...q))}
function packingSalt(p){return !p.mission&&!p.rescue&&p.outwork?.kind==='salt'&&p.phase===3}
function foundations(d){
 const blocks=[];
 const put=([x,y],w,h,front=8)=>blocks.push([x-w,y-h,x+w,y+front]);
 put(d.hall,[93,124,82,103,53,82,99][d.i],54,10);
 if(d.i===4)put(offset(d.hall,-56,0),39,32);
 if(d.i===4){put(saltYard(d),57,50,10);for(const b of saltCasks(d))put(b,22,33,8)}
 put(d.shrine,45,37);
 if(innSiteUsed(d))put(innLots[d.i],52,45,9);
 for(const [k,p] of Object.entries(d.sites)){
  if(k==='wall'||k==='fence')continue;
  if(k[0]==='h')put(p,d.i===3?54:46,d.i===5?44:35,d.i===6?15:8);
  else if(k==='tower'||k==='mill')put(p,30,31);
  else put(p,k==='barn'&&d.i===3?61:50,39)
 }
 return blocks
}
function navigatorFor(d,cart=false){
 const barriers=d.segments.concat(penFence(d));
 const cols=161,N=cols*91,free=new Uint8Array(N),cache=new Map(),blocks=foundations(d);
 const point=k=>[k%cols*10,Math.floor(k/cols)*10];
 for(let n=0;n<N;n++){
  const [x,y]=point(n);
  if(x<30||x>1570||y<70||y>880||waterAt(d.i,x,y)||moatAt(d,x,y)||roadRock(d,x,y)||cart&&cartRock(d,x,y))continue;
  if(d.i===5&&[[-3,3],[3,3],[-3,-3],[3,-3]].some(([u,v])=>waterAt(d.i,x+u,y+v)))continue;
  if(blocks.some(([a,b,u,v])=>x>=a&&x<=u&&y>=b&&y<=v))continue;
  if(barriers.some(([a,b,u,v])=>{
   const dx=u-a,dy=v-b,t=limit(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
   return (x-a-t*dx)**2+(y-b-t*dy)**2<13**2;
  }))continue;
  free[n]=1
 }
 const steps=[1,-1,cols,-cols,cols+1,cols-1,1-cols,-1-cols];
 const edges=new Uint16Array(N*8),degree=new Uint8Array(N);
 for(let k=0;k<N;k++)if(free[k])for(const a of steps){
  if(!free[k+a])continue;
  if(Math.abs(a)!==1&&Math.abs(a)!==cols&&(!free[k+Math.sign(a)*cols]||!free[k+a-Math.sign(a)*cols]))continue;
  // A bend can cross the last two pixels before a bridge even if both
  // grid nodes are dry. Test the link itself at the three tidal crossings.
  if(d.i===5){
   const x=k%cols*10,y=Math.floor(k/cols)*10;
   if(wetChannels.some(([u,v])=>Math.abs(y-v)<=30&&Math.abs(x-u)<126)){
    const [endX,endY]=point(k+a);
    let dry=true;
    for(let j=1;j<20;j++)if(waterAt(5,x+(endX-x)*j/20,y+(endY-y)*j/20)){dry=false;break}
    if(!dry)continue
   }
  }
  edges[8*k+degree[k]++]=k+a
 }
 const cells=new Uint16Array(N);
 function flood(origin){
  const via=new Uint16Array(N);via[origin]=origin;cells[0]=origin;
  let end=1;
  for(let i=0;i<end;i++){
   const p=cells[i];
   for(let j=0;j<degree[p];j++){
    const k=edges[8*p+j];if(via[k])continue;
    via[k]=p;cells[end++]=k
   }
  }
  return via
 }
 function snap([x,y]){
  const X=limit(Math.round(x/10),0,160),Y=limit(Math.round(y/10),0,90);
  if(free[Y*cols+X])return Y*cols+X;
  let best=Infinity,index=0;
  for(let r=1;r<=160;r++){
   for(let b=Math.max(0,Y-r);b<=Math.min(90,Y+r);b++)for(let a=Math.max(0,X-r);a<=Math.min(160,X+r);a++){
    const j=b*cols+a;
    if(!free[j]||Math.max(Math.abs(a-X),Math.abs(b-Y))!==r)continue;
    const delta=(a*10-x)**2+(b*10-y)**2;
    if(delta<best){best=delta;index=j}
   }
   if(index&&best<((r+.5)*10)**2)return index;
  }
  throw Error('No accessible land at '+[d.name,x,y])
 }
 const reached=flood(snap(d.square));
 for(let k=0;k<N;k++)if(!reached[k])free[k]=0;
 function pathFrom(a,b){
  const end=snap(b);let k=snap(a);
  if(!cache.has(end)){
   if(cache.size>=60)cache.delete(cache.keys().next().value);
   cache.set(end,flood(end))
  }
  const via=cache.get(end),out=[];
  const start=point(k);
  if(dist(start,a)>1)out.push(start);
  // Prefer a straight run among equal-length paths, never cut a corner.
  let step;
  while(k!==end){
   if(!via[k])throw Error('Disconnected path in '+d.name);
   if(step!==undefined&&via[k]-k!==step)out.push(point(k));
   step=via[k]-k;k=via[k]
  }
  out.push(point(end));return out
 }
 // Build one reverse search for the whole alarm, independent of the camera.
 // Danger masks never enter the normal road cache. Block diagonal shortcuts.
 function refugeRoutes(targets,hazards){
  const risk=new Uint16Array(N),via=new Uint16Array(N),owner=new Uint8Array(N);
  for(const [x,y,r] of hazards){
   for(let j=Math.max(0,Math.floor((y-r)/10));j<=Math.min(90,Math.ceil((y+r)/10));j++)
   for(let i=Math.max(0,Math.floor((x-r)/10));i<=Math.min(160,Math.ceil((x+r)/10));i++){
    const n=j*cols+i,h=r*r-(x-i*10)**2-(y-j*10)**2;
    if(h>0)risk[n]=Math.max(risk[n],Math.ceil(h))
   }
  }
  let end=0;
  for(const [j,target] of targets.entries()){
   const n=snap(target);if(risk[n])continue;
   via[n]=n;owner[n]=j;cells[end++]=n
  }
  for(let i=0;i<end;i++){
   const n=cells[i];
   for(let j=0;j<degree[n];j++){
    const k=edges[n*8+j],delta=k-n;
    if(via[k]||risk[k])continue;
    if(Math.abs(delta)!==1&&Math.abs(delta)!==cols){
     const step=Math.sign(delta)*cols;if(risk[n+step]||risk[k-step])continue
    }
    via[k]=n;owner[k]=owner[n];cells[end++]=k
   }
  }
  return pos=>{
   let n=snap(pos),out=[],step;
   if(dist(pos,point(n))>1)out.push(point(n));
   // Someone already caught inside the perimeter runs out along decreasing
   // danger. If the exit is cut off, never revert to the civilian shortest path.
   while(risk[n]){
    let best=n;
    for(let j=0;j<degree[n];j++){
     const k=edges[n*8+j];
     if(risk[k]<risk[best]||risk[k]===0&&via[k])best=k
    }
    if(best===n)break;
    n=best;out.push(point(n))
   }
   if(!via[n])return {out,index:-1};
   while(via[n]!==n){
    if(step!==undefined&&step!==via[n]-n)out.push(point(n));
    step=via[n]-n;n=via[n]
   }
   out.push(point(n));return {out,index:owner[n]}
  }
 }
 return {snap:p=>point(snap(p)),pathFrom,refugeRoutes}
}
function paths(d){syncInnLot(d);return d.nav||(d.nav=navigatorFor(d))}
function restoreEstates(){
 if(world.estates===1)return;
 for(const v of world.v){
  const d=estates[v.i];
  if(v.build)[v.build.x,v.build.y]=d.sites[v.build.key];
  // Preserve jobs, cargo, timers and wars. Re-home only coordinates from the old plan.
  for(const p of v.people){
   p.home=v.i;
   const work=[d.fields[p.id%4],d.wood,d.ore,d.hunt,v.build?d.sites[v.build.key]:d.square,
    d.market,d.book,d.shrine,front(d,-25),d.homes[p.id%3],d.square,d.square,d.barn,d.exit,d.work][p.job]||d.square;
   const target=p.mission?d.exit:p.phase===2?(v.b.barn?d.barn:d.square):work;
   const dest=paths(d).snap(offset(target,(p.id%3-1)*16,p.mission?0:18));
   const from=p.phase===1||p.station?dest:paths(d).snap(offset(d.square,p.id%7*21-63,Math.floor(p.id/7)*14));
   [p.x,p.y]=from;walkTo(p,dest);
  }
 }
 world.estates=1;
}
