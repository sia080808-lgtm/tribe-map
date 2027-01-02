// Succession belongs to the seat. A lord's winter grant reaches each
// holding, while village suppers use their own previously budgeted grain.
function courtSafe(v){
 return !v.alarm&&!v.raid&&!v.risk&&!v.rising&&!v.occupation&&!v.lordReturn&&!v.returnParade&&
  !ruins.has(v)&&!(v.raidAt>=v.t&&v.raidAt-v.t<6)
}
function courtEvent(v,t){
 const e=v.festival;
 return e&&t>=e.start&&t<e.end&&e.ruler===holder(v.i)&&courtSafe(v)?e:null
}
function callCourt(v,title){
 if(!v||ruins.has(v))return;
 const l=leader(v.i);
 if(l.seat!==v.i||!l.alive)return;
 v.inauguration={ruler:holder(v.i),title,after:v.t+3};
 delete v.festival
}
function startFestival(v,title,kind,food=0,gold=0){
 const start=v.t,end=start+(kind==='oath'?9:13);
 v.festival={title,kind,start,end,food,gold,ruler:holder(v.i)};
 const message=title+' · '+(kind==='knight'?leader(v.i).nm+'의 서임 · 무장 비용 금화 '+gold:kind==='oath'?leader(v.i).nm+'의 통치 서약':kind==='grant'?'영주가 각 영지에 음식을 내렸다.':'주민들과 음식을 나눈다. 곡식 '+food+(gold?' · 금화 '+gold:''));
 broadcast(message,'행사',v.i);
 world.news[0].major=true
}
function courtTurn(v){
 const i=v.i,l=leader(i),e=v.festival,q=v.inauguration;
 if(q&&(q.ruler!==holder(i)||l.seat!==i))delete v.inauguration;
 if(e&&(e.ruler!==holder(i)||!courtSafe(v)||v.t>=e.end)){
  delete v.festival;
  if(e.kind==='oath'&&e.ruler===holder(i)&&l.seat===i){
   if(!courtSafe(v)){callCourt(v,e.title);return}
   const food=Math.ceil(count(v)/2);
   if(!v.hunger&&v.food>=food+2*count(v)&&v.gold>=4){
    v.food-=food;v.gold-=2;v.order=Math.min(100,v.order+5);
    startFestival(v,'취임 축하 잔치','banquet',food,2)
   }else add('식량과 금화를 아끼기 위해 서약만 마쳤다.','행사')
  }
 }
 if(v.inauguration&&v.t>=v.inauguration.after&&courtSafe(v)){
  const title=v.inauguration.title;delete v.inauguration;
  startFestival(v,title,'oath')
 }
}
function realmGrants(previous){
 for(const v of world.v){
  const n=st.prov[v.i].feast||0;
  if(n<=previous[v.i]||n<4||!courtSafe(v)||v.hunger||v.festival||v.inauguration)continue;
  // The simulation has already paid from the ruler's treasury.
  startFestival(v,'영주가 내린 겨울 잔치','grant')
 }
}
