const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
for(const start of [71,99,100]){
 createWorld();
 const v=V(0);
 atVillage(0,()=>{
  v.order=start;rite();assert.equal(v.order,Math.min(100,start+4));
  v.order=start;v.build={key:'h4'};finishHouse(v,v.build);
  assert.equal(v.order,Math.min(100,start+4));assert(v.b.h4);
 });
}
V(0).order=104;V(1).order=83;
assert(decodeGame(encodeGame(0,0,0)));assert.equal(V(0).order,100);assert.equal(V(1).order,83);
for(const i of [1,6]){
 createWorld();const v=V(i);
 v.hunger=1;v.order=18;v.worship.pressure=85;v.worship.strikes=2;
 seasonFaith45(v);
 const found=v.council.minutes.find(e=>e.kind==='이단'&&e.text.includes('생겼다.'));
 assert(found?.text.endsWith(i===1?'들녘의 증인들이 생겼다.':'돌문 공동체가 생겼다.'),JSON.stringify(found));
}
console.log('PASS order cap, previous saves, noun endings in faith records');
`)(assert)
