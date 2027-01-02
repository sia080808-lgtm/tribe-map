const items=['밀','철','말','목재','소금','약초','석재','가죽'],places=['강변 곡창','철광산','말 목장','왕실림','하구 무역항','습지 약초밭','석회암 채석장'];

const routes=[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1]];
const stockKeys=['food',null,null,'wood',null,null,'stone','hides'];
let world,chosen=0;
const V=i=>world.v[i],clock=()=>V(0).t,stock=(v,g)=>stockKeys[g]?v[stockKeys[g]]:v.stores[g],count=v=>v.people.length;
function change(v,g,q){if(stockKeys[g])v[stockKeys[g]]+=q;else v.stores[g]+=q;if(g===2)readyHerd(v)}
function chance(){world.seed=(world.seed*1664525+1013904223)>>>0;return world.seed/4294967296}
function atVillage(i,f){const old=s;s=V(i);try{return f()}finally{s=old}}
function broadcast(text,kind,a,b){
 world.news.unshift({t:clock(),text,kind,a,b});world.news.length=Math.min(140,world.news.length);
 for(let i of new Set([a,b]))if(V(i))atVillage(i,()=>add(text,kind))
}
function createWorld(seed=9243){
 resetFortPlans();
 chosen=0;
 world={works56:1,abilitySeed:seed,rosters38:true,version:4,clearings:1,topography:2,marches:1,estates:1,seed,v:[],roads:routes.map(([a,b],id)=>({a,b,id,trust:0,last:-100,ally:false,trip:null,war:null})),
   news:[],trades:0,fights:0,pacts:0,nextSale:4,lastId:0,pending:[],bonds:[]};
 const initial=startPolitics(seed);
 for(let i=0;i<7;i++){
   start(Math.floor(chance()*1e9)+1,i,Math.round(initial.villages[i].living.cap));

   s.log.at(-1).text=places[i]+'에 열 사람이 정착했다.';
   s.food=[59,32,39,38,35,42,31][i];s.gold+=i===4?12:0;
   Object.assign(s,{i,stores:Array(8).fill(0),exported:0,imported:0,raids:0,raidAt:1e12,risk:0});
   if(i)change(s,i,[0,5,4,20,7,6,18][i]);
   readyHerd(s);prepareWater(s);foundChurch(s);world.v.push(s);
 }
 s=V(0);
 applyClimate();readEvents();polityInit();setWatch();
 for(let i of [0,8,10]){let r=world.roads[i];dispatch(r,r.a,r.b,r.a)}
 for(const v of world.v)assignCivic(v);
 beginFaith45()
}
const involved=(r,i)=>r.a===i||r.b===i,partner=(r,i)=>r.a===i?r.b:r.a;
const conflict=i=>world.roads.find(r=>r.war&&involved(r.war,i));
const allies=i=>world.bonds.filter(r=>involved(r,i)).map(r=>partner(r,i));
const price=[3,4,4,3,3,3,3,2],bundle=[7,2,2,6,3,3,6,3];
const freePeople=v=>v.people.filter(p=>p.child<=v.t&&!limitedWork(p)&&!p.mission&&!p.rescue&&![7,10].includes(p.job)).sort((a,b)=>Number(!!postOf(a))-Number(!!postOf(b)));
function surplus(v,g){
 if(g===2)return freeHerd(v).length>=bundle[g]+(v.i===2?2:0);
 let keep=g===0?Math.ceil(count(v)*(activeLaw(v,"bread")?2.4:1.85)):g===3||g===6?4:g===7?1:0;
 if(g===3||g===6)keep+=constructionNeed(v)[g===3?0:1];
 if(v.t>=192&&(g===3||g===6)&&v.goal&&!v.b[v.goal])keep=Math.max(keep,buildings[v.goal][g===3?3:4]);
 if(v.t>=192&&g===0)keep=Math.max(keep,Math.ceil(count(v)*2.6));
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
 cancelTask(v,p);p.mission=kind;p.job=kind==='army'?13:5;p.phase=0;p.station=false;p.route=id;p.dir=estates[v.i].out[0]||1;walkTo(p,estates[v.i].exit)
}
function release(v,kind,id){
 if(kind==='cart'){const h=v.stud?.adults.find(h=>h.id===world.roads[id].trip?.horse);if(h)unbridle(h)}
 for(let p of v.people.filter(p=>p.mission===kind&&p.route===id)){
 p.mission='';p.phase=2;p.station=false;p.dir=-estates[v.i].out[0]||1;p.job=9;if(sealed(v))startFlight(p,v.t);else walkTo(p,offset(estates[v.i].market,0,20))
 }
}
function dispatch(r,a,b,g){
 const u=V(a),v=V(b),fee=price[g]-(r.ally?1:0),pool=freePeople(u);
 const regular=v.wards54?.stage?.market>=2&&pool.find(q=>q.custom55?.[b]&&!postOf(q)&&!q.outwork);
 const p=regular||pool.find(p=>p.job===9)||pool[0];
 if(!p||sealed(u)||sealed(v)||blocked(r)||r.trip||!surplus(u,g)||v.gold<fee+2)return false;
 const pass=relay57(u,b,g),toll=Number(!!pass&&!r.ally&&!activeLaw(u,'fair'));
 const escort=guildWatch57(u).find(q=>q!==p&&!q.errand&&!q.outwork&&!q.flight);
 let n=bundle[g],herd=g===2?freeHerd(u).slice(-n).map(h=>takeHorse(u,h)):null;if(!herd)change(u,g,-n);v.gold-=fee;
 let duration=(working(u,'market')?13:17)+(r.id>5?2:0)-(activeLaw(u,"fair")?3:0)-(a===4&&g===4?2:0);
 const horse=freeHerd(u).length?reserveHorse(u,'trade',Infinity):null;
 if(horse)duration-=3;
 if(pass){v.gold-=toll;delete u.guild57.relay[g]}
 if(escort){duration-=2;u.guild57.convoys++;send(u,escort,'escort57',r.id)}
 r.trip={a,b,g,n,fee,herd,horse,via:pass?.from,passUntil:pass?.until,toll,escort:escort?.uid,at:clock(),end:clock()+duration,worker:p.id};send(u,p,'cart',r.id);
 return true
}
function arrive(r){
 let {a,b,g,n,fee}=r.trip,u=V(a),v=V(b);
 const proceeds=fee+Number(activeLaw(u,'fair'));
 if(clock()>=192){borough(u).traffic++;borough(v).traffic++}
 u.gold+=proceeds;u.sold+=proceeds;u.exported++;v.imported++;v.source=a;
 if(r.trip.herd)r.trip.herd.forEach(h=>stableHorse(v,h));else change(v,g,n);
 trainCraft(u.people.find(p=>p.id===r.trip.worker),11,4,u.t);
 carry46(u,v,u.people.find(p=>p.id===r.trip.worker));
 countFair55(u);countFair55(v);
 if(!visitFair55(r))offerBed(r);
 guildArrival57(r);
 if(r.trip.escort)release(u,'escort57',r.id);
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
 if(sealed(u)||sealed(v)||u.raid||v.raid||u.people.filter(p=>p.mission==='cart').length>=(working(u,'market')?2:1))continue;
 const orders=[3,6].filter(g=>missingMaterial(v,g)>0);
 const relay=u.guild57?Object.keys(u.guild57.relay).map(Number).filter(k=>relay57(u,b,k)):[];
 for(let g of new Set([a,0,7,...orders,...relay])){
 if(shunned57(v)&&g!==0&&!orders.includes(g))continue;
 if((g===3||g===6)&&world.roads.some(o=>o.trip?.b===b&&o.trip.g===g))continue;
 if(g===7&&!working(u,'market')||!surplus(u,g)||v.gold<price[g]+2||!demand(v,g))continue;
 let score=demand(v,g)+(g===a?3:0)+r.trust*.28+(clock()-r.last>40?2:0)+chance()*5;
 if(relay.includes(g))score+=4;
 if(v.guild57?.traffic&&fairSafe55(v))score+=1+Number(pubStage(v)>=4);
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
 const u=V(a),v=V(b),troops=freePeople(u).filter(p=>canEnlist(u,p)).slice(0,Math.min(nArmy(u),u.food,count(u)-2));
 if(troops.length<2)return false;
 let size=drillBonus(u)+Number(!!reportAt(a,b))+troops.length+2+Math.floor(chance()*4)+(working(u,'forge')?2:0);
 const mount=freeHerd(u)[0],kit=outfit(u,v,plan,!!mount,stock(u,1)>0);
 const siege=['stone','ram'].includes(kit.engine);
 size+=kit.attack+(kit.engine==='stone'?2:kit.engine==='ram'?1:0);
 if(mount)size+=2;
 for(let [g,n] of [[1,2]])if(stock(u,g)>0){size+=n;change(u,g,-1)}
 let support=kit.wall?undefined:war.dl.map(id=>st.lords[id].seat).find(i=>i!==a&&i!==b&&!conflict(i)&&V(i).food>count(V(i))+3);
 if(support!==undefined)V(support).food-=3;
 let iron=stock(v,1)>0?2:0;if(iron)change(v,1,-1);
 u.food-=troops.length;u.raids++;for(let p of troops)send(u,p,'army',r.id);
 const {reach,arrive,end}=campaignTime(event,war);
 size=Math.max(1,size+(plan?.att||0));
 r.war={charger:mount?takeHorse(u,mount):null,id:war.id,reprisal:war.reprisal,route,roads,a,b,goal,size,siege,at:clock(),reach,arrive,end,plan,
   support:support??-1,extra:kit.guard+iron+Number(!!reportAt(b,a))+(support!==undefined?2:0),reason:war.holy46||tactics[plan?.a]||warGoals[goal]||'원정',n:troops.length};
 const z=r.war;
 z.field=expedition(z,kit,(war.start+12)*8);
 z.end=z.field.end;deployAssistants(z);
 v.risk=1;v.raidAt=arrive;
 if(support!==undefined)atVillage(support,()=>add(villages[b]+' 수비대에 군량 3을 보냈다.','지원'))
 return true
}
function nArmy(v){return Math.min(8,Math.max(3,Math.floor(count(v)*.29)+Number(activeLaw(v,"levy"))))}
function clash(r){
 let z=r.war;
 atVillage(z.b,()=>{s.raid={at:clock(),end:z.end,size:z.size,extra:z.extra,from:z.a,plan:z.plan};for(let p of freePeople(s).slice(0,8))assign(p)});
 const text=battlePlace(z)+(z.support>=0?' '+villages[z.support]+'에서 군량을 보냈다.':'');
 broadcast(villages[z.b]+' · '+text,'전투',z.a,z.b);
 if(darkAt(clock()))nightRecord(V(z.b),'밤의 전투',text,estates[z.b].gate);
}
function finish(r){
 if(!r.war||r.war.plan?.battle===false)return;
 let z=r.war,{a,b}=z,u=V(a),v=V(b),power=atVillage(b,defense),held=!v.alarm?.yielded&&lineHolds(z,power);
 const lord=leader(b),owner=lord.seat===b&&!lord.regent?{id:lord.id,name:SIM.nm(lord),arm:armsOf(b),record:oldCourt(z)}:null;
 const old=!held&&z.goal!=='raid'?oldCourt(z):null;
 const result=SIM.resolve(st,z.id,{win:held?'defender':'attacker'});
 if(!result.ok){recall(r);return}
 if(z.inner&&!held){
  const fee=SIM.feed(st,0,world.lastId).find(e=>e.kind==='ransom'&&e.lords[0]===owner?.id)?.fx?.find(f=>f.k==='gold'&&f.from===b);
  seizedTown(z,owner,fee?Math.min(v.gold,fee.n):0)
 }else if(z.inner&&v.alarm)v.alarm.fate='held';
 st.prov[b].lastBattle57=st.t;
 for(const unit of z.line?.units||[])if(unit.special==='post')creditDuty(z,unit,held);
 if(old)prepareProvince(z,old);
 let winner=held?v:u,loser=held?u:v;
 let gold=Math.min(loser.gold,held?3:7),grain=Math.min(loser.food,held?0:Math.floor(count(v)*.85));
 if(v.occupation)gold=grain=0;
 loser.gold-=gold;winner.gold+=gold;loser.food-=grain;winner.food+=grain;
 loser.order=Math.max(0,loser.order-12);winner.order=Math.min(100,winner.order+6);
 if(held)v.def++;
 for(const p of winner.people)if(z.line?.units.some(q=>q.uid===p.uid&&!q.special&&q.enter<=clock())){
  p.renown=Math.min(40,p.renown+8);p.coins+=2;
  commend(winner,p,'wins',null,z.b);
  noteLife(p,held?'마을을 지켜 믿음을 얻었다.':'원정에서 공을 세웠다.',winner.t)
 }
 for(const side of [u,v])side.council.drill=Math.max(0,side.council.drill-(side===loser?3:1));
 if(clock()>=192){
  for(const side of [u,v]){
   const m=borough(side);m.fatigue=limit(m.fatigue+(side===loser?9:4),0,36);
   m.quiet=0
  }
 }
 thank49(winner,held?'영지 방어':'승전');
 z.held=held;z.resolved=true;recall(r);world.fights++;
 if(!v.occupation)broadcast(villages[winner.i]+(held?' 방어 성공':' 승전')+' · 금화 '+gold+(grain?'과 식량 '+grain:'')+' 획득','전투',a,b);
 readEvents(); // includes the peace treaty generated by resolve, exactly once
}
function recall(r){
 const {a,b}=r.war,v=V(b);settleAppeal(r.war);releaseEngineers(r.war);returnCharger(r.war);
 v.raid=null;v.risk=0;v.raidAt=1e12;breakLine(r.war);if(!v.occupation)liftAlarm(v);
 release(V(a),'army',r.id);r.war=null;
}
function worldTick(){
 adoptGround();
 for(let i=0;i<7;i++){
  s=V(i);
  if(s.lordReturn&&s.t>=s.lordReturn.end)delete s.lordReturn;
  if(s.occupation)occupationTick(s);
  if(s.alarm||s.risk||s.raid){
   const z=s.rising||conflict(i)?.war;
   alarmTick(s,z?.b===i&&z.field?z:null)
  }
  tick();if(s.festival||s.inauguration)courtTurn(s)
 }
 s=V(chosen);
 for(const r of world.roads){
   if(r.trip&&clock()>=r.trip.end){
    if(sealed(V(r.trip.b))){
     if(!r.trip.held){r.trip.held=clock();V(r.trip.b).alarm.blocked++}
    }else arrive(r)
   }
   if(r.war&&(!r.war.line||r.war.line.units.some(u=>u.attack&&u.hp)))pressure(r.war);
   if(r.war&&clock()>=r.war.arrive&&!V(r.war.b).raid)clash(r);
   if(r.war){tickLine(r);appealTick(r.war)}
   if(r.war&&clock()>=r.war.end)finish(r);
 }
 if(Math.round(clock()*10)%80===0){realmSeason();for(const v of world.v)moveOn(v);advanceMonth()}
 for(const v of world.v){
  if(v.rising?.civil)civilTick42(v,clock());
  else if(v.marchland)borderTick(v,clock());
  if(v.returnParade&&clock()>=v.returnParade.end)endParade(v)
 }
 for(const v of world.v)if(v.fair55?.guest)atVillage(v.i,()=>visitingTick55(v));
 settleDues(clock());
 if(world.pending.length)dispatchPending();
 aidTick();nightEvent();incidentTick();
 if(Number.isInteger(clock()))faithTick45();
 theftTick();for(const v of world.v)gaolTick(v);
 for(const v of world.v)if(v.gap)mendBreach(v);
 if(!curfew(clock())&&clock()>=world.nextSale){exchange();world.nextSale=clock()+5}
 if(Math.round(clock()*10)%10===0)for(const v of world.v)assignCivic(v);
}
