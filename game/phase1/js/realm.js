const items=['밀','철','말','목재','소금','약초','석재','가죽'],places=['강변 곡창','철광산','말 목장','왕실림','하구 무역항','습지 약초밭','석회암 채석장'];

const routes=[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1]];
const stockKeys=['food',null,null,'wood',null,null,'stone','hides'];
let world,chosen=0;
const V=i=>world.v[i],clock=()=>V(0).t,stock=(v,g)=>stockKeys[g]?v[stockKeys[g]]:v.stores[g],count=v=>v.people.length;
function change(v,g,q){if(stockKeys[g])v[stockKeys[g]]+=q;else v.stores[g]+=q}
function chance(){world.seed=(world.seed*1664525+1013904223)>>>0;return world.seed/4294967296}
function atVillage(i,f){const old=s;s=V(i);try{return f()}finally{s=old}}
function broadcast(text,kind,a,b){
 world.news.unshift({t:clock(),text,kind,a,b});world.news.length=Math.min(140,world.news.length);
 for(let i of new Set([a,b]))if(V(i))atVillage(i,()=>add(text,kind))
}
function createWorld(seed=9243){
 chosen=0;
 world={version:4,marches:1,estates:1,seed,v:[],roads:routes.map(([a,b],id)=>({a,b,id,trust:0,last:-100,ally:false,trip:null,war:null})),
   news:[],trades:0,fights:0,pacts:0,nextSale:4,lastId:0,pending:[],bonds:[]};
 const initial=startPolitics(seed);
 for(let i=0;i<7;i++){
   start(Math.floor(chance()*1e9)+1,i,Math.round(initial.villages[i].living.cap));

   s.log.at(-1).text=places[i]+'에 열 사람이 정착했다.';
   s.food=[59,32,39,38,35,42,31][i];s.gold+=i===4?12:0;
   Object.assign(s,{i,stores:Array(8).fill(0),exported:0,imported:0,raids:0,raidAt:1e12,risk:0});
   if(i)change(s,i,[0,5,4,20,7,6,18][i]);
   world.v.push(s);
 }
 s=V(0);
 applyClimate();readEvents();polityInit();setWatch();
 for(let i of [0,8,10]){let r=world.roads[i];dispatch(r,r.a,r.b,r.a)}
}
const involved=(r,i)=>r.a===i||r.b===i,partner=(r,i)=>r.a===i?r.b:r.a;
const conflict=i=>world.roads.find(r=>r.war&&involved(r.war,i));
const allies=i=>world.bonds.filter(r=>involved(r,i)).map(r=>partner(r,i));
const price=[3,4,4,3,3,3,3,2],bundle=[7,2,2,6,3,3,6,3];
const freePeople=v=>v.people.filter(p=>p.child<=v.t&&!p.mission&&!p.rescue&&![7,10].includes(p.job)).sort((a,b)=>Number(!!postOf(a))-Number(!!postOf(b)));
function surplus(v,g){
 let keep=g===0?Math.ceil(count(v)*(activeLaw(v,"bread")?2.4:1.85)):g===3||g===6?4:g===7?1:0;
 if(g===3||g===6)keep+=constructionNeed(v)[g===3?0:1];
 return stock(v,g)-keep>=bundle[g]
}
function demand(v,g){
 let q=stock(v,g),n=count(v);
 if(!g)return q<1.5*n?15:q<n*2.8?8:q<n*4?3:0;
 if((g===3||g===6)&&missingMaterial(v,g))return 32;
 if(g===3||g===6)return q<8?8:q<24?4:q<38?1:0;
 if(g===7)return q<2&&working(v,'market')?3:0;
 return Math.max(0,([0,6,5,0,7,6][g])-q*1.55+(conflict(v.i)&&g<3?3:0))
}
function send(v,p,kind,id){
 p.mission=kind;p.job=kind==='army'?13:5;p.phase=0;p.station=false;p.route=id;p.dir=estates[v.i].out[0]||1;walkTo(p,estates[v.i].exit)
}
function release(v,kind,id){
 for(let p of v.people.filter(p=>p.mission===kind&&p.route===id)){
 p.mission='';p.phase=2;p.station=false;p.dir=-estates[v.i].out[0]||1;p.job=9;walkTo(p,offset(estates[v.i].market,0,20))
 }
}
function dispatch(r,a,b,g){
 const u=V(a),v=V(b),fee=price[g]-(r.ally?1:0),p=freePeople(u).find(p=>p.job===9)||freePeople(u)[0];
 if(!p||blocked(r)||r.trip||!surplus(u,g)||v.gold<fee+2)return false;
 let n=bundle[g];change(u,g,-n);v.gold-=fee;
 let duration=(working(u,'market')?13:17)+(r.id>5?2:0)-(activeLaw(u,"fair")?3:0)-(a===4&&g===4?2:0);
 r.trip={a,b,g,n,fee,at:clock(),end:clock()+duration,worker:p.id};send(u,p,'cart',r.id);
 return true
}
function arrive(r){
 let {a,b,g,n,fee}=r.trip,u=V(a),v=V(b);
 const proceeds=fee+Number(activeLaw(u,'fair'));
 u.gold+=proceeds;u.sold+=proceeds;u.exported++;v.imported++;v.source=a;change(v,g,n);
 release(u,'cart',r.id);
 r.trip=null;r.last=clock();world.trades++;
 broadcast(villages[a]+' → '+villages[b]+' · '+items[g]+' '+n+' / 금화 '+proceeds,'교역',a,b);
}
function exchange(){
 const choices=[];
 for(let r of world.roads){
 if(blocked(r)||r.trip||clock()-r.last<8)continue;
 for(let a of [r.a,r.b]){
 let b=partner(r,a),u=V(a),v=V(b);
 if(u.raid||v.raid||u.people.filter(p=>p.mission==='cart').length>=(working(u,'market')?2:1))continue;
 const orders=[3,6].filter(g=>missingMaterial(v,g)>0);
 for(let g of new Set([a,0,7,...orders])){
 if((g===3||g===6)&&world.roads.some(o=>o.trip?.b===b&&o.trip.g===g))continue;
 if(g===7&&!working(u,'market')||!surplus(u,g)||v.gold<price[g]+2||!demand(v,g))continue;
 let score=demand(v,g)+(g===a?3:0)+r.trust*.28+(clock()-r.last>40?2:0)+chance()*5;
 choices.push({r,a,b,g,score})
 }
 }}
 for(let o of choices.sort((a,b)=>b.score-a.score))if(dispatch(o.r,o.a,o.b,o.g))break
}
// A single road holds the expedition. z.roads reserves the entire itinerary.
function march(event,war){
 if(event.plan?.battle===false)return false;
 const plan=event.plan||null;
 const {route,roads,target:b,goal}=event,a=route[0],r=world.roads[roads[0]];
 const u=V(a),v=V(b),troops=freePeople(u).slice(0,Math.min(nArmy(u),u.food,count(u)-2));
 if(troops.length<2)return false;
 let size=drillBonus(u)+Number(!!reportAt(a,b))+troops.length+2+Math.floor(chance()*4)+(working(u,'forge')?2:0);
 const kit=outfit(u,v,plan,stock(u,2)>0,stock(u,1)>0);
 const siege=['stone','ram'].includes(kit.engine);
 size+=kit.attack+(kit.engine==='stone'?2:kit.engine==='ram'?1:0);
 for(let [g,n] of [[1,2],[2,2]])if(stock(u,g)>0){size+=n;change(u,g,-1)}
 let support=war.dl.map(id=>st.lords[id].seat).find(i=>i!==a&&i!==b&&!conflict(i)&&V(i).food>count(V(i))+3);
 if(support!==undefined)V(support).food-=3;
 let iron=stock(v,1)>0?2:0;if(iron)change(v,1,-1);
 u.food-=troops.length;u.raids++;for(let p of troops)send(u,p,'army',r.id);
 const {reach,arrive,end}=campaignTime(event,war);
 size=Math.max(1,size+(plan?.att||0));
 r.war={id:war.id,route,roads,a,b,goal,size,siege,at:clock(),reach,arrive,end,plan,
   support:support??-1,extra:kit.guard+iron+Number(!!reportAt(b,a))+(support!==undefined?2:0),reason:tactics[plan?.a]||warGoals[goal]||'원정',n:troops.length};
 const z=r.war;
 z.field=expedition(z,kit,(war.start+12)*8);
 z.end=z.field.end;
 v.risk=1;v.raidAt=arrive;
 if(support!==undefined)atVillage(support,()=>add(villages[b]+' 수비대에 군량 3을 보냈다.','지원'))
 return true
}
function nArmy(v){return Math.min(8,Math.max(3,Math.floor(count(v)*.29)+Number(activeLaw(v,"levy"))))}
function clash(r){
 let z=r.war;
 atVillage(z.b,()=>{s.raid={at:clock(),end:z.end,size:z.size,extra:z.extra,from:z.a,plan:z.plan};for(let p of freePeople(s).slice(0,8))assign(p)});
 const text=battlePlace(z)+(z.support>=0?' '+villages[z.support]+'에서 지원군이 왔다.':'');
 broadcast(villages[z.b]+' · '+text,'전투',z.a,z.b);
 if(darkAt(clock()))nightRecord(V(z.b),'밤의 전투',text,estates[z.b].gate);
}
function finish(r){
 if(!r.war||r.war.plan?.battle===false)return;
 let z=r.war,{a,b}=z,u=V(a),v=V(b),power=atVillage(b,defense),held=power>=z.size;
 const result=SIM.resolve(st,z.id,{win:held?'defender':'attacker'});
 if(!result.ok){recall(r);return}
 let winner=held?v:u,loser=held?u:v;
 let gold=Math.min(loser.gold,held?3:7),grain=Math.min(loser.food,held?0:Math.floor(count(v)*.85));
 loser.gold-=gold;winner.gold+=gold;loser.food-=grain;winner.food+=grain;
 loser.order=Math.max(0,loser.order-12);winner.order=Math.min(100,winner.order+6);
 if(held)v.def++;
 for(const p of winner.people)if(held?p.job===8:p.mission==='army'){
  p.renown=Math.min(40,p.renown+8);p.coins+=2;noteLife(p,held?'마을을 지켜 믿음을 얻었다.':'원정에서 공을 세웠다.',winner.t)
 }
 for(const side of [u,v])side.council.drill=Math.max(0,side.council.drill-(side===loser?3:1));
 z.held=held;z.resolved=true;recall(r);world.fights++;
 broadcast(villages[winner.i]+(held?' 방어 성공':' 승전')+' · 금화 '+gold+(grain?'과 식량 '+grain:'')+' 획득','전투',a,b);
 readEvents(); // includes the peace treaty generated by resolve, exactly once
}
function recall(r){
 const {a,b}=r.war,v=V(b);
 v.raid=null;v.risk=0;v.raidAt=1e12;
 release(V(a),'army',r.id);r.war=null;
}
function worldTick(){
 for(let i=0;i<7;i++){s=V(i);tick()}
 s=V(chosen);
 for(const r of world.roads){
   if(r.trip&&clock()>=r.trip.end)arrive(r);
   if(r.war)pressure(r.war);
   if(r.war&&clock()>=r.war.arrive&&!V(r.war.b).raid)clash(r);
   if(r.war&&clock()>=r.war.end)finish(r);
 }
 if(Math.round(clock()*10)%80===0){for(const v of world.v)moveOn(v);advanceMonth()}
 if(world.pending.length)dispatchPending();
 nightEvent();incidentTick();
 for(const v of world.v)if(v.gap)mendBreach(v);
 if(!curfew(clock())&&clock()>=world.nextSale){exchange();world.nextSale=clock()+5}
}
