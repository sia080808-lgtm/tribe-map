// Reproducible civil split using existing residents. No test code is in the APK.
function rivalCourt42(i=3,seed=9243){
 createWorld(seed);chosen=i;s=V(chosen);
 const v=s,l=leader(v.i),q=v.council;
 for(const p of v.people){
  if(able(p)){cancelTask(v,p);p.job=9;p.phase=0;p.path=[]}
 }
 assignCivic(v);
 const priest=office(v,'priest'),pool=nominees42(v,priest);
 const p=servicePool(v,'relief').find(p=>!civicOf(v,p));
 p.deeds={hero:0,arms:6,care:4,wins:4,works:4};p.renown=40;p.coins=21;
 v.parish.power=100;v.parish.staff=1;v.parish.attendance=5;
 v.order=24;l.legit=41;q.anger=[97,99,34];q.pay=1;q.drill=9;q.guards=1;
 synodMonth(v);
 const b=synod(v);b.case.due=st.t;synodMonth(v);
 if(b.case.candidate.uid!==p.uid)throw Error('hero did not accept');
 return {v,l,q,p,priest,b,x:b.case}
}
