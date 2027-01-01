const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld();
// A visible straight road, then the same road cut by a real combatant.
const d=estates[0],nav=paths(d),danger=[300,600,48];
const detour=nav.refugeRoutes([[420,600]],[danger])([180,600]);
assert.equal(detour.index,0);
assert(detour.out.some(k=>k[1]!==600));
let prev=[180,600];
for(const node of detour.out){
 for(let k=0;k<=10;k++)assert(dist(prev.map((v,i)=>v+(node[i]-v)*k/10),danger)>=47);
 prev=node
}
assert.equal(nav.refugeRoutes([[420,600]],[[420,600,98]])([180,600]).index,-1);
const v=V(1);v.alarm={issued:0,short:0};v.food=30;v.stores[4]=0;
v.t=8;issueRations(v);v.t=16;issueRations(v);assert.equal(v.food,24);
assert.equal(settleRations(v,10),0);assert.equal(v.food,20);assert.equal(v.alarm.issued,10);
v.food=2;assert.equal(settleRations(v,10),8);assert.equal(v.food,0);assert.equal(v.alarm.short,8);
createWorld();
const r=world.roads[0],dest=V(r.trip.b),initial=dest.food,amount=r.trip.n;
dest.alarm={blocked:0,clear:0};r.trip.end=0;
const sale=world.trades;
const real=alarmTick;alarmTick=()=>{};
worldTick();worldTick();assert.equal(dest.alarm.blocked,1);assert.equal(dest.food,initial);
delete dest.alarm;worldTick();assert.equal(dest.food,initial+amount);assert.equal(world.trades,sale+1);
alarmTick=real;
createWorld();
let snapshot,until,escaped=0,inside=0,firstShort=false,resumed=false;
const seen=new Set(),residents=new Map();
// Expanded defenses change the sequence of wars. Keep full seven-realm coverage.
while(clock()<950||seen.size<7&&clock()<9600){
 worldTick();
 for(const v of world.v){
  const a=v.alarm;
  if(!a){assert(!v.people.some(p=>p.flight||p.call));continue}
  if(a.clear){resumed=true;continue}
  seen.add(v.i);const z=v.rising||(v.occupation?{id:v.occupation.war,end:v.occupation.clear}:conflict(v.i)?.war);assert(z,'missing cause for alarm');
  assert.equal(a.id,z.id);assert(v.food>=0);
  if(a.short)firstShort=true;
  for(const p of v.people){
   if(p.mission||p.station)continue;
   assert(p.rescue,'civilian still working during alarm '+p.uid);
   if(!p.flight)continue;
   const key=a.id+'/'+p.uid;
   if(!residents.has(key))residents.set(key,p.work);
   assert.equal(p.work,residents.get(key));
   assert.equal(p.job,9);assert(!p.call);assert(!atPost(p));
   if(p.flight.inside){inside++;assert(p.flight.dest);assert.equal(p.path.length,0)}
   else if(p.flight.steps>0&&!p.flight.hiding){
    escaped++;
    if(!snapshot){snapshot=encodeGame(0,0,0);until=z.end+7}
    if(z.line)for(const u of z.line.units)if(u.attack&&u.hp&&u.enter<=clock())
     assert(dist([p.x,p.y],u.pt)>50,'crossing the fight')
   }
  }
 }
 if(clock()===until)var check=encodeGame(0,0,0)
}
assert(escaped&&inside&&firstShort&&resumed);
assert.equal(seen.size,7);
assert(decodeGame(snapshot));while(clock()<until)worldTick();
assert(check===encodeGame(0,0,0),'save resumed differently');
console.log('PASS detours, cutoff, shelter, food, trade escrow, work pause, all-clear, reload',seen.size,residents.size);
`)(assert)
