// One common purse, with a separate account of what each person and parish gave.
const grades49=['불신','의심','평신도','독실함','경건함'],rates49=[4,7,10,13,16];
const grade49=a=>limit(Math.floor(a.belief/20),0,4);
const yield49=a=>a.sect?0:rates49[grade49(a)]*(a.saint?2:1);
const split49=v=>count(v)?Math.floor(believers45(v).length*100/count(v)):0;
const divide49=n=>n>=75?4:n>=50?3:n>=25?2:n>=10?1:0;
const stages49=['신앙 안정','이단 출현','종교 갈등','교회 권위 위기','주도권 교체 가능'];
const space49=()=>Math.min(12-world.grace.pool,6-world.grace.earned);
const favored49=v=>(v.worship.recent||[]).filter(t=>t>=period45()-3).length>=3;
function soul49(a,legacy=false){
 if(a.prayers49!=null)return;
 Object.assign(a,{prayers49:0,points49:0,witness49:0});
 if(legacy)a.partial49=true
}
function begin49(){
 const g=world.grace;
 if(g.points49==null){
  g.points49=Math.round(limit(g.visits||0,0,2)*65/3);delete g.visits
 }
 for(const v of world.v){
  const d=v.worship;
  d.ledger49??={total:0,now:0,last:0,start:split49(v),prior:null,burden:0,feast:-1};
  for(const p of v.people)soul49(p.soul,true)
 }
}
function account49(v,p){
 const a=p.soul,d=v.worship,g=world.grace,l=d.ledger49;
 const n=yield49(a);
 a.prayers49++;a.points49+=n;d.rites++;l.now+=n;l.total+=n;
 shift45(p,1,1);
 if(space49()<=0)return; // keep the existing partial sheaf intact
 g.points49+=n;
 if(g.points49>=65){
  g.points49-=65;
  earn45(v,1,'예배',p.name+'의 참례로 일곱 영지의 기여도 65점이 모였다.',p)
 }
}
function thank49(v,reason){
 const l=v.worship?.ledger49;
 if(!l||ruins.has(v))return;
 l.thanks={reason,until:v.t+24}
}
function tableBlock49(v,feast){
 const d=v.worship,l=d.ledger49,n=count(v);
 if(ruins.has(v)||!n||v.raid||sealed(v)||v.occupation||v.rising)return '평온을 되찾은 뒤 열 수 있어요.';
 if(feast){
  if(l.feast===Math.floor(v.t/96))return '올해 대축일을 이미 지냈어요.';
  if(churchStage(v)<2||v.parish.power<50)return '교회 2단계와 교세 50이 필요해요.';
  if(v.gold<2)return '금화 2가 필요해요.'
 }else{
  if(d.offered===period45())return '이번 계절에는 이미 봉헌했어요.';
  if(!(l.thanks?.until>v.t))return '풍년·출산·승전·기적 후 24초 동안 열려요.'
 }
 if(v.parish.service<0||!v.parish.attendance)return '주민이 예배에 참석하면 열려요.';
 if(v.hunger||v.food-(feast?6:3)<n*2)return '두 끼 분량의 밀을 남겨야 해요.';
 if(space49()<(feast?2:1))return world.grace.pool+(feast?2:1)>12?'신성 보유 한도가 부족해요.':'이번 계절 획득 한도가 부족해요.';
 return ''
}
function thanksgiving49(v,feast=false){
 if(tableBlock49(v,feast))return false;
 const l=v.worship.ledger49;
 v.food-=feast?6:3;
 if(feast){
  v.gold-=2;l.feast=Math.floor(v.t/96);l.festUntil=v.t+16;
  for(const p of v.people)if(!p.soul.sect)shift45(p,5,2);
  earn45(v,2,'대축일','교구민이 빵을 나누고 성가를 불렀다. 밀 6 · 금화 2');
  minute(v.i,'교회','대축일을 열어 교구민의 신앙이 깊어졌다.',-1,true)
 }else{
  v.worship.offered=period45();
  earn45(v,1,'감사 봉헌',l.thanks.reason+'에 감사하며 밀 3을 제단에 바쳤다.');
  delete l.thanks
 }
 if(v.food<count(v)*2.5){
  v.worship.pressure=score100(v.worship.pressure+7);
  for(const p of v.people)shift45(p,0,-3);
  record45(v,'불만','남은 곡식이 빠듯하다. 교회 신뢰 −3 · 불만 +7')
 }
 return true
}
function scandal49(v,b,t,reason){
 for(const p of v.people)shift45(p,-b,-t);
 const l=v.worship.ledger49;
 l.scandal=period45();
 record45(v,'교회 불신',reason+' · 신앙 −'+b+' · 교회 신뢰 −'+t)
}
const groupBacklash49=v=>split49(v)>=25||v.worship.pressure>=65;
function backlash49(v,x,p){
 if(!p)return;
 const id=p.soul.sect;
 if(x.fatal&&id&&barred45(v)&&st.faiths[id]){
  const members=believers45(v).filter(r=>r.soul.sect===id);
  if(members.length>1){
   join45(v,id,members.length+1);
   const l=v.worship.ledger49;
   l.martyr={name:p.name,id};
   record45(v,'순교',creedName45(id)+' 신도들이 '+p.name+'의 죽음을 기리며 결집했다.')
  }
 }
}
function season49(v,causes){
 const d=v.worship,l=d.ledger49;
 l.last=l.now;l.now=0;
 l.prior=l.start;l.start=split49(v);
 const hardship=v.hunger||v.food<count(v)||v.occupation||v.raid||v.rising||sealed(v)||conflict(v.i)?.war;
 l.burden=hardship?Math.min(4,l.burden+1):0;
 if(l.burden){
  for(const p of v.people)shift45(p,-2*l.burden,-2);
  causes.push('전란·기근 신앙 −'+2*l.burden)
 }
 // Accumulated tithe money is at risk only in a distrusted, powerful parish.
 const b=v.parish.synod;
 if(b?.purse>=5&&mean45(v,'trust')<40&&v.parish.power>=50&&!(l.scandal>=period45()-4)&&!(d.policy==='reform'&&d.policyAt>=period45()-2)){
  b.purse-=3;scandal49(v,6,14,'십일조 금화 3이 사라졌다');causes.push('십일조 횡령');
  d.pressure=score100(d.pressure+10)
 }
 const favored=world.v.find(w=>w!==v&&!ruins.has(w)&&favored49(w));
 if(favored&&d.neglect>=2&&d.lastHelp<period45()-3){
  if(l.envy!==favored.i)record45(v,'편애','“어찌하여 '+villages[favored.i]+'의 기도만 들으십니까?”');
  l.envy=favored.i
 }else delete l.envy;
 const stage=divide49(l.start);
 if(stage!==divide49(l.prior))record45(v,'교세',stages49[stage]+' · 이단 '+l.start+'%');
 if(stage>=3)v.parish.power=score100(v.parish.power-(stage===4?6:3))
}
