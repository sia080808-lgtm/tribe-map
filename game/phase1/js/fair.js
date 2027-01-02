// Local market time and sales start on completion. Whole-estate totals still
// feed politics and the annual ledgers. A visit is owned by the host only.
function openFair55(v,legacy=false){
 const b=v.wards54??={stage:{},batches:{},full:0};
 if(v.fair55)return v.fair55;
 const built=legacy&&v.log.find(e=>e.kind==='건축'&&e.text.startsWith('장터 완공'));
 const keep=legacy&&!built?b.stage.market||1:1;
 const since=built?built.t:v.t;
 const trades=built?v.log.filter(e=>e.t>=since&&e.kind==='교역'&&e.text.includes(' → ')&&e.text.includes(' / 금화 ')).length:0;
 const m=v.fair55={since,trades,days:Math.max(0,v.t-since),last:v.t,dues:0,tolls:0,sales:0,moved:0,book:[],legacy:keep>1};
 b.stage.market=keep;
 if(built){
  if(m.days>=96&&trades>=5)b.stage.market=2;
  if(m.days>=288&&trades>=20&&count(v)>=20)b.stage.market=3
 }
 return m
}
function fairSafe55(v){
 return working(v,'market')&&!ruins.has(v)&&!v.hunger&&!v.raid&&!sealed(v)&&!v.occupation&&!v.rising&&!v.build?.yard
}
function marketTarget55(v){
 const m=v.fair55,n=v.wards54?.stage?.market||1;
 if(!m||!fairSafe55(v))return n;
 if(n===1&&m.days>=96&&m.trades>=5)return 2;
 if(n===2&&m.days>=288&&m.trades>=20&&count(v)>=20)return 3;
 return n
}
function fairClock55(v){
 if(!v.b.market)return;
 const m=openFair55(v);
 if(fairSafe55(v))m.days+=Math.max(0,v.t-m.last);
 m.last=v.t;
 const before=v.wards54.stage.market;
 const after=marketTarget55(v);
 if(after>before){
  v.wards54.stage.market=after;
  atVillage(v.i,()=>add(after===2?'정기 장터가 서서 외지 상인에게 자리를 내줬다.':'상설 시장에 영지 문장을 걸었다.','건축'))
 }
}
function countFair55(v){
 if(fairSafe55(v))openFair55(v).trades++
}
function goodsName55(h){return h.g===7&&h.from===2?'가죽 마구':items[h.g]}
function visitPrice55(v,r,g){
 const toll=r.ally||activeLaw(v,'fair')?0:1;
 const extra=g===2||(!r.ally&&(r.trust<0||stock(v,g)<bundle[g]))?1:0;
 return {toll,ask:1+extra}
}
function guestOpen55(v,h=v.fair55?.guest){
 return !!h&&!h.back&&v.t>=h.at&&v.t<h.until&&(!curfew(v.t)||!!h.buyer)&&fairSafe55(v)&&!blocked(world.roads[h.road])
}
function merchant55(v){
 const h=v.fair55?.guest;
 if(!guestOpen55(v,h))return null;
 const p=kin(V(h.from),h.uid);
 return p?.mission==='fair55'&&p.route===v.i?p:null
}
function guestPosition55(h,t){
 const route=h.back||h.route;
 return tread(route,h.back?(t-h.depart)/(h.end-h.depart):(t-h.start)/(h.at-h.start))
}
function visitFair55(r){
 const {a,b,worker,g,herd}=r.trip,u=V(a),v=V(b),m=v.fair55;
 if(!m||m.guest||shunned57(v)||workshopStage54(v,'market')<2||!fairSafe55(v)||blocked(r)||count(u)<=7)return false;
 const p=u.people.find(q=>q.id===worker&&q.mission==='cart'&&q.route===r.id);
 if(!p||ageOf(p,u.t)<18||p.uid===u.ale?.owner)return false;
 const d=estates[b],target=offset(d.market,16,24),route=footway(d,d.exit,target);
 if(route.nodes.length<2||dist(route.nodes.at(-1),target)>44)return false;
 const at=v.t+Math.max(1,route.total/81),start=curfew(at)?at+37-dayTime(at):at;
 // Hold one item out of the delivered lot until a sale or closing. Horses
 // remain in the stable and are sold there by ID, never copied into inventory.
 if(g!==2&&(!stock(v,g)||g===0&&v.food<=count(v)*1.6||[3,6].includes(g)&&missingMaterial(v,g)))return false;
 if(g!==2)change(v,g,-1);
 else if(herd?.length)for(const horse of herd)delete horse.owner55;
 m.guest={uid:p.uid,from:a,road:r.id,route,start:v.t,at,until:start+16,g,horse:herd?.[0]?.id,...visitPrice55(v,r,g)};
 // Road fee comes from the shipment proceeds. Never charge the buyer twice.
 if(m.guest.toll){u.gold--;v.gold++;m.tolls++}
 p.mission='fair55';p.station=true;p.route=b;p.path=[];
 return true
}
function sellFair55(v,buyer,errand){
 const m=v.fair55,h=m?.guest,p=merchant55(v);
 if(!p||h.sold||h.uid!==errand.other||h.start!==errand.visit||h.buyer!==buyer.uid||buyer.coins<h.ask+1||buyer.debt?.late||buyer.tab?.late)return;
 if(h.g===2){
  const horse=v.stud.adults.find(q=>q.id===h.horse&&!q.role&&!q.owner55);
  if(!horse)return;
  horse.owner55=buyer.uid
 }
 h.sold=true;h.soldAt=v.t;
 // Pool small stall fees across transactions rather than rounding each up.
 m.sales++;const due=m.sales%3===0?1:0;
 buyer.coins-=h.ask;p.coins+=h.ask-due;v.gold+=due;m.dues+=due;
 if(h.g===7&&h.from===2)buyer.tack55=true;
 if(h.g===0)buyer.fedUntil=Math.max(buyer.fedUntil||0,v.t+40);
 const name=goodsName55(h),ledger=p.custom55??={};
 ledger[v.i]=(ledger[v.i]||0)+1;
 p.renown++;buyer.purchase55={item:h.g,at:v.t,from:p.uid,price:h.ask};
 noteLife(buyer,villages[h.from]+' 상인 '+p.name+'에게서 '+name+' 구입 · '+h.ask+'닢',v.t);
 noteLife(p,villages[v.i]+' 장터에서 '+buyer.name+'에게 '+name+' 판매 · '+(h.ask-due)+'닢을 벌었다.',v.t);
 m.book.unshift({t:v.t,from:h.from,name:p.name,uid:p.uid,buyer:buyer.name,g:h.g,price:h.ask});
 m.book.length=Math.min(5,m.book.length);
 atVillage(v.i,()=>add(villages[h.from]+'의 '+p.name+' → '+buyer.name+' · '+name+' '+h.ask+'닢','장터'))
}
function settleTrader55(v,h,p){
 const u=V(h.from);
 if(shunned57(v)||!h.sold||!p.custom55||p.custom55[v.i]<(v.guild57?.traffic?2:3)||v.wards54.stage.market!==3||p.spouse||p.noble||p.debt||p.tab||p.coins<3||
    u.ale?.owner===p.uid||u.people.some(x=>x.parents.includes(p.uid)&&ageOf(x,u.t)<18)||count(u)<=10||
    !fairSafe55(v)||sealed(u)||u.raid||blocked(world.roads[h.road])||v.order<55||v.food<count(v)*1.6||count(v)>=capacity(v)||!freeHome(v))return false;
 p.mission='';p.station=false;
 atVillage(u.i,()=>leaveResident(u,p,'이주'));
 const q=atVillage(v.i,()=>person(false,p));
 q.stall=true;q.coins-=3;v.gold+=3;v.fair55.moved++;q.shopOrigin55=h.from;
 noteLife(q,'단골을 따라 '+villages[v.i]+'에 좌판을 열었다.',v.t);
 broadcast(SIM.josa(q.name+'이(가) '+villages[h.from]+'에서 '+villages[v.i]+'(으)로 이주해 좌판을 열었다.'),'이주',u.i,v.i);
 return true
}
function closeFair55(v,h,p){
 const m=v.fair55;
 if(!h.sold&&h.g!==2)change(v,h.g,1);
 if(!p){delete m.guest;return}
 const d=estates[v.i],pos=guestPosition55(h,v.t).slice(0,2);
 if(settleTrader55(v,h,p)){delete m.guest;return}
 if((h.sold||v.guild57?.traffic)&&fairSafe55(v)&&!blocked(world.roads[h.road])&&offerBed(world.roads[h.road],{p,h,pos,to:v.i})){
  delete m.guest;return
 }
 h.back=footway(d,pos,d.exit);h.depart=v.t;
 h.end=v.t+(h.back.nodes.length<2?0:Math.max(1,h.back.total/81))
}
function visitingTick55(v){
 const m=v.fair55,h=m?.guest;if(!h)return;
 const u=V(h.from),p=kin(u,h.uid);
 if(!p||p.mission!=='fair55'||p.route!==v.i){
  if(!h.back)closeFair55(v,h,null);else delete m.guest;
  return
 }
 if(!h.back){
  if(h.buyer&&!h.sold&&kin(v,h.buyer)?.errand?.visit!==h.start)delete h.buyer;
  if(!fairSafe55(v)||blocked(world.roads[h.road])||v.t>=h.until||h.sold&&v.t>=h.soldAt+2)closeFair55(v,h,p);
  else if(!h.sold&&!h.buyer&&!curfew(v.t)&&guestOpen55(v,h)&&Number.isInteger(v.t)){
   const buyer=v.people.filter(q=>able(q)&&!q.outwork?.cargo&&!postOf(q)&&q.phase===0&&[0,1,2,3,9,12,15].includes(q.job)&&
    ageOf(q,v.t)>=18&&q.coins>=h.ask+1&&!q.debt?.late&&!q.tab?.late&&!q.errand&&!q.custody)
    .sort((a,b)=>b.coins-a.coins)[0];
   if(buyer&&sendErrand(v,buyer,'buy55',p)){
    buyer.errand.visit=h.start;h.buyer=buyer.uid;
    h.until=Math.max(h.until,buyer.errand.end+1)
   }
  }
 }
 if(m.guest===h&&h.back&&v.t>=h.end){
  delete m.guest;p.mission='';p.station=false;p.phase=0;p.job=9;setFoot(p,estates[u.i].exit);
  if(sealed(u))startFlight(p,u.t);else walkTo(p,u.b.market?offset(estates[u.i].market,0,20):estates[u.i].square)
 }
}
function rebuildFair55(v){
 const old=v.fair55;delete v.fair55;
 const m=openFair55(v);
 if(old)for(const key of ['sales','dues','tolls','book','moved','guest'])if(old[key]!=null)m[key]=old[key]
}
