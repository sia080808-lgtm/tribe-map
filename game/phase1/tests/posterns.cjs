const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld();
let n=0;
for(let i=0;i<7;i++)for(const l of [2,3,4,5]){
 const d=fortPlan(i,l),gates=rampartShape(d).posterns;
 assert(gates.length>=2);
 if(i===0)assert.equal(gates.length,2);
 for(const g of gates){
  assert(!waterAt(i,g.x,g.y));assert(dist([g.x,g.y],d.gate)>54);
  const pt=(a,t)=>[g.x+g.ax*a+g.ay*t,g.y+g.ay*a-g.ax*t];
  for(const side of [-1,1])for(const at of [0,g.span/3,-g.span/3]){
   const u={prev:pt(at,-side*21),pt:pt(at,side*23),road:{},walking:true};
   stopAtPostern(d,u);
   assert(!u.road&&!u.walking&&dist(u.pt,pt(at,-side*8))<.001);n++
  }
  const near={prev:pt(-15,6),pt:pt(14,6),walking:true};
  stopAtPostern(d,near);assert(near.walking)
 }
 const u={prev:front(d,16),pt:front(d,-16),walking:true};
 stopAtPostern(d,u);assert(u.walking)
}
console.log('PASS posterns',n,'blocked, main gate and tangent routes preserved')
`)(assert)
