const {sources,read}=require('../pack.cjs');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;'+String.raw`
createWorld(7281);
assert(world.v.every(v=>!v.build));
while(clock()<24)worldTick();
for(const v of world.v){
 assert(!v.b.h4&&!v.b.barn);
 assert.equal(v.wards54.well,1)
}
assert.equal(V(2).wards54.stable,1);
const saved56=encodeGame(0,1,0);
function replay56(){
 while(clock()<72)worldTick();
 return encodeGame(0,1,0)
}
const replayed56=replay56();assert(decodeGame(saved56));assert(encodeGame(0,1,0)===saved56);assert(replayed56===replay56());
createWorld();
const v56=V(1);
Object.assign(v56,{food:90,order:90,gold:80,lore:85,t:1000,risk:1});
assert.equal(chooseWorks56(v56,'h4',true),'fence');
v56.risk=0;assert.equal(chooseWorks56(v56,'h4',true),'h4');
assert.equal(chooseWorks56(v56,null,false),'barn');
Object.assign(v56.b,{wall:1,book:1,barn:1,tower:1,forge:1,mill:1});
for(const k of ['book','barn','mill','forge','tower']){
 openSite56(v56,k);v56.wards54.batches[k]=100;
 assert.equal(workshopStage54(v56,k),1)
}
v56.hunger=1;
for(let j=0;j<500;j++){v56.t++;developSites54(v56)}
assert.equal(v56.wards54.sites.tower.use,0);
v56.hunger=0;v56.harvest=82;
for(let j=0;j<96;j++){v56.t++;developSites54(v56)}
for(const k of ['book','barn','mill','forge','tower'])assert.equal(workshopStage54(v56,k),1);
for(let j=0;j<400;j++){v56.t++;developSites54(v56)}
for(const k of ['book','barn','mill','forge','tower']){
 assert.equal(workshopStage54(v56,k),2,k);
 openSite56(v56,k);
 assert.equal(workshopStage54(v56,k),1);assert.equal(v56.wards54.batches[k],0)
}
const away56=V(4).people[0];away56.house='h12';
assert(!estates[1].sites.h12);
assert(sendErrand(v56,v56.people[2],'buy55',away56));
console.log('PASS early works, priority, pause, first stages, rebuild, merchant from outer ward and deterministic saves')
`)(require('node:assert/strict'))
