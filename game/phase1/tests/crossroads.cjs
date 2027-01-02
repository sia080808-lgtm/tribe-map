const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
createWorld(17);
const a=leader(0),b=leader(1),p=st.prov[1];
p.lastBattle57=8;a.grudge[b.id]=0;delete a.claims[b.id];
for(const [month,weight] of [[8,.1],[19,.1],[20,.4],[31,.4],[32,.7],[43,.7],[44,1]]){
 st.t=month;assert.equal(SIM.targetWeight57(st,a,b,p),weight)
}
st.t=8;a.grudge[b.id]=60;assert.equal(SIM.targetWeight57(st,a,b,p),1);
a.grudge[b.id]=0;a.claims[b.id]=1;assert.equal(SIM.targetWeight57(st,a,b,p),1);
console.log('PASS battle recovery windows, claims and revenge');
createWorld(31);
for(const v of world.v){
 const cover=[];
 for(let level=2;level<=5;level++){
  v.b.fence=1;v.b.tower=Number(level>=4);v.b.wall=Number(level>=3);v.fort={level};
  const test=plan=>atVillage(v.i,()=>defense({plan}));
  const outside=test({walls:1}),inside=test({walls:0});v.gap={};assert.equal(test({walls:1}),inside);
  delete v.gap;assert(outside>=inside);cover.push(inside)
 }
 for(let j=1;j<4;j++)assert(cover[j]>cover[j-1]);
}
console.log('PASS reserve against both an open gate and a physical breach in every town');
for(const index of [0,2,5]){
 createWorld(17);
 const roads=world.roads.filter(r=>!r.trip&&involved(r,index)),[inward,outward]=roads;
 const v=V(index),u=V(partner(inward,index)),w=V(partner(outward,index));
 for(const town of world.v){town.t=200;town.food=100;town.gold=40;town.wood=80}
 st.t=25;v.b.market=1;openFair55(v);
 inward.closed=outward.closed=false;inward.ally=outward.ally=false;const k=3,total=()=>world.v.reduce((sum,x)=>sum+x.gold+(x.guild57?.fund||0)+x.people.reduce((n,p)=>n+p.coins,0),0);
 const money=total(),stock0=u.wood+v.wood+w.wood;
 assert(dispatch(inward,u.i,index,k));arrive(inward);
 assert(!relay57(v,u.i,k));assert(relay57(v,w.i,k));
 const g=guild57(v);g.dues=1;
 assert(dispatch(outward,index,w.i,k));assert.equal(outward.trip.via,u.i);assert.equal(outward.trip.toll,1);
 assert(!relay57(v,w.i,k));arrive(outward);
 assert.equal(g.traffic,1);assert.equal(g.tolls,1);assert.equal(g.fund,1);
 assert.equal(total(),money);assert.equal(u.wood+v.wood+w.wood,stock0);
 guildMonth57(v);assert.equal(total(),money);assert.equal(g.hire,1);
 const guard=kin(v,g.guards[0]);assert(guard&&guardRoster(v,{n:3},v.t).includes(guard));
 const saved=encodeGame(index,0,0,true);assert(decodeGame(saved));assert.deepEqual(V(index).guild57,g);
 const town=V(index);town.gold=0;guildMonth57(town);assert.equal(town.guild57.guards.length,0);
 taxShock57(town);assert(!shunned57(town));town.t+=12;taxShock57(town);assert(shunned57(town));
 town.t+=96;assert(!shunned57(town))
}
console.log('PASS real trade legs, wages, guard muster, ledger conservation, reload, insolvency and tax diversion');
createWorld(17);
{
 const host=V(4),road=world.roads[8],origin=V(3);
 const rider=origin.people.find(p=>p.id===road.trip.worker);
 host.food=100;host.ale={stage:4,plot:true,key:'h1',owner:host.people[1].uid};
 delete rider.custom55;
 assert(offerBed(road,{h:{from:3},p:rider,to:4,pos:estates[4].market}));
 assert.equal(host.ale.visitors[0].extra,false);
}
console.log('PASS first-time merchants can stay overnight without a purchase history');
createWorld(17);
{
 const town=V(0),r=world.roads[1],buyer=V(2);
 for(const v of world.v){v.t=200;v.food=v.gold=v.wood=100}
 st.t=25;town.b.market=1;openFair55(town);
 const g=guild57(town);g.last=200;g.fund=2;guildMonth57(town);
 for(const p of guildWatch57(town))cancelTask(town,p);
 g.relay[3]={from:3,until:240};assert(dispatch(r,0,2,3));
 const escort=kin(town,r.trip.escort);assert(escort&&r.trip.toll===1);
 assert.equal(buyer.gold,100-r.trip.fee-1);
 beginAlarm(town,{id:88,field:{start:200,wall:1},n:3});
 assert(!r.trip&&!escort.mission);assert.equal(town.wood,100);assert.equal(buyer.gold,100);
 assert.equal(g.relay[3].from,3);assert.equal(g.tolls,0);
}
console.log('PASS unshipped loads refund the toll, restore resale rights and release the escort');
createWorld(2);
const l=leader(1);st.hegemon=l.id;
assert(commonInterest57(2,1,0)>0);
assert.equal(commonInterest57(1,1,0),0);
assert.equal(commonInterest57(4,1,2),0);
const road=world.roads.find(r=>involved(r,2)&&involved(r,0));road.closed=true;
assert.equal(commonInterest57(2,1,0),0);
console.log('PASS neighbours weigh a hegemon, closed roads limit participation');
`)(assert);
