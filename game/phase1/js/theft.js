// A separate stream keeps camera changes and clue searches out of the war AI.
function theftRoll(){
 world.justiceSeed=(Math.imul(world.justiceSeed??(world.seed^27941),1664525)+1013904223)>>>0;
 return world.justiceSeed/4294967296
}
function theftOpen(v){
 return !sealed(v)&&!v.raid&&!v.incident&&!v.occupation&&!v.rising&&!ruins.has(v)&&!Object.keys(v.damage||{}).length
}
function startTheft(v,p){
 if(!theftOpen(v)||v.theft)return;
 const d=estates[v.i],t=clock(),targets=[];
 if(v.i===4&&stock(v,4)>=2)targets.push(['소금 창고','소금',4,offset(saltYard(d),-18,15)]);
 if(v.food>count(v)+2&&working(v,'barn'))targets.push(['곡물 창고','밀',0,offset(d.barn,0,19)]);
 if(v.gold>3)targets.push(working(v,'market')?['장터','은화',-1,offset(d.market,0,18)]:['민가','은화',-1,offset(d.homes[0],0,18)]);
 if(!targets.length)return;
 const fraud=p&&v.gold>3&&(p.trait===4||theftRoll()<.35);
 const [site,goods,key,door]=fraud?targets.at(-1):targets[Math.floor(theftRoll()*targets.length)];
 const visitor=p?null:takeVisitor(v,'stranger',Math.floor(theftRoll()*world.roads.length));
 if(!p&&!visitor)return;
 const traveler=enlisted(visitor);
 const route=footway(d,p?[p.x,p.y]:d.exit,door),end=tread(route,1).slice(0,2);
 const pit=p?doorOf(v,p):front(d,64,46),hide=footway(d,end,pit),witness=offset(d.homes[0],17,24);
 const z=v.theft={start:t,site,goods,key,route,end,hide,clues:[],loss:0,found:0,
  visitor,uid:p?.uid,fraud:!!fraud,name:p?p.name:traveler.name,at:t+limit(route.total/139,2.5,6)};
 if(p){cancelTask(v,p);p.rescue=fraud?'거짓 장부 작성':'훔칠 기회 엿보기';p.phase=0;p.job=9;p.path=[];p.task=''}
 z.hit=z.at+1.5;z.gone=z.hit+limit(hide.total/140,2.4,6);
 const talk=footway(d,end,witness);
 z.search=[footway(d,gaolDoor(v),end),talk,footway(d,tread(talk,1),tread(hide,1))];
 return z
}
function theftNote(v,z,txt){
 minute(v.i,z.fraud?'사기':'절도',z.site+' · '+txt,-1,true)
}
function closeTheft(v,z,outcome){
 const p=z.uid&&kin(v,z.uid);
 if(p&&!p.custody){
  if(z.loss&&!z.found&&z.key===-1)p.coins+=z.loss;
  releaseCrew(v,p)
 }
 if(z.visitor){
  const guest=enlisted(z.visitor);
  if(guest&&z.loss&&!z.found&&z.key===-1)guest.coins+=z.loss;
  sendHome(z.visitor,villages[v.i]+'에서 돌아왔다. '+outcome)
 }
 for(const uid of [z.searcher,z.witness]){
  const q=kin(v,uid);
  if(q){noteLife(q,z.site+' 사건 · '+outcome,v.t);releaseCrew(v,q)}
 }
 const list=v.thefts??=[];
 list.unshift({at:z.start,site:z.site,goods:z.goods,loss:z.loss,found:z.found,clues:z.clues,writ:z.writ,outcome,name:z.writ?z.name:''});
 list.length=Math.min(list.length,10);delete v.theft;
 if(z.loss)theftNote(v,z,outcome)
}
function arrestThief(v,z,spot,proof,loot){
 if(loot){
  z.found=z.loss;
  if(z.key===-1)v.gold+=z.found;else change(v,z.key,z.found);
  calm(v,1)
 }
 const e=z.visitor?holdVisitor(v,z.visitor,z.goods+' 절도','theft',spot,{proof}):bookLocal(v,v.i,'theft',z.name,z.fraud?'허위 거래 장부':z.goods+' 절도',spot,{proof,uid:z.uid});
 const p=z.uid&&kin(v,z.uid);
 if(p){p.custody=e.id;p.rescue='구금 중';p.job=9;p.path=[];p.phase=0;p.task='';e.loss=z.loss-z.found}
 z.writ=e.id;
 closeTheft(v,z,(z.red?'현행범 체포':'용의자 연행')+(loot?' · 장물 회수':' · 심리 대기'))
}
function theftStep(v,z,t){
 if(!theftOpen(v)){
  if(z.loss)closeTheft(v,z,'미제 · 비상사태로 수색 중단');else closeTheft(v,z,'중단');
  return
 }
 const p=z.uid&&kin(v,z.uid);
 if(p){
  setFoot(p,t<z.hit?tread(z.route,(t-z.start)/(z.at-z.start)):tread(z.hide,(t-z.hit)/(z.gone-z.hit)));
  if(t>=z.hit)p.rescue=t<z.gone?'장물을 숨기러 달아남':'집에 숨음'
 }
 if(t<z.hit)return;
 const watch=watchStrength(v);
 if(!z.loss){
  const left=z.key===-1?v.gold:stock(v,z.key);
  if(!left){closeTheft(v,z,'중단');return}
  z.loss=Math.min(2,left);
  if(z.key===-1)v.gold-=z.loss;else change(v,z.key,-z.loss);
  calm(v,-1);theftNote(v,z,z.goods+' '+z.loss+(z.fraud?' 횡령':' 도난'));
  const nearby=v.people.some(p=>p.job===8&&!p.rescue&&dist([p.x,p.y],z.end)<160);
  if(watch&&theftRoll()<Math.min(.8,.08*watch+(nearby?.27:0))){
   z.red=true;z.clues.push(z.fraud?'거짓 장부 현장 적발':'경비가 절도 목격');return arrestThief(v,z,z.end,true,true)
  }
 }
 if(t<z.gone)return;
 prepareSearch(v,z);
 const step=z.step||0;
 if(t<z.gone+5*(step+1))return;
 const chance=[/비|장마/.test(v.weather)?.1:.49,.32,.25][step]+Math.min(.38,.075*watch)+(activeLaw(v,'court')?.08:0);
 if(theftRoll()<chance){
  z.clues.push([z.fraud?'위조 장부':'발자국','목격자 진술','장물'][step]);theftNote(v,z,z.clues.at(-1)+' 확인')
 }
 z.step=step+1;
 if(step!==2)return;
 const loot=z.clues.includes('장물'),identified=loot||z.clues.includes('목격자 진술');
 if(!identified)return closeTheft(v,z,'미제 · 범인을 찾지 못함');
 arrestThief(v,z,tread(z.search[2],1).slice(0,2),z.clues.length>=2,loot)
}
function theftTick(){
 const t=clock();
 for(const v of world.v)if(v.theft)theftStep(v,v.theft,t);
 if(t%80!==26)return;
 const pool=world.v.filter(v=>theftOpen(v)&&!v.theft);
 if(!pool.length)return;
 const a=pool[Math.floor(theftRoll()*pool.length)],b=pool[Math.floor(theftRoll()*pool.length)];
 const v=a.order-3*a.hunger<b.order-3*b.hunger?a:b;
 const suspects=v.people.filter(p=>able(p)&&ageOf(p,t)>=18&&!postOf(p)&&p.job!==8&&p.job!==4&&!p.outwork?.cargo);
 const risk=p=>(p.debt?.late||0)+(p.trait===4?1:0)+(p.coins===0?1:0);
 const p=suspects.sort((a,b)=>risk(b)-risk(a))[0];
 const odds=.24+v.hunger*.08+(75-v.order)/160+(p?risk(p)*.1:0)-watchStrength(v)*.025;
 startTheft(v,p&&theftRoll()<odds?p:null)
}
