const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;\n'+String.raw`
function boot(seed=17){
 createWorld(seed);
 for(let i=0;i<80;i++)worldTick();
 assert(st.plans);
}
boot(1);
const drill=world.v.map(v=>v.council.drill);
boot(2);assert.notDeepEqual(world.v.map(v=>v.council.drill),drill);
boot(1);assert.deepEqual(world.v.map(v=>v.council.drill),drill);
const raw=JSON.parse(encodeGame(0,1,0)),old=JSON.parse(raw.engine);
delete old.plans;delete raw.paused;raw.engine=JSON.stringify(old);
assert(decodeGame(JSON.stringify(raw))&&st.plans);
// A ruined village should not be punished for the six survivors.
const d=V(3);
st.prov[3].waste=st.t;
refreshLimits();assert.equal(ruinLabel(d),'폐허 1년째');
d.order=70;d.food=100;d.wood=42;d.feud=100;
const people=count(d);
atVillage(3,()=>turn());
assert(d.order>=70);assert.equal(count(d),people);
landLimits.set(d,30);atVillage(3,()=>turn());assert.equal(count(d),people);
st.prov[3].waste=0;refreshLimits();assert.equal(ruinLabel(d),'');
const lender=V(2);
for(const v of world.v)v.food=3;
Object.assign(lender,{food:100,order:90,gold:54});
Object.assign(d,{food:2,order:4,gold:0,wood:0});
for(let j=0;j<3;j++)recover(d,1);
assert.equal(d.gold,5);assert.equal(lender.gold,49);
assert.equal(d.food+lender.food,102);assert(d.food>2);
// No attacker names or origin indices in player-facing unsolved cases.
for(const sub of ['granary','gate','rumor','cattle']){
 SIM.log(st,'sabotage','raw',{sub,prov:3,by:0,caught:false,lords:[3],fx:[{k:'order',at:3,n:-1}]});
 const before=d.order;readEvents();readEvents();
 assert.equal(d.order,before-1);
 assert.equal(world.news[0].b,undefined);assert(!world.news[0].text.includes(villages[0]));
 assert.equal(world.dusk.records[0].text,world.news[0].text);
 SIM.log(st,'sabotage','raw',{sub,prov:3,by:0,caught:true,lords:[3,0]});readEvents();
 assert(world.news[0].text.includes(villages[0]));
}
for(const [kind,subs] of Object.entries({faith:'preach spread convert crush uprising fade',rise:'exile creed wander return caught revolt abandon',loan:'lend paid',works:'start done'})){
 for(const sub of subs.split(' ')){
   SIM.log(st,kind,'raw',{sub,prov:0,lords:[0,1],work:'hall'});readEvents();
   assert.equal(world.news[0].eventId,world.lastId);
   assert(!/[a-zA-Z()]/.test(world.news[0].text));
 }
}
const last=world.news[0];
for(const kind of ['loan','works'])SIM.log(st,kind,'raw',{sub:'pay',work:'hall',big:1,fx:[{k:'gold',from:-1,to:0,n:1}]});
const gold=V(0).gold;readEvents();assert.equal(V(0).gold,gold+2);assert.equal(world.news[0],last);
// Use actual declarations. Force only the plan selection for each branch.
const planner=SIM.plan;
function declare(plan){
 boot();
 SIM.plan=(state,w)=>{w.plan=plan;return {P:plan,fx:plan.battle?[]:[{k:'food',at:4,frac:-.2}]}};
 const w=SIM.declare(st,st.lords[0],st.lords[4],'raid',4,'test');
 SIM.plan=planner;readEvents();dispatchPending();
 return w;
}
const base={a:'storm',d:'hold',when:'day',att:0,def:2,delay:0,gate:'main',env:[],walls:1,battle:true,text:'test'};
declare({...base,a:'ravage',battle:false});
assert(world.pending.some(e=>e.plan?.battle===false));assert(!conflict(4));
const food=V(4).food;readEvents();assert.equal(V(4).food,food);
const resolve=SIM.resolve;
SIM.resolve=()=>assert.fail('A field raid attempted to resolve');
for(let i=0;i<160;i++)worldTick();
SIM.resolve=resolve;
assert.equal(world.fights,0);assert(!world.pending.some(e=>e.plan?.battle===false));
assert(world.news.some(e=>e.text.includes('성을 공격하지')));
let sizes=[];
for(const options of [{},{att:3},{a:'night',d:'watch',when:'night'},{a:'ruse',when:'dawn',gate:'back',walls:0,ok:true,def:-2},{a:'feint',gate:'both',d:'ambush'},{a:'starve',delay:3,d:'scorch'},{a:'ravage',walls:0,d:'sally'}]){
 const plan={...base,...options},w=declare(plan);
 const z=conflict(4).war;sizes.push(z.size);
 assert(z.arrive>=z.reach+8*plan.delay);
 assert.equal(hourName(z.arrive),{night:'밤',day:'낮',dawn:'새벽'}[plan.when]);
 while(clock()<z.arrive)worldTick();
 assert.deepEqual(V(4).raid.plan,plan);
 assert(decodeGame(encodeGame(4,0,0,true)).paused);
 Object.assign(s.b,{fence:1,wall:1,tower:1});
 assert.equal(defense(),Math.max(0,defense(null)+s.raid.extra+plan.def-(plan.walls?0:9)));
 while(clock()<z.end)worldTick();
 assert(!liveWar(w.id));assert.equal(world.fights,1);
}
assert.equal(sizes[1],sizes[0]+3);
console.log('PASS ruins, relief, training, secrets, subtypes, field raids, timings, strengths and reload');
`)(assert);
