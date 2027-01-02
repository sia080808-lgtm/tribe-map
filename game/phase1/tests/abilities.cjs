const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
const validate=()=>{
 const state=JSON.stringify(world);
 for(const v of world.v)for(const p of v.people){
  assert(p.ability&&p.ability.genes.length===8);
  const vals=abilitiesOf(p,v.t).concat(healthScore(v,p),score100(p.ability.energy),crafts40.map((_,j)=>craftScore(p,j)),crafts40.map((_,j)=>aptitude(p,j,v.t)));
  assert(vals.every(n=>Number.isInteger(n)&&n>=0&&n<=100),p.uid+' '+vals)
 }
 assert(state===JSON.stringify(world))
};
createWorld(9243);validate();
const vals=world.v.map(v=>v.people.map(p=>abilitiesOf(p,v.t)));
createWorld(9243);assert.deepEqual(vals,world.v.map(v=>v.people.map(p=>abilitiesOf(p,v.t))));
const subject=V(0).people[0],ability=abilitiesOf(subject,0);
const original=aptitude(subject,1,0);
subject.ability.energy=0;
assert(aptitude(subject,1,0)<original);assert.deepEqual(ability,abilitiesOf(subject,0));
const prior=craftScore(subject,1);trainCraft(subject,1,10,0);assert(craftScore(subject,1)>prior);
createWorld(9243);for(let j=0;j<4500;j++){worldTick();if(j%200===0)validate()}
const bytes=encodeGame(0,0,0,true);
for(const v of world.v)for(const p of v.people)delete p.ability;
delete world.abilitySeed;const legacy=encodeGame(0,0,0,true);
assert(decodeGame(legacy));validate();const migrated=encodeGame(0,0,0,true);
assert(decodeGame(legacy));assert(migrated===encodeGame(0,0,0,true));assert(decodeGame(bytes));validate();
assert(bytes===encodeGame(0,0,0,true));
console.log('PASS 8 abilities, 18 trades, score boundaries, energy, training, stable identity, save migration, passive reads');
`)(assert)
