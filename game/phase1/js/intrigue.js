// Only the observer sees private journeys. Rulers get reports on arrival, and
// diplomatic penalties are applied by the court after discovery, not at dispatch.
const agentTypes={scout:'정보 수집',fund:'파벌 후원',strike:'암살 시도'};
const agentFees={scout:1,fund:3,strike:5};
const agentTitles={scout:'정탐꾼',fund:'밀사',strike:'암살자'};
function reportAt(a,b){
 const r=V(a).council.intel[b];
 return r&&r.until>st.t&&r.target===holder(b)&&r.source===holder(a)?r:null
}
function sourceLink(a,b){return V(b).council.links.find(x=>x.a===a&&x.source===holder(a)&&x.until>st.t)}
function connection(a,b){
 const l=leader(a),m=leader(b);
 if(l===m)return '같은 영주';
 if(SIM.hostile(st,l.id,m.id))return '교전';
 if(bonded(treaty(l.id,m.id)))return '동맹';
 if(SIM.sameRealm(st,l,m))return '같은 봉건권';
 return l.op[m.id]>28?'우호':l.op[m.id]<0?'적대':'중립'
}
function planMission(v){
 const a=v.i,l=leader(a),q=v.council;
 q.nextSpy=st.t+4;
 if(l.seat!==a||v.gold<7||v.food<count(v)||l.regent||world.politics.agents.length>=3||
  world.politics.agents.some(z=>z.a===a))return;
 const options=[];
 for(const road of world.roads.filter(r=>involved(r,a))){
  const b=partner(road,a),m=leader(b),u=V(b),t=u.council;
  if(l===m||m.seat!==b||world.politics.agents.some(z=>z.b===b))continue;
  const relation=connection(a,b),risk=successionRisk(m),intel=reportAt(a,b),link=sourceLink(a,b);
  const dispute=!!risk||t.contest>st.t||u.feud>clock()||u.order<68||Math.max(...t.anger)>39;
  const rivalry=l.grudge[m.id]>16||l.op[m.id]<12||relation==='교전'||l.claims[m.id];
  const ambitious=l.v.yong>=7||l.v.ji>=7;
  const friendly=relation==='동맹'||relation==='우호';
  let kind='scout',cause=rivalry?'국경 동향 확인':risk||'교역로 조사',score=rollCourt()*5+(rivalry?2:0)+(dispute?1:0);
  if(intel){
   if(link&&m.age>=18&&!SIM.atWar(st,m)&&t.lastAttack+48<=st.t&&(rivalry||(dispute&&ambitious))&&rollCourt()<.52){
    kind='strike';score+=9;cause=rivalry?'영주 간 원한':risk||'후원 파벌의 집권 요구';
   }else if(!link&&(dispute||rivalry||ambitious)){
    kind='fund';score+=4+(friendly&&dispute?3:0);cause=risk||(u.feud>clock()?'마을 분쟁':rivalry?'정적 견제':'상권 확보');
   }else continue;
  }
  // When the target has walls but a siege train is out of reach, prefer
  // an existing covert opportunity. Never bypass the intelligence or truce checks.
  const outmatched=(u.b.wall||u.b.fence)&&!u.gap&&(v.wood<8||v.stone<4||v.gold<11);
  if(outmatched&&rivalry)score+=kind==='strike'?5:kind==='fund'?3:1;
  if(v.gold<agentFees[kind]+5)continue;
  const power=t.anger.map((n,k)=>n/10+(k===1&&friendly?4:0)+(k===2&&rivalry?4:0)+rollCourt()*3);
  options.push({a,b,road:road.id,kind,cause,relation,score,party:link?.party??power.indexOf(Math.max(...power))})
 }
 const pick=options.sort((x,y)=>y.score-x.score)[0];
 if(pick)launchAgent(pick)
}
function launchAgent(pick){
 const {a,b,kind,relation}=pick,v=V(a),q=v.council,t=V(b).council;
 const p=servicePool(v,kind)[0];
 if(!p||kind==='fund'&&!servicePool(V(b),'contact').length)return;
 const horse=reserveHorse(v,'post',clock()+8),months=horse?1:2;
 const id=++world.politics.serial;
 const z={...pick,id,horse,uid:enlistResident(v,p,'covert',b,agentTitles[kind]),name:p.name,at:clock(),arrive:clock()+months*8,end:clock()+(months+1)*8,
  source:holder(a),target:holder(b)};
 if(kind==='fund'||kind==='strike')z.counterpart=volunteers(V(b),1,kind==='fund'?'contact':'lookout',b)[0];
 planApproach(z);
 world.politics.agents.push(z);
 v.gold-=agentFees[kind];q.nextSpy=st.t+8+Math.floor(rollCourt()*7);
 if(kind==='strike')t.lastAttack=st.t;
 if(relation==='동맹'&&kind!=='scout')tally('allyPlots');
 tally(kind);
 minute(a,'밀서',agentTitles[kind]+' '+z.name+' 파견 · '+villages[b]+' ('+relation+') · '+z.cause+' · 금화 '+agentFees[kind])
}
function detain(z,crime){
 const q=V(z.b).council;
 const p=kin(V(z.a),z.uid);
 if(p){p.mission='prisoner';noteLife(p,villages[z.b]+'에서 '+crime+' 혐의로 체포됐다.',clock())}
 const v=V(z.b),c={a:z.a,agentUid:z.uid,kind:z.kind,name:z.name,party:z.party,source:z.source,target:z.target,due:st.t+2,crime};
 q.alarm=st.t+6;q.cases.push(c);
 gaolRecord(v,c,z.seized||z.approach?.at(-1)||estates[v.i].square,{start:z.escortAt});
 minute(z.b,'체포',villages[z.a]+' 출신 '+z.name+' 구금 · '+(c.due-st.t)+'개월 뒤 법정 심리',z.a,true);
 tally('caught')
}
function hearCases(v){
 const q=v.council,b=v.i;
 for(const e of q.cases.filter(o=>o.due<=st.t)){
  const a=e.a,l=leader(a),m=leader(b);
  const prisoner=gaolRecord(v,e);
  if(prisoner&&prisoner.ruler!==m.house){gaolVerdict(v,prisoner,false,'통치자 교체 · 석방');continue}
  const proved=rollCourt()<Math.min(.96,.47+watchStrength(v)*.05+(activeLaw(v,'court')?.24:0)+(e.kind==='strike'?.2:0));
  let result='증거 부족으로 석방했다.';
  if(proved){
   const proof=e.kind==='strike'?38:e.kind==='fund'?23:10;
   q.links=q.links.filter(x=>x.a!==a||x.source!==e.source);
   q.anger[e.party]=Math.max(0,q.anger[e.party]-10);calm(v,4);tally('convicted');
   result='유죄 판결을 내렸다.';
   if(l!==m&&holder(a)===e.source){
    SIM.grudge(st,m,l.id,proof,'밀서가 법정에서 공개되었다');
    const tr=SIM.tr(st,l.id,m.id);
    if(e.kind!=='scout'){
     if(bonded(tr)){tr.ally=0;tr.marriage=0;result+=' 동맹이 깨졌다.';tally('rupture')}
     tr.pact=false;
     if(e.kind==='strike'){tr.embargo=true;tr.embargoBy=m.id;result+=' 교역을 금지했다.'}
    }
   }
  }else tally('released');
  gaolVerdict(v,prisoner,proved);
  minute(b,'법정',e.name+'의 '+e.crime+' 혐의 · '+result,a,true);
 }
 q.cases=q.cases.filter(e=>e.due>st.t)
}
function resolveAgent(z){
 sendHome(z.counterpart);
 const {a,b,kind,party}=z,v=V(a),u=V(b),l=leader(a),m=leader(b),q=u.council;
 if(holder(a)!==z.source||holder(b)!==z.target||l===m||l.seat!==a||m.seat!==b){
  minute(a,'귀환',z.name+' · 통치자가 바뀌어 임무를 중단했다.');return reportOrder(z,false)
 }
 const linked=sourceLink(a,b);
 const night=darkAt(clock())?(watchStrength(u)<2?-.09:.07):0;
 const risk=limit((z.entry==='climb'?(u.b.tower?.08:-.06):z.entry==='cloak'?(linked?-.06:.03):0)+night+({scout:.09,fund:.19,strike:.34})[kind]+watchStrength(u)*.066-(linked?.09:0)-(a===3&&v.wood>=8?.10:0)-(l.v.ji-5)*.015,.04,.88);
 if(rollCourt()<risk){detain(z,agentTypes[kind]);return}
 if(kind==='scout'){
  const text='금화 '+u.gold+' · 경비 '+watchmen(u)+'명 · '+successionLabel(m);
  v.council.intel[b]={target:z.target,source:z.source,t:st.t,until:st.t+36,text};
  l.intel[m.id]=limit((l.intel[m.id]||0)+.38,0,1);
  minute(a,'첩보',villages[b]+' 보고 · '+text);tally('reports');
 }else if(kind==='fund'){
  q.links=q.links.filter(x=>x.a!==a);
  q.links.push({a,party,uid:z.counterpart?.uid,until:st.t+30,source:z.source});
  q.anger[party]=Math.min(98,q.anger[party]+18);
  minute(b,'밀약',villages[a]+' ('+z.relation+') → '+estatesOfPower[b][party]+' · '+z.cause+' 때문에 30개월간 후원한다.',a);
  tally('pacts');
 }else{
  if(!linked||m.age<18||!reportAt(a,b)){
   minute(a,'귀환',z.name+' · 내통자나 정보가 사라져 철수했다.');return reportOrder(z,false)
  }
  q.alarm=st.t+12;
  const remedy=b===5&&stock(u,5)>0;
  const fatal=rollCourt()<.63;
  if(fatal&&remedy)change(u,5,-1);
  if(fatal&&!remedy&&!SIM.atWar(st,m)){
   minute(b,'암살',m.nm+' 피살 · '+villages[a]+'의 '+z.name+'과(와) '+estatesOfPower[b][party]+'의 밀약',a,true);
   calm(u,-18);tally('killed');
   SIM.succeed(st,m,'암살로'); // single authority for the successor, inheritance and treaties
   for(const w of world.v)transferOffice(w);
  }else{
   minute(b,'습격',m.nm+' 생존 · '+(fatal&&remedy?'약초를 써서 회복했다.':'호위대가 습격을 막았다.'),a,true);
   calm(u,-8);tally('survived');return detain(z,'암살 미수');
  }
 }
 reportOrder(z,true)
}
function moveAgents(){
 const remaining=[];
 for(const z of world.politics.agents){
  if(clock()>=z.end)resolveAgent(z);else remaining.push(z)
 }
 world.politics.agents=remaining
}
