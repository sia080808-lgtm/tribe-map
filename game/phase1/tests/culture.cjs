const {sources,read}=require('../pack.cjs'),assert=require('node:assert/strict');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+String.raw`
createWorld();for(let t=0;t<81;t++)worldTick();
chosen=4;s=V(4);SIM.succeed(st,leader(4),'병으로');readEvents();assert(s.inauguration);
s.t=s.inauguration.after;courtTurn(s);assert.equal(s.festival.kind,'oath');
s.food=140;s.gold=90;s.t=s.festival.end;courtTurn(s);assert.equal(s.gold,88);assert.equal(s.festival.kind,'banquet');
createWorld();chosen=4;s=V(4);
Object.assign(s.b,{market:1,book:1,fence:1,wall:1,h4:1,h5:1,h6:1,h7:1});
s.food=150;s.order=90;s.lore=55;s.wood=s.gold=150;while(count(s)<24)person();
for(let j=0;j<26;j++){s.t=192+j*24;cultureSeason(s);if(s.t<288)assert.equal(s.arts.school,0);if(s.t<672)assert(s.arts.school<3);const gold=s.gold;cultureSeason(s);assert.equal(s.gold,gold)}
assert.equal(s.arts.school,3);assert(s.arts.trim);assert(s.arts.scores.every(n=>n>0));assert.equal(s.gold+s.arts.spent,150);
s.t+=24;s.hunger=1;cultureSeason(s);assert.equal(s.arts.run,0);s.hunger=0;
const men=s.people.filter(p=>p.sex==='남'&&able(p)&&canEnlist(s,p)&&ageOf(p)>=18);
const lordling=men[0],peer=men[1];
for(let i=0;i<4;i++)commend(s,lordling,'arms');
commend(s,lordling,'wins');assert(lordling.deeds.hero);
peer.friend=lordling.uid;
honourSeason(s);assert(lordling.deeds.squire&&!lordling.deeds.knight);
s.t+=48;honourSeason(s);assert(lordling.deeds.knight);assert.equal(s.festival.kind,'knight');
s.t+=24;courtTurn(s);const coins=peer.coins;honourSeason(s);assert(serviceBand(s,peer));assert.equal(peer.coins,coins+1);
const id=lordling.uid,save=encodeGame(4,0,0,true);assert(decodeGame(save));s=V(4);
assert(kin(s,id).deeds.knight&&s.retinues[0].head===id);
s.people=s.people.filter(p=>p.uid!==id);honourSeason(s);assert.equal(s.retinues.length,0);
console.log('PASS succession, feast, culture, rest, honours, pay, persistence and dissolution')
`)(assert)
