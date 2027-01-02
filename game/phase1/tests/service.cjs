const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
const game=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',game+'\n;'+read('tests/frontier-fixture.js')+'\n;'+read('tests/intervention-fixture.js')+'\n;'+String.raw`
const until=t=>{while(clock()<t)worldTick()};
const order=kind=>{
 launchAgent({a:0,b:1,kind,road:0,relation:'적대',cause:'test',party:1});
 return world.politics.agents.at(-1)
};
const saveNow=()=>encodeGame(0,1,0,true);
const replay=t=>{
 const start=saveNow();until(t);const end=saveNow();
 assert(decodeGame(start));until(t);assert(saveNow()===end,'replay drift '+t)
};
createWorld();
for(const p of V(0).people)p.rescue='busy';
const gold=V(0).gold;assert.equal(order('strike'),undefined);assert.equal(V(0).gold,gold);
createWorld();const agent=order('scout'),a=kin(V(0),agent.uid);
assert(a.station&&a.name===agent.name&&!freePeople(V(0)).includes(a));
assert(!servicePool(V(0),'relief').includes(a));
const roll=rollCourt;rollCourt=()=>.99;
resolveAgent(agent);world.politics.agents=[];
assert(!a.station&&!a.mission&&a.deeds.orders===1&&a.deeds.first.orders.place===1);
resolveAgent(agent);assert.equal(a.deeds.orders,1);
for(let j=0;j<4;j++)commend(V(0),a,'arms',null,4);
for(let i=0;i<12;i++)noteLife(a,'later');
assert.equal(a.memories.length,8);assert.equal(a.deeds.first.arms.place,4);assert(a.deeds.hero!=null);
assert(decodeGame(saveNow()));assert.deepEqual(kin(V(0),a.uid).deeds,a.deeds);
rollCourt=roll;
for(const guilty of [true,false]){
 createWorld();const z=order('strike');world.politics.agents=[];
 detain(z,'암살 미수');
 const e=V(1).gaol.list[0];assert.equal(e.agentUid,z.uid);
 assert.equal(kin(V(0),z.uid).mission,'prisoner');
 gaolVerdict(V(1),e,guilty);V(1).council.cases=[];
 for(const v of world.v)v.council.nextSpy=999;
 replay(46);
 if(guilty){assert(!kin(V(0),z.uid));assert(V(0).past.some(p=>p.uid===z.uid&&p.reason==='재판관 인계'))}
 else assert(!kin(V(0),z.uid).mission&&!kin(V(0),z.uid).station);
}
console.log('PASS selection, success, honour history, jail, transfer, release and replay');
const war=()=>conflict(4).war;
for(const mode of ['army','large','leak','recall']){
 supportFixture(mode);
 if(mode==='leak')V(3).council.links=[{a:0,party:1,source:holder(0),until:st.t+40}];
 until(23);const h=war().appeal,ids=h.roster;
 assert(ids.length===h.troops&&ids.length===new Set(ids).size);
 for(const id of ids){
  const p=kin(V(3),id);
  assert(p&&p.mission==='relief'&&p.station&&ageOf(p,clock())>=18);
  assert(!freePeople(V(3)).includes(p)&&!servicePool(V(3),'scout').includes(p))
 }
 if(mode==='recall'){recall(conflict(4));assert(ids.every(id=>!kin(V(3),id).mission));continue}
 replay(mode==='leak'?29:26);
 const us=war().line.units.filter(u=>u.special==='relief');
 assert.deepEqual(us.map(u=>u.uid),mode==='leak'?ids.slice(0,1):ids);
 replay(115);
 for(const id of ids){
  const p=kin(V(3),id);
  assert(p?p.mission!=='relief'&&p.rescue!=='귀환 중':V(3).past.some(q=>q.uid===id))
 }
 console.log('PASS',mode,ids,'departure, battle, recall and reload')
}
for(const fatal of [true,false]){
 supportFixture('large');until(26);
 const z=war(),u=z.line.units.find(q=>q.special==='relief'),en=z.line.units.find(q=>q.hp&&q.attack);
 assert(u&&en);
 for(const q of z.line.units)delete q.road;
 const before=rollLoss;rollLoss=()=>fatal?0:1;
 z.line.shots=[{source:en.uid,uid:u.uid,to:u.pt,ranged:true,hit:clock(),harm:100}];
 tickLine(conflict(4));rollLoss=before;
 const event=world.aid.find(q=>q.uid===u.uid);assert(event.back&&!event.attack&&event.home===3&&event.b===4);
 assert.equal(event.dead,fatal);
 if(fatal)assert(!kin(V(3),u.uid));else assert.equal(kin(V(3),u.uid).rescue,'부상');
 recall(conflict(4));replay(125);
 assert(!world.returning?.some(r=>r.uid===u.uid));
 assert(fatal||kin(V(3),u.uid)?.mission!=='relief');
 console.log('PASS relief casualty',fatal?'fallen':'wounded')
}
supportFixture('army');until(26);
const z=war(),u=z.line.units.find(q=>q.special==='relief'),soldier=kin(V(u.i),u.uid);
const fee=soldier.coins;z.held=z.resolved=true;recall(conflict(4));
assert.equal(soldier.deeds.wins,1);assert.equal(soldier.coins,fee+2);
assert.equal(soldier.rescue,'귀환 중');assert(!able(soldier));
reliefSettle(z.appeal,z);assert.equal(soldier.coins,fee+2);
replay(45);assert(!world.returning?.some(q=>q.uid===u.uid));
console.log('PASS defence credit, pay exactly once and recovery')
`)(assert)
