const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+read('tests/frontier-fixture.js')+'\n;'+String.raw`
const jump=t=>{while(clock()<t)worldTick()};
const snap=()=>encodeGame(0,0,0);
function replay(t){
 const start=snap();jump(t);const end=snap();
 assert(decodeGame(start));jump(t);assert(end===snap(),'diverged at '+t)
}
frontierFixture(31,'aid');jump(18);
const war=()=>conflict(4).war;
assert(V(4).alarm.gate&&war().appeal.ballot.yes>=5);
jump(20);assert.equal(war().appeal.stage,'letter');replay(23);
assert.equal(war().appeal.answers[0].result,'수락');replay(26);
assert(war().line.units.filter(x=>x.special==='relief').length>=2);
jump(98);assert.equal(world.dues.length,1);replay(121);
assert.equal(world.dues.length,0);assert.match(V(4).lastAppeal.payment,/신뢰 상승/);
console.log('PASS negotiation, arrival, payment + save');
frontierFixture(31,'aid');jump(20);
const h=war().appeal;
const m=leader(3),q=V(3).council;
const survey=weighRequest(h,war());
m.op[leader(4).id]=Math.round((survey.risk-2*h.offer-m.v.sin*2-6)/.38);
q.anger=[12,18,35];q.drill=1;
jump(22.2);assert.equal(h.stage,'counter');jump(25);
assert.equal(h.answers[1].offer,h.answers[0].offer+4);
assert.equal(h.answers[1].result,'수락');
console.log('PASS revised terms');
frontierFixture(31,'aid');jump(20);
const host=V(3);
host.council.links=[{a:0,party:1,source:holder(0),until:st.t+40}];
jump(22.2);const req=war().appeal;
assert(req.leak);assert(!req.answers[0].ballot.votes[1]);assert(req.trip.ambush&&req.due===req.trip.end);
jump(29);assert.equal(war().line.units.filter(u=>u.special==='relief').length,1);
jump(99);V(4).gold=0;settleDues(world.dues[0].due);assert.match(V(4).lastAppeal.payment,/불이행/);
frontierFixture(31,'aid');jump(20);
Object.assign(V(3).council,{law:'court',until:st.t+12,links:[{a:0,party:1,source:holder(0),until:st.t+40}]});
jump(22.2);assert.match(war().appeal.answers[0].spy,/적발/);assert(!sourceLink(0,3));
frontierFixture(31,'aid');jump(20);
SIM.tr(st,leader(3).id,leader(0).id).ally=st.t+100;
jump(22.2);assert.equal(war().appeal.answers[0].result,'거절');
assert.match(war().appeal.answers[0].detail,/공격국/);
console.log('PASS leak, ambush, default, detection and competing alliance');
frontierFixture(31,'deny');
const exile=()=>V(4).marchland.exile;
assert.equal(leader(4),leader(0));assert.equal(exile().guards,2);assert(exile().kin);
jump(15);replay(26);assert.equal(exile().stage,'journey');jump(44);V(5).food=0;V(5).gold=0;replay(45);assert.equal(exile().stage,'denied');
replay(83);assert.deepEqual(exile().tries.map(a=>[a.i,a.yes]),[[5,false],[3,true]]);
console.log('PASS exile, refusal, second host + save');
frontierFixture(1,'victory');const old=exile().house,oldTitle=exile().nm;
jump(109);assert.equal(exile().stage,'returning');replay(116);
assert(V(4).rising.restore);assert(V(4).alarm);
const army=V(4).rising.line.units;assert(army.every(x=>Number.isFinite(x.hp)));assert(army.some(x=>x.hp<x.max));
replay(125);assert(V(4).lastRising.won);assert(V(4).returnParade);
assert(!V(4).marchland);assert.equal(leader(4).house,old);assert.equal(leader(4).nm,oldTitle);
assert(bonded(treaty(leader(4).id,leader(3).id)));
frontierFixture(6,'restore');setGarrison(V(4).marchland,6);jump(142);assert(!V(4).lastRising.won);assert.equal(exile().stage,'shelter');
console.log('PASS restoration, ownership, second defeat');
frontierFixture(31,'rebel');setGarrison(V(4).marchland,4);jump(25);
const rebels=V(4).rising.line.units.filter(x=>x.special==='rebel');
assert(rebels.length&&rebels.every(x=>kin(V(4),x.uid).rescue==='주민 봉기'));
replay(55);
assert(!V(4).lastRising.restore&&!V(4).lastRising.won);
assert(!V(4).people.some(p=>p.rescue==='주민 봉기'));
frontierFixture(31,'rebel');V(0).food=0;V(0).gold=0;setGarrison(V(4).marchland,1);jump(55);
assert(V(4).lastRising.won&&leader(0)!==leader(4));
console.log('PASS revolt, suppression and independence')
`)(assert)
