const villages=['여울목','쇠울','바람벌','솔고개','소금포','물안개','돌재'],items=['밀','철','말','목재','소금','약초','석재','가죽'],places=['강변 평야','북서 광산','북쪽 초원','침엽수림','해안 염전','남쪽 습지','서쪽 채석장'];
const sources=[[389,577],[298,304],[340,392],[494,274],[1360,623],[1152,689],[299,287]];
const routes=[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1]];
const stockKeys=['food',null,null,'wood',null,null,'stone','hides'];
let world,chosen=0;
const V=i=>world.v[i],clock=()=>V(0).t,stock=(v,g)=>stockKeys[g]?v[stockKeys[g]]:v.stores[g],count=v=>v.people.length;
function change(v,g,q){if(stockKeys[g])v[stockKeys[g]]+=q;else v.stores[g]+=q}
function chance(){world.seed=(world.seed*1664525+1013904223)>>>0;return world.seed/4294967296}
function atVillage(i,f){const old=s;s=V(i);try{return f()}finally{s=old}}
function broadcast(text,kind,a,b){
 world.news.unshift({t:clock(),text,kind,a,b});world.news.length=Math.min(140,world.news.length);
 for(let i of [a,b])atVillage(i,()=>add(text,kind))
}
function createWorld(seed=9243,old=null){
 chosen=0;world={version:3,seed,v:[],roads:routes.map(([a,b],id)=>({a,b,id,peace:0,trust:[1,-1,0,1,1,0,2,-2,-3,1,0,-2][id],last:-100,ally:false,trip:null,war:null})),news:[],trades:0,fights:0,pacts:0};
 const epoch=old?.t||0;
 for(let i=0;i<7;i++){
 if(!i&&old){s=old;s.raid=null;s.risk=0;s.log.unshift({text:'새 길이 열려 여섯 이웃과 만났다.',kind:'세계',t:epoch})}
 else{start(Math.floor(chance()*1e9)+1);s.t=epoch;for(let o of s.log)o.t=epoch;
 for(let p of s.people){p.name=names[(p.id+i*6)%names.length];p.born=epoch}
 s.log.at(-1).text=places[i]+'에 열 사람이 정착했다.';s.food=[59,32,39,38,35,42,31][i];s.gold+=i===4?12:0;
 s.weather=['봄바람','긴 여름','추수철','첫눈'][season()]}
 Object.assign(s,{i,stores:Array(8).fill(0),away:[],exported:0,imported:0,raids:0,raidAt:1e12,risk:0});
 if(i)change(s,i,[0,5,4,20,7,6,18][i]);
 world.v.push(s)
 }
 s=V(0);world.nextSale=epoch+4;world.nextWar=epoch+58;
 for(let i of [0,8,10]){let r=world.roads[i];dispatch(r,r.a,r.b,r.a)}
}
const involved=(r,i)=>r.a===i||r.b===i,partner=(r,i)=>r.a===i?r.b:r.a;
const conflict=i=>world.roads.find(r=>r.war&&involved(r,i));
const allies=i=>world.roads.filter(r=>r.ally&&involved(r,i)).map(r=>partner(r,i));
const price=[3,4,4,3,3,3,3,2],bundle=[7,2,2,6,3,3,6,3];
const freePeople=v=>v.people.filter(p=>p.child<=v.t&&!p.mission&&![7,10].includes(p.job));
function surplus(v,g){
 let keep=g===0?Math.ceil(count(v)*1.85):g===3||g===6?4:g===7?1:0;
 return stock(v,g)-keep>=bundle[g]
}
function demand(v,g){
 let q=stock(v,g),n=count(v);
 if(!g)return q<1.5*n?15:q<n*2.8?8:q<n*4?3:0;
 if(g===3||g===6)return q<8?8:q<24?4:q<38?1:0;
 if(g===7)return q<2&&v.b.market?3:0;
 return Math.max(0,([0,6,5,0,7,6][g])-q*1.55+(conflict(v.i)&&g<3?3:0))
}
function send(v,p,kind,id){
 p.mission=kind;p.job=kind==='army'?13:5;p.phase=0;p.station=false;p.route=id;p.dir=1;walkTo(p,[1480,524])
}
function release(v,kind,id){
 for(let p of v.people.filter(p=>p.mission===kind&&p.route===id)){
 p.mission='';p.phase=2;p.station=false;p.dir=-1;p.job=9;walkTo(p,[1015,528])
 }
}
function dispatch(r,a,b,g){
 const u=V(a),v=V(b),fee=price[g]-(r.ally?1:0),p=freePeople(u).find(p=>p.job===9)||freePeople(u)[0];
 if(!p||r.war||r.trip||!surplus(u,g)||v.gold<fee+2)return false;
 let n=bundle[g];change(u,g,-n);v.gold-=fee;
 let duration=(u.b.market?13:17)+(r.id>5?2:0);
 r.trip={a,b,g,n,fee,at:clock(),end:clock()+duration,worker:p.id};send(u,p,'cart',r.id);
 return true
}
function arrive(r){
 let {a,b,g,n,fee}=r.trip,u=V(a),v=V(b);
 u.gold+=fee;u.sold+=fee;u.exported++;v.imported++;change(v,g,n);
 release(u,'cart',r.id);
 r.trip=null;r.last=clock();r.trust=Math.min(5,r.trust+1);world.trades++;
 broadcast(villages[a]+' → '+villages[b]+' · '+items[g]+' '+n+' / 금화 '+fee,'교역',a,b);
 if(!r.ally&&r.trust>=3&&allies(a).length<2&&allies(b).length<2&&clock()>=r.peace&&chance()<.65){
 r.ally=true;world.pacts++;broadcast(villages[a]+' · '+villages[b]+' 방어 동맹 체결','동맹',a,b)}
}
function exchange(){
 const choices=[];
 for(let r of world.roads){
 if(r.war||r.trip||clock()-r.last<8)continue;
 for(let a of [r.a,r.b]){
 let b=partner(r,a),u=V(a),v=V(b);
 if(u.raid||v.raid||u.people.filter(p=>p.mission==='cart').length>=(u.b.market?2:1))continue;
 for(let g of new Set([a,0,7])){
 if(g===7&&!u.b.market||!surplus(u,g)||v.gold<price[g]+2||!demand(v,g))continue;
 let score=demand(v,g)+(g===a?3:0)+r.trust*.28+(clock()-r.last>40?2:0)+chance()*5;
 choices.push({r,a,b,g,score})
 }
 }}
 for(let o of choices.sort((a,b)=>b.score-a.score))if(dispatch(o.r,o.a,o.b,o.g))break
}
function warChoice(){
 let options=[];
 for(let r of world.roads){
 if(r.ally||r.trip||clock()<r.peace||conflict(r.a)||conflict(r.b))continue;
 for(let a of [r.a,r.b]){
 let b=partner(r,a),u=V(a),v=V(b);
 if(u.food<8||freePeople(u).length<5||u.order<26)continue;
 let hunger=u.food<count(u)*1.9&&v.food>u.food+8,rich=v.gold>u.gold+10;
 let score=(hunger?5:0)+(rich?2:0)+((a===2||a===1)?2:0)+Math.min(2,stock(u,1))+Math.min(2,stock(u,2))-r.trust*.93+chance()*5-u.raids*.48+(nArmy(u)-nArmy(v))*.4;
 options.push({r,a,b,score,reason:hunger?'군량 부족':rich?'장터 수익 분쟁':'국경 분쟁'})
 }}
 let best=options.sort((a,b)=>b.score-a.score)[0];if(!best)return false;
 let {r,a,b,reason}=best,u=V(a),v=V(b),troops=freePeople(u).slice(0,nArmy(u));
 let size=troops.length+2+Math.floor(chance()*4)+(u.b.forge?2:0);
 const siege=u.b.forge&&u.wood>=10&&u.stone>=6&&u.gold>=6&&v.b.wall;
 if(siege){size+=6;u.wood-=10;u.stone-=6;u.gold-=6}
 for(let [g,n] of [[1,2],[2,2]])if(stock(u,g)>0){size+=n;change(u,g,-1)}
 let support=allies(b).find(i=>!conflict(i)&&!allies(a).includes(i)&&V(i).food>count(V(i))+3);
 if(support!==undefined)V(support).food-=3;
 let iron=stock(v,1)>0?2:0;if(iron)change(v,1,-1);
 u.food-=troops.length;u.raids++;for(let p of troops)send(u,p,'army',r.id);
 r.war={a,b,size,siege,at:clock(),arrive:clock()+15,end:clock()+36,support:support??-1,extra:iron+(support!==undefined?2:0),reason,n:troops.length};
 v.risk=1;v.raidAt=clock()+15;r.trust=-4;
 broadcast(villages[a]+' → '+villages[b]+(siege?' 공성전 · ':' 출정 · ')+reason,'전쟁',a,b);
 if(support!==undefined)atVillage(support,()=>add(villages[b]+' 수비대에 군량 3을 보냈다.','지원'))
 return true
}
function nArmy(v){return Math.min(8,Math.max(3,Math.floor(count(v)*.29)))}
function clash(r){
 let z=r.war;
 atVillage(z.b,()=>{s.raid={at:clock(),size:z.size,extra:z.extra,from:z.a};for(let p of freePeople(s).slice(0,8))assign(p)});
 broadcast(villages[z.b]+' 다리에서 교전'+(z.support>=0?' · '+villages[z.support]+' 지원':''),'전투',z.a,z.b)
}
function finish(r){
 let z=r.war,{a,b}=z,u=V(a),v=V(b),power=atVillage(b,defense),held=power>=z.size;
 let winner=held?v:u,loser=held?u:v;
 let gold=Math.min(loser.gold,held?3:7),grain=Math.min(loser.food,held?0:Math.floor(count(v)*.85));
 loser.gold-=gold;winner.gold+=gold;loser.food-=grain;winner.food+=grain;
 loser.order=Math.max(0,loser.order-12);winner.order=Math.min(100,winner.order+6);
 if(held)v.def++;
 v.raid=null;v.risk=0;v.raidAt=1e12;r.war=null;r.peace=clock()+122;r.trust=-1;world.fights++;
 release(u,'army',r.id);
 broadcast(villages[winner.i]+(held?' 방어 성공':' 승전')+' · 금화 '+gold+(grain?'과 식량 '+grain:'')+' 획득','휴전',a,b)
}
function worldTick(){
 for(let i=0;i<7;i++){s=V(i);tick()}
 s=V(chosen);
 for(let r of world.roads){
 if(r.trip&&clock()>=r.trip.end)arrive(r);
 if(r.war&&clock()>=r.war.arrive&&!V(r.war.b).raid)clash(r);
 if(r.war&&clock()>=r.war.end)finish(r);
 if(r.ally&&clock()-r.last>165){r.ally=false;r.trust=1;broadcast(villages[r.a]+' · '+villages[r.b]+' 동맹 만료','외교',r.a,r.b)}
 }
 if(clock()>=world.nextWar){world.nextWar=clock()+(warChoice()?60+Math.floor(chance()*37):8)}
 if(clock()>=world.nextSale){exchange();world.nextSale=clock()+5}
}
