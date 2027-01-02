const stepTo46=t=>{while(clock()<t)worldTick()};
const reload46=()=>{const raw=encodeGame(0,1,0);assert(decodeGame(raw));return raw};
function makeSect46(v){
 const id='f'+st.nextFaith++;st.faiths[id]={n:sectNames45[v.i],at:v.i,t:0,who:v.people[0].name};
 return id
}
{
 createWorld();
 const v=V(0),r=v.worship.requests[0],p=kin(v,r.target);
 assert(gift45(p.uid,r.k,r.id));
 assert.equal(divine46(v.worship.lore.acts),'전쟁의 신');
 const story=world.grace.book.tales[0];assert.equal(story.places.length,1);
 stepTo46(20);assert(story.places.length>1);assert.equal(story.places.length,new Set(story.places).size);
 const child=person(true),a=v.people[0],b=v.people[1];
 a.soul.example=2;a.soul.belief=b.soul.belief=93;
 inheritKin(child,a,b);heritage46(v,child,a,b);assert(child.soul.origin);assert(child.soul.belief>=60);
 reload46();assert(kin(V(0),child.uid).soul.origin);
 console.log('PASS oral tradition, trade, inheritance')
}
{
 createWorld();const v=V(3),p=servicePool(v,'scout')[0];
 p.soul.belief=p.soul.trust=100;
 assert(sendDream46(v,p,'learn'));assert(!sendDream46(v,p,'alms'));assert.equal(world.grace.pool,3);
 reload46();stepTo46(85);
 const q=kin(V(3),p.uid);console.log('dream',q.soul.lastDream);
 assert(q.soul.lastDream.includes('연습'));
}
{
 createWorld();
 const v=V(3),b=V(0),p=servicePool(v,'scout')[0],saint=b.people.find(p=>!p.mission);
 saint.soul.saint=true;shrine46(b,saint,false);
 leaveResident(b,saint,'별세');assert(shrineHere46(b).dead);
 p.coins=4;assert(pilgrim46(v,p));assert.equal(p.mission,'pilgrim');
 reload46();stepTo46(13);assert.equal(V(0).worship.lore.visits,1);assert.equal(V(0).worship.lore.trade,1);
 assert.equal(kin(V(3),p.uid).coins,3);
 stepTo46(25);assert.notEqual(kin(V(3),p.uid).mission,'pilgrim');console.log('PASS tomb, pilgrim cost, benefit and return')
}
{
 createWorld();
 const v=V(3),id=makeSect46(v),pool=servicePool(v,'relief');
 for(const p of pool.slice(0,3))p.soul.sect=id;
 syncCreed45(v);v.order=17;v.worship.pressure=90;
 dissent46(v);assert(v.rising?.sect46);assert(v.worship.lore.elder);
 const soldiers=v.rising.line.units;assert(soldiers.every(u=>kin(v,u.uid)));
 assert(soldiers.every(u=>!!kin(v,u.uid).soul.sect===u.attack));
 reload46();stepTo46(30);
 assert(!V(3).rising);console.log('PASS civil war, actual combatants, reload and end',world.grace.history.find(e=>e.kind==='종교 내전').line)
}
{
 createWorld();
 const v=V(3),id=makeSect46(v);
 join45(v,id,Math.ceil(count(v)*.75)-1);syncCreed45(v);leader(3).piety=20;dissent46(v);assert.notEqual(leader(3).faith,id);join45(v,id,Math.ceil(count(v)*.75));syncCreed45(v);dissent46(v);assert.equal(leader(3).faith,id);console.log('PASS conversion');
}
{
 createWorld();
 stepTo46(8);const v=V(0),b=sovereign(0),a=sovereign(3);
 const p=v.people[0];p.soul.saint=true;const h=shrine46(v,p,false);
 h.faith=SIM.faithOf(a);b.faith=makeSect46(v);a.piety=95;a.cd.war=0;a.regent=false;
 V(3).worship.lore.visited=[h.uid];V(3).food=70;
 const w=holyWar46();assert(w?.holy46);readEvents();assert(world.pending.some(n=>n.war===w.id));
 stepTo46(115);assert(world.grace.book.war.result);console.log('PASS holy war',world.grace.book.war)
}
