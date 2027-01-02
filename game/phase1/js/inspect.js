// A display-only index. Every target uses the same final canvas transform
// as its drawing. A press freezes this short list, never the simulation.
let mapFaces=[],roomFaces=[],inspection=null,marchFollow=null;
function followArrival(){
 if(marchFollow){
  const {z,uid}=marchFollow;
  if(!mountWatch.startsWith('march')||!world.roads.some(r=>r.war===z))marchFollow=null;
  else if(z.line?.units.some(u=>u.uid===uid&&u.hp&&u.enter<=clock())){
   marchFollow=null;watchAction(z,null,uid)
  }
 }
 if(mountWatch.startsWith('relay')){
  const z=world.politics.agents.find(q=>'relay'+q.id===mountWatch);
  if(z&&clock()>=z.arrive)command('tail'+z.id)
 }
}
function tagFace(data,x=0,y=0,height=40,width=24){
 const room=c.canvas.id==='roomPlate';
 if(c.globalAlpha<.15||!room&&c!==ctx)return;
 const m=c.getTransform(),scale=room?1:dpr;
 const X=(m.a*x+m.c*(y-height*.5)+m.e)/scale,Y=(m.b*x+m.d*(y-height*.5)+m.f)/scale;
 const rw=width*Math.hypot(m.a,m.b)/scale*.5,rh=height*Math.hypot(m.c,m.d)/scale*.5;
 if(!room&&(X+rw<0||X-rw>w||Y+rh<0||Y-rh>h))return;
 (room?roomFaces:mapFaces).push({X,Y,rw,rh,...data})
}
function heirFace(x,y,act){
 const l=leader(chosen);
 tagFace({lord:l,heir:true,role:'후계자',name:(l.heir.nm||SIM.nm(l)+' 가문의 후계자')+' · '+Math.floor(l.heir.age)+'세',act},x,y)
}
function markStreet(a){
 const q=a.key;
 
 if(!q||typeof q!=='object')return;
 if(q.uid&&q.birth!=null)return tagFace({person:q},a.x,a.y,ageOf(q)<12?27:41);
 if(q.name&&q.crime)return tagFace({docket:q,person:kin(s,q.uid)},a.x,a.y);
 if(q===s.incident)return tagFace({person:q.actor&&kin(V(q.actor.i),q.actor.uid),role:'습격자',act:q.booked?'체포됨':'습격 중',name:q.name,action:'justice'+chosen},a.x,a.y);
 if(q===s.occupation?.lord||q===s.lordReturn)return tagFace({role:'영주',lord:q.record||leader(chosen),i:chosen,name:q.name||q.nm,act:q===s.lordReturn?'귀환 중':'피난 중'},a.x,a.y)
}
function markTransit(r,m){
 const trip=r.trip,z=r.war;
 if(trip){
  const p=V(trip.a).people.find(p=>p.id===trip.worker);
  tagFace({person:p,trip,r,i:trip.a,role:'교역 수레꾼'},m.x,m.y,39,58);return
 }
 // Three small tokens represent a column, which can have more than three
 // members. Each real marcher appears once in that column's selection list.
 const soldiers=V(z.a).people.filter(p=>p.mission==='army'&&p.route===r.id);
 const stride=m.i==null?1:3;
 for(let j=m.i??0;j<soldiers.length;j+=stride)
  tagFace({person:soldiers[j],z,r,i:z.a,role:'원정군',march:j},m.x,m.y,37,26)
}
function roleParty(v,a,j){
 const e=a.e;
 if(a.roster){
  const i=a.trip.a;
  return {person:kin(V(i),a.roster[j]),role:'원군',i,act:'지원 행군',trip:a.trip,military:true,relief:v.i,action:'border'+v.i}
 }
 const base={i:v.i,trip:a.trip,action:'border'+v.i};
 if(e){
  const army=['muster','returning','fight'].includes(e.stage);
  if(!army&&!j)return {...base,lord:e.parade?leader(v.i):e,role:e.parade?'영주':'망명 영주',name:e.parade?SIM.nm(leader(v.i)):e.title,act:e.parade?'귀환 중':'망명길'};
  const ref=army?e.army?.[j]:j<=e.kin?e.family?.[j-1]:(e.parade?e.guards:e.escort)?.[j-e.kin-1];
  return {...base,person:enlisted(ref),role:deploymentNames[ref?.kind],military:army||j>e.kin,act:army?'고향 탈환 원정':'망명길'}
 }
 const ref=a.cargo?.carrier||a.support?.messenger;
 return {...base,person:enlisted(ref),role:deploymentNames[ref?.kind],act:a.cargo?'지원 물자 운송':'원군 요청'}
}
function hitFaces(list,x,y,pad=14){
 const hits=[];
 for(const a of list){
  const dx=Math.abs(x-a.X),dy=Math.abs(y-a.Y);
  const distance=Math.hypot(Math.max(0,dx-a.rw),Math.max(0,dy-a.rh));
  if(distance>pad)continue;
  hits.push({a,score:Math.hypot(dx/Math.max(pad,a.rw),dy/Math.max(pad,a.rh))+distance/pad})
 }
 return hits.reverse().sort((l,r)=>l.score-r.score).map(q=>q.a)
}
function resolveFace(a){
 const {u,z,agent,docket,care,trip}=a;
 const p=(a.person?.uid&&world.v.map(v=>kin(v,a.person.uid)).find(Boolean))||(agent?.uid&&kin(V(agent.a),agent.uid))||
  (docket?.agentUid&&kin(V(docket.a),docket.agentUid))||((u||care)&&kin(V(care?.home??u.i),care?.uid??u.uid));
 const v=p&&world.v.find(v=>kin(v,p.uid)===p);
 if(a.person&&!p||p&&!v)return;
 const past=!p&&world.v.flatMap(v=>v.past||[]).find(r=>r.uid&&(r.uid===care?.uid||r.uid===a.pastUid||r.uid===docket?.agentUid));
 if(!p&&!a.lord&&!past)return;
 if(agent&&!world.politics.agents.includes(agent))return;
 if(u&&(!u.hp||!z.line?.units.includes(u)))return;
 if(a.relief!=null&&pleaAt(V(a.relief))?.trip!==trip)return;
 if(a.r&&(z?a.r.war!==z:a.r.trip!==trip))return;
 const origin=v?.i??agent?.a??u?.i??care?.home??a.i;
 const i=V(origin)?origin:chosen;
 const role=agent?agentTitles[agent.kind]:u&&z?.civil?(u.attack?(z.sect46?'교파군':'추대파'):'영주파'):u?({relief:'원군',rebel:'봉기군',post:'주둔군',return:'탈환군'}[u.special]||(u.attack?'공격군':'수비군')):
  care?(care.dead?'전사자':'부상자'):docket?'수감자':a.role||(p?.call?'수비대':p?.job===8?'경비병':'주민');
 const name=p?.name||agent?.name||care?.name||docket?.name||a.name;
 const num=u?(u.special==='relief'?u.j-5:u.j+1):a.serial;
 const title=name||role+(num?' '+num+'번':'');
 return {...a,i,p,role,title,past}
}
function inspectFaces(hits,room=''){
 const list=[],seen=new Set();
 for(const hit of hits){
  const a=resolveFace(hit);if(!a)continue;
  const id=a.p?.uid||a.u||a.agent||a.care||a.docket||a;
  if(seen.has(id))continue;
  seen.add(id);list.push(a)
 }
 if(!list.length)return false;
 // The rest of the column may be outside this finger's radius when zoomed.
 const lead=list[0];
 if(lead.relief!=null){
  for(const id of pleaAt(V(lead.relief)).roster){
   const p=kin(V(lead.i),id);
   if(!p||p.mission!=='relief'||seen.has(id)||lead.trip.ambush&&clock()>=lead.trip.ambush+3)continue;
   list.push({...lead,person:p,p,title:p.name});seen.add(id)
  }
 }
 if(lead.march!=null){
  for(const p of V(lead.i).people){
   if(p.mission!=='army'||p.route!==lead.r.id||seen.has(p.uid))continue;
   list.push({...lead,person:p,p,title:p.name});seen.add(p.uid)
  }
 }
 const first=list[0];
 if(list.length===1&&!room&&first.p&&!first.z&&!first.trip&&!first.care&&!first.docket&&!first.agent&&!first.p.call&&first.i===chosen&&first.p.job!==8&&!first.act){
  openPane('bio',first.p);return true
 }
 inspection={list,room,index:0};openPane('inspect');return true
}
function faceStatus(a){
 const {agent,z,u,care,docket,trip,p}=a,t=clock()+acc;
 if(agent){
  if(t<agent.arrive)return agent.horse?'말을 타고 이동 중':'걸어서 이동 중';
  const r=covertPosition(agent,t);
  return r.climb?'성벽을 넘는 중':r.cover?'변장하고 잠입 중':r.progress<1?'목표에 접근 중':agentTypes[agent.kind]
 }
 if(care)return careLabel(care,t);
 if(docket)return custodyState(docket,t);
 if(u){
  if(t-u.struck<.35)return '공격을 받는 중';
  if(t-u.swing<.86)return u.ranged?'활을 쏘는 중':'근접 공격 중';
  if(z.plan?.a==='ruse'&&u.attack&&t<z.field.advance)return '변장하고 접근 중';
  if(u.phase==='inner')return u.attack?'성 안으로 돌입':'내성 방어 중';
  if(u.phase==='flank')return '측면으로 이동 중';
  if(u.walking)return '진형 이동 중';
  return t<z.field?.advance?'교전 전 대치 중':u.ranged?'사격 대기':'진지 사수'
 }
 if(a.act)return a.act;
 if(z)return campaignLabel(z);
 if(trip)return trip.held?'수레 대기 중':p?.uid===trip.escort?'상단 호위 중':'교역품 운반 중';
 if(p)return atVillage(a.i,()=>p.call?'성문 방어 준비':duty(p));
 return a.role
}
function facePage(){
 const {list,index,room}=inspection,a=list[index],{p,u,z,i,role,title,agent,care,trip,docket}=a;
 const info=faceStatus(a);
 const nav=list.length>1?'<nav class="faceCycle"><button data-do="pick-prev" aria-label="이전 인물">‹</button><span>주변 인물　'+(index+1)+' / '+list.length+'</span><button data-do="pick-next" aria-label="다음 인물">›</button></nav>':'';
 const left='<canvas id="faceInk" width="640" height="218"></canvas>'+nav+'<p>'+villages[i]+' · '+role+'</p><small>'+esc(info)+'</small>'+
  '<div class="bookNav">'+wide('pick-back',room?'실내로 돌아가기':'현장으로 돌아가기')+
  ((agent||a.action||care||z||a.r||p&&!room&&!p.custody)?wide('pick-track','따라가기','dark'):'')+'</div>';
 let right='';
 if(a.lord){
  const l=a.lord;
  const citizen=!a.heir&&residentLord42(l);
  if(citizen)right+=row('가족과 생애',esc(citizen.name)+'　›','relative'+citizen.home+'-'+citizen.id);
  right+='<h3>영주의 가문</h3>'+row(esc(l.title||SIM.nm(l)),l.gen+'대 · '+Math.floor(l.age)+'세')+(l.legit!=null?row('정통성',Math.round(l.legit)):row('본거지',villages[i]))+row('후계자',l.heir?Math.floor(l.heir.age)+'세':'미정')+row('평의회','정무 기록　›','rule'+i)
 }else if(z){
  right+='<h3>'+villages[z.b]+' 전장</h3>';
  if(u)right+=row('전투 체력',u.hp+' / '+u.max)+row('병종',u.mounted?'기병':u.ranged?'궁병':'보병')+row('방어력',u.armour)+row('바라보는 방향',u.face<0?'왼쪽':'오른쪽');
  else right+=row('행군',villages[z.a]+' → '+villages[z.b])+row('원정 인원',z.n+'명');
  if(z.reason)right+=row('작전',esc(z.reason));
  if(z.line)right+=row('전장에 남은 병사',z.line.units.filter(q=>q.hp>0&&q.enter<=clock()+acc).length+'명')
 }else if(agent){
  right+='<h3>'+agentTypes[agent.kind]+'</h3>'+row('파견지',villages[agent.a]+' → '+villages[agent.b])+row('목적',esc(agent.cause))+
   row('이동 방식',agent.horse?'기마':'도보')+row('활동비','금화 '+agentFees[agent.kind])+row('임무 종료까지',Math.max(1,Math.ceil((agent.end-clock())/8))+'개월')+
   row('밀명과 배후','자세히 보기　›','agent'+agent.id)
 }else if(care)right+='<h3>'+woundLabel(care)+'</h3>'+row('조치',esc(info))+row('치료와 요양','살펴보기　›','clinic');
 else if(docket)right+='<h3>구금 기록</h3>'+row('혐의',esc(docket.crime))+row('구금과 재판','살펴보기　›','roomgaol');
 else if(trip)right+='<h3>이동 경로</h3>'+row('출발',villages[trip.a])+row('목적지',villages[trip.b]);
 else right+='<h3>현재 활동</h3>'+row(role,esc(info));
 if(p){
  const d=p.deeds;
  right+='<h3>인물 기록</h3>'+row(esc(p.name),p.sex+' · '+ageOf(p,V(i).t)+'세 · '+traits[p.trait])+row('신분',d?.knight?'기사':d?.squire?'무장 종사':rankName(p))+
   row('명성',p.renown+(d?.hero?' · 마을의 영웅':''))+row('전공','적 제압 '+(d?.arms||0)+'회 · 승전 '+(d?.wins||0)+'회')+
   (d?.orders?row('밀명 완수',d.orders+'회'):'');
  right=faithRow45(p)+wide('pick-life',top40(abilitiesOf(p,V(i).t))+'　·　능력치와 생애　›','dark')+right
 }else if(a.past)right+='<h3>인물 기록</h3>'+row(esc(a.past.name),esc(a.past.reason||'생전 기록'));
 if(a.lord){const val=courtScores(a.lord,a.heir);if(val)right+='<h3>'+(!a.heir&&residentLord42(a.lord)?'개인 능력':'가문의 덕목으로 본 능력')+'</h3>'+rose40(val)}
 if(list.length>1)right+='<h3>함께 있는 사람들</h3>'+list.map((q,j)=>row(esc(q.title),villages[q.i]+' · '+q.role+(j===index?'　✓':'　›'),j===index?'':'pick-'+j)).join('');
 return [esc(title),bookSpread(left,right)]
}
function paintFace(){
 const el=$('faceInk');if(!el)return;
 const a=inspection.list[inspection.index],{i,p,u,agent}=a;
 sketch(el,()=>{
  line([38,94,282,94],1.25);hangingShield(59,29,i,0);
  if(agent){writ(245,68,1.5);coinBag(267,83,1.15)}
  else if(u||a.z)standard(armsOf(i),247,91,1.65,clock(),true);
  local(160,93,u?.mounted?1.35:1.84,()=>{
   if(a.heir)return civilian(i,1);
   if(a.lord)return lordFigure(armsOf(i),clock());
   if(agent)return inkAgent(agent,0,0,1,1,false);
   if(p)return atVillage(p.home,()=>likeness(p,0,0,1,0));
   if(u||a.z||a.military)return fieldSoldier(i,false,clock(),u?.j||0,false,false,false,!!u?.ranged,!!u?.mounted,!!u?.armour,5);

   if(a.docket)return prisoner(0,0,1,clock(),false,'walk');
   if(a.care)return restingFigure(a.care,clock(),true);
   civilian(i,1)
  })
 })
}
function pickCommand(k){
 if(!inspection)return;
 const {list,index,room}=inspection,a=list[index],{p,i,z,u,agent,care}=a;
 if(k==='back')return room?openPane('room',room):hide();
 if(k==='life'&&p)return openPane('fieldBio',p);
 if(k==='card')return openPane('inspect');
 if(k==='track'){
  if(agent)return command((clock()<agent.arrive?'relay':'tail')+agent.id);
  if(care)return watchAction(null,care);
  if(z&&V(z.b).rising===z)return trackBorder(z.b,p?.uid);
  if(z&&u)return watchAction(z,null,u.uid);
  if(a.relief!=null)return trackBorder(a.relief,p?.uid);
  if(a.action?.startsWith('border'))return trackBorder(Number(a.action.slice(6)),p?.uid);
  if(a.action)return command(a.action);
  if(z&&a.r){hide();setView(true,chosen,false);mountWatch='march'+a.r.id;marchFollow={z,uid:p.uid};render();return}
  if(a.r)return command('wagon'+a.r.id);
  if(p){if(chosen!==i||view)setView(false,i,false);return watch(p.id)}
  return hide()
 }
 const j=k==='prev'?index-1:k==='next'?index+1:Number(k);
 if(Number.isInteger(j)){inspection.index=(j+list.length)%list.length;openPane('inspect')}
}
function roomHit(el,e){
 const b=el.getBoundingClientRect(),width=rot?b.height:b.width,height=rot?b.width:b.height;
 const x=rot?e.clientY-b.top:e.clientX-b.left,y=rot?b.right-e.clientX:e.clientY-b.top;
 const scale=Math.min(width/el.width,height/el.height);
 return hitFaces(roomFaces,(x-width/2)/scale+el.width/2,(y-height/2)/scale+el.height/2,12/scale)
}
