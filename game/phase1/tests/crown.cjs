const {sources,read}=require('../pack.cjs');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+read('tests/crown-fixture.js')+'\n;'+String.raw`
const save42=()=>encodeGame(chosen,0,0,true);
{
 const {v,x,b,p,l}=rivalCourt42();
 assert.equal(p.mission,'claimant');assert.equal(x.phase,'demand');
 v.parish.power=88;x.due=st.t;synodMonth(v);
 assert(!v.rising&&b.case&&leader(v.i)===l);
 v.order=90;l.legit=80;v.council.anger=[0,0,0];synodMonth(v);
 assert(!b.case&&!p.mission);console.log('redress closes demand')
}
{
 const {v,x,b,p,l,q}=rivalCourt42();
 v.order=92;l.legit=83;q.anger=[0,0,0];decide42(v,x);
 assert(b.lastVote.yes<5&&!v.rising&&!b.case&&!p.mission);console.log('opposed ballot')
}
{
 const {v,x,b,p,l,q}=rivalCourt42();
 l.legit=15;q.anger=[96,96,96];const prev=holder(v.i);
 decide42(v,x);assert.notEqual(holder(v.i),prev);assert.equal(residentLord42(l),p);
 assert.equal(l.nm,p.name);assert(v.inauguration);assert.equal(p.mission,'sovereign');
 assert.deepEqual(courtScores(l),abilitiesOf(p,v.t));
 assert(decodeGame(save42()));const m=leader(chosen),h=synod(s);
 assert.equal(residentLord42(m).uid,p.uid);
 m.amb=.2;m.legit=42;m.v.eom=1;m.piety=80;h.bond.review=st.t;bond42(s);assert.equal(h.bond.mode,'교회 주도');
 m.amb=1;m.legit=89;m.v.eom=10;m.piety=20;h.bond.review=st.t;h.purse=5;const funds=s.gold;bond42(s);
 assert.equal(h.bond.mode,'결별');assert.equal(s.gold,funds+5);assert.equal(h.purse,0);
 SIM.succeed(st,m,'노환으로');readEvents();assert(!m.resident42&&!s.people.some(f=>f.uid===p.uid&&f.mission==='sovereign'));
 console.log('village hero, accession, church rule, reversal, succession')
}
{
 const {v,l,b,p,x}=rivalCourt42();x.due=st.t;synodMonth(v);
 assert(v.rising?.civil);const units=v.rising.line.units;
 assert(units.some(u=>u.attack)&&units.some(u=>!u.attack));
 assert.equal(units.length,new Set(units.map(u=>u.uid)).size);
 for(const u of units)assert(kin(v,u.uid)&&u.uid!==p.uid);
 const save=save42();
 function run(){
  assert(decodeGame(save));while(clock()<40)worldTick();
  assert(!s.rising&&!s.parish.synod.case);
  assert(!s.people.some(q=>q.mission==='claimant'||['추대파','영주파'].includes(q.rescue)));
  return [holder(s.i),s.parish.synod.history.map(e=>e.text),s.people.map(q=>q.uid)]
 }
 const result=run();assert.deepEqual(run(),result);console.log('battle replay',result[0],result[1].slice(0,3))
}
for(const type of ['heir','neighbor']){
 const {v,l,b,p,x}=rivalCourt42();sendHome(x.ref);delete x.ref;
 const origin=l.house,other=leader(0);
 other.legit=80;other.regent=0;other.age=45;
 l.heir={age:22,v:{...l.v},nm:'휴고'};SIM.tr(st,l.id,other.id).ally=st.t+24;
 const candidate=nominees42(v,kin(v,x.priest)).find(c=>c.kind===type);
 assert(candidate);x.candidate=candidate;enthrone42(v,x,false);
 const m=leader(v.i);assert.equal(m.nm,candidate.name);
 if(type==='heir')assert(m.house===origin&&!m.heir&&m.age===22);else assert(m===leader(candidate.at));
 assert(decodeGame(save42()));while(clock()<24)worldTick();console.log('succession',type,holder(v.i))
}
`)(require('node:assert/strict'))
