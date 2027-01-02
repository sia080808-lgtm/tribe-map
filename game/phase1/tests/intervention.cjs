const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+read('tests/frontier-fixture.js')+'\n;'+read('tests/intervention-fixture.js')+'\n;'+String.raw`
const advanceTo=t=>{while(clock()<t)worldTick()};
const saveNow=()=>encodeGame(0,0,0);
function repeatTo(t){
 const before=saveNow();advanceTo(t);const after=saveNow();
 assert(decodeGame(before));advanceTo(t);assert(saveNow()===after,'save mismatch '+t)
}
const siege=()=>conflict(4).war,appeal=()=>siege().appeal;
for(const kind of ['food','gold']){
 supportFixture(kind);
 advanceTo(22);const amount=V(3)[kind];worldTick();
 const n=appeal().amount;assert.equal(appeal().kind,kind);assert.equal(appeal().stage,'cargo');
 assert.equal(V(3)[kind],amount-n);assert(!SIM.hostile(st,0,3));
 assert(!siege().line.units.some(u=>u.special==='relief'));
 // Set up one unseen passage and one leaked route independently of
 // previous AI rolls, while still running the real convoy inspection.
 advanceTo(24.9);
 if(kind==='food')world.politics.rng=1830;
 assert(enlisted(appeal().carrier));
 repeatTo(26);
 assert.equal(appeal().exposed,kind==='gold');
 if(kind==='gold'){
  assert(world.roads[2].embargo&&blocked(world.roads[2]));
  assert.equal(world.wrongs[0].kind,'gold');
  assert(!SIM.atWar(st,leader(3)));
 }else assert(!world.wrongs?.length);
 repeatTo(29);assert.equal(appeal().stage,'lift');
 assert(appeal().drop.every(Number.isFinite));assert(dist(appeal().drop,estates[4].gate)>=84);
 advanceTo(31.2);const old=V(4)[kind];worldTick();
 assert.equal(appeal().stage,'delivered');assert.equal(V(4)[kind],old+n);
 repeatTo(35);assert.equal(world.politics.stats.supplied,1);
 assert.equal(!!world.wrongs?.length,kind==='gold');
 if(kind==='gold'){
  const due=appeal().ban;assert.equal(due,21);
  advanceTo(8*due);assert(!treaty(0,3)?.aidUntil);assert(!world.roads[2].embargo);
 }
 console.log('PASS',kind,'dispatch, detection, handoff, diplomacy, expiry, reload')
}
supportFixture('food');advanceTo(23);
const refund=appeal(),prev=V(3).food;recall(conflict(4));restoreCargo(refund);
assert.equal(V(3).food,prev+refund.amount);assert(!world.dues?.length);
console.log('PASS convoy recalled exactly once');
for(const mode of ['army','large']){
 supportFixture(mode);advanceTo(22);assert(!SIM.hostile(st,0,3));
 worldTick();assert.equal(appeal().kind,'army');assert(SIM.hostile(st,0,3)&&SIM.atWar(st,leader(3)));
 assert(world.roads[2].atWar&&blocked(world.roads[2]));
 assert.equal(liveWar(siege().id).dl.filter(id=>id===3).length,1);
 assert.equal(world.wrongs[0].score,mode==='large'?31:18);
 repeatTo(26);
 assert.equal(siege().line.units.filter(u=>u.special==='relief').length,appeal().troops);
 repeatTo(97);assert(!SIM.hostile(st,0,3));assert(!world.roads[2].atWar);assert.equal(world.wrongs.length,1);
 const x=world.wrongs[0];assert(!x.war);
 assert.equal(x.by,leader(0).house);assert.equal(x.against,leader(3).house);
 console.log('PASS',mode,'automatic entry, diplomacy, peace, grievance + save')
}
// Exercise the same retaliation decision as the UI, independent of the id
// and absolute time of unrelated wars in a particular population history.
createWorld(14);advanceTo(8);inviteReprisal();V(3).food=80;
for(const id of [998,999])recordIntervention({a:0,id},{host:3,home:4,kind:'army'},31);
const claim=()=>world.wrongs.find(q=>q.id===998);
assert.equal(claim().kind,'army');assert.equal(claim().count,2);
const hostile=()=>SIM.hostile(st,leader(0).id,leader(3).id);
assert(!claim().war&&!hostile());
const x=claim();x.last=st.t-52;x.at=x.last-1;x.ready=x.last+9;
sovereign(0).cd.war=0;sovereign(3).awayUntil=st.t+2;
const pact=SIM.tr(st,leader(0).id,leader(3).id),end=pact.truce;
pact.truce=st.t+17;assert.match(vendettaReason(x,leader(0),leader(3)),/휴전/);pact.truce=end;
reckonWrongs();readEvents();dispatchPending();
const revengeId=claim().war,w=liveWar(revengeId);
assert(w,claim().reason);assert.equal(w.a,leader(0).id);assert.equal(w.d,leader(3).id);
assert.equal(claim().started-claim().last,52);
assert.equal(w.reprisal,claim().id);assert.match(claim().window,/타국 원정/);
const revengeRoad=()=>world.roads.find(r=>r.war?.id===revengeId)?.war;
const beforeWar=saveNow();
while(revengeRoad()&&!revengeRoad().line?.units.some(u=>u.hp<u.max))worldTick();
assert(revengeRoad()?.line?.units.some(u=>u.hp<u.max));
const contact=clock(),after=saveNow();assert(decodeGame(beforeWar));advanceTo(contact);
assert(saveNow()===after);
repeatTo(revengeRoad().end+9);assert(claim().closed);assert(!hostile());
console.log('PASS reprisal decision, battle, peace + save');
`)(assert)
