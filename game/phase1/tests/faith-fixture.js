createWorld();
assert.equal(world.grace.pool,4);
assert(world.v.every(v=>v.worship.requests.length===1&&v.people.every(p=>Number.isFinite(p.soul.belief))));
{
 const v=V(0),r=v.worship.requests[0],p=kin(v,r.target),q=kin(v,r.by);
 const before=q.soul.belief;
 assert(p!==q);assert(!gift45(p.uid,r.k,r.id+1));
 assert(gift45(p.uid,r.k,r.id));assert.equal(world.grace.pool,3);
 assert(!gift45(p.uid,'heal'));assert(q.soul.belief>before);
 assert(!gift45(p.uid,r.k,r.id));
 assert(shelter45(v,p,1));assert(!shelter45(v,p,2));
 assert(gift45(p.uid,'heal'));assert.equal(world.grace.pool,1);
 assert(p.soul.saint&&p.renown>=8);
 const data=encodeGame(0,0,0,true);
 assert(decodeGame(data));assert.equal(encodeGame(0,0,0,true),data);
 assert.equal(world.grace.pool,1);assert(blessed45(living45(p.uid).p,'heal',1));
 while(clock()<40)worldTick();assert(!living45(p.uid).p.soul.gift);
 console.log('PASS family, no stacking, cost, rescue, saint, reload, expiration')
}
{
 createWorld();
 const v=V(3),g=world.grace;
 v.ritual=9;v.parish.service=0;
 const [p,q,r]=v.people.filter(p=>!civicOf(v,p));
 p.soul.belief=98;p.soul.saint=true;q.soul.belief=95;q.soul.saint=true;r.soul.belief=50;
 serviceVisit(v,p);serviceVisit(v,p);assert.equal(g.points49,32);
 serviceVisit(v,q);serviceVisit(v,r);assert.equal(g.pool,5);assert.equal(g.points49,9);
 thank49(v,'풍년');
 const n=v.food;v.food=3;assert(!offer45(v));v.food=n;
 assert(offer45(v));assert(!offer45(v));assert.equal(v.food,n-3);assert.equal(g.pool,6);
 assert(miracle45());assert(!miracle45());assert.equal(g.pool,0);
 assert(!gift45(p.uid,'study'));assert.equal(earn45(v,12,'예배','시험'),4);
 assert.equal(earn45(v,1,'예배','시험'),0);
 console.log('PASS worship dedup, offering, hunger, world miracle and caps')
}
{
 createWorld();
 const v=V(3),d=v.worship;
 v.food=0;v.order=10;v.hunger=1;d.neglect=2;
 seasonFaith45(v);assert(!believers45(v).length);
 seasonFaith45(v);syncCreed45(v);
 assert.equal(believers45(v).length,1);const id=st.prov[v.i].creed;
 assert.equal(st.faiths[id].uid,believers45(v)[0].uid);
 assert(policy45(v,'ban'));assert(barred45(v));assert(!policy45(v,'bread'));
 seasonFaith45(v);assert.equal(believers45(v).length,1);
 for(const w of world.v)w.t=24;
 assert(!barred45(v));const trust=mean45(v,'trust');assert(policy45(v,'reform'));assert(mean45(v,'trust')>trust);
 console.log('PASS sustained hardship, real founder, suppression, expiry, reform')
}
{
 createWorld();
 const p=V(3).people.find(q=>!q.mission&&!civicOf(V(3),q));
 assert(gift45(p.uid,'study'));
 const w=V(1),a=leaveResident(V(3),p,'이주');
 const other=atVillage(w.i,()=>person(false,a));
 assert.equal(other.uid,p.uid);assert.equal(living45(p.uid).v,w);assert(blessed45(other,'study',2));
 console.log('PASS migration identity')
}
for(const mode of ['watch','rotate','favor','one']){
 createWorld();
 let n=0;for(let step=0;step<3840;step++){
  worldTick();
  const g=world.grace;
  assert(g.pool>=0&&g.pool<=12&&g.earned<=6);
  if(step%80===0){
   const i=mode==='rotate'?n++%7:3;
   const v=V(i),r=v.worship.requests[0];
   if(mode==='one')gift45('3-0','guard');
   if(r&&(mode==='rotate'||mode==='favor'))gift45(r.target,r.k,r.id);
  }
 }
 console.log(mode,clock(),world.grace.pool,world.grace.spent,world.v.map(v=>[count(v),mean45(v,'belief'),believers45(v).length].join('/')).join(' '))
}
