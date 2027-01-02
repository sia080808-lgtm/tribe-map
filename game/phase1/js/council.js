// Local institutions share the engine's ruler identities and diplomatic relations.
// Their budgets, guard duty and training come out of the visible settlements.
const estatesOfPower=[
 ['자유농 연합','제분 조합','나루 수비대','넓은 밀밭 덕에 구휼 때 곡식을 더 나눈다.',[4,3,2],'bread'],
 ['광산 지주','대장장이 조합','갱도 경비대','철을 써서 신병의 훈련을 앞당긴다.',[2,3,4],'levy'],
 ['목장 지주','마상인 조합','기마 가신단','말을 보유하면 밀사가 한 달 일찍 도착한다.',[3,2,4],'watch'],
 ['삼림 지주','목수 조합','숲지기단','목재가 풍부한 숲에서는 첩보원이 덜 눈에 띈다.',[3,2,4],'levy'],
 ['부두 지주','소금 상인회','항구 수비대','소금 수출로 상단의 발언권이 커지고 수레가 빨라진다.',[2,5,2],'fair'],
 ['소작농 연합','약초상 조합','둑 수비대','약초를 쓰면 습격으로 다친 통치자가 살아날 수 있다.',[4,3,2],'court'],
 ['성채 지주','석공 조합','성문 수비대','석재가 넉넉하면 성문의 검문이 강화된다.',[3,2,4],'watch']
];
const ordinances={
 bread:['구휼령',2,'창고에 곡식을 들이고 평온을 회복한다. 밀 수출용 비축량도 늘린다.'],
 fair:['장시 특허장',1,'수레가 빨라지고 수출 계약마다 금화 1을 더 받는다.'],
 watch:['야경 조례',2,'순찰 인원을 늘리고 침입자를 더 잘 가려낸다.'],
 levy:['소집령',2,'훈련에 우선 투자하고 원정에 한 명을 더 소집할 수 있다.'],
 tax:['특별 징세령',0,'금화 5를 걷는다. 평온이 6 낮아지고 지주층의 불만이 커진다.'],
 court:['재판 개혁령',1,'사건 심리를 강화하고 마을 다툼을 중재한다.']
};
function holder(i){
 const l=leader(i);return [l.id,l.house,l.gen,l.nm].join('/');
}
function polityInit(){
 if(world.politics)return;
 world.politics={rng:(world.seed^976831)>>>0,agents:[],stats:{},serial:0,history:[]};
 for(const v of world.v){
  const i=v.i,d=estatesOfPower[i];
  v.council={ruler:holder(i),weight:d[4].map(x=>x*10),anger:[18,20,20],seats:d[4].slice(),
   law:'',until:0,ballot:null,next:st.t+1+i%3,guards:0,drill:Math.floor(rollCourt()*9),alarm:0,
   budget:0,clerk:'집행 대기',intel:{},cases:[],links:[],minutes:[],office:null,
   nextSpy:st.t+1+i*2,lastTrade:v.exported,contest:0,lastAttack:-100};
 }
}
function rollCourt(){
 const z=world.politics;z.rng=(Math.imul(1664525,z.rng)+1013904223)>>>0;
 return z.rng/4294967296
}
function tally(k){const h=world.politics.stats;h[k]=(h[k]||0)+1}
function minute(i,kind,text,other=-1,publicEvent=false){
 const e={t:clock(),kind,text:SIM.josa(text),i,other};
 for(const j of [i,other])if(j>=0&&V(j)){
  const list=V(j).council.minutes;list.unshift(e);if(list.length>32)list.pop();
 }
 const all=world.politics.history;all.unshift(e);if(all.length>90)all.pop();
 if(publicEvent){
  broadcast(villages[i]+' · '+e.text,kind,i,other);
  if(world.dusk&&darkAt(e.t)&&['체포','암살','습격'].includes(kind))nightRecord(V(i),kind,e.text,estates[i].hall)
 }
}
function calm(v,n){v.order=limit(v.order+n,0,100)}
function activeLaw(v,k){return v.council?.law===k&&v.council.until>st.t}
function watchmen(v){return v.people.filter(p=>p.job===8&&p.phase===1).length}
function watchStrength(v){
 const q=v.council;
 return Math.min(8,watchmen(v)+guildWatch57(v).length+Number(v.commons?.watch>v.t)*2+Number(!!v.b.tower)+Number(!!v.b.wall)+
  Number(q.alarm>st.t)+Number(activeLaw(v,'watch'))+(v.i===6&&v.stone>=6?1:0))
}
function drillBonus(v){return Math.floor(v.council.drill/3)}
function successionRisk(l){
 const dynastic=['primo','partition'].includes(SIM.D.CULTURE[l.cul].succ);
 if(l.regent>0)return '섭정 중';
 if(dynastic&&!l.heir)return '후계 공백';
 if(dynastic&&l.heir.age<16)return '어린 후계자';
 if(l.legit<46)return '정통성 논란';
 return ''
}
function successionLabel(l){
 const law=SIM.D.CULTURE[l.cul].succ;
 return ({primo:'장자 상속',partition:'분할 상속',tanistry:'가문 선출',elect:'가신 선출',council:'원로 선출',order:'기사 선출'})[law]+
  (['primo','partition'].includes(law)?(l.heir?' · 후계자 '+l.heir.age+'세':' · 후계 미정'):'')+(l.regent?' · 섭정 '+l.regent+'년':'')
}
function seatsFor(w){
 const sum=w.reduce((a,b)=>a+b),ratio=w.map(x=>x*9/sum),seats=ratio.map(Math.floor);
 let n=9-seats.reduce((a,b)=>a+b);
 while(n-->0){const r=ratio.map((x,k)=>x-seats[k]);seats[r.indexOf(Math.max(...r))]++}
 return seats
}
function shiftBenches(v){
 const i=v.i,q=v.council,l=leader(i),n=count(v),sales=v.exported-q.lastTrade;
 q.lastTrade=v.exported;
 const base=estatesOfPower[i][4],links=q.links;
 const economy=[v.food>2*n?7:0,Math.min(16,sales*(i===4?5:3))+(working(v,'market')?4:0),q.drill+(conflict(i)?13:0)+watchmen(v)];
 const strain=[(v.food<n||v.feud>clock()?13:0)+(v.hunger?8:0),sales?0:6,conflict(i)||q.alarm>st.t?8:0];
 for(let k=0;k<3;k++){
  const patron=links.filter(x=>x.party===k).length;
  q.anger[k]=limit(Math.round(q.anger[k]*.88+strain[k]+Math.max(0,76-v.order)*.16+patron*4+(l.regent?4:0)),4,95);
  q.weight[k]=Math.round(.45*q.weight[k]+.55*(base[k]*8+economy[k]+patron*20+(q.office?.party===k?13:0)+q.anger[k]*.16));
 }
 q.seats=seatsFor(q.weight)
}
function councilVote(v){
 const i=v.i,q=v.council,l=leader(i),n=count(v);
 const urgent=conflict(i)||q.alarm>st.t;
 const scores={bread:v.food<n*1.65?13:1,fair:2+(working(v,'market')?2:0),watch:urgent?12:1,
  levy:q.drill<4?4:1,tax:v.gold<7?16:0,court:v.order<62||v.feud>clock()||q.cases.length?11:1};
 scores[estatesOfPower[i][5]]+=3;
 const preference=['bread','fair',urgent?'watch':'levy'];
 const candidates=[...Object.keys(scores)];
 for(const key of candidates){
  scores[key]+=rollCourt()*4+(key===q.ballot?.key?-3:0);
  for(let k=0;k<3;k++)if(preference[k]===key)scores[key]+=q.seats[k]*.55+(q.office?.party===k?4:0)
 }
 const partnership=v.parish?.synod?.bond;
 if(partnership?.owner===holder(i)&&['협력','교회 주도'].includes(partnership.mode)){
  scores[v.food<n*2?'bread':'court']+=partnership.mode==='교회 주도'?24:3
 }
 const originalScores={...scores},appeal=petition41(v,l,scores);
 const key=candidates.sort((a,b)=>scores[b]-scores[a])[0],law=ordinances[key];
 const support={bread:[1,.4,.36],fair:[.55,1,.28],watch:[.5,.32,1],levy:[.22,.49,1],tax:[.16,.51,.78],court:[.8,.7,.26]}[key];
 const influence=appeal&&appeal.cause===key?appeal.weight*(appeal.against?-.38:.38):0;
 const rolls=support.map(()=>rollCourt());
 const cut=support.map((x,k)=>x+(scores[key]>10?.29:0)+(l.legit-50)/240-q.anger[k]/185);
 const votes=cut.map((x,k)=>rolls[k]<x+influence);
 if(appeal){
  const prior=cut.map(x=>x+.29*(Number(originalScores[key]>10)-Number(scores[key]>10)));
  appeal.oldYes=q.seats.reduce((n,x,k)=>n+(rolls[k]<prior[k]?x:0),0);
  votes.forEach((y,k)=>{if((rolls[k]<prior[k])!==y)appeal.changed.push(k)})
 }
 const yes=q.seats.reduce((s,x,k)=>s+(votes[k]?x:0),0);
 const outcome=yes<5?'부결':v.gold<law[1]+2?'예산 부족':'시행';
 const reason={bread:'겨울 식량 확보',fair:'교역 확대',watch:'침입 경계',levy:'병력 양성',tax:'금고 보충',court:'내분 중재'}[key];
 q.ballot={t:clock(),key,yes,votes,seats:q.seats.slice(),outcome,reason};
 q.next=st.t+(outcome==='시행'?6:3);q.budget=0;
 if(outcome==='시행'){
  q.law=key;q.until=st.t+6;q.budget=law[1];v.gold-=q.budget;tally('enacted');
  q.clerk=law[0]+' · '+(key==='tax'?'금화 5 징수':'금화 '+q.budget+' 집행');
  if(key==='tax'){taxShock57(v);v.gold+=5;calm(v,-6);q.anger[0]=Math.min(95,q.anger[0]+20)}
  if(key==='bread'){v.food+=i===0?14:9;calm(v,6)}
  if(key==='court'){calm(v,8);v.feud=0;for(let k=0;k<3;k++)q.anger[k]=Math.max(0,q.anger[k]-12)}
  if(key==='watch')q.alarm=st.t+6;
 }else{
  q.clerk=outcome==='부결'?'의결 실패 · 지출 없음':'잔고 부족 · 집행 보류';
  tally(yes<5?'rejected':'held');calm(v,-2);
 }
 for(let k=0;k<3;k++)q.anger[k]=limit(q.anger[k]+(votes[k]===(outcome==='시행')?-4:7),0,100);
 churchRecord(v,l,appeal,key,yes,outcome);
 minute(i,'평의회',law[0]+' '+outcome+' · 찬성 '+yes+' / 9석 · '+reason);
}
function garrison(v){
 const i=v.i,q=v.council,danger=conflict(i)||q.alarm>st.t,levy=activeLaw(v,'levy');
 const desired=Math.min(Math.floor(count(v)/6),1+Number(!!danger)+Number(activeLaw(v,'watch')));
 q.guards=v.gold>=5?desired:0;
 if(q.guards)v.gold-=1;
 q.pay=q.guards?1:0;
 if(v.food>count(v)*1.4&&v.gold>8&&q.drill<9&&(levy||working(v,'forge')||danger||rollCourt()<.4)){
  v.gold-=2;v.food-=2;q.pay+=2;
  const iron=i===1&&stock(v,1)>0;
  if(iron)change(v,1,-1);
  q.drill=Math.min(9,q.drill+1+Number(iron)+Number(levy));tally('drills')
 }else if(!q.guards||st.t%12===0)q.drill=Math.max(0,q.drill-1)
}
function transferOffice(v){
 const i=v.i,q=v.council,l=leader(i);
 if(q.ruler===holder(i))return;
 q.challenge=null;q.ruler=holder(i);q.contest=st.t+12;q.next=st.t+1;
 const rank=q.seats.map((n,k)=>n+q.links.filter(x=>x.party===k).length*2+rollCourt());
 const party=rank.indexOf(Math.max(...rank)),backer=q.links.find(x=>x.party===party);
 const name=estatesOfPower[i][party];
 q.office={party,until:st.t+(l.regent?l.regent*12:12)};
 let text=SIM.nm(l)+' 취임 · '+name+'이(가) '+(l.regent?'섭정단':'집사직')+'을(를) 맡았다.';
 if(backer&&leader(backer.a)!==l){
  const patron=leader(backer.a);
  SIM.like(l,patron.id,22);SIM.like(patron,l.id,9);
  l.legit=limit(l.legit-8,0,100);calm(v,-10);tally('backed');
  text+=' 후원자 '+villages[backer.a]+'에 우호적인 정권이 들어섰다.';
 }else if(l.regent||Math.max(...q.anger)>50){calm(v,-10);q.anger[(party+1)%3]=Math.min(100,q.anger[(party+1)%3]+12);text+=' 반대파가 승복을 거부했다.'}
 minute(i,'권력 이양',text,backer?.a??-1,true);tally('transfer');
}
function politicsMonth(){
 for(const v of world.v){
  const q=v.council;
  q.links=q.links.filter(x=>x.until>st.t&&holder(x.a)===x.source&&leader(x.a)!==leader(v.i));
  if(q.office?.until<=st.t)q.office=null;
  transferOffice(v);synodMonth(v);if(v.rising?.civil)continue;hearCases(v);
  if(st.t%3===0){shiftBenches(v);garrison(v)}
  contestOffice(v);
  if(st.t>=q.next)councilVote(v)
 }
 moveAgents();
 for(const v of world.v)if(st.t>=v.council.nextSpy)planMission(v)
}
// A faction may force a vote on the steward. Succession of the actual landowner
// always stays in SIM, even when a foreign-backed council wins the regency.
function contestOffice(v){
 const i=v.i,q=v.council,l=leader(i),d=estatesOfPower[i];
 if(q.challenge){
  if(st.t<q.challenge.due)return;
  const k=q.challenge.party;
  const seats=q.seats.reduce((sum,n,j)=>sum+(j===k||(q.anger[j]>42&&j!==q.office?.party)?n:0),0);
  const ally=q.links.find(x=>x.party===k&&leader(x.a)!==l);
  let outcome;
  if(seats>=5){
   q.office={party:k,until:st.t+12};q.next=st.t;
   q.anger[k]=12;calm(v,6);l.legit=Math.max(0,l.legit-5);
   outcome='가결 · 집사 교체, 조례 재심의';
   if(ally){SIM.like(l,leader(ally.a).id,16);outcome+=' · '+villages[ally.a]+'에 우호적'}
   tally('ousted');
  }else{
   q.anger[k]=Math.max(0,q.anger[k]-24);calm(v,-10);
   if(!v.raid&&v.feud<=clock())v.feud=clock()+14;
   outcome='부결 · 반대파가 광장에 모였다.';
   tally('unrest');
  }
  minute(i,'내분',d[k]+'의 집사 불신임안 '+seats+' / 9석 · '+outcome,-1,true);
  q.challenge=null;q.cool=st.t+24;return
 }
 if(q.cool>st.t||st.t%3!==0)return;
 const pressure=q.anger.map((a,k)=>k===q.office?.party?-1:a+(q.links.some(x=>x.party===k)?17:0)+(q.contest>st.t||l.regent?15:0));
 const k=pressure.indexOf(Math.max(...pressure));
 if(pressure[k]<71||q.seats[k]<2)return;
 q.challenge={party:k,due:st.t+3};
 minute(i,'내분',d[k]+'이(가) 집사 교체를 요구했다. 석 달 뒤 표결한다.',-1,true);
 tally('motions');
}
