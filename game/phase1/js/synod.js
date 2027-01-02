// A parish can sponsor a challenge, never create a tenth council seat.
// Political time is in months. Physical battles use the town clock.
const ranks42=['선교','민심 결집','평의회 청원','공개 비판','퇴위 요구','폐위 주도'];
const rank42=a=>[20,40,60,80,90].filter(n=>Math.round(a.power)>=n).length;
function synod(v){
 return v.parish.synod??={voice:0,trust:0,history:[],purse:0,after:0,case:null,bond:null}
}
function chronicle42(v,kind,text){
 const a=synod(v);
 a.history.unshift({t:v.t,i:v.i,kind,text:SIM.josa(text)});a.history.length=Math.min(16,a.history.length);
 minute(v.i,kind,text,-1,true)
}
function complaint42(v){
 const l=leader(v.i),q=v.council;
 const pain=[];
 if(v.hunger||v.food<count(v))pain.push('기근');
 if(activeLaw(v,'tax'))pain.push('특별 징세');
 if(v.order<53)pain.push('민심 이반');
 if(l.legit<47)pain.push('정통성 논란');
 if(q.anger.filter(x=>x>=65).length>=2)pain.push('두 세력의 반발');
 return pain
}
// Public trust builds over years of attended services. A sustained dispute
// can then mobilize a parish even while the civil administration is weak.
function parishStanding(v,reach){
 const a=v.parish,b=synod(v),reasons=complaint42(v);
 const staffed=a.staff>.22&&a.attendance>=2;
 b.trust=limit(b.trust+(staffed?.22:-.18),0,17);
 const ignored=!!(b.rebuff>st.t);
 b.voice=limit(b.voice+(rank42(a)>=1&&staffed&&(reasons.length||ignored)?1.4+reasons.length*1.5+Number(ignored)*1.5:-1.25),0,34);
 if(a.attendance>=3&&a.service>=0&&b.lastGift!==a.service&&b.purse<12){
  b.lastGift=a.service;
  const giver=a.visits.map(id=>kin(v,id)).find(p=>p&&p.coins>=9&&!p.mission);
  if(giver){giver.coins--;b.purse++}
 }
 return b.trust+b.voice*(.6+.4*reach)
}
function parishVerdict(v,appeal,key,outcome){
 const b=synod(v);
 if(appeal.cause!==key||outcome!=='시행')return;
 if(appeal.against)b.rebuff=st.t+8;
 else{b.rebuff=0;b.voice=Math.max(0,b.voice-4)}
}
function nominees42(v,priest){
 const i=v.i,l=leader(i),list=[];
 if(l.heir?.age>=18){
  const h=l.heir;
  const name=h.nm||houses[i].names.find(n=>n!==l.nm&&!st.lords.some(o=>o.alive&&o.nm===n))||('작은 '+l.nm);
  list.push({kind:'heir',name,role:'직계 후계자',score:49+h.v.sin+h.v.in,age:h.age})
 }
 for(const p of v.people){
  if(p===priest||!able(p)||ageOf(p,v.t)<18||p.uid===office(v,'priest')?.uid||p.custody||p.flight||p.call||p.errand||p.outwork?.cargo||medicalRole(v,p)||civicOf(v,p)==='warden'||p.job===7||v.festival?.uid===p.uid)continue;
  const role=p.deeds?.hero!=null?'마을 영웅':p.deeds?.knight!=null?'기사':serviceBand(v,p)||p.deeds?.wins>=2?'전공을 세운 가신':rankOf(p)===2?'유력 가문':v.elder===p.uid?'마을 대표':p.renown>=12?'명망가':p.coins>=18?'부유한 주민':'';
  if(!role)continue;
  const score=Math.round((abilityAt(p,6,v.t)+abilityAt(p,5,v.t))*.21+Math.min(24,p.renown)+Math.min(12,p.coins*.5)+
   (p.deeds?.hero!=null?28:p.deeds?.knight!=null?21:rankOf(p)===2?18:9)+Number(v.elder===p.uid)*6);
  list.push({kind:'local',uid:p.uid,name:p.name,role,age:ageOf(p,v.t),score})
 }
 for(const {to} of st.adj[i]){
  const m=leader(to);
  if(m===l||m.seat!==to||m.regent||m.age<18||m.capt||!m.alive||ruins.has(V(to))||V(to).rising||SIM.atWar(st,m)||SIM.hostile(st,m.id,l.id)||m.legit<50)continue;
  if(!bonded(treaty(l.id,m.id))&&!v.council.links.some(x=>x.a===to))continue;
  list.push({kind:'neighbor',at:to,key:holder(to),name:m.nm,role:villages[to]+' '+houses[to].title,age:m.age,score:Math.round(21+m.legit*.26+m.piety*.22+v.council.links.filter(x=>x.a===to).length*9)})
 }
 return list.sort((p,q)=>q.score-p.score)
}
function valid42(v,x){
 if(!x||holder(v.i)!==x.owner||leader(v.i).seat!==v.i||ruins.has(v))return false;
 const c=x.candidate,l=leader(v.i);
 if(!c)return true;
 if(c.kind==='local')return !!enlisted(x.ref);
 if(c.kind==='heir')return l.heir?.nm===c.name&&l.heir.age>=18;
 return holder(c.at)===c.key&&leader(c.at).seat===c.at&&!leader(c.at).capt&&!V(c.at).rising&&!SIM.hostile(st,l.id,leader(c.at).id)
}
function settle42(v,why,defeated=false){
 const b=synod(v),x=b.case;
 if(!x)return;
 if(x.ref)sendHome(x.ref,'추대가 끝나 마을로 돌아왔다.');
 if(defeated){
  v.parish.power=Math.max(0,v.parish.power-15);b.voice=0;
  const l=leader(v.i);l.legit=limit(l.legit+4,0,100)
 }
 b.case=null;b.after=st.t+(defeated?30:12);
 chronicle42(v,defeated?'폐위 실패':'청원 철회',why)
}
function coalition42(v,x){
 const l=leader(v.i),q=v.council,a=v.parish;
 const clergy=kin(v,x.priest);
 const strength=(a.power-70)*.95+(70-l.legit)*.58+(70-v.order)*.36+
  (clergy?abilityAt(clergy,5,v.t)*.17:0)+Math.min(10,x.candidate.score/8);
 const support=q.seats.map((_,k)=>strength+q.anger[k]*.48+(x.candidate.kind==='neighbor'&&q.links.some(d=>d.a===x.candidate.at&&d.party===k)?20:0)-
  (q.office?.party===k?11:0)>=[70,79,86][k]);
 const yes=q.seats.reduce((n,s,k)=>n+(support[k]?s:0),0);
 const pool=servicePool(v,'relief').filter(p=>p.uid!==x.priest&&!['priest','warden'].includes(civicOf(v,p)));
 const guards=pool.filter(p=>p.job===8||serviceBand(v,p)||p.deeds?.knight!=null);
 // Fill only already funded guard posts, in the same service order as a muster.
 for(const p of pool)if(guards.length<q.guards&&!guards.includes(p))guards.push(p);
 const loyal=guards.filter(p=>l.legit*.55+v.order*.26+q.drill*2+(p.trait===1?14:0)+(q.pay?19:0)+(serviceBand(v,p)?23:0)+
    (p.deeds?.knight!=null?13:0)+abilityAt(p,7,v.t)*.16>=(a.power-60)*.8+q.anger[2]*.35+22);
 return {yes,support,seats:q.seats.slice(),guards,loyal,pool}
}
function decide42(v,x){
 const l=leader(v.i),r=coalition42(v,x),b=synod(v);
 const {yes,support,seats,guards,loyal,pool}=r;
 b.lastVote={t:v.t,yes,support,seats,loyal:loyal.length,guards:guards.length,name:x.candidate.name};
 const dissent=estatesOfPower[v.i].slice(0,3).filter((_,j)=>support[j]).join('·');
 chronicle42(v,'폐위 표결','찬성 '+yes+' / 9석'+(dissent?' · '+dissent:'')+' · 수비대 '+guards.length+'명 중 '+loyal.length+'명 잔류');
 if(yes<5)return settle42(v,'평의회가 '+x.candidate.name+' 추대안을 부결했다.',true);
 if(!loyal.length||loyal.length*2<guards.length||l.legit<22&&yes>=7)return enthrone42(v,x,false);
 const defect=guards.filter(p=>!loyal.includes(p));
 const others=pool.filter(p=>!guards.includes(p)).sort((a,b)=>b.renown-a.renown);
 const challengers=defect.concat(others.slice(0,Math.min(5,Math.floor((100-v.order)/21)+Number(yes>=7||v.order<80))));
 if(!challengers.length)return settle42(v,'수비대가 성문을 지켰고 추대파는 병력을 모으지 못했다.',true);
 civil42(v,x,challengers,loyal)
}
function civil42(v,x,rebels,loyal){
 const i=v.i,t=v.t,d=estates[i],nav=paths(d);
 const z=v.rising={civil:true,id:'oath/'+i+'/'+t,a:i,b:i,restore:false,at:t,end:t+27,local:rebels.length,
  line:{units:[],shots:[],loss:[0,0],started:t},field:{wall:0,start:t,advance:t,sortie:0,strikes:[],hits:0,engine:'foot'}};
 x.phase='war';if(x.sect46){z.sect46=x.sect46;z.crown46=holder(i)}
 for(const p of rebels.concat(loyal)){
  const side=rebels.includes(p),j=z.line.units.length;
  cancelTask(v,p);p.rescue=side?(x.sect46?'교파군':'추대파'):'영주파';p.job=9;p.phase=0;p.path=[];
  const u=hiredUnit(i,p.uid,side,j,[p.x,p.y],side?'rebel':'loyal',t,side?14:17);
  u.goal=nav.snap(offset(d.square,side?24:-24,(j%5)*15-30));z.line.units.push(u)
 }
 beginAlarm(v,z);
 for(const p of v.people)if(able(p))startFlight(p,t);
 chronicle42(v,'내전',x.candidate.name+(x.sect46?' 교파군 ':' 추대파 ')+rebels.length+'명과 '+x.oldName+' 영주파 '+loyal.length+'명이 광장에서 맞붙었다.');
 tally('civilWar')
}
function civilTick42(v,t){
 const z=v.rising,x=synod(v).case;
 const cancel=(z.sect46?holder(v.i)!==z.crown46:!valid42(v,x))||v.occupation||v.marchland||conflict(v.i);
 if(!cancel)tickLine({war:z});
 const total=attack=>z.line.units.reduce((n,u)=>n+(u.attack===attack?u.hp:0),0);
 const a=total(true),b=total(false);
 if(!cancel&&a&&b&&t<z.end)return;
 const won=a>b;
 liftAlarm(v);delete v.rising;
 for(const u of z.line.units)if(u.hp){
  const p=kin(v,u.uid);if(!p)continue;
  if(!cancel)creditDuty(z,u,u.attack===won);
  setFoot(p,[...u.pt,u.face]);releaseCrew(v,p)
 }
 if(z.sect46)return closeConflict46(v,z,won,cancel);
 if(cancel)return settle42(v,'통치권이나 전황이 바뀌어 양측이 물러났다.');
 chronicle42(v,'내전 종결',(won?'추대파 승리':'영주파 승리')+' · 추대파 사상 '+z.line.loss[1]+'명 · 영주파 사상 '+z.line.loss[0]+'명');
 if(won)enthrone42(v,x,true);else settle42(v,x.oldName+'의 수비대가 추대파를 진압했다.',true)
}
function residentLord42(l){
 const r=l?.resident42;if(!r||!l.alive||r.holder!==[l.id,l.house,l.gen,l.nm].join('/'))return;
 return enlisted(r)
}
function retire42(l,dead){
 const r=l.resident42;if(!r)return;
 delete l.resident42;
 const p=enlisted(r);if(!p)return;
 const v=V(r.i);
 if(dead){
  delete p.mission;delete p.station;delete p.route;
  leaveResident(v,p,'별세')
 }else sendHome(r,'영주의 지팡이를 내려놓고 마을로 돌아왔다.')
}
function enthrone42(v,x,war){
 if(!valid42(v,x))return settle42(v,'후보의 사정이 달라져 추대를 거두었다.');
 const b=synod(v),i=v.i,l=leader(i),c=x.candidate;
 const title=war?'내전 뒤 즉위':'평화적 이양';
 if(c.kind==='neighbor'){
  const next=leader(c.at);
  SIM.give(st,st.prov[i],next);
  if(!l.alive)retire42(l,false);
  st.prov[i].held=0;
  callCourt(V(c.at),'새 영지 통치 서약')
 }else{
  // The engine keeps the seat, its vassals, treasury and obligations across succession.
  retire42(l,false);
  if(c.kind==='heir'){
   l.age=l.heir.age;l.v={...l.heir.v};l.gen++
  }else{
   const p=enlisted(x.ref),stats=abilitiesOf(p,v.t);
   const virtue=j=>limit(Math.round(stats[j]/10),1,10);
   l.age=ageOf(p,v.t);l.house=st.houses++;l.gen=1;
   l.v={ji:virtue(3),sin:virtue(5),in:virtue(4),yong:virtue(7),eom:virtue(6)};
   l.resident42=shiftDuty(x.ref,'sovereign',i);
   p.noble=true;delete p.moveAfter;
   noteLife(p,'교회와 평의회의 추대로 '+villages[i]+'의 통치를 맡았다.',v.t)
  }
  if(l.spouse!=null&&st.lords[l.spouse]?.spouse===l.id)st.lords[l.spouse].spouse=null;
  for(const other of st.lords){
   const link=treaty(l.id,other.id);
   if(link){delete link.marriage;link.hostage=0}
  }
  Object.assign(l,{nm:c.name,regent:0,capt:null,excom:0,forced:null,spouse:null,heir:null,legit:war?43:56,piety:62,pres:24,memo:[],grudge:Object.fromEntries(st.lords.filter(o=>o!==l).map(o=>[o.id,0])),amb:limit(.3+l.v.eom*.06,.3,.9)});
  l.pol.lab=limit(Math.round(1+(10-l.v.in)/4.5),0,3);
  l.pol.tax=+(.05+(10-l.v.in)*.011).toFixed(3);l.pol.just=l.v.eom>=7?2:1;
  if(l.resident42){l.resident42.holder=holder(i);if(v.elder===l.resident42.uid)v.elder=null}
  for(const q of world.v)if(leader(q.i)===l)transferOffice(q);
  callCourt(v,'교회가 추대한 '+c.name+'의 즉위식')
 }
 const now=leader(i);
 
 b.bond={owner:holder(i),sponsor:x.priest,name:x.sponsor,from:st.t,review:st.t+6,mode:'후원',prior:x.oldName};
 b.case=null;b.after=st.t+36;b.rebuff=0;b.voice*=.45;
 v.council.anger=v.council.anger.map(n=>Math.round(n*.4));
 v.council.law='';v.council.until=0;v.council.next=st.t+1;
 transferOffice(v);calm(v,war?4:14);
 const entry=x.oldName+' 퇴위 · '+c.role+' '+now.nm+(c.kind==='neighbor'?' 겸임':' 즉위');
 SIM.mem(now,entry,st);chronicle42(v,title,entry);
 tally(war?'civilCrown':'peaceCrown');readEvents()
}
function banish42(v,p){
 if(!p||!able(p)||p.flight||p.custody||p.errand||p.outwork||p.call||medicalRole(v,p)||p.spouse||count(v)<=8||
   v.people.some(q=>q.parents.includes(p.uid)&&ageOf(q,v.t)<18))return '';
 const dest=world.roads.filter(r=>involved(r,v.i)&&!blocked(r)).map(r=>V(partner(r,v.i)))
 .find(q=>!q.raid&&!sealed(q)&&!ruins.has(q)&&q.food>count(q)&&count(q)<capacity(q)&&freeHome(q));
 if(!dest)return '';
 noteLife(p,'영주의 명으로 '+villages[v.i]+'에서 추방됐다.',v.t);
 leaveResident(v,p,'추방');atVillage(dest.i,()=>person(false,p));
 return ' · '+p.name+' 추방 → '+villages[dest.i]
}
function bond42(v){
 const a=v.parish,b=synod(v),o=b.bond;
 if(!o)return;
 if(o.owner!==holder(v.i)){b.bond=null;return}
 if(st.t<o.review||b.case||!courtSafe(v)||o.mode==='결별')return;
 const l=leader(v.i),prev=o.mode;
 o.review=st.t+6;
 const autonomy=l.legit*.47+l.v.eom*3+l.amb*23+v.council.drill*1.6-l.piety*.25;
 if(autonomy>64&&l.legit>=52&&(a.power>63||b.purse>2)){
  o.mode='결별';if(v.worship?.ledger49)scandal49(v,8,12,'영주가 교회를 탄압했다');const seized=b.purse;b.purse=0;v.gold+=seized;
  const p=kin(v,o.sponsor);
  if(p){p.barred42=st.t+60;noteLife(p,l.nm+'의 명으로 성직에서 물러났다.',v.t)}
  const exile=banish42(v,p);
  b.trust=Math.max(0,b.trust-8);b.voice=0;a.power=Math.max(0,a.power-24);
  l.legit=Math.max(0,l.legit-7);calm(v,-9);assignCivic(v);
  chronicle42(v,'교회와 결별',l.nm+'의 교회 탄압'+(seized?' · 헌금 '+seized+'닢 몰수':'')+(exile||(p?' · '+p.name+' 성직 해임':'')));return
 }
 o.mode=a.power>=80&&autonomy<49?'교회 주도':'협력';
 if(prev!==o.mode)chronicle42(v,o.mode,o.mode==='협력'?l.nm+'과(와) 교회가 구휼과 재판을 함께 논의한다.':'교회가 실권을 쥐고 평의회 안건을 정한다.')
}
function synodMonth(v){
 const b=synod(v),a=v.parish,i=v.i,l=leader(i),x=b.case;
 if(v.rising?.civil)return;
 bond42(v);
 const rank=rank42(a),problems=complaint42(v);
 if(x&&!valid42(v,x))return settle42(v,'통치자나 후보가 바뀌어 청원을 거두었다.');
 if(!courtSafe(v)||v.marchland||v.incident||conflict(i)||l.capt||v.festival||v.inauguration||ruins.has(v)){
  if(x&&st.t-x.open>=12)settle42(v,'전란과 영지 행사로 청원 기한이 끝났다.');
  return
 }
 const priest=office(v,'priest');
 if(!x){
  if(!priest||rank<3||b.after>st.t||(!problems.length&&!(b.rebuff>st.t))||b.bond?.mode==='교회 주도'||l.seat!==i)return;
  if(rank<4&&problems.length<2&&!(b.rebuff>st.t))return;
  const cause=problems.join(' · ')||'징세 반대 청원 묵살';
  b.case={phase:'sermon',owner:holder(i),oldName:l.nm,open:st.t,due:st.t+1,priest:priest.uid,sponsor:priest.name,cause};
  noteLife(priest,l.nm+'의 통치를 공개 비판했다.',v.t);
  chronicle42(v,'공개 비판',priest.name+' 사제가 '+l.nm+'에게 시정을 요구했다. '+cause);
  return
 }
 if(st.t<x.due)return;
 const sponsor=kin(v,x.priest);
 if(!sponsor||sponsor.custody||sponsor.barred42>st.t||sponsor.mission||sponsor.rescue)return settle42(v,'청원을 이끌던 사제가 자리를 비웠다.');
 if(!problems.length&&!(b.rebuff>st.t))return settle42(v,'영지 사정이 나아져 사제가 퇴위 요구를 거두었다.');
 if(rank<3||st.t-x.open>12)return settle42(v,'지지가 부족해 영주가 자리를 지켰다.');
 if(x.phase==='sermon'){
  if(rank<4)return;
  const c=nominees42(v,sponsor)[0];
  if(!c)return settle42(v,'추대를 받아들일 후보가 없었다.');
  if(c.kind==='local')x.ref=dutyRef(v,kin(v,c.uid),'claimant',i);
  if(c.kind==='heir')l.heir.nm=c.name;
  x.candidate=c;x.phase='demand';x.due=st.t+2;
  chronicle42(v,'퇴위 요구',x.sponsor+' 사제가 '+x.oldName+'의 퇴위와 '+c.role+' '+c.name+'의 추대를 청했다.');return
 }
 if(rank<4)return settle42(v,'교세가 꺾여 퇴위 요구를 철회했다.');
 if(rank===5)decide42(v,x)
}
