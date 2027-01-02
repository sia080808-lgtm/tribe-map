// One saved timeline drives the campaign, estate view and continuous battlefield.
const companies=[
 ['긴 창','누비옷','창을 세워 기병을 막아요.','pike'],
 ['전투 망치','쇠사슬 갑옷','무거운 망치로 문을 두드려요.','hammer'],
 ['기병창','가슴 갑옷','말을 타고 들판을 달려요.','horse'],
 ['긴 활','숲 망토','멀리서 화살을 쏴요.','bow'],
 ['석궁','쇠미늘 갑옷','방패 뒤에서 석궁을 쏴요.','cross'],
 ['짧은 활','가죽옷','밤에 빠르게 치고 빠져요.','short'],
 ['넓은 도끼','판금 갑옷','두꺼운 갑옷을 입고 성을 지켜요.','axe']
];
const engines={stone:'투석기',ram:'공성추',foot:'보병',light:'기습대'};
function outfit(u,v,plan,hasHorse,hasIron){
 const wall=v.gap||plan?.walls===0?0:v.b.wall?2:v.b.fence?1:0;
 const warhorse=hasHorse;
 const heavy=working(u,'forge')||hasIron;
 const assault=wall&&!['night','ruse'].includes(plan?.a);
 let engine='foot',price=[0,0,0];
 if(assault&&u.wood>=8&&u.stone>=4&&u.gold>=6&&(working(u,'forge')||u.lore>=36||working(u,'mill'))){
  engine='stone';price=[8,4,6]
 }else if(assault&&u.wood>=4&&u.gold>=2){
  engine='ram';price=[4,0,2]
 }else if(plan?.a==='night'||plan?.a==='ruse'||wall&&u.gold<3)engine='light';
 u.wood-=price[0];u.stone-=price[1];u.gold-=price[2];
 const attack=[v.i===2,wall>0,warhorse&&!wall,plan?.a==='feint',!!wall,engine==='light',!!wall][u.i]?2:0;
 const guard=[warhorse,!!v.b.forge,!wall,!!wall,!!wall,plan?.a==='night',!!wall][v.i]?2:0;
 return {wall,engine,price,warhorse,heavy,attack,guard:guard+Math.max(0,fortLevel(v)-3)}
}
function expedition(z,kit,deadline){
 const start=Math.max(z.at,z.reach-6);
 const camp=!!kit.wall&&kit.engine!=='light'&&deadline-start>=47;
 const end=Math.min(deadline,Math.max(z.arrive+21,start+(camp?79:33)));
 const duration=end-start,advance=Math.max(start+9,end-(camp?18:Math.min(16,duration*.48)));
 // A brief sortie is sent out only if there is time before the main charge.
 const dark=start+12+(26-dayTime(start+12)+dayLength)%dayLength;
 const sortie=camp&&dark+9<advance-1?dark:0;
 const strikes=[];
 if(kit.engine==='stone'||kit.engine==='ram'){
  const n=kit.engine==='stone'?4:5;
  for(let j=0;j<n;j++)strikes.push(kit.engine==='stone'?start+duration*(camp?.35:.27)+j*(duration*(camp?.36:.34)/(n-1)):Math.max(start+7,end-22)+1.65*j)
 }
 // Extra courses delay the breach without scheduling impacts after the deadline.
 const rings=Math.max(0,fortLevel(V(z.b))-3);
 if(rings&&strikes.length){
  const slack=Math.max(0,end-10-strikes.at(-1));
  for(let i=0;i<strikes.length;i++)strikes[i]+=Math.min(slack,rings*2)*i/(strikes.length-1)
 }
 return {...kit,start,end,camp,advance,sortie,strikes,hits:0,breach:0,supplied:false}
}
function pressure(z){
 const f=z.field;
 if(!f)return;
 const t=clock(),v=V(z.b),u=V(z.a);
 if(f.camp&&!f.supplied&&t>=f.start+31){
  f.supplied=true;
  const need=Math.ceil(z.n/2),sent=Math.min(u.food,need);
  u.food-=sent;f.short=need-sent;
  z.size=Math.max(1,z.size-f.short);
  if(v.raid)v.raid.size=z.size
 }
 if(!z.inner&&f.sortie&&!f.sallied&&t>=f.sortie+4.5){
  f.sallied=true;
  f.repulsed=v.council.drill+watchStrength(v)>u.council.drill+3;
  if(f.repulsed)z.size=Math.max(1,z.size-2);
  else z.extra-=1;
  if(v.raid)Object.assign(v.raid,{size:z.size,extra:z.extra})
 }
 // A palisade can give way before all of the planned strikes are used.
 // Also cancel unspent rounds when resuming an older, already breached save.
 if(f.breach||v.gap){
  if(f.strikes.length>f.hits)f.strikes.length=f.hits;
  return
 }
 while(f.hits<f.strikes.length&&t+.00001>=f.strikes[f.hits]){
  f.hits++;
  const n=f.engine==='stone'?f.wall===2?4:2:f.wall===2?5:3;
  if(!f.breach&&f.hits>=n){
   f.breach=t;f.strikes.length=f.hits;
   if(!v.gap)v.gap={key:f.wall===2?'wall':'fence',burnt:f.wall===2,at:t,work:0};
   broadcast(villages[z.b]+(f.engine==='stone'?' 성벽이 무너졌다.':' 성문이 부서졌다.'),'전투',z.a,z.b)
  }
 }
}
function mendBreach(v){
 const f=v.gap;
 if(!f)return;
 let p=kin(v,f.builder);
 if(v.raid||sealed(v)||conflict(v.i)||curfew(v.t)||ruins.has(v)){
  if(p){releaseCrew(v,p);delete f.builder}
  return
 }
 if(!payForRepair(v,f))return;
 if(!p){
  const d=estates[v.i];
  f.door=paths(d).snap(front(d,-22,20));
  p=crew(v,f.door,'성문 자재 운반');if(!p)return;
  f.builder=p.uid;f.began=v.t;f.route=footway(d,[p.x,p.y],f.door);
  f.ready=v.t+Math.max(.7,f.route.total/111)
 }
 setFoot(p,tread(f.route,(v.t-f.began)/(f.ready-f.began)));
 if(v.t<f.ready)return;
 p.rescue='성문 수리';f.work+=.1/(f.burnt?30:15);
 if(f.work>1-1e-8)f.work=1;
 if(f.work>=1){
  releaseCrew(v,p);delete v.gap;
  atVillage(v.i,()=>add('성 입구를 고쳐 다시 지킬 수 있어요.','건축'))
 }
}
// A disguised visitor uses a real road. A climber crosses one solid wall
// segment at a reachable point, never a gap, building, or the main gate.
function secretWay(z,d,nav,start){
 const v=V(z.b),goal=offset(d.hall,0,38);
 if((v.b.wall||v.b.fence)&&!v.gap&&(z.id+z.b)%2){
  const side=d.i%2?1:-1;
  for(const sign of [side,-side])for(const seg of d.segments){
   const [x,y,u,w]=seg;
   for(const q of [.4,.6,.25,.75]){
    const pt=[x+(u-x)*q,y+(w-y)*q],dx=pt[0]-d.gate[0],dy=pt[1]-d.gate[1];
    if((dy*d.out[0]-dx*d.out[1])*sign<61||dist(pt,d.gate)>153)continue;
    const a=nav.snap(offset(pt,24*d.out[0],24*d.out[1])),b=nav.snap(offset(pt,-24*d.out[0],-24*d.out[1]));
    const dp=p=>(p[0]-pt[0])*d.out[0]+(p[1]-pt[1])*d.out[1];
    if(dp(a)<13||dp(b)>-13||dist(a,pt)>38||dist(b,pt)>38)continue;
    const first=[start,...nav.pathFrom(start,a)];
    if(first.some(p=>dp(p)<-12)||dist(first.at(-1),a)>3)continue;
    z.entry='climb';z.crest=pt;z.height=v.b.wall?44:23;z.step=first.length-1;
    return [...first,pt,b,...nav.pathFrom(b,goal)]
   }
  }
 }
 z.entry='cloak';
 const approach=[start,...nav.pathFrom(start,d.gate)];
 z.step=approach.length-1;
 return [...approach,...nav.pathFrom(approach.at(-1),goal)]
}
