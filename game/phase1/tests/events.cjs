const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;\n'+String.raw`
createWorld();
for(let i=0;i<80;i++)worldTick();
const snapshot=SIM.view(st);
for(const v of world.v){
  assert.equal(capacity(v),Math.min(4*houseCount(v),Math.round(snapshot.villages[v.i].living.cap)));
  const input=villageInput(v);
  SIM.sync(st,v.i,input);
  assert.equal(st.prov[v.i].xAtk,input.attack);
  assert.equal(st.prov[v.i].xDef,input.defense);
}
const u=V(0),v=V(1),n=world.news.length;
u.gold=3;v.gold=0;u.food=21;v.order=97;
SIM.log(st,'due','hidden',{fx:[{k:'gold',from:0,to:1,n:7}]});
SIM.log(st,'trade','shadow',{fx:[{k:'order',at:1,n:15},{k:'food',at:0,frac:-.5}]});
SIM.log(st,'unknown','unlisted',{fx:[{k:'gold',from:-1,to:0,n:4}]});
SIM.log(st,'works','progress',{work:'road',prov:1,fx:[{k:'gold',from:1,to:-1,n:1}]});
readEvents();
assert.deepEqual([u.gold,v.gold,u.food,v.order,world.news.length],[4,2,11,100,n]);
const saved=encodeGame(0,1,0);
assert(decodeGame(saved));readEvents();
assert.equal(saved===encodeGame(0,1,0),true);
const src=V(0),dest=V(1);
landLimits.set(dest,11);
// Households move together and the steward's line stays, so the one free resident is a single commoner.
src.people.forEach((p,i)=>p.mission=i<count(src)-1?'army':'');
applyFx({fx:[{k:'people',at:1,n:4*st.scale,from:0}]});
assert.deepEqual([count(src),count(dest),houseCount(dest),capacity(dest)],[9,11,3,11]);
assert(src.people.every(p=>p.mission));
assert.equal(new Set(dest.people.map(p=>p.id)).size,count(dest));
landLimits.set(dest,17);
applyFx({fx:[{k:'people',at:1,n:2*st.scale,from:0}]});
assert.equal(count(dest),11);
src.people.forEach(p=>p.mission='');
applyFx({fx:[{k:'people',at:0,frac:-.7,to:1}]});
assert.deepEqual([count(src),count(dest)],[6,12]);
Object.assign(dest.b,{h4:1,h5:1,wall:1,tower:1,barn:1,market:1});
applyFx({fx:[{k:'ruin',at:1,frac:1},{k:'order',at:1,n:-200}]});
assert.deepEqual([Object.keys(dest.b).length,houseCount(dest),capacity(dest),dest.order],[5,5,17,0]);
createWorld();
for(let i=0;i<80;i++)worldTick();
SIM.log(st,'works','raw',{prov:4,work:'minster',big:1});
SIM.log(st,'improve','raw',{prov:5,improve:'drain'});
SIM.log(st,'peace','raw',{lords:[0,2],prov:3,terms:'annex'});
SIM.log(st,'pest','raw',{prov:2,fx:[{k:'people',at:2,frac:-.2}]});
readEvents();
assert.equal(count(V(2)),8);
assert.deepEqual(world.news.slice(0,4).map(e=>e.text),[
 '브린웰에 병이 퍼졌다. 집집마다 문을 걸어 잠갔다.',
 '이제 엘름포드 영주가 딘우드도 다스린다.',
 '웨스트펜에서 물길을 파서 젖은 땅을 말렸다.',
 '솔트위크에 큰 성당을 짓기 시작했다.'
]);
assert(V(3).log.some(e=>e.text===world.news[1].text));
console.log('PASS hidden ledger, restore, travel, housing, strength and short news');
`)(assert);
