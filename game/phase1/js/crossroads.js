// The accounts belong to the town. A contract always names an existing resident.
function guild57(v){
 return v.guild57??={fund:0,traffic:0,hire:0,convoys:0,aid:0,flights:0,tolls:0,
  relay:{},guards:[],dues:0,until:0,avoid:0}
}
const shunned57=v=>(v.guild57?.avoid||0)>v.t;
function taxShock57(v){
 const g=v.guild57;if(!g)return;
 if(g.taxAt!=null&&v.t-g.taxAt<=192){
  g.avoid=v.t+96;g.flights++;
  broadcast(villages[v.i]+'의 거듭된 징세로 상인들이 다른 장터를 찾는다.','교역',v.i,v.i)
 }
 g.taxAt=v.t
}
function guildWatch57(v){
 const g=v.guild57;
 if(!g||!g.guards.length||g.until<=v.t||v.gold<2||ruins.has(v))return [];
 return g.guards.map(uid=>kin(v,uid)).filter(p=>p&&able(p)&&!p.custody&&!p.call&&canEnlist(v,p))
}
function guildMonth57(v){
 const g=v.guild57;if(!g)return;
 const closed=v.gold<2||ruins.has(v)||!working(v,'market')||shunned57(v);
 if(closed||g.until<=v.t){
  const old=g.guards.length;g.guards=[];
  if(!closed&&g.fund&&v.t-g.last<=96){
   const pool=servicePool(v,'relief').filter(p=>p.uid!==v.ale?.owner);
   for(const p of pool.slice(0,Math.min(g.fund,2,Math.max(0,Math.floor((count(v)-4)/4))))){
    g.fund--;p.coins++;g.guards.push(p.uid);g.hire++;
    noteLife(p,'상단에서 금화 한 닢을 받고 반년 동안 호위와 수비를 맡았다.',v.t)
   }
   g.until=v.t+48
  }
  if(old!==g.guards.length)atVillage(v.i,()=>add(g.guards.length?'상단이 용병 '+g.guards.length+'명을 고용했다.':'상단의 용병 계약이 끝났다.','교역'))
 }
}
// A forwarding order must have an actual arrival and spare stock. One incoming
// load allows one resale to another town. Only the second buyer pays the toll.
function relay57(u,b,k){
 const q=u.guild57?.relay[k];
 return q&&q.from!==b&&q.until>u.t&&fairSafe55(u)&&!shunned57(u)?q:null
}
function guildArrival57(r){
 const h=r.trip,u=V(h.a),v=V(h.b);
 if(h.toll){u.gold+=h.toll;guild57(u).tolls+=h.toll}
 if(h.via!=null){
  guild57(u).traffic++;
  broadcast(villages[h.via]+' → '+villages[h.a]+' → '+villages[h.b]+' · '+items[h.g]+' 중계, 통행세 '+h.toll+'닢','교역',h.a,h.b)
 }
 if(v.t>=192&&working(v,'market')&&!shunned57(v)&&h.via==null&&h.g!==2&&h.n===bundle[h.g]){
  guild57(v).relay[h.g]={from:u.i,until:v.t+48}
 }
 if(u.t<192||!working(u,'market')||shunned57(u))return;
 const g=guild57(u);g.last=u.t;
 // Earmark one coin out of every second completed sale, after the market fee.
 if(++g.dues%2===0&&u.gold>2&&g.fund<6){u.gold--;g.fund++}
}
function strongNeighbor57(a,b){
 const lord=sovereign(a);
 return st.hegemon===lord.id||SIM.realmProv(st,lord).length>=2||count(V(a))>=count(V(b))*1.3
}
function commonInterest57(i,a,b){
 if(i===a||i===b||!strongNeighbor57(a,b))return 0;
 const m=sovereign(i),foe=sovereign(a);
 if(m===foe||SIM.allied(st,m.id,foe.id)||SIM.atWar(st,m))return 0;
 if(!world.roads.some(r=>involved(r,b)&&partner(r,b)===i&&!r.closed&&!r.embargo))return 0;
 const exposed=world.roads.filter(r=>involved(r,b)&&!r.closed).length;
 return Math.min(20,6+Math.max(0,exposed-2)*3+Number(st.hegemon===foe.id)*3)
}
function wallReserve57(v){
 const level=fortLevel(v);
 return [0,0,0,2,5,8][level]||0
}
