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
// Unmodified play, including the AI's own war plan and a second expedition.
createWorld(14);advanceTo(2900);
const source=world.roads.find(r=>r.war?.id===25).war;
assert.equal(source.appeal.host,6);assert.equal(source.appeal.kind,'gold');assert(source.appeal.exposed);
// This world also sees two regular deployments against the same house.
advanceTo(3800);
const claim=()=>world.wrongs.find(q=>q.id===28);
assert.equal(claim().kind,'army');assert.equal(claim().count,2);
const hostile=()=>SIM.hostile(st,leader(3).id,leader(5).id);
assert(!claim().war&&!hostile());
const pact=SIM.tr(st,leader(3).id,leader(5).id),end=pact.truce;
pact.truce=st.t+17;assert.match(vendettaReason(claim(),leader(3),leader(5)),/휴전/);pact.truce=end;
repeatTo(3944);
const revengeId=claim().war,w=liveWar(revengeId);
assert.equal(w.a,leader(3).id);assert.equal(w.d,leader(5).id);assert.equal(claim().started-claim().last,52);
assert.equal(w.reprisal,claim().id);assert.match(claim().window,/타국 원정/);
repeatTo(3978);assert(world.roads.find(r=>r.war?.id===revengeId).war.line.units.some(u=>u.hp<u.max));
repeatTo(4024);assert(claim().closed);assert(!hostile());
console.log('PASS autonomous reprisal after 52 months, battle, peace + save');
`)(assert)
