function step47(t){while(clock()<t)worldTick()}
function reload47(){const data=encodeGame(3,1,0);assert(decodeGame(data));return V(3)}
function setup47(){
 createWorld();const v=V(3),b=book47(v);
 b.next=0;b.m=[98,95,95,98,2,100];
 const p=v.people[1],q=v.people[5];
 assert(gift45(p.uid,'heal'));q.rival=p.uid;
 const x=openCharge47(v,true);assert(x);assert.equal(x.uid,p.uid);
 x.suspicion=100;
 return v
}
{
 createWorld();for(const v of world.v)delete v.worship.inquest;
 const v=reload47();assert.equal(book47(v).files.length,0);assert(!current47(v));
 assert.equal(openCharge47(v,true),undefined);console.log('PASS calm + previous save')
}
{
 const v=setup47(),x=current47(v),b=book47(v);
 assert(pray47(v,x,'insight'));assert.equal(world.grace.pool,1);
 assert(!pray47(v,x,'insight'));assert(!pray47(v,x,'peace'));
 assert(pray47(v,x,'truth'));assert(!pray47(v,x,'mercy'));assert.equal(world.grace.pool,0);
 assert.equal(world.grace.book.oracle,period45());
 const w=reload47();step47(32);
 const file=book47(w).files[0]||current47(w);assert(!file.dream);
 assert(file.log.some(e=>/신탁|고발을 거두/.test(e.msg)));
 console.log('PASS oracle, costs, interrupted or answered')
}
{
 let v=setup47(),x=current47(v);const p=kin(v,x.uid);
 const q=v.people.find(w=>w!==p&&w.uid!==x.by&&!w.mission);
 x.heard.push({uid:q.uid,name:q.name,side:1,place:'시장'});
 x.stage=2;x.next=1;
 step47(2);assert(x.writ);assert.equal(p.custody,x.writ);
 const at=x.next,uid=x.uid;
 v=reload47();x=current47(v);assert.equal(x.writ,kin(v,uid).custody);
 assert.equal(x.actors.length,new Set(x.actors.map(a=>a.uid)).size);
 step47(at+54);const file=book47(v).files[0];assert(file);assert(!file.fatal);
 assert(!custody(v).some(e=>e.charge===x.id));assert(!kin(v,uid)?.custody);
 assert(!v.people.some(p=>['가족 면회','증언 출석','고발인 출석','성문 탄원'].includes(p.rescue)));
 console.log('PASS actual arrest, reload, judgment and release',file.result)
}
{
 const v=setup47(),x=current47(v),p=kin(v,x.uid),q=kin(v,x.by);
 const h=v.people.find(w=>w!==p&&w!==q&&able(w));
 h.job=q.job=7;h.phase=q.phase=1;assert.equal(meeting47(v,q,h),'교회');
 spread47(v,x,p);assert(x.heard.length>1);assert.equal(x.proof,0);
 x.stage=1;carry46(v,V(5),h);assert(book47(V(5)).travel);const old=book47(V(5)).m[3];
 carry46(v,V(5),h);assert.equal(book47(V(5)).m[3],old);
 x.retracted=true;inquestTick47(v,false);assert(!current47(v));assert(!p.custody);
 console.log('PASS hearsay, route and dismissal')
}
{
 const v=setup47(),x=current47(v),p=kin(v,x.uid);
 x.stage=3;x.fatal=true;
 close47(v,x,'박해로 목숨을 잃었다.',true);
 assert(!kin(v,x.uid));book47(v).m[4]=75;review47(v,x);
 assert(x.martyr&&x.restored);assert(v.worship.lore.saints.find(h=>h.dead&&h.uid===x.uid));
 console.log('PASS posthumous restoration, shrine')
}
for(const era of [0,2,3,4]){
 const v=setup47(),x=current47(v),p=kin(v,x.uid),b=book47(v);
 x.at=Array.from({length:150},(_,i)=>i).find(i=>traitRoll('sentence/'+x.uid+'/'+i)()<.15);
 x.era=era;x.stage=3;x.strict=true;x.suspicion=100;b.m[5]=100;
 v.parish.power=100;Object.assign(leader(v.i).v,{in:1,eom:9});leader(v.i).piety=98;
 callCourt47(v,x,p);assert(x.writ);world.grace.pool=12;
 if(era===3){assert(pray47(v,x,'guard'));assert.equal(world.grace.pool,7)}
 if(era===0||era===4)assert(!pray47(v,x,'guard'));
 decide47(v,x,p);
 assert.equal(!!x.fatal,era===2);assert.equal(!!kin(v,x.uid),era!==2);
 if(era===3)assert(x.result.includes('수호'));
 console.log('PASS era and protection',era,x.result)
}
