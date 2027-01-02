function nextRation(v){
 const spring=(Math.floor(v.t/24)+1)%4===0;
 return Math.max(0,rationCost(count(v),spring,stock(v,4)>0)-(v.paidGrain||0))
}
function shopState(v,k){
 const p=staffOf(v,k),d=v.damage?.[k];
 if(!v.b[k])return v.build?.key===k?'공사 중':'미리 보기';
 if(d)return d.out?'수리 대기':'화재';
 if(ruins.has(v)||sealed(v)||v.raid)return '작업 중단';
 if(k==='market'&&merchant55(v))return marketNames542[v.i];
 if(p&&postOf(p)===k){
  if(!atPost(p))return p.name+' · 출근 중';
  if((k==='mill'||k==='barn')&&!unmilled(v))return p.name+' · 곡식 대기';
  return p.name+' · 작업 중'
 }
 return curfew(v.t)?'문 닫음':count(v)<=7?'일손 부족':'배정 대기'
}
function stockStrip(a,x,b,y){
 return '<div class="stockPair"><span>'+a+' <b>'+x+'</b></span><span>'+b+' <b>'+y+'</b></span></div>'
}
function shopBook(v,k){
 const grain=unmilled(v),cap=foodCapacity(v),w=v.stud||{},batch=v.shifts?.[k],n=count(v);
 const header=(label,value)=>'<div class="stockHead"><strong>'+label+'</strong><b>'+value+'</b></div>';
 const bar=(amount,max)=>'<div class="storeBar"><i style="width:'+Math.min(100,Math.max(0,amount/max*100))+'%"></i></div>';
 const state='<small class="storeState">'+esc(shopState(v,k))+(n<=7&&v.b[k]&&!curfew(v.t)&&shopState(v,k)==='일손 부족'?' · 주민 '+n+'명이라 생업을 우선해요.':'')+'</small>';
 let info='';
 if(k==='barn'){
  const due=nextRation(v),diff=v.food-due;
  info=header('마을 식량',v.food+' / '+cap)+bar(v.food,cap)+
   stockStrip('그중 미제분 곡식',grain,'올해 수확',v.harvest)+
   stockStrip('다음 배급 예상',due,diff<0?'부족':'배급 후 잔량',Math.abs(diff))+
   stockStrip('목재',v.wood,'석재',v.stone)+
   '<small>주민 '+n+'명과 현재 소금 재고를 기준으로 계산해요. 이미 나눠 준 배급은 제외해요.</small>'
 }else if(k==='mill'){
  info=header('제분할 곡식',grain)+stockStrip('제분 누계',w.flour||0,'마을 식량',v.food)+
   '<small>한 번에 최대 3단위를 빻아요. 제분해도 식량 총량은 같아요.</small>'
 }else if(k==='forge'){
  info=header('보유한 철',stock(v,1))+stockStrip('목재',v.wood,'가죽',v.hides)+stockStrip('수비대 훈련',v.council.drill,'대장간 방어 보너스','+'+(working(v,k)?3:0))
 }else if(k==='market'){
  const carts=world.roads.map(r=>r.trip).filter(q=>q&&(q.a===v.i||q.b===v.i));
  info=marketBook55(v,bar)+header('올해 장터 수입',v.sold+'닢')+stockStrip('보유 금화',v.gold,'가죽',v.hides)+stockStrip('수출 누계',v.exported+'회','수입 누계',v.imported+'회')+
   stockStrip('약초',stock(v,5),'소금',stock(v,4))+
   (carts.map(q=>'<small>'+villages[q.a]+' → '+villages[q.b]+'　'+items[q.g]+' '+q.n+'</small>').join('')||'<small>이동 중인 교역 수레가 없어요.</small>')
 }else if(k==='book'){
  const next=techs.find(a=>a[0]>v.lore);
  info=header('쌓은 지식',v.lore+(next?' / '+next[0]:''))+(next?bar(v.lore,next[0]):'')+
   stockStrip('보관 기록',v.records.length+'건','습득 기술',techs.filter(a=>v.lore>=a[0]).length+'개')+
   '<small>'+(next?'다음 기술 · '+next[1]:'모든 기술을 익혔어요.')+'</small>'
 }else if(k==='tower'){
  const war=conflict(v.i)?.war;
  info=header('경계 상황',v.raid||sealed(v)?'방어 중':war?.b===v.i?'적군 접근':v.council.alarm>st.t?'경계 강화':'평시')+
   stockStrip('경비 중',watchmen(v)+'명','방어 성공',v.def+'회')+stockStrip('주민',n+'명','평온',v.order)
 }
 if(!v.b[k])return '<small>아래 수치는 현재 마을의 장부예요. 건물 내부는 미리 보기예요.</small>'+info;
 const tier=workshopStage54(v,k);
 return state+'<small>'+siteLabel54(v,k,tier)+' · '+tier+'단계</small>'+info
}
function updateStock(f){
 const el=$('liveStocks');if(!el)return;
 const tick=Math.round(s.t*10);
 if(el.tick===tick)return;
 el.tick=tick;
 const html=shopBook(s,f.key);
 if(el.report!==html){el.innerHTML=html;el.report=html}
}
