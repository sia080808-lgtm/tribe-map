function registerRow(p){
 return row(esc(p.name)+' <small>'+p.sex+' · '+ageOf(p)+'세</small>','<span id="duty'+p.id+'">'+duty(p)+'</span>　›','bio'+p.id)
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
 const left=sectionHTML(key,'<canvas id="roomPlate" width="880" height="448" data-key="'+key+'"></canvas>')+
  '<nav><button data-do="previousRoom" aria-label="이전 집">‹</button><span id="roomLine"></span><button data-do="nextRoom" aria-label="다음 집">›</button></nav>';
 return [key==='culture'?villages[chosen]+' · 문화와 배움':key===publicRoom(s)?pubName(s):key==='gaol'?villages[chosen]+' · '+estate().name:key==='salt'?villages[chosen]+' · 소금 창고':key==='chapel'?villages[chosen]+' · 교회':roomNames[key]?villages[chosen]+' · '+roomNames[key]:key==='hall'?villages[chosen]+' · '+estate().name:placeName(key),bookSpread(left,'<div id="roomList"></div>')]
}
function roomRoster(key,life){
 if(key==='inn')return tapRoster(life);
 if(life.shop)return (s.damage?.[key]?guestRows(key):'')+workshopList(life);
 if(key==='chapel')return chapelRoster(life);
 const hall=key==='hall',family=life.group;
 const chief=leader(chosen),present=chief.seat===chosen;
 let right=guestRows(key);
 if(s.damage?.[key])return right;
 if(dwellingKey(key)&&!s.abandoned[key])right+=houseDetails(s,key);
 if(publicRoom(s)===key){
  right+=row('에일집 · '+s.ale.mugs+'잔','장부와 영업 방침　›','commons')+tapDetails(s);
  for(const q of life.people.filter(a=>a.visit&&a.p.errand.kind==='ale')){
   const p=q.p,a=p.errand;
   right+=row(esc(p.name)+' · '+(a.cups||0)+'잔',a.refused?'외상 거절':a.toast||esc(duty(p)),'bio'+p.id)
  }
 }
 if(hall){
  right+=(current47(s)?trialLink47(s):'')+link42(s)+row(gaolName(s),'<span id="gaolCount"></span>','roomgaol')+row('성곽 '+fortLevel(s)+'단계',fortNames[fortLevel(s)])+'<small>'+['','초가지붕과 다락, 지하 창고','목조 감시탑과 경비실','석조 회랑과 무기고','기록실과 상층 회랑','내성 대청과 회랑'][fortLevel(s)]+'</small>'+hallStages53(s)+'<h3>성 안의 하루</h3>'+row('성주와 관리','<span id="hostDuty"></span>')+row('경비','<span id="guardDuty"></span>')+
   '<h3>평의회 · <span id="agenda"></span></h3>'+row('세 모임이 아홉 표를 나눠 가져요.','기록　›','rule'+chosen)+'<h3>'+(present?'이 성의 주인':'이곳을 다스리는 가문')+'</h3>'+
   row(esc(SIM.nm(chief)),chief.gen+'대 · '+Math.floor(chief.age)+'세')+
   (chief.heir?row('후계자',(chief.heir.nm?esc(chief.heir.nm)+' · ':'')+Math.floor(chief.heir.age)+'세'):row('후계자','아직 정해지지 않음'))+
   row('마을 살림','정무와 시설　›','home')+
   row('무기고',bladeNames[s.styles.blade]+'　›','fashion');
  if(!s.lodging)right+='<p>망루가 생기고 땅에 여유가 있으면 성 안에 주민 숙소를 열어요.</p>'
 }
 if(!hall||s.lodging||family.length){
  right+='<h3>'+(hall||family.some(p=>p.house!==key)?'함께 지내는 사람':'이 집에 사는 사람　'+spaceLine(key))+'</h3>';
  right+=family.map(p=>(p.house===key?'':'<small>'+rankName(p)+' · '+homeName(p.house)+'에서 피난</small>')+'<div class="roomMember"><canvas width="78" height="100" data-resident="'+p.id+'"></canvas>'+registerRow(p)+'</div>').join('');
  if(family.length)right+='<small>이름을 누르면 가족과 살아온 이야기가 보여요.</small>'
 }
 right+=row('마을 사람들','전체 보기　›','folks')+row('옷과 장신구','이곳의 유행　›','fashion');
 return right
}
function bookSpread(left,right){
 return '<section class="spread"><div class="engraving">'+left+'</div><div class="roster">'+right+'</div></section>'
}
function honoursStory(a){
 if(!a)return '';
 const entries=[];
 for(const [key,event] of Object.entries(a.first||{})){
  const text=key==='arms'?'첫 전공':key==='wins'?'첫 승전':'첫 밀명 완수 · '+agentTypes[event.kind];
  entries.push([event.at,villages[event.place]+' · '+text])
 }
 if(a.squire!=null)entries.push([a.squire,'무장 종사 발탁']);
 if(a.knight!=null)entries.push([a.knight,'기사 서임']);
 if(a.hero!=null)entries.push([a.hero,(a.heroHome!=null?villages[a.heroHome]+' · ':'')+'마을의 영웅']);
 return entries.sort((a,b)=>a[0]-b[0]).map(([t,label])=>row(date(t).split(' · ')[0],esc(label))).join('')
}
function residentsPage(){
 const adults=s.people.filter(p=>ageOf(p)>=18).length;
 let right=kinRow('마을 대표',s.elder)+'<h3>이웃이 좋아하는 사람</h3>';
 for(const sex of ['여','남']){
  const p=beloved(s,sex);
  if(p)right+=row(esc(p.name),traits[p.trait]+'　›','bio'+p.id)
 }
 right+=row('이곳의 유행',jewelNames[s.styles.jewel]+'　›','fashion');
 const heroes=s.people.filter(p=>p.deeds?.hero!=null);
 if(heroes.length)right+='<h3>마을의 영웅</h3>'+heroes.map(p=>row(esc(p.name),'명성 '+p.renown+'　›','bio'+p.id)).join('');
 const list=homeKeys(s).concat(['hall',...camps(s)]);
 right+='<h3>집과 가족</h3><small>결혼 '+s.weddings+'쌍 · 출생 '+s.births+'명 · 세상을 떠난 이 '+s.deaths+'명</small>'+list.map(k=>row(placeName(k),s.abandoned[k]?'폐가　›':s.damage?.[k]?'피난 중　›':spaceLine(k)+'　›','room'+k)).join('');
 right+='<small>집에는 '+housing(s)+'명까지 살 수 있어요. 이 땅에서 먹고살 수 있는 사람은 '+landLimit(s)+'명이에요.</small>';
 if(s.past.length)right+='<details><summary>떠난 사람들</summary>'+s.past.slice(0,20).map(p=>{
  const past=honoursStory(p.deeds);
  const label=esc(p.name)+' · '+p.age+'세';
  return past?'<details><summary>'+label+' · '+p.year+'년 '+p.reason+'</summary>'+past+'</details>':row(label,p.year+'년 '+p.reason)
 }).join('')+'</details>';
 return census40(s,adults,right)
}
function personalPage(p,activity=null){
 const z=worn(s,p),age=ageOf(p);
 const clothes=wide('tab40-attire','차림과 무기 · 영지 유행 보기　›')+
  '<small>'+rankName(p)+' · 가문 '+p.generation+'대　금화 '+p.coins+'닢　'+(standing(p)>=53?'이웃의 신뢰가 두터워요.':standing(p)>=34?'이웃에 잘 알려져 있어요.':'아직 친한 이웃이 적어요.')+'</small>';
 const nav='<div class="bookNav">'+(activity!==null?wide('pick-card','현장 정보로 돌아가기')+wide('room'+p.house,'사는 집'):wide('room'+p.house,'사는 집')+(postOf(p)?wide('room'+postOf(p),'일터'):wide('watch'+p.id,'따라가기')))+'</div>';
 const children=world.v.flatMap(v=>v.people).filter(q=>q.parents.includes(p.uid));
 const siblings=s.people.filter(q=>q!==p&&q.parents.some(id=>p.parents.includes(id)));
 let family=p.parents.map(id=>kinRow('부모',id)).join('')+kinRow('배우자',p.spouse)+
  children.map(q=>kinRow('자녀',q.uid)).join('')+siblings.map(q=>kinRow('형제자매',q.uid)).join('');
 const relations=kinRow('가까운 친구',p.friend)+kinRow('마음에 둔 사람',p.crush)+kinRow('같은 사람을 좋아해요',p.rival)+
  s.people.filter(q=>q.crush===p.uid&&p.crush!==q.uid).map(q=>kinRow('나를 좋아해요',q.uid)).join('');
 let right=(staying(s,p)!==p.house?row('오늘 잘 곳',placeName(staying(s,p))+'　›','room'+staying(s,p)):'')+'<h3 id="kin40">가족</h3>'+(family||'<small>아직 마을에 가족이 없어요.</small>')+(relations?'<h3>마음이 가는 이웃</h3>'+relations:'');
 if(p.tack55)right+=row('살림 도구','브린웰 가죽 마구');
 if(p.shopOrigin55!=null)right+=row('장터에 정착',villages[p.shopOrigin55]+' 출신 좌판 주인');
 if(age>=18)right+=row('생활 방식',wayOfLife(p)+(p.stall?' · 좌판 주인':'')+(p.soldTool?' · 연장 없음':'')+(hotHead(p)?' · 다혈질':''))+debtLine(p)+tabRow(p);
 const a=p.deeds,band=serviceBand(s,p);
 if(age>=18||a){
  right+='<h3>명성과 공적</h3>'+row(a?.hero?'마을의 영웅':'이웃의 평판','명성 '+p.renown)+row('출신과 신분',(rankOf(p)===2?'귀족 가문':'평민 가문')+(a?.knight?' · 기사':a?.squire?' · 무장 종사':''));
  if(a)right+=row('전공','적 제압 '+a.arms+'회 · 승전 '+a.wins+'회')+row('마을에 기여한 일','간호 '+a.care+'회 · 작품과 연구 '+a.works+'건')+kinRow('공적을 지켜본 이',a.witness);
  if(a?.orders)right+=row('밀명 완수',a.orders+'회');
  const story=honoursStory(a);
  if(story)right+='<h3>기억할 날들</h3>'+story;
  if(a?.knight)right+=row('서임한 영주',esc(a.patron));
  if(band)right+='<h3>'+esc(kin(s,band.head).name)+' 기사 수행단</h3>'+kinRow('기사',band.head)+band.ids.filter(id=>kin(s,id)).map(id=>kinRow('수행원',id)).join('')
 }
 const profession=medicalRole(s,p),condition=impairment(p);
 if(profession)right+=row('치료 담당',careRoles[profession]+' · 실습과 진료 '+(p.practice||0)+'회　›','clinic');
 if(condition)right+=row('몸 상태',condition+'　›','clinic')+'<small>군역과 무거운 일을 쉬고 장터와 기록관에서 일해요.</small>';
 const patient=world.aid?.find(e=>!e.dead&&e.uid===p.uid);
 if(patient)right+=row(woundLabel(patient),careLabel(patient,s.t)+'　›','care'+patient.war+'/'+p.uid);
 right+='<h3 id="life40">살아온 이야기</h3>'+p.memories.map(([y,line])=>'<p><small>'+y+'년　</small>'+esc(line)+'</p>').join('')+(!p.memories.length?'<small>아직 기록된 이야기가 없어요.</small>':'');
 return folio40(s,p,activity,right,clothes,nav)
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
 const plate=activeRoom();
 if(plate){refreshRoom(plate,true);return}
 const el=$('portrait');
 if(el)sketch(el,()=>likeness(leaf40.p,37,56,1.15,0));
 if($('mini49'))personalPlate49($('mini49'),leaf40.p);
 if($('stylesPlate'))sketch($('stylesPlate'),()=>{
  line([8,127,333,126],1.4);
  for(const [j,sex] of ['여','남'].entries()){
   const sample={uid:'sample',birth:s.t-25*96,sex,home:chosen,id:j,taste:chosen,coins:9};
   likeness(sample,56+j*112,125,2.12,0,!!j)
  }
  local(283,106,1.46,()=>bladeSample(s.styles.blade));
  hangingShield(115,18,chosen,0)
 });

}
