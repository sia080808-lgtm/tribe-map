const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
createWorld();
for(let i=0;i<7;i++){
 const v=V(i),d=estates[i],site=waterSite(d);
 for(let level=1;level<=5;level++){
  const g=fortPlan(i,level);
  assert.deepEqual(waterSite(g),site);
  assert(insideRing(g,site)&&clearProp(g,...site,31,56,10),[i,level]);
  for(const side of [-30,30]){
   const p=offset(site,side,10);
   assert.deepEqual(paths(g).snap(p),p);assert(dist(footway(g,g.square,p).nodes.at(-1),p)<1)
  }
 }
}
function to(t){while(clock()<t)worldTick()}
to(23);
const save=()=>encodeGame(0,0,0,true);
const initialWater=save();
assert(world.v.some(waterHand));
for(const v of world.v)if(waterHand(v))assert(!servicePool(v,'relief').includes(waterHand(v)));
to(100);const result=save();assert(decodeGame(initialWater));to(100);assert(save()===result,'restore');
assert(world.v.every(v=>v.water.trips>0||v.water.fire>0));
assert.equal(world.v.reduce((a,v)=>a+v.water.fire,0),world.covert.stats.bucket);
assert(decodeGame(initialWater));const v=world.v.find(waterHand),p=waterHand(v);
ignite(v,'h2');assert(!v.water.run);assert(!p.rescue||v.damage.h2.team.some(b=>b.uid===p.uid));
const legacy=JSON.parse(save());
for(const q of legacy.world.v)if(!q.water.run)delete q.water;
legacy.world.v[v.i].damage.h2.well=estates[v.i].square;
assert(decodeGame(JSON.stringify(legacy)));
const f=V(v.i).damage.h2;assert.deepEqual(f.well,waterSite(estates[v.i]));
assert(f.team.length&&f.team.every(b=>dist(b.carry.nodes[0],f.well)<34));to(50);
assert(V(v.i).water.fire>0);
console.log('PASS water sites, 35 plans, delivery, emergency priority, replay and legacy fire');
`)(assert);
