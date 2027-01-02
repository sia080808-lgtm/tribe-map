// Engraved ears in the header double as the shortcut to the common ledger.
function wheat49(g){
 const ear='<path d="M10 36V8M10 29Q1 28 2 20Q9 22 10 29M10 29Q19 28 18 20Q11 22 10 29M10 20Q1 19 2 11Q9 13 10 20M10 20Q19 19 18 11Q11 13 10 20M10 12Q4 8 10 1Q16 8 10 12Z"/>';
 return '<button class="balance45" data-do="f45:ledger" aria-label="신성 '+g.pool+' / 12 · 신성 기록 열기">신성 <b>'+g.pool+' / 12</b><svg viewBox="0 0 276 38" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<g transform="translate('+(i*22+Math.floor(i/4)*6)+' 0)" class="'+(i<g.pool?'ripe49':'')+'">'+ear+'</g>').join('')+'</svg></button>'
}
function illumination49(){
 const wheat=ear40;
 return '<svg class="initial49" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46"/><circle r="42"/><circle r="39" stroke-dasharray="1 4"/><path class="crown49" d="M-19 5L-25 -17L-11 -8L0 -24L11 -8L25 -17L19 5ZM-18 10H18M-16 14H16"/><path d="M0 -13L4 -7L0 -2L-4 -7Z"/>'+[-1,1].map(d=>'<g transform="translate(0 27) scale('+d*.42+' .5) rotate(-35)">'+wheat+'</g>').join('')+'</svg>'
}
function register49(v){
 const l=v.worship.ledger49,share=split49(v),diff=l.prior==null?null:share-l.prior;
 const trend=diff==null?'':diff===0?' · 유지':(' · '+(diff>0?'↑':'↓')+Math.abs(diff)+'%p');
 return '<div class="parish49"><b>'+villages[v.i]+'　·　'+(count(v)?stages49[divide49(share)]:'주민 없음')+'</b><span>이단 '+share+'%'+trend+'</span></div>'+
 '<div class="parish49"><span>평균 신앙 '+mean45(v,'belief')+'　·　교회 신뢰 '+mean45(v,'trust')+'</span><span>기여 '+l.now+'점　지난 계절 '+l.last+'점</span></div>'+
 (favored49(v)?'<div class="aside49">최근 세 번 이상 은혜를 받은 영지예요. 다른 영지에서 편애의 소문이 날 수 있어요.</div>':l.envy!=null?'<div class="aside49">“어찌하여 '+villages[l.envy]+'의 기도만 들으십니까?”</div>':'')
}
function splitPanel49(v){
 const share=split49(v),stage=divide49(share),m=v.worship.ledger49.martyr;
 return register49(v)+'<div class="scale49" aria-label="이단 비율 '+share+'%"><i style="width:'+share+'%"></i><u style="left:10%"></u><u style="left:25%"></u><u style="left:50%"></u><u style="left:75%"></u></div><small>'+
 ['교회의 영향력이 안정적이에요.','다른 교파가 자리를 잡기 시작했어요.','주민의 불만과 집회 금지가 겹치면 내전으로 번질 수 있어요.','계절마다 교세가 3씩 더 약해져요.','계절마다 교세가 6씩 더 약해져요. 한 교파가 75%를 차지하면 영주도 개종할 수 있어요.'][stage]+'</small>'+
 (m?'<div class="aside49">'+esc(creedName45(m.id))+' · '+esc(m.name)+'의 순교를 기억해요.</div>':'')
}
function devotion49(a){
 const n=yield49(a);
 return '<div class="belief49"><div>'+meter40('신앙',a.belief)+'<small>'+grades49[grade49(a)]+' · '+(a.sect?'교파 집회는 기여 없음':'예배 한 번에 '+n+'점'+(a.saint?' · 두 배 적용':''))+'</small></div><div>'+meter40('교회 신뢰',a.trust)+'<small>'+(a.trust<40?'교회를 의심함':a.trust<65?'교회를 지켜봄':'교회를 신뢰함')+'</small></div></div>'+
 '<details class="notes49"><summary>참례 '+a.prayers49+'회　·　기여 '+a.points49+'점　·　가호 '+a.favors+'회　·　목격 '+a.witness49+'회</summary>'+
 (a.partial49?'<small>참례·기여·목격은 0.49.0부터 집계해요.</small>':'')+
 '<div>현재 신앙　'+(a.sect?esc(creedName45(a.sect)):'교회')+'</div>'+
 (a.lastWitness49?'<div>최근 목격　'+esc(a.lastWitness49)+'</div>':'')+
 '<div>예배 기여도는 신앙 0부터 4점, 20부터 7점, 40부터 10점, 60부터 13점, 80부터 16점이에요. 성인은 두 배예요.</div></details>'
}
function ledger49(v){
 const g=world.grace,l=v.worship.ledger49,full=space49()<=0,n=g.points49;
 const cap=g.pool>=12?'보유 한도에 도달했어요.':g.earned>=6?'이번 계절에 받을 신성을 모두 모았어요.':'';
 const rite=(feast)=>{
  const reason=tableBlock49(v,feast),cost=feast?6:3;
  return '<section><b>'+(feast?'대축일':l.thanks?.until>v.t?'감사 봉헌 · '+l.thanks.reason:'감사 봉헌')+'</b><div>'+(feast?'해마다 한 번 · 교구민 신앙 +5':'계절마다 한 번 · '+(l.thanks?.until>v.t?time45(l.thanks.until)+' 남음':'풍년과 경사를 기념'))+'</div>'+
    action45('f45:'+(feast?'feast':'offer'),'밀 '+cost+(feast?' · 금화 2':'')+'　신성 +'+(feast?2:1),0,reason)+
    (!reason&&v.food-cost<count(v)*2.5?'<small class="aside49">식량이 빠듯해 불만 +7 · 교회 신뢰 −3</small>':'')+'</section>'
 };
 const people=v.people.filter(p=>p.soul.points49).sort((p,q)=>q.soul.points49-p.soul.points49);
 return '<div class="sum49">'+illumination49()+'<div><div class="parish49"><b>일곱 영지의 예배</b><span>이번 계절 신성 '+g.earned+' / 6</span></div><div class="scale49"><i style="width:'+(100*n/65)+'%"></i></div><div class="parish49"><strong>'+n+' / 65점</strong><span>'+(full?cap:'신성 1까지 '+(65-n)+'점')+'</span></div></div></div>'+
 (full?'<small>한도에 닿으면 남은 점수를 보존하고 예배 횟수와 개인 기여만 기록해요.</small>':'')+
 register49(v)+'<div class="parish49 stock49"><span>곳간　밀 '+Math.floor(v.food)+'　·　금화 '+Math.floor(v.gold)+'</span><span>두 끼 몫　밀 '+count(v)*2+'</span></div>'+
 '<div class="rites49">'+rite(false)+rite(true)+'</div>'+
 '<details class="notes49"><summary>영지 누적 기여　·　'+l.total+'점</summary><small>아래는 현재 주민들이 각자 쌓은 생애 기여도예요.</small>'+(people.map(p=>row(esc(p.name)+'　·　참례 '+p.soul.prayers49+'회',p.soul.points49+'점　›','soul:'+p.uid)).join('')||'<small>예배에 참석한 주민부터 기록해요.</small>')+'</details>'+
 '<div class="miracle49"><div><b>나눔의 기적</b><div>일곱 영지에 주민 수만큼 밀을 나누고 평온을 6 높여요.</div></div><div>'+action45('f45:miracle','기적 내리기',6,g.miracle===period45()?'이번 계절에 이미 내렸어요.':'')+'</div></div>'+
 '<h3>신성의 발자취　<small>누적 사용 '+g.spent+'</small></h3>'+(g.history.map(entry45).join('')||'<small>첫 예배와 가호를 기다립니다.</small>')
}
