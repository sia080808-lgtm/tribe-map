// Towns remember who repeated a charge. Repetition never creates new evidence.
const fears47=['공포','미신','광신','불신','관용','집단 광기'];
const stages47=['소문','고발','교회 조사','영주 심리','결말'];
const mood47=n=>n<20?'평온':n<40?'불안':n<60?'의심':n<75?'고발':n<90?'박해':'광기';
const era47=y=>y<1450?0:y<1500?1:y<1600?2:y<1700?3:4;
const book47=v=>v.worship.inquest;
const current47=v=>v.worship?.inquest?.live;
const names47=['주술 의혹','악마와의 계약 의혹','해로운 주술 고발','연쇄 박해의 시대','증언 재검토'];
const year47=v=>firstYear+Math.floor((v.t+16)/96);
const free47=(v,p)=>p&&able(p)&&!p.custody&&!p.call&&!p.flight&&!p.errand&&!p.outwork?.cargo&&!medicalRole(v,p)&&v.festival?.uid!==p.uid;
function begin47(){
 for(const v of world.v)v.worship.inquest??={m:[6,22,8,12,60,8],seq:0,next:24,files:[],cause:'평온',lastLoss:v.stud?.lost||0,lastCare:v.clinic?.lost||0}
}
function climate47(v){
 const b=book47(v),d=v.worship,m=b.m,era=era47(year47(v)),causes=[];
 for(const p of v.people)if(p.soul.fear&&!p.custody)p.soul.fear=Math.max(0,p.soul.fear-8);
 let stress=0;
 function hit(name,n){causes.push(name);stress+=n}
 if(v.hunger||v.food<count(v))hit('굶주림',32);
 if(v.order<55)hit('치안 불안',Math.round((60-v.order)*.55));
 if(v.raid||v.rising||sealed(v)||conflict(v.i))hit('전란',23);
 if(v.feud>v.t||v.theft)hit('이웃 다툼',14);
 if(st.prov[v.i].plague>0)hit('역병',25);
 else if(v.people.some(p=>p.errand?.kind==='sick'))hit('병환',10);
 if(v.stud?.lost>b.lastLoss)hit('가축 손실',20);
 if(v.clinic?.lost>b.lastCare)hit('환자 사망',25);
 b.lastLoss=v.stud?.lost||0;b.lastCare=v.clinic?.lost||0;
 if(barred45(v))hit('집회 금지',13);
 if(d.pressure>=40)hit('교구 불만',Math.round(d.pressure*.2));
 if(b.travel?.end>v.t)hit('외지 소문',9);
 if(b.scars>v.t)hit('박해의 기억',15);
 if(b.live?.stage>=1)hit('고발',6);
 b.cause=causes.join(' · ')||'평온';
 const trust=mean45(v,'trust'),fervor=mean45(v,'belief'),mercy=d.policyAt>=period45()-1&&['peace','reform','bread'].includes(d.policy);
 const update=(i,n,w=.42)=>m[i]=score100(m[i]*(1-w)+score100(n)*w);
 const epoch=[-4,4,10,15,-10][era];
 update(0,stress+5,.56);
 update(1,20+m[0]*.56+epoch+(v.people.some(p=>p.soul.favors&&v.t-p.soul.lastAt<56)?9:0));
 update(2,Math.max(0,fervor-54)*.6+(barred45(v)?32:0)+d.pressure*.48+m[0]*.24+epoch);
 update(3,Math.max(0,60-trust)*.6+stress*.69+10);
 update(4,48+trust*.38-m[2]*.5+(mercy?30:0)-epoch);
 update(5,m[0]*.46+m[1]*.24+m[2]*.25+m[3]*.35-m[4]*.22+epoch+(b.live?10:0)-(mercy?12:0),.54)
}
function report47(v,x,msg,kind){
 x.log.unshift({t:v.t,msg});x.log.length=Math.min(16,x.log.length);
 if(kind){record45(v,kind,msg,kin(v,x.uid));minute(v.i,kind,msg,-1,true)}
}
function carry47(a,b,p){
 const x=current47(a),d=book47(b);
 if(!x||!d||x.stage<1||x.places.includes(b.i)||!p)return;
 x.places.push(b.i);
 const line=p.name+'에게서 '+villages[a.i]+'의 '+x.name+'에 관한 고발 소문이 전해졌다.';
 d.travel={line,end:b.t+48,from:a.i,id:x.id};d.m[3]=score100(d.m[3]+6);
 report47(a,x,p.name+' 편으로 '+villages[b.i]+'까지 소문이 퍼졌다.');record45(b,'소문',line,p)
}
function openCharge47(v,forced=false){
 const b=book47(v),m=b.m,era=era47(year47(v));
 if(b.live||!courtSafe(v)||sealed(v)||count(v)<5||v.t<b.next||m[5]<20)return;
 const adults=v.people.filter(p=>ageOf(p,v.t)>=18&&able(p)&&!p.custody&&!p.flight&&!p.call);
 if(adults.length<3)return;
 // Only a specific local event can start a rumour. Select a pair, not a demographic group.
 const pairs=[];
 for(const p of adults){
  if(b.files.some(x=>x.uid===p.uid&&v.t-x.end<192)||p.uid===office(v,'priest')?.uid)continue;
  const gift=p.soul.favors>0&&v.t-p.soul.lastAt<144;
  const medic=medicalRole(v,p)&&b.cause.includes('환자 사망');
  for(const q of adults){
   if(q===p||kin45(p,q)||q.friend===p.uid)continue;
   const rival=q.rival===p.uid||p.rival===q.uid;
   const split=p.soul.sect!==q.soul.sect&&!!(p.soul.sect||q.soul.sect)&&barred45(v);
   if(!gift&&!medic&&!rival&&!split&&m[5]<50)continue;
   const risk=(gift?10:0)+(medic?12:0)+(rival?15:0)+(split?15:0)+(q.trait===4?6:0)+(q.renown>=18?7:0);
   pairs.push({p,q,risk,why:gift?'가호':medic?'치료':rival?'다툼':split?'교파':'재앙',rival})
  }
 }
 if(!pairs.length)return;
 const roll=traitRoll('charge/'+v.i+'/'+period45()+'/'+b.seq);
 const options=pairs.map(a=>({...a,rank:a.risk+roll()*9})).sort((a,b)=>b.rank-a.rank);
 const {p,q,risk,why,rival}=options[0];
 const likelihood=limit((m[5]-20)*.009+risk*.005,.03,.86)*[.32,.55,.75,1,.25][era];
 if(!forced&&!b.chain&&roll()>likelihood)return;
 const facts={가호:gifts45[p.soul.lastGift]?.[0]+'의 가호를 받았다.',치료:'환자가 숨진 무렵 치료를 맡고 있었다.',다툼:'두 사람 사이에 오래된 앙금이 있다.',교파:'두 사람이 다른 교파에 속해 있다.',재앙:b.cause+' 중 이름이 거론됐다.'};
 const x=b.live={age:ageOf(p,v.t),bond:kin45(p,q)?'가족':rival?'원한 관계':p.house===q.house?'한집 거주':'이웃',id:++b.seq,uid:p.uid,name:p.name,by:q.uid,acc:q.name,at:v.t,stage:0,era,why,source:facts[why],rival,places:[v.i],next:v.t+16,
  log:[],heard:[{uid:q.uid,name:q.name,side:1}],uses:[],suspicion:score100(m[5]*.65+risk+6),proof:0,defense:0,actors:[],owner:leader(v.i).house};
 report47(v,x,q.name+'의 말로 '+p.name+'에 관한 소문이 돌기 시작했다.','소문');
 return x
}
function meeting47(v,p,q){
 if(!p||!q||!able(p)||!able(q)||p.flight||q.flight||sleeping(p)||sleeping(q))return '';
 const at=a=>returned(a)?'집'+a.house:atAlehouse(a,v.t)?'술집':a.job===7&&a.phase===1?'교회':a.job===10&&a.phase===1?'시장':a.job===9&&a.phase===1?'집'+a.house:'';
 const a=at(p),b=at(q);
 if(a||b)return a===b?(a.startsWith('집')?'집':a):'';
 return Math.hypot(p.x-q.x,p.y-q.y)<55?'길가':''
}
function spread47(v,x,p){
 if(x.heard.length>=18)return;
 for(const h of x.heard){
  const a=kin(v,h.uid);if(!a||h.side<0)continue;
  for(const q of v.people){
   if(q===p||ageOf(q,v.t)<16||x.heard.some(r=>r.uid===q.uid))continue;
   const place=meeting47(v,a,q);if(!place)continue;
   const friend=kin45(p,q)||q.friend===p.uid||p.friend===q.uid;
   const side=friend||abilityAt(q,4,v.t)+q.soul.trust*.22>book47(v).m[5]+23?-1:1;
   x.heard.push({at:v.t,uid:q.uid,name:q.name,side,place,from:a.uid});
   const say=side<0?'직접 본 일이냐며 반문했다.':x.heard.length<3?'수상하다는 말을 믿었다.':'저주를 걸었다는 말로 부풀렸다.';
   const sermon=place==='교회'&&[q.uid,a.uid].includes(office(v,'priest')?.uid);
   x.suspicion=score100(x.suspicion+(side<0?-15:7)*(sermon?1.5:1));
   if(sermon)report47(v,x,'교회에서 공개적으로 거론되어 더 큰 주목을 받았다.');
   report47(v,x,place+' · '+a.name+' → '+q.name+'　'+say);return
  }
 }
}
function investigate47(v,x,p){
 const priest=office(v,'priest'),judge=office(v,'judge')||office(v,'steward')||office(v,'scribe');
 const official=[priest,judge].find(a=>a&&a!==p&&a.uid!==x.by);
 if(official){
  x.clerk=official.uid;x.clerkName=official.name;x.minister=official===priest;
  const strict=official.soul.belief-abilityAt(official,4,v.t)+book47(v).m[2]*.42>62;
  x.strict=strict;
  x.suspicion=score100(x.suspicion+(strict?12:-25));
  report47(v,x,official.name+(strict?' · 엄한 심리를 청했다.':' · 확인되지 않은 말을 경계하라며 변호했다.'))
 }
 // Corroboration is limited to attributable facts, never proof of magic.
 x.proof=x.why==='가호'&&p.soul.seen?25:x.why==='치료'?18:0;
 x.defense=score100(x.defense+(x.rival?20:0)+(official&&!x.strict?15:0));
 report47(v,x,x.proof?'확인된 일은 한 가지뿐이다. 주술과의 인과는 밝혀지지 않았다.':'피해를 뒷받침할 물증을 찾지 못했다.')
}
function visit47(v,x,q,role,dest){
 if(!free47(v,q)||x.actors.some(a=>a.uid===q.uid))return;
 const path=footway(estates[v.i],[q.x,q.y],dest),start=v.t;
 cancelTask(v,q);q.rescue=role;q.job=9;q.path=[];q.phase=0;q.task='';
 x.actors.push({uid:q.uid,role,path,start,arrive:start+limit(path.total/105,1.5,8)})
}
function dismiss47(v,x){
 for(const a of x.actors){
  const q=kin(v,a.uid);if(q?.rescue===a.role)releaseCrew(v,q)
 }
 x.actors=[]
}
function callCourt47(v,x,p){
 const door=gaolDoor(v),b=book47(v);
 if(x.suspicion>=55&&cellCount(v)<gaolBeds(v)&&free47(v,p)){
  cancelTask(v,p);
  const e=bookLocal(v,v.i,'sorcery',p.name,'주술 혐의',[p.x,p.y],{uid:p.uid});
  e.independent=false;e.charge=x.id;e.due=Math.ceil((v.t+42)/8);
  p.custody=x.writ=e.id;p.rescue='구금 중';p.job=9;p.phase=0;p.path=[];p.task='';
  noteLife(p,'주술 혐의로 구금되어 심리를 기다렸다.',v.t);
  visit47(v,x,v.people.find(q=>kin45(p,q)&&ageOf(q,v.t)>=18&&free47(v,q)),'가족 면회',door)
 }
 x.next=x.writ?custody(v).find(e=>e.id===x.writ).due*8:v.t+42;
 const wit=x.heard.slice(1).map(h=>kin(v,h.uid)).find(q=>free47(v,q)&&ageOf(q,v.t)>=18);
 visit47(v,x,wit,'증언 출석',door);
 visit47(v,x,kin(v,x.by),'고발인 출석',door);
 if(b.m[5]>=90){
  const crowd=v.people.filter(q=>q!==p&&ageOf(q,v.t)>=18&&free47(v,q)).slice(0,2);
  crowd.forEach((q,j)=>visit47(v,x,q,'성문 탄원',paths(estates[v.i]).snap(offset(door,-48+72*j,36))));
  if(crowd.length){calm(v,-6);x.riot=true;report47(v,x,'성문에 군중이 몰려 처벌을 요구했다.','소요')}
 }
 report47(v,x,p.name+(x.writ?' · 호송을 명하고 재판 날짜를 정했다.':' · 불구속 상태로 심리를 받는다.'),'심리')
}
function close47(v,x,result,severe=false){
 const b=book47(v),p=kin(v,x.uid),e=custody(v).find(e=>e.id===x.writ);
 if(x.stage===3&&e&&e.judged==null&&courtSafe(v)){
  const party=x.actors.filter(a=>a.arrive<=v.t&&(a.role==='성문 탄원'||a.role==='가족 면회'&&!severe));
  if(party.length){
   b.crowd={party,end:v.t+5,at:v.t,verdict:severe?'grief':'joy',writ:e.id};
   x.actors=x.actors.filter(a=>!party.includes(a))
  }
 }
 dismiss47(v,x);
 x.closedAt=x.stage;
 if(e&&e.judged==null){
  gaolVerdict(v,e,false,result);
  if(x.prison)e.release+=24;
  if(x.exile)e.exile47=x.id
 }
 if(x.dream){report47(v,x,'사건이 먼저 끝나 전하지 못한 신탁의 신성 1을 돌려주었다.');world.grace.pool=Math.min(12,world.grace.pool+1);world.grace.spent--;if(world.grace.book.oracle===Math.floor(x.dream.at/24))world.grace.book.oracle=-1;delete x.dream}
 if(x.fatal&&e){e.transfer=false}
 x.result=result;x.end=v.t;x.stage=4;
 if(p){
  if(!e)noteLife(p,result,v.t);
  p.soul.fear=score100((p.soul.fear||0)+(severe?35:-25));
  shift45(p,severe?-7:2,severe?-24:4)
 }
 const q=kin(v,x.by);
 if(q&&x.retracted)noteLife(q,'사람들 앞에서 고발을 거두었다.',v.t);
 report47(v,x,x.name+' · '+result,'주술 심리');
 if(severe){
  backlash49(v,x,p);
  const unjust=x.fatal||x.proof<35&&x.strict;
  if(unjust)scandal49(v,x.fatal?10:5,10,'부당한 주술 박해로 신뢰가 흔들렸다');
  for(const r of v.people)if(p&&kin45(p,r)){
   shift45(r,x.fatal?-(x.proof<35?20:10):-5,-22);r.soul.grievance={id:x.id,by:x.by,place:v.i};
   noteLife(r,p.name+'의 처벌을 잊지 않기로 했다.',v.t)
  }
  b.scars=v.t+96;v.worship.pressure=score100(v.worship.pressure+12);
  leader(v.i).legit=score100(leader(v.i).legit-5);
  if(x.era>0&&x.era<4&&b.m[5]>=90&&b.chain!==true){b.chain=true;b.next=v.t+24}else{b.chain=false;b.next=v.t+[864,576,384,240,720][x.era]}
  x.review=v.t+192
 }else{
  b.chain=false;b.next=v.t+(x.writ||x.lord?[720,480,288,168,576][x.era]:144);
  if(x.strict&&x.minister){synod(v).rebuff=st.t+6;v.parish.power=score100(v.parish.power+2)}
 }
 b.m[5]=score100(b.m[5]+(severe?6:-19));calm(v,severe?-4:5);
 b.live=null;b.files.unshift(x);b.files.length=Math.min(8,b.files.length);
 if(p&&x.fatal){
  if(e){e.done=true;e.exit=v.t;e.end=v.t;delete p.custody;delete p.rescue}
  leaveResident(v,p,'별세');v.deaths++
 }
}
function decide47(v,x,p){
 const l=leader(v.i),m=book47(v).m;
 const severity=x.suspicion*.48+m[5]*.42+(x.strict?v.parish.power*.22:0)+x.proof*.18-x.defense*.55+
  (l.v.eom-l.v.in)*2+(l.legit<40?9:0)+(5-l.v.ji)*2+(l.amb>.75?5:0)+(l.piety>70&&x.strict?6:0)+[0,5,9,14,-12][x.era]-(activeLaw(v,'court')?10:0)-(x.mercy?35:0);
 x.weight=Math.round(severity);x.lord=l.nm;
 if(x.retracted||severity<47)return close47(v,x,'무죄 · 증거 부족으로 방면');
 if(severity<70)return close47(v,x,'공개 참회 후 귀가');
 if(x.era>=2&&x.era<=3&&severity>=102&&m[5]>=90&&x.writ&&count(v)>8&&traitRoll('sentence/'+x.uid+'/'+x.at)()<.15){
  if(x.uses.includes('guard')||shelter45(v,p,v.t)){thank49(v,'수호의 기적');return close47(v,x,'수호의 기적 · 형을 면하고 석방')}
  x.fatal=true;return close47(v,x,'박해로 목숨을 잃었다.',true)
 }
 if(x.writ&&severity>=82&&count(v)>8&&!p.spouse&&!v.people.some(q=>q.parents.includes(p.uid)&&ageOf(q,v.t)<18)){
  x.exile=true;return close47(v,x,'추방 선고 · 피난처가 없으면 감형',true)
 }
 if(x.writ){x.prison=true;return close47(v,x,'단기 투옥 · 세 달 뒤 석방',true)}
 return close47(v,x,'이웃 보증과 근신',true)
}
const rites47={
 comfort:['위로',1,'두려움을 덜고 기력을 회복합니다.'],
 truth:['진실의 꿈',1,'고발인이 직접 본 일과 들은 말을 돌아봅니다.'],
 mercy:['자비의 신탁',1,'영주가 다음 밤에 선처를 고민합니다.'],
 insight:['지혜의 가호',2,'증언의 출처와 원한 관계를 대조합니다.'],
 peace:['평온의 은총',3,'영지의 집단 광기를 25 낮춥니다.'],
 guard:['수호의 기적',5,'이번 심리에서 치명적인 판결을 한 번 막습니다.']
};
function block47(v,x,k){
 if(!x||x!==current47(v)||!Object.hasOwn(rites47,k))return '이미 끝난 사건입니다.';
 if(x.uses.includes(k))return '이미 전했습니다.';
 if(k==='mercy'||k==='truth'){
  if(world.grace.book.oracle===period45())return '이번 계절의 신탁을 사용했습니다.';
  if(x.dream)return '먼저 내린 신탁을 기다립니다.';
  const q=kin(v,x.by);
  if(k==='truth'&&(!q||q.mission||q.soul.dream))return '고발인에게 지금 전할 수 없습니다.';
  const delay=(30-dayTime(v.t)+40)%40||40;
  if(x.stage===3&&v.t+delay>x.next)return '다음 밤이 오기 전에 판결이 납니다.'
 }
 if(k==='guard'&&(x.era<2||x.era>3||count(v)<=8||x.stage===3&&!x.writ))return '이 사건에는 목숨을 잃을 위험이 없습니다.';
 return ''
}
function pray47(v,x,k){
 if(block47(v,x,k))return false;
 const p=kin(v,x.uid),b=book47(v),[title,cost]=rites47[k];
 if(!p||!spend45(cost))return false;
 x.uses.push(k);
 if(k==='truth'||k==='mercy'){
  world.grace.book.oracle=period45();x.dream={k,at:v.t}
 }else if(k==='peace'){
  b.m[5]=score100(b.m[5]-25);b.m[0]=score100(b.m[0]-15);x.suspicion=score100(x.suspicion-10);calm(v,6)
 }else if(k==='comfort'){
  p.soul.fear=score100((p.soul.fear||0)-35);p.ability.energy=Math.min(100,p.ability.energy+16);shift45(p,5);
  noteLife(p,'소문 속에서도 위로를 받았다.',v.t)
 }else if(k==='insight'){
  x.defense=score100(x.defense+30);
  report47(v,x,x.rival?'두 사람 사이의 오랜 원한이 밝혀졌다.':'증언의 출처를 대조하니 최초 고발 한 건만 남았다.')
 }
 remember46(v,k==='insight'||k==='truth'?'study':'heal',1,p);
 const msg=x.name+'의 사건 · '+title+(x.dream?.k===k?' · 다음 밤에 전한다.':' · 기도에 응답했다.');
 report47(v,x,msg);record45(v,'응답',msg,p,-cost);return true
}
function dream47(v,x){
 const d=x.dream;if(!d||dayTime(v.t)!==30||v.t<=d.at)return;
 const q=kin(v,x.by),l=leader(v.i),lord=d.k==='mercy';
 const score=lord?l.piety*.5+l.v.in*5:q&&!q.mission?q.soul.belief*.65+abilityAt(q,4,v.t)*.35-(x.rival?15:0):0;
 const accept=score>traitRoll('vision/'+x.uid+'/'+d.at)()*88;
 if(lord)x.mercy=accept;
 else if(accept){x.retracted=true;x.defense=100}
 const msg=(lord?l.nm+' 영주':x.acc)+(accept?lord?' · 꿈을 기억하고 선처를 마음에 두었다.':' · 꿈을 꾸고 고발을 거두었다.':' · 신탁을 따르지 않았다.');
 if(q&&!lord)noteLife(q,msg,v.t);
 delete x.dream;report47(v,x,msg,'계시')
}
function review47(v,x){
 delete x.review;
 const p=living45(x.uid)?.p,q=kin(v,x.by),b=book47(v);
 const kinGroup=v.people.filter(r=>r.soul.grievance?.place===v.i&&r.soul.grievance.id===x.id);
 if(q&&abilityAt(q,4,v.t)+q.soul.trust>85){
  noteLife(q,'고발을 뉘우치고 고해했다.',v.t);report47(v,x,q.name+' · 확인하지 못한 소문이었다고 고해했다.','고해');x.retracted=true
 }
 const dead=x.fatal||v.past.some(a=>a.uid===x.uid&&['전사','별세'].includes(a.reason));
 if(x.retracted||b.m[4]>=50||activeLaw(v,'court')){
  x.restored=true;
  if(p){noteLife(p,'주술 혐의를 벗고 명예를 되찾았다.',v.t);p.renown+=4}
  for(const r of kinGroup){delete r.soul.grievance;shift45(r,0,9);noteLife(r,x.name+'의 명예가 회복됐다.',v.t)}
  if(dead&&x.why==='가호'){
   shrine46(v,x,true);story46(v,{uid:x.uid,name:x.name,soul:{}},'heal',x.name+'의 묘소에서 순교자를 기린다.');x.martyr=true
  }
  report47(v,x,x.name+(x.martyr?' · 순교자로 추앙받아 묘소가 성지가 됐다.':' · 재심에서 명예를 되찾았다.'),'재심')
 }else if(kinGroup.length){
  for(const r of kinGroup){if(q)r.rival=q.uid;shift45(r,-3,-16)}
  v.worship.pressure=score100(v.worship.pressure+16);
  report47(v,x,'남은 가족이 교회에 등을 돌렸다.','원한')
 }
}
function inquestTick47(v,season){
 const b=book47(v);
 if(b.crowd&&(v.t>=b.crowd.end||!courtSafe(v))){
  for(const a of b.crowd.party){
   const p=kin(v,a.uid);if(p?.rescue===a.role)releaseCrew(v,p)
  }
  delete b.crowd
 }
 if(season&&count(v)&&!ruins.has(v)){
  climate47(v);
  for(const file of b.files)if(file.review&&v.t>=file.review)review47(v,file);
  if(!b.live)openCharge47(v)
 }
 const x=b.live;if(!x)return;
 const p=kin(v,x.uid),e=x.writ&&custody(v).find(a=>a.id===x.writ);
 if(!p||p.mission||p.custody&&p.custody!==x.writ||ruins.has(v)||x.writ&&(!e||e.judged!=null)||x.owner!==leader(v.i).house)
  return close47(v,x,'사정 변경으로 심리 중단 · 혐의 철회');
 for(const a of x.actors){
  const r=kin(v,a.uid);
  if(r?.rescue===a.role)setFoot(r,tread(a.path,limit((v.t-a.start)/(a.arrive-a.start),0,1)))
 }
 dream47(v,x);
 if(x.retracted)return close47(v,x,'고발 철회 · 혐의 없음');
 if(x.stage<3&&v.t%2===0)spread47(v,x,p);
 if(v.t<x.next)return;
 if(!courtSafe(v)||sealed(v)){
  if(v.t-x.at>144)return close47(v,x,'전란으로 심리를 중지하고 방면');
  x.next+=8;if(e)e.due++;return
 }
 const n=b.m[5];
 if(x.stage===0){
  const threshold=b.chain?43:[68,58,55,52,72][x.era];
  if(!kin(v,x.by)||x.suspicion<threshold||n<(x.era===0?52:40)||x.heard.length<2){
   if(x.heard.length===1&&v.t-x.at<32){x.next+=8;return}
   return close47(v,x,'소문이 잦아들어 종결')
  }
  x.stage=1;x.next=v.t+12;p.soul.fear=score100((p.soul.fear||0)+40);
  noteLife(p,x.acc+'에게 주술 혐의로 고발당했다.',v.t);
  report47(v,x,x.acc+' · '+p.name+'의 조사를 청했다.','고발')
 }else if(x.stage===1){
  x.stage=2;x.next=v.t+14;investigate47(v,x,p)
 }else if(x.stage===2){
  if(x.suspicion<32||n<27||x.era===0&&x.suspicion<54)return close47(v,x,'조사 종결 · 의혹 해소');
  x.stage=3;callCourt47(v,x,p)
 }else decide47(v,x,p)
}
