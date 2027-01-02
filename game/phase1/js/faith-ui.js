// One open book. The left register selects a place or a resident, the right
// leaf contains the current petition and the exact cost before a decision.
let leaf45=null;
const prayerPins45=[];
const faithRow45=p=>row('신앙 '+p.soul.belief+' · '+(p.soul.sect?'이단':grades49[grade49(p.soul)])+' · 신뢰 '+p.soul.trust,(activeGift45(p,clock())?gifts45[p.soul.gift.k][0]+' · ':'')+'개인 가호　›','soul:'+p.uid);
const time45=end=>Math.max(0,Math.ceil(end-clock()))+'초';
const tabNames45=['기도','개인 가호','교회와 이단','신성 기록','신앙과 전승','주술 심리'];
function seal45(k){
 const emblems={
  guard:'M0 -18Q9 -12 16 -13Q16 8 0 18Q-16 8 -16 -13Q-9 -12 0 -18ZM0 -13V12M-11 -8L0 -12L11 -8Q10 5 0 12Q-10 5 -11 -8Z',
  study:'M0 -9Q-8 -15 -19 -11V11Q-8 7 0 14Q8 7 19 11V-11Q8 -15 0 -9V13M-15 -6L-5 -5M-15 -1L-5 0M-15 4L-5 5M15 -6L5 -5M15 -1L5 0M15 4L5 5',
  heal:'M-3 18Q1 5 2 -11M0 7Q-15 7 -16 -7Q-3 -5 0 7ZM-1 13Q13 14 17 0Q3 2 -1 13ZM2 -4Q-7 -11 4 -20Q10 -11 2 -4Z',
  altar:'M-14 16H14L8 11H-8ZM-6 11V-5Q0 -2 6 -5V11M0 -4V-9M0 -9Q-10 -12 1 -22Q8 -10 0 -9ZM-12 0L-17 -3M12 0L17 -3M-10 -9L-14 -14M10 -9L14 -14'
 };
 return '<svg class="seal45" viewBox="-35 -35 70 70" aria-hidden="true"><circle r="30"/><circle r="27"/><path d="M0 -35L4 -30L0 -25L-4 -30ZM0 35L4 30L0 25L-4 30ZM-34 0L-30 -4L-26 0L-30 4ZM34 0L30 4L26 0L30 -4Z"/><path d="'+(emblems[k]||emblems.altar)+'"/></svg>'
}
function action45(k,label,cost,block=''){
 const lack=cost>world.grace.pool;
 return '<button class="act45" data-do="'+k+'"'+(block||lack?' disabled':'')+'>'+label+(cost?'　·　신성 '+cost:'')+'</button>'+(block||lack?'<small class="why45">'+(block||'신성이 '+(cost-world.grace.pool)+' 부족합니다.')+'</small>':'')
}
function slip45(icon,author,quote,effect,buttons){
 return '<article class="slip45">'+seal45(icon)+'<div><div class="rubric45">'+author+'</div><strong>'+quote+'</strong><div class="effect45">'+effect+'</div>'+buttons+'</div></article>'
}
function askLeaf45(v){
 const d=v.worship,a=v.pray,g=world.grace;
 let out=current47(v)?trialSlip47(v):'';
 if(a){
  const effect={food:'곳간에 밀 '+Math.max(0,Math.min(count(v)*2,foodCapacity(v)-v.food))+'을 보냅니다.',rain:'여름 동안 가뭄 피해를 줄이고 파종량을 늘립니다.',peace:'다툼을 멈추고 평온을 27 높입니다.',shield:'115초 동안 수비력이 9 오릅니다.'};
  out+=slip45('altar','마을의 기도　·　'+esc(a.voice),'“'+prayers[a.ask]+'”',effect[a.ask],action45('favor'+a.ask,favors[a.ask],repeat45(d,3),townBlock45(v)))
 }
 for(const r of d.requests){
  const p=kin(v,r.target),voice=kin(v,r.by);
  if(!p||!voice)continue;
  const dest=p===voice?'제게':esc(p.name)+'에게';
  const quote=({heal:'다시 일어설 기운을 주소서.',guard:'무사히 돌아올 길을 열어 주소서.',study:'배운 것을 오래 간직할 지혜를 주소서.'})[r.k];
  const active=activeGift45(p,v.t);
  const by=voice===p?esc(voice.name):'<button class="author45" data-do="soul:'+voice.uid+'">'+esc(voice.name)+'</button>';
  out+=slip45(r.k,by+'의 기도　·　'+r.reason+'　·　'+time45(r.end)+' 남음','“'+dest+' '+quote+'”',gifts45[r.k][1],
    action45('f45:answer:'+r.id,gifts45[r.k][0]+' 내리기',repeat45(p.soul,1),active?'가호가 남아 있습니다.':'')+
    '<button class="link45" data-do="soul:'+p.uid+'">'+esc(p.name)+' 살피기 ›</button>')
 }
 if(v.wardUntil>v.t)out+='<div class="answer45">수비력 +9 · '+time45(v.wardUntil)+' 남음</div>';
 if(v.bless==='rain'&&v.until>v.t)out+='<div class="answer45">관개 수로 가동 · '+time45(v.until)+' 남음</div>';
 if(!out)out='<p>지금은 새 기도가 없습니다. 주민을 골라 먼저 가호를 내릴 수 있습니다.</p>'+action45('f45:tab:1','주민 살피기',0);
 return out+row('예배당 들여다보기','참례 '+v.parish.attendance+'명　›','seeChurch'+v.i)+
 '<small>같은 날 같은 대상에게 다시 응답하면 신성을 두 배 씁니다. 가호는 하루 동안 이어집니다.</small>'
}
function soulLeaf45(v,p){
 if(!p)return '<p>기록에 남은 주민이 없습니다.</p>';
 const a=p.soul,g=world.grace,b=activeGift45(p,clock()),hit=requestFor45(p.uid);
 const status=a.sect?esc(creedName45(a.sect)):a.saint?'성인':'교구민';
 let out='<div class="identity45"><b>'+esc(p.name)+'</b>　'+ageOf(p,v.t)+'세 · '+status+'　<button data-do="f45:pin">'+(g.pinned.includes(p.uid)?'★ 관심 해제':'☆ 관심 등록')+'</button><button data-do="f45:watch">지켜보기</button><button data-do="relative'+v.i+'-'+p.id+'">인물 장부 ›</button></div>'+
  devotion49(a)+'<small>건강 '+healthScore(v,p)+'　·　기력 '+Math.round(p.ability.energy)+'</small>';
 if(current47(v)?.heard.some(h=>h.uid===p.uid)||current47(v)?.uid===p.uid)out+=trialLink47(v);
 out+=dreamPanel46(v,p);
 if(b)out+='<p class="answer45">'+gifts45[b.k][0]+'의 가호　·　'+time45(b.end)+' 남음</p>';
 else out+='<div class="duration49">가호 기간　'+[false,true].map(z=>'<button data-do="f45:duration:'+(z?2:1)+'" aria-pressed="'+(z===!!leaf45.long)+'">'+(z?'이틀':'하루')+'</button>').join('')+'<small>같은 날 재사용 시 비용 두 배</small></div>';
 for(const [k,[label,info]] of Object.entries(gifts45)){
  const requested=hit?.r.k===k;
  out+='<div class="power45">'+seal45(k)+'<div><b>'+label+(requested?'　·　기도 중':'')+'</b><div>'+info+'</div></div>'+
   (b?'':action45('f45:gift:'+k,requested?'응답':'내리기',repeat45(a,leaf45.long?2:1)))+'</div>'
 }
 return out+g.history.filter(e=>e.uid===p.uid).slice(0,4).map(entry45).join('')
}
function churchLeaf45(v){
 const d=v.worship,group=believers45(v),pr=st.prov[v.i],f=st.faiths[pr.creed];
 let out=parishCard51(v)+splitPanel49(v)+'<div class="facts45">'+[['교구민',count(v)-group.length],['이단 신도',group.length],['교세',Math.round(v.parish.power)],['불만',d.pressure]].map(([key,n])=>'<div>'+key+' <b>'+n+'</b><i><u style="width:'+(key==='이단 신도'||key==='교구민'?100*n/Math.max(1,count(v)):n)+'%"></u></i></div>').join('')+'</div>';
 out+='<div class="effect45">지난 계절　'+d.reason+(d.strikes?' · 불만 '+d.strikes+'계절 연속 상승':'')+'</div>';
 if(group.length){
  out+='<h3>'+esc(f?.n||creedName45(group[0].soul.sect))+' · '+group.length+'명'+(barred45(v)?'　지하 집회 '+time45(d.banUntil):'')+'</h3>';
  if(f)out+='<small>창시자 '+esc(f.who)+' · 발상지 '+villages[f.at]+'</small>';
  out+=meetingCard45(v)+sectInfo46(v);
  out+=group.map(p=>row(esc(p.name)+' · '+esc(creedName45(p.soul.sect)),'신앙 '+p.soul.belief+'　›','soul:'+p.uid)).join('')
 }else out+='<div class="effect45">이단 신도 없음 · 굶주림과 불신이 오래 쌓이면 새 교파가 생깁니다.</div>';
 if(d.policyAt===period45())out+='<p class="answer45">'+policies45[d.policy][0]+' 시행 중 · 다음 계절에 다시 선택할 수 있습니다.</p>';
 else out+='<h3>교구에 내릴 뜻　<small>계절마다 한 번</small></h3><div class="decrees45">'+Object.entries(policies45).map(([k,[label,info]])=>'<div>'+action45('f45:policy:'+k,label,policyCost45(k),policyBlock45(v,k))+'<div>'+info.split(' · ')[1]+'</div></div>').join('')+'</div>';
 return out+trialLink47(v)
}
function entry45(e){
 return '<div class="line45"><small>'+date(e.t).split(' · ')[0]+'　·　'+villages[e.i]+'　·　'+e.kind+'</small><div>'+esc(e.line)+(e.delta?'<b>　'+(e.delta>0?'+':'')+e.delta+'</b>':'')+'</div></div>'
}
function faithPage45(extra){
 const g=world.grace;
 leaf45=extra&&typeof extra==='object'?extra:{i:chosen,tab:0};
 const {i,tab,uid,msg}=leaf45,v=V(i),d=v.worship;
 if(tab===6)return favoritePage50(leaf45.filter||0);
 const people=[...v.people].sort((p,q)=>Number(g.pinned.includes(q.uid))-Number(g.pinned.includes(p.uid)));
 const p=kin(v,uid)||people[0];
 leaf45.uid=p?.uid;
 const title='기도와 가호 <button class="open50" data-do="key50:list:0">★ 관심 인물 '+g.pinned.filter(living45).length+'</button>'+wheat49(g);
 const tabs='<div class="tabs45">'+tabNames45.map((label,j)=>'<button aria-pressed="'+(j===tab)+'" data-do="f45:tab:'+j+'">'+label+'</button>').join('')+'</div>';
 const pick=(key,active,label,num)=>'<button class="pick45" data-do="'+key+'" aria-pressed="'+active+'"><span>'+label+'</span><small>'+num+'</small></button>';
 const list=tab===1?'<button class="back45" data-do="f45:tab:0">‹　'+villages[i]+' · 영지 선택</button>'+people.map(q=>pick('soul:'+q.uid,q===p,(g.pinned.includes(q.uid)?'★ ':'')+esc(q.name),activeGift45(q,clock())?gifts45[q.soul.gift.k][0]:q.soul.sect?'이단':q.soul.saint?'성인':'신앙 '+q.soul.belief)).join(''):
 world.v.map(w=>pick(view&&tab===0?'hear'+w.i:'f45:town:'+w.i,w===v,crestMark(armsOf(w.i))+villages[w.i],tab===0?requestCount45(w)+'건':tab===2?'이단 '+believers45(w).length:tab===5?short47(w):tab===4?short46(w):'기여 '+w.worship.ledger49.now+'점')).join('');
 const body=tab===0?askLeaf45(v):tab===1?soulLeaf45(v,p):tab===2?churchLeaf45(v):tab===4?bookLeaf46(v):tab===5?trialLeaf47(v,leaf45.file):ledger49(v);
 return [title,tabs+'<div class="leaves45"><div class="left45">'+list+'</div><div class="right45">'+(msg?'<div role="status" class="answer45">'+esc(msg)+'</div>':'')+body+'</div></div>']
}
function faithCommand45(k){
 if(fieldWatch)leaveField();
 const [kind,op,arg]=k.split(':'),d={...leaf45,msg:''};
 if(op==='church')return openPane('pray',{i:chosen,tab:2});
 if(kind==='soul'){
  const t=living45(op);if(!t)return;d.long=false;
  Object.assign(d,{tab:1,uid:op,i:t.v.i})
 }else{
  const v=V(d.i),g=world.grace;
  if(op==='duration')d.long=arg==='2';
  else if(op==='tab'||op==='ledger'){d.tab=op==='ledger'?3:+arg;d.long=false;delete d.file;delete d.chapter}
  else if(op==='town'){d.i=+arg;d.uid=null;delete d.file;delete d.chapter}
  else if(op==='inside'||op==='street'){
   const m=meeting45(v);if(!m)return;
   setView(false,v.i,false);
   if(op==='inside')return openPane('room',m.key);
   [cx,cy]=site(m.key);cy-=40;zoom=2.8;bound();hud();render();return
  }else if(op==='watch'){
   const t=living45(d.uid);if(!t)return;
   return follow50(d.uid)
  }else if(op==='pin'){
   star50(d.uid);
  }else{
   const last=g.history[0];
   if(op==='gift')gift45(d.uid,arg,null,!!d.long);
   if(op==='feast')thanksgiving49(v,true);
   if(op==='answer'){const r=v.worship.requests.find(r=>r.id===+arg);if(r){gift45(r.target,r.k,r.id);d.uid=r.target}}
   if(op==='policy')policy45(v,arg);
   if(op==='offer')offer45(v);
   if(op==='miracle')miracle45();
   d.msg=last===g.history[0]?'지금은 응답할 수 없습니다.':g.history[0].line
  }
 }
 const oldScroll=document.querySelector('.right45')?.scrollTop||0;
 save();hud();openPane(view?'prayers':'pray',d);
 if(op==='duration')document.querySelector('.right45').scrollTop=oldScroll;
 const selected=document.querySelector('.left45 [aria-pressed=true]');
 if(selected)selected.scrollIntoView({block:'nearest'})
}
