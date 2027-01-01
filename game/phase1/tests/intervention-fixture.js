function supportFixture(mode,seed=31){
 frontierFixture(seed,'aid');
 while(clock()<20)worldTick();
 const a=V(0),b=V(4),v=V(3);
 if(mode==='food'||mode==='gold'){
  b[mode]=1;
  if(mode==='gold')v.council.links=[{a:0,party:1,source:holder(0),until:st.t+40}];
 }else if(mode==='large'||mode==='revenge'){
  v.council.drill=8
 }
}
function inviteReprisal(){
 // A former helper has poor harvests and a drained treasury. Only fixtures
 // control the circumstances. Diplomacy chooses if/when to go to war.
 const a=V(0),b=V(3);
 Object.assign(a,{food:300,gold:87,order:95,wood:60,stone:60});
 a.b.forge=1;a.council.drill=8;
 Object.assign(b,{gold:2,food:1,order:20});
 b.b.fence=b.b.wall=1;b.council.drill=0
}
