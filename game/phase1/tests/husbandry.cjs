const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld(9243);
const go=t=>{while(clock()<t)worldTick()};
const save=()=>encodeGame(2,0,0,true);
const replay=t=>{const before=save();go(t);const after=save();assert(decodeGame(before));go(t);assert(save()===after,'diverged at '+t)};
const hand=(i,id)=>V(i).people.find(p=>p.id===id);
const base=()=>V(2).stud;
// The resident assigned to catch a horse can change. Follow the job and the animal.
createWorld(12);go(4);assert.equal(hand(2,3).outwork.hit,false);
go(8);assert.equal(base().game,0);assert(base().miss>0);
createWorld(9243);
const findJob=(kind,phase)=>V(2).people.find(p=>p.outwork?.kind===kind&&p.phase===phase);
go(10.4);const hunter=V(5).people.find(p=>p.outwork?.kind==='hunt'&&p.outwork.hit);assert(hunter);
go(13.5);assert.equal(hunter.phase,2);assert(!V(5).stud.game);
go(19);const worker=findJob('catch',1);assert(worker?.outwork.hit);
const id=worker.id;
replay(22);assert.equal(hand(2,id).phase,2);assert.equal(base().trained,0);
replay(25);assert.equal(hand(2,id).phase,3);assert.equal(base().trained,0);
assert(V(5).stud.game&&V(5).hides);
replay(31);assert.equal(base().trained,1);assert(base().pair);
assert(base().plough&&base().freight);
go(41);const z=world.politics.agents.find(x=>x.horse);assert(z&&z.arrive-z.at===8);
assert(V(z.a).stud.adults.some(h=>h.id===z.horse&&h.role==='post'));
go(99);let cartHorse=world.roads.some(r=>r.trip?.horse);
replay(113);assert.equal(base().born,1);const foal=base().young[0].id;
assert(!base().adults.some(h=>h.id===foal));
go(216);assert.equal(findJob('train',0).outwork.foal,foal);replay(229);
assert(!base().young.some(h=>h.id===foal));assert(base().adults.some(h=>h.id===foal));
go(243);assert.equal(findJob('catch',1).outwork.hit,false);const old=base().trained;
go(247);assert.equal(base().trained,old);
let war;while(!war&&clock()<1800){worldTick();war=world.roads.map(r=>r.war).find(w=>w?.charger&&w.field.warhorse&&w.line?.units.some(u=>u.mounted))}assert(war.charger&&war.field.warhorse&&war.line.units.some(u=>u.mounted));
assert(!V(war.a).stud.adults.includes(war.charger));
replay(clock()+25);
for(let i=0;i<11000;i++){
 worldTick();
 cartHorse ||= world.roads.some(r=>r.trip?.horse);const occupied=new Set();
 for(const v of world.v){
  assert.equal(stock(v,2),v.stud.adults.length);
  assert(v.food>=0&&v.wood>=0&&v.stone>=0);
  for(const h of [...v.stud.adults,...v.stud.young,...v.stud.sick]){
   assert(!occupied.has(h.id),'duplicate '+h.id);occupied.add(h.id)
  }
  if(v.alarm&&!v.alarm.clear)assert(!v.people.some(p=>p.outwork&&!p.mission&&!p.rescue));
 }
 for(const r of world.roads)for(const h of [...(r.trip?.herd||[]),r.war?.charger].filter(Boolean)){
  assert(!occupied.has(h.id));occupied.add(h.id)
 }
}
assert(cartHorse);assert(world.v.some(v=>v.stud.boards));

// Start a staffed mill without waiting for a particular world's construction,
// harvest and shift schedules to line up. Use the production shift clock.
createWorld(17);atVillage(2,()=>{
 const miller=s.people.find(p=>able(p)&&ageOf(p)>=18&&!limitedWork(p)&&!p.station);
 assert(miller,'need a miller');
 s.b.mill=1;s.food=10;s.stud.grain=5;
 cancelTask(s,miller);
 Object.assign(miller,{job:trades.mill.job,phase:1,path:[]});
 clockIn(miller);
 assert.equal(staffOf(s,'mill'),miller);
 const cycle=trades.mill.cycle;
 function check(t,grain,flour){
  s.t=t;
  assert(shiftTick(miller,dayTime(t)));
  assert.equal(s.stud.grain,grain,'grain at '+t);
  assert.equal(s.stud.flour||0,flour,'flour at '+t);
  assert.equal(s.food,10,'milling must not add food twice')
 }
 check(cycle-.1,5,0); // no early output
 check(cycle,2,3);
 check(cycle,2,3);    // no double processing at the same time
 check(2*cycle,0,5);  // only two units left
 check(3*cycle,0,5);  // an empty mill cannot produce flour
});
console.log('PASS mill shift timing, grain conversion, partial and empty batches, food conservation');
createWorld();atVillage(2,()=>{
 const n=stock(s,2);s.hunger=1;horseTurn(s);horseTurn(s);assert(!stock(s,2));assert.equal(s.stud.sick.length,n);
 s.t+=24;s.food=90;s.hunger=0;horseTurn(s);assert.equal(stock(s,2),n);
 const h=takeHorse(s,freeHerd(s)[0]);returnCharger({a:2,charger:h,held:true,resolved:true,id:12});
 assert(s.stud.sick.includes(h));assert.equal(stock(s,2),n-1);
 s.t+=48;horseTurn(s);assert.equal(stock(s,2),n)
});
console.log('PASS production, hunting, capture, training, foaling, military and civilian use, treatment, save continuity, 11000 ownership checks')
`)(assert)
