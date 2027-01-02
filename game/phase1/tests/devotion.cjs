const {sources,read}=require('../pack.cjs');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;\n'+String.raw`
createWorld();
{
 const v=V(3),p=v.people.find(p=>!civicOf(v,p)),g=world.grace,a=p.soul;
 for(const [b,n] of [[0,4],[19,4],[20,7],[39,7],[40,10],[59,10],[60,13],[79,13],[80,16],[100,16]]){
  assert.equal(yield49({belief:b}),n);assert.equal(yield49({belief:b,saint:true}),2*n);assert.equal(yield49({belief:b,sect:'other'}),0)
 }
 assert.deepEqual([0,9,10,24,25,49,50,74,75,100].map(divide49),[0,0,1,1,2,2,3,3,4,4]);
 for(const [m,expected] of [[0,0],[1,22],[2,43]]){
  delete g.points49;g.visits=m;begin49();begin49();assert.equal(g.points49,expected);
 }
 a.belief=80;v.ritual=3;v.parish.service=0;
 serviceVisit(v,p);serviceVisit(v,p);assert.equal(g.points49,59);assert.equal(a.prayers49,1);
 v.parish.visits=[];serviceVisit(v,p);assert.equal(g.pool,5);assert.equal(g.points49,10);assert.equal(a.points49,32);
 g.earned=6;account49(v,p);assert.equal(g.points49,10);assert.equal(a.points49,48);
 g.pool=0;g.season=-1;faithTick45();assert.equal(g.pool,1);assert.equal(g.points49,10);
 v.food=2*count(v)+2;assert(!thanksgiving49(v));thank49(v,'승전');assert(!thanksgiving49(v));
 v.food+=10;v.gold=3;v.parish.stage=2;v.parish.power=55;
 assert(thanksgiving49(v));assert(!thanksgiving49(v));
 assert(thanksgiving49(v,true));assert(!thanksgiving49(v,true));
 assert.equal(v.gold,1);assert.equal(v.food,2*count(v)+3);assert.equal(g.pool,4);
 assert.equal(v.worship.ledger49.festUntil,v.t+16);
 const data=encodeGame(3,0,0,true);assert(decodeGame(data));assert.equal(encodeGame(3,0,0,true),data)
}
console.log('PASS devotion rates, old progress, single attendance, caps, rites and persistence')
`)(require('node:assert/strict'))
