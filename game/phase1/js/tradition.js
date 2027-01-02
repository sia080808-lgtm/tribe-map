// Each place remembers what it saw. Rumours travel by completed journeys only.
const facets46=['전쟁','자비','지혜','풍요'];
const icons46=['guard','heal','study','altar'];
const vows46=['약한 이의 방패가 되라','다친 이에게 문을 열라','배운 것을 이웃에게 전하라','굶는 이와 빵을 나누라'];
const commands46={alms:['나눔','동전 한 닢을 가난한 이에게'],learn:['배움','생업에 필요한 기술을 연마'],travel:['순례','이웃 영지의 성지를 방문']};
const aspect46=k=>({guard:0,shield:0,heal:1,peace:1,study:2,food:3,rain:3})[k];
const highest46=a=>a.indexOf(Math.max(...a));
const divine46=a=>Math.max(...a)===0?'이름 없는 신':a.filter(n=>n===Math.max(...a)).length>1?'여러 얼굴의 신':facets46[highest46(a)]+'의 신';
function begin46(){
 const g=world.grace;
 const fresh=!g.book;
 g.book??={acts:[0,0,0,0],tales:[],seq:0,ways:[],lastWar:-200,oracle:-1};
 for(const v of world.v){
  v.worship.lore??={acts:[0,0,0,0],saints:[],visits:0,trade:0,journey:-2,truce:0,creed:SIM.faithOf(leader(v.i))};
  for(const p of v.people){
   if(p.soul.saint)shrine46(v,p,false);
  }
  if(fresh)for(const past of v.past||[])if(past.saint&&['전사','별세'].includes(past.reason))shrine46(v,past,true)
 }
 // Only import recognisable, dated acts in the preceding save. Never invent a route or witness.
 if(fresh)for(const event of g.history.slice().reverse()){
  const key=event.kind==='가호'?Object.keys(gifts45).find(k=>event.line.includes(gifts45[k][0]+'의 가호')):event.kind==='마을'?Object.keys(favors).find(k=>event.line.startsWith(favors[k])):null;
  if(key&&V(event.i))remember46(V(event.i),key,event.kind==='가호'?1:3,living45(event.uid)?.p)
 }
}
function remember46(v,k,n,p){
 const axis=aspect46(k);if(axis==null)return;
 const a=v.worship.lore.acts;
 a[axis]+=n;world.grace.book.acts[axis]+=n;
 if(p)p.soul.example=axis
}
function story46(v,p,k,line){
 const g=world.grace.book;
 const e={id:++g.seq,t:clock(),i:v.i,uid:p?.uid,name:p?.name,axis:aspect46(k),line,places:[v.i]};
 g.tales.unshift(e);if(g.tales.length>48)g.tales.pop();
 if(p)p.soul.story=e.id;
 record45(v,'전승',line,p)
}
function carry46(a,b,carrier){
 if(!carrier||!count(b)||ruins.has(b))return false;
 carry47(a,b,carrier);
 const e=world.grace.book.tales.find(e=>e.places.includes(a.i)&&!e.places.includes(b.i));
 if(!e)return false;
 e.places.push(b.i);b.worship.lore.acts[e.axis]++;
 const hearer=b.people.find(p=>!p.mission&&!p.rescue&&p.child<=b.t);
 if(hearer){shift45(hearer,3);hearer.soul.story=e.id;noteLife(hearer,carrier.name+'에게 들은 이야기 · '+e.line,b.t)}
 record45(b,'전파',villages[a.i]+'에서 온 '+carrier.name+'의 증언 · '+e.line,hearer);
 return true
}
function heritage46(v,child,a,b){
 const s=child.soul,A=a.soul,B=b.soul;
 s.belief=score100((s.belief+A.belief+B.belief)/3);
 s.trust=score100((s.trust+A.trust+B.trust)/3);
 const elder=A.favors>B.favors?a:b;
 if(A.sect&&A.sect===B.sect)s.sect=A.sect;
 const axis=elder.soul.example??(elder===a?B:A).example;
 if(axis!=null)s.example=axis;
 s.origin=[a.name,b.name].join(' · ')+(axis!=null?'에게서 물려받은 '+facets46[axis]+'의 믿음':'의 신앙을 이어받았다.');
 noteLife(child,s.origin,v.t)
}
function teach46(v,p){
 if(p.child<=v.t||p.soul.lesson===Math.floor(v.t/96))return;
 const a=p.parents.map(id=>kin(v,id)).find(q=>q&&!q.mission&&q.house===p.house&&q.soul.example!=null);
 if(!a)return;
 p.soul.lesson=Math.floor(v.t/96);p.soul.example=a.soul.example;
 shift45(p,Math.round((a.soul.belief-p.soul.belief)*.2),Math.round((a.soul.trust-p.soul.trust)*.2));
 if(a.soul.story)p.soul.story=a.soul.story;
 p.soul.origin=a.name+'에게 '+facets46[p.soul.example]+'의 신에 관한 이야기를 들었다.';
 noteLife(p,p.soul.origin,v.t)
}
function shrine46(v,p,dead){
 const list=v.worship.lore.saints;
 let h=list.find(x=>x.uid===p.uid);
 if(!h){
  h={uid:p.uid,name:p.name,t:v.t,visits:0,dead:false,faith:SIM.faithOf(leader(v.i))};
  list.unshift(h)
 }
 if(dead)h.dead=true;
 if(list.length>16)list.length=16;
 return h
}
function shrineHere46(v){
 if(ruins.has(v))return null;
 return v.worship.lore.saints.find(h=>h.dead||kin(v,h.uid)?.soul?.saint)
}
function passage46(v){
 if(!courtSafe(v)||sealed(v)||v.hunger||count(v)<5)return;
 return world.roads.filter(r=>involved(r,v.i)&&!blocked(r)).map(r=>({r,b:V(partner(r,v.i))}))
  .filter(x=>shrineHere46(x.b)&&courtSafe(x.b)&&!sealed(x.b)&&!x.b.hunger)
  .sort((x,y)=>x.b.worship.lore.visits-y.b.worship.lore.visits)[0]
}
function pilgrim46(v,p){
 const g=world.grace.book,l=v.worship.lore;
 if(!p||p.coins<1||l.journey===period45()||g.ways.some(q=>q.i===v.i)||!servicePool(v,'scout').includes(p))return false;
 const dest=passage46(v);if(!dest)return false;
 const {r,b}=dest,h=shrineHere46(b);
 const trip={a:v.i,b:b.i,roads:[r.id],route:[v.i,b.i],at:clock(),end:clock()+12};
 enlistResident(v,p,'pilgrim',b.i,'순례');
 g.ways.push({uid:p.uid,i:v.i,to:b.i,site:h.uid,trip});l.journey=period45();
 record45(v,'순례',p.name+' · '+villages[b.i]+'의 성인 '+h.name+(h.dead?'의 묘소':'의 거처')+'로 길을 떠났다.',p);
 return true
}
function travel46(){
 const book=world.grace.book;
 book.ways=book.ways.filter(q=>{
  const v=V(q.i),p=kin(v,q.uid),b=V(q.to);
  if(!p||p.mission!=='pilgrim')return false;
  if(clock()<q.trip.end)return true;
  if(q.back){
   v.worship.lore.journey=period45();
   returnResident(v,p.uid,'pilgrim',q.paid?'순례를 마치고 집으로 돌아왔다.':'순례길이 막혀 되돌아왔다.');
   if(q.paid)carry46(b,v,p);
   return false
  }
  const h=b.worship.lore.saints.find(x=>x.uid===q.site);
  if(h&&(h.dead||kin(b,h.uid)?.soul.saint)&&p.coins>0&&!blocked(world.roads[q.trip.roads[0]])&&courtSafe(b)&&!sealed(b)){
   q.paid=true;p.coins--;b.gold++;h.visits++;b.worship.lore.visits++;b.worship.lore.trade++;
   const places=v.worship.lore.visited??=[];if(!places.includes(h.uid))places.push(h.uid);if(places.length>32)places.shift();
   shift45(p,7,3);carry46(v,b,p);
   noteLife(p,'성인 '+h.name+'의 '+(h.dead?'묘소':'거처')+'를 찾아 기도했다.',v.t);
   record45(b,'순례',p.name+' · 성인 '+h.name+'의 성지를 다녀갔다. 장터 수입 +1',p)
  }
  q.back=true;q.trip=oppositeRoad(q.trip,clock(),12);return true
 })
}
function oracleBlock46(v,p,k){
 if(!p||ageOf(p,v.t)<18)return '장성하면 신탁을 보낼 수 있습니다.';
 if(p.soul.dream)return '이미 꿈을 기다리고 있습니다.';
 if(world.grace.book.oracle===period45())return '다음 계절에 다시 전할 수 있습니다.';
 if(p.mission||p.rescue||p.custody)return '집에 돌아와야 합니다.';
 if(k==='travel'&&!passage46(v))return '열린 순례길이 없습니다.';
 if(k!=='learn'&&p.coins<1)return '동전이 없습니다.';
 return ''
}
function sendDream46(v,p,k){
 if(!Object.hasOwn(commands46,k)||oracleBlock46(v,p,k)||!spend45(1))return false;
 world.grace.book.oracle=period45();
 p.soul.dream={k,at:clock(),end:clock()+dayLength*2};
 record45(v,'신탁',p.name+'에게 '+commands46[k][0]+'의 꿈을 보냈다.',p,-1);
 return true
}
function dreamTick46(v,p){
 const d=p.soul.dream;
 if(!d)return;
 if(v.t>=d.end)return endDream46(v,p,'두 밤이 지나 꿈이 희미해졌다.');
 if(!d.heard){
  if(!sleeping(p))return;
  d.heard=true;noteLife(p,commands46[d.k][0]+'의 계시를 꿈에서 들었다.',v.t);return
 }
 if(sleeping(p)||p.mission||p.rescue||p.custody)return;
 const will=p.soul.belief*.78+p.soul.trust*.22-(p.soul.sect?12:0);
 if(will<traitRoll('oracle/'+p.uid+'/'+d.at)()*70)return endDream46(v,p,'꿈을 따르지 않기로 했다.');
 if(d.k==='learn'){
  const skill=jobCraft[p.job]>=0?jobCraft[p.job]:10;
  trainCraft(p,skill,15,v.t);endDream46(v,p,crafts40[skill]+' 연습에 힘썼다.')
 }else if(d.k==='alms'){
  const poor=v.people.filter(q=>q!==p&&q.coins<p.coins&&!q.mission).sort((a,b)=>a.coins-b.coins)[0];
  if(!poor)return endDream46(v,p,'지금은 나눌 형편이 되지 않았다.');
  p.coins--;poor.coins++;calm(v,3);shift45(poor,4);noteLife(poor,p.name+'에게 동전 한 닢을 받았다.',v.t);
  endDream46(v,p,poor.name+'에게 동전 한 닢을 나눴다.')
 }else if(pilgrim46(v,p))endDream46(v,p,'순례길에 올랐다.')
}
function endDream46(v,p,line){
 const k=p.soul.dream.k;delete p.soul.dream;
 p.soul.lastDream=commands46[k][0]+'의 꿈 · '+line;
 noteLife(p,p.soul.lastDream,v.t);record45(v,'계시',p.name+' · '+p.soul.lastDream,p)
}
function doctrine46(v,id){
 const f=st.faiths[id];if(!f)return;
 if(f.vow==null){
  const a=V(f.at)?.worship?.lore?.acts||[0,0,0,0];
  f.vow=Math.max(...a)?highest46(a):f.at%4
 }
 const list=v.people.filter(p=>p.soul.sect===id&&p.child<=v.t).sort((a,b)=>b.renown-a.renown||a.id-b.id);
 const l=v.worship.lore,old=l.elder;
 const priest=list.find(p=>p.uid===old)||list.find(p=>p.uid===f.uid)||list[0];
 l.elder=priest?.uid||null;
 if(priest&&l.elder!==old){
  noteLife(priest,creedName45(id)+'의 설교자로 추대됐다.',v.t);
  record45(v,'교파',priest.name+' · '+creedName45(id)+'의 설교자가 됐다.',priest)
 }
 if(!list.length||barred45(v))return;
 const adherent=list[(period45()+v.i)%list.length];
 if(f.vow===0)trainCraft(adherent,4,3,v.t);
 if(f.vow===1)adherent.ability.energy=Math.min(100,adherent.ability.energy+5);
 if(f.vow===2)trainCraft(adherent,10,3,v.t);
 if(f.vow===3&&list.length>1){
  const rich=list.find(p=>p.coins>=3),poor=list.find(p=>!p.coins);
  if(rich&&poor){rich.coins--;poor.coins++}
 }
}
function armed46(v,id){
 if(!id)return [];
 const all=servicePool(v,'relief').filter(p=>p.soul.sect===id);
 return all.slice(0,Math.min(5,Math.max(0,count(v)-4)))
}
function dissent46(v){
 const d=v.worship,l=d.lore,id=st.prov[v.i].creed,F=st.faiths[id],lord=leader(v.i);
 if(!id||!F){l.elder=null;return}
 doctrine46(v,id);
 if(!courtSafe(v)||v.marchland||v.festival||v.incident||conflict(v.i)||synod(v).case||lord.capt||lord.seat!==v.i||v.t<l.truce||SIM.faithOf(lord)===id)return;
 const share=st.prov[v.i].creedShare;
 if(share>=.75&&lord.piety<75&&!barred45(v)&&l.elder){
  lord.faith=id;lord.piety=55;lord.excom=0;calm(v,6);
  record45(v,'개종',lord.nm+' 영주가 주민 다수를 따라 '+F.n+'의 교리를 받아들였다.');return
 }
 if(d.pressure<65||share<.25||(!barred45(v)&&v.order>35))return;
 const rebels=armed46(v,id),guards=servicePool(v,'relief').filter(p=>!p.soul.sect).slice(0,Math.min(4,Math.max(1,v.council.guards)));
 if(rebels.length<2||!guards.length)return;
 civil42(v,{candidate:{name:F.n},sect46:id},rebels,guards);
 l.truce=v.t+192;
 record45(v,'종교 내전',F.n+' 신도 '+rebels.length+'명과 영주군 '+guards.length+'명이 광장에서 맞붙었다.')
}
function closeConflict46(v,z,won,cancel){
 const id=z.sect46,d=v.worship;
 if(cancel){record45(v,'휴전','통치권이나 전황이 달라져 두 진영이 물러났다.');return}
 const name=creedName45(id);
 if(won){
  leader(v.i).faith=id;leader(v.i).excom=0;
  d.banUntil=0;d.pressure=score100(d.pressure-30);
  record45(v,'종교 내전',name+'의 승리 · '+leader(v.i).nm+' 영주가 개종하고 집회를 허락했다.')
 }else{
  d.banUntil=v.t+24;d.pressure=score100(d.pressure-10);
  record45(v,'종교 내전',name+'의 패배 · 한 계절 동안 지하로 숨었다.')
 }
 syncCreed45(v);calm(v,-6)
}
function holyWar46(){
 const book=world.grace.book;
 if(!st.t||clock()-book.lastWar<192||book.war&&!book.war.result)return;
 for(const v of world.v){
  const b=sovereign(v.i),h=v.worship.lore.saints.find(q=>(q.dead||kin(v,q.uid)?.soul.saint)&&q.faith!==SIM.faithOf(b));
  if(!h||SIM.faithOf(b)===h.faith||!courtSafe(v)||SIM.atWar(st,b)||v.marchland||conflict(v.i))continue;
  for(const r of world.roads){
   if(!involved(r,v.i)||blocked(r))continue;
   const u=V(partner(r,v.i)),a=sovereign(u.i);
   if(a===b||a.seat!==u.i||a.capt||a.regent||a.piety<55||SIM.faithOf(a)!==h.faith||SIM.atWar(st,a)||SIM.allied(st,a.id,b.id)||SIM.truce(st,a.id,b.id)||a.cd.war>st.t)continue;
   if(!SIM.path(st,a,a.seat,v.i)?.length||!courtSafe(u)||u.hunger||conflict(u.i)||u.food<count(u)+4||servicePool(u,'relief').length<3)continue;
   if(!book.tales.some(e=>e.uid===h.uid&&e.places.includes(u.i))&&!u.worship.lore.visited?.includes(h.uid))continue;
   const cause='성인 '+h.name+'의 성지 탈환',w=SIM.declare(st,a,b,'conquer',v.i,cause);
   if(!w)continue;
   book.lastWar=clock();a.cd.war=st.t+30;w.holy46=cause;
   book.war={id:w.id,a:u.i,b:v.i,cause};
   record45(u,'성전',cause+'을 위해 '+villages[v.i]+'에 선전포고했다.');return w
  }
 }
}
function traditionsTick46(change){
 travel46();
 for(const v of world.v){
  const l=v.worship.lore;
  for(const p of v.people){
   if(p.soul.dream)dreamTick46(v,p);
   if(change)teach46(v,p)
  }
  if(change&&!ruins.has(v)){
   dissent46(v);
   const belief=SIM.faithOf(leader(v.i));
   if(l.creed!==belief){l.creed=belief;record45(v,'통치',leader(v.i).nm+' 영주의 신앙 · '+(st.faiths[belief]?.n||'교회'))}
   if((period45()+v.i)%2===0&&passage46(v)){
    const p=servicePool(v,'scout').filter(p=>!p.soul.sect&&!p.soul.dream&&p.soul.belief>=55&&p.coins>0).sort((a,b)=>b.soul.belief-a.soul.belief)[0];
    if(p)pilgrim46(v,p)
   }
  }
 }
 const w=world.grace.book.war;
 if(w&&!w.result&&!liveWar(w.id)){
  w.result=sovereign(w.a)===sovereign(w.b)?'성지를 되찾았다.':'성지를 되찾지 못했다.';
  record45(V(w.a),'성전',w.cause+' · '+w.result)
 }
}
