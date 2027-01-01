// The open book pauses the world like the existing village sheets.
function registerRow(p){
 return row(esc(p.name)+' <small>'+p.sex+' · '+ageOf(p)+'세</small>',(indoors(s,p)?'집 안':duty(p))+'　›','bio'+p.id)
}
function kinRow(label,id){
 if(!id)return '';
 const p=kin(s,id),other=world.v.find(v=>v!==s&&kin(v,id));
 if(other){const q=kin(other,id);return row(label,esc(q.name)+' · '+villages[other.i]+'　›','relative'+other.i+'-'+q.id)}
 const away=s.past.find(x=>x.uid===id)||world.v.flatMap(v=>v.past).find(x=>x.uid===id);
 if(!p&&!away)return row(label,'다른 마을로 떠남');
 return row(label,esc((p||away).name)+(p?'　›':' · '+away.reason),p?'bio'+p.id:'')
}
function roomShelf(key){
 const hall=key==='hall',family=occupants(s,key),inside=family.filter(p=>indoors(s,p));
 const chief=leader(chosen),present=chief.seat===chosen;
 const rooms=['hall',...homeKeys(s)],at=rooms.indexOf(key);
 const step=delta=>'room'+rooms[(at+delta+rooms.length)%rooms.length];
 const caption=hall?(present?'영주의 자리 · 침실 · 무기고':'수비대의 자리 · 침실 · 무기고'):
  s.abandoned[key]?'오래 비어 지붕이 무너졌다.':!family.length?'새 주인을 기다리는 빈집':inside.length?'집 안에 '+inside.length+'명 · 밖에 '+(family.length-inside.length)+'명':'지금은 모두 외출 중이에요.';
 let left='<canvas id="roomPlate" width="880" height="448" data-key="'+key+'"></canvas>'+
  '<nav><button data-do="'+step(-1)+'" aria-label="이전 집">‹</button><span>'+caption+'</span><button data-do="'+step(1)+'" aria-label="다음 집">›</button></nav>';
 let right='';
 if(hall){
  right='<h3>'+(present?'이 성의 주인':'이곳을 다스리는 가문')+'</h3>'+
   row(esc(SIM.nm(chief)),chief.gen+'대 · '+Math.floor(chief.age)+'세')+
   (chief.heir?row('후계자',Math.floor(chief.heir.age)+'세'):row('후계자','아직 정해지지 않음'))+
   row('마을 살림','정무와 시설　›','home')+
   row('무기고',bladeNames[s.styles.blade]+'　›','fashion');
  if(!s.lodging)right+='<p>망루가 생기고 땅에 여유가 있으면 성 안에 주민 숙소를 열어요.</p>'
 }
 if(!hall||s.lodging){
  right+='<h3>'+(hall?'성 안 숙소':'이 집에 사는 사람')+'　'+family.length+' / '+beds(s,key)+'명</h3>';
  right+=family.map(p=>'<div class="roomMember"><canvas width="78" height="100" data-resident="'+p.id+'"></canvas>'+registerRow(p)+'</div>').join('');
  if(family.length)right+='<small>이름을 누르면 가족과 살아온 이야기가 보여요.</small>'
 }
 right+=row('마을 사람들','전체 보기　›','folks')+row('옷과 장신구','이곳의 유행　›','fashion');
 return [hall?villages[chosen]+' · '+estate().name:homeName(key),bookSpread(left,right)]
}
function bookSpread(left,right){
 return '<section class="spread"><div class="engraving">'+left+'</div><div class="roster">'+right+'</div></section>'
}
function residentsPage(){
 const adults=s.people.filter(p=>ageOf(p)>=18).length;
 let right=kinRow('마을 대표',s.elder)+'<h3>이웃이 좋아하는 사람</h3>';
 for(const sex of ['여','남']){
  const p=beloved(s,sex);
  if(p)right+=row(esc(p.name),traits[p.trait]+'　›','bio'+p.id)
 }
 right+=row('이곳의 유행',jewelNames[s.styles.jewel]+'　›','fashion');
 const list=homeKeys(s).concat(s.lodging?['hall']:[]);
 right+='<h3>집과 가족</h3><small>결혼 '+s.weddings+'쌍 · 출생 '+s.births+'명 · 세상을 떠난 이 '+s.deaths+'명</small>'+list.map(k=>row(homeName(k),s.abandoned[k]?'폐가　›':occupants(s,k).length+' / '+beds(s,k)+'명　›','room'+k)).join('');
 right+='<small>집에는 '+housing(s)+'명까지 살 수 있어요. 이 땅에서 먹고살 수 있는 사람은 '+landLimit(s)+'명이에요.</small>';
 if(s.past.length)right+='<details><summary>떠난 사람들</summary>'+s.past.slice(0,20).map(p=>row(esc(p.name)+' · '+p.age+'세',p.year+'년 '+p.reason)).join('')+'</details>';
 const left='<h3>어른 '+adults+'명 · 아이 '+(pop()-adults)+'명</h3>'+s.people.map(p=>
  '<div class="personRow">'+registerRow(p)+'<button data-do="watch'+p.id+'">따라가기</button></div>').join('');
 return ['마을 사람들　'+pop()+'명',bookSpread(left,right)]
}
function personalPage(p){
 const z=worn(s,p),age=ageOf(p);
 const left='<canvas id="portrait" width="592" height="228" data-id="'+p.id+'"></canvas>'+
  '<div class="triptych"><span>'+(age<12?'아이 옷':p.sex==='여'?veils[z.women]:doublets[z.men])+'</span><span>'+bladeNames[z.blade]+'</span><span>'+jewelNames[z.jewel]+'</span></div>'+
  '<p>'+p.sex+' · '+age+'세　'+traits[p.trait]+' · '+duty(p)+'</p>'+
  '<small>가문 '+p.generation+'대　금화 '+p.coins+'닢　'+(standing(p)>=53?'이웃의 신뢰가 두터워요.':standing(p)>=34?'이웃에 잘 알려져 있어요.':'아직 친한 이웃이 적어요.')+'</small>'+
  '<div class="bookNav">'+wide('room'+p.house,'사는 집')+wide('watch'+p.id,'따라가기')+'</div>';
 const children=world.v.flatMap(v=>v.people).filter(q=>q.parents.includes(p.uid));
 const siblings=s.people.filter(q=>q!==p&&q.parents.some(id=>p.parents.includes(id)));
 let family=p.parents.map(id=>kinRow('부모',id)).join('')+kinRow('배우자',p.spouse)+
  children.map(q=>kinRow('자녀',q.uid)).join('')+siblings.map(q=>kinRow('형제자매',q.uid)).join('');
 const relations=kinRow('가까운 친구',p.friend)+kinRow('마음에 둔 사람',p.crush)+kinRow('같은 사람을 좋아해요',p.rival)+
  s.people.filter(q=>q.crush===p.uid&&p.crush!==q.uid).map(q=>kinRow('나를 좋아해요',q.uid)).join('');
 let right='<h3>가족</h3>'+(family||'<small>아직 마을에 가족이 없어요.</small>')+(relations?'<h3>마음이 가는 이웃</h3>'+relations:'');
 right+='<h3>살아온 이야기</h3>'+p.memories.map(([y,line])=>'<p><small>'+y+'년　</small>'+esc(line)+'</p>').join('')+row('이웃 만나기','주민 명부　›','folks');
 return [esc(p.name),bookSpread(left,right)]
}
function fashionPage(){
 const z=s.styles,chief=leader(chosen);
 const left='<canvas id="stylesPlate" width="680" height="290"></canvas>'+
  '<div class="triptych"><span>'+veils[z.women]+'</span><span>'+doublets[z.men]+'</span><span>'+bladeNames[z.blade]+'</span></div>'+
  '<p>'+houses[chosen].dress+'에 '+clothNames[z.cut]+' 차림이 유행해요.</p>'+
  '<small>'+(z.source!=null?villages[z.source]+'에서 상인들이 들여온 장식이에요.':'이웃마다 좋아하는 장식과 칼이 조금씩 달라요.')+'</small>';
 const right='<h3>'+z.year+'년의 유행</h3>'+row('장신구',jewelNames[z.jewel])+row('옷매무새',clothNames[z.cut])+row('무기고',bladeNames[z.blade])+
  '<h3>지난 유행</h3>'+(s.trends.length>1?s.trends.slice(1).map(t=>row(t.year+'년',clothNames[t.cut]+' · '+jewelNames[t.jewel])).join(''):'<p>5년마다 새 옷차림을 기록해요. 칼 모양은 15년마다 바뀌어요.</p>')+
  row('성 안 보기',esc(chief.nm)+'　›','roomhall')+row('이웃의 옷차림','주민 명부　›','folks');
 return [villages[chosen]+' · 옷과 장신구',bookSpread(left,right)]
}
function paintRegister(){
 for(const entry of $('content').querySelectorAll('[data-resident]')){
  const p=s.people.find(p=>p.id===Number(entry.dataset.resident));
  sketch(entry,()=>likeness(p,19,47,.94,0))
 }
 const el=$('portrait');
 if(el)wardrobe(el,s.people.find(p=>p.id===+el.dataset.id));
 if($('stylesPlate'))sketch($('stylesPlate'),()=>{
  line([8,127,333,126],1.4);
  for(const [j,sex] of ['여','남'].entries()){
   const sample={uid:'sample',birth:s.t-25*96,sex,home:chosen,id:j,taste:chosen,coins:9};
   likeness(sample,56+j*112,125,2.12,0,!!j)
  }
  local(283,106,1.46,()=>bladeSample(s.styles.blade));
  hangingShield(115,18,chosen,0)
 });
 paintRoom(performance.now()/1000)
}
