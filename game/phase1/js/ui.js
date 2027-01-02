const saveKey='tribemap.realms04',button=(name,t)=>'<button id="'+name+'">'+t+'</button>';
let ready=false,paused=false,panelName='',view=1,bare=false,speed=1,acc=0,flash='',flashUntil=0,drag=null,now=0;
let lastSave=0,saveProtected=false;
function save(){
 if(!world||saveProtected)return false;
 // A full WebView store must not cause another serialization every frame.
 lastSave=performance.now();
 try{localStorage.setItem(saveKey,encodeGame(director.origin?.chosen??chosen,director.origin?.view??view,atlasMode,paused));return true}
 catch{flash='저장하지 못했습니다. 저장 공간을 확인해 주세요.';flashUntil=performance.now()+4200;return false}
}
function init(){
 // Only an absent key is a first launch. Never replace an unreadable world on
 // pagehide, on a visibility change or when closing the recovery sheet.
 saveProtected=true;
 try{
  const raw=localStorage.getItem(saveKey);
  if(raw===null)saveProtected=false;
  else{
   const val=decodeGame(raw);
   if(val){
    paused=!!val.paused;view=val.view?1:0;atlasMode=[0,1,2].includes(val.atlasMode)?val.atlasMode:0;
    saveProtected=false;flash='';flashUntil=0;return
   }
  }
 }catch{}
 createWorld();view=1;atlasMode=0;paused=saveProtected;
 if(saveProtected)return;
 flash='마을을 누르거나 두 손가락으로 펼쳐 보세요.';flashUntil=performance.now()+5400;save()
}
function goBack(){
 if(fieldWatch)leaveField();
 else if(panelName==='fieldBio'&&inspection)pickCommand('card');
 else if(panelName==='inspect'&&inspection)pickCommand('back');
 else if(panelName==='new'&&saveProtected)openPane('restoreSave');
 else if(panelName)hide();
 else if(bare)command('back');
 else if(!view)setView(true);
 else return false;
 return true
}
function date(t){
 const m=Math.floor(t/8)+2;
 return (Math.floor(m/12)+firstYear)+'년 '+(m%12+1)+'월 · '+seasons[Math.floor(t/24)%4]
}
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function notice(x){flash=x;flashUntil=performance.now()+3200;hud()}
function hide(){if(main.classList.contains('reading'))cx=W/2;readingPane('');director.last=performance.now();panelName='';$('pane').hidden=true;focus=-1;save();hud();render()}
function duty(p){
 if(p.mission==='fair55')return villages[p.route]+' · '+fairStatus55(V(p.route));
 if(p.mission==='pilgrim')return villages[p.route]+' · 순례 중';
 const seat=civicOf(s,p);if(seat)return civicNames[seat];
 if(deploymentNames[p.mission])return villages[p.route]+' · '+deploymentNames[p.mission];
 if(p.mission==='covert')return villages[p.route]+' · '+(agentTitles[world.politics.agents.find(a=>a.uid===p.uid)?.kind]||'밀명');
 if(p.mission==='prisoner')return villages[p.route]+' · 구금 중';
 if(p.mission==='relief')return villages[p.route]+' · 원군';
 if(p.mission==='lodging')return villages[p.route]+' · 여관 방문';if(!p.rescue&&p.headache>s.t&&p.job<=3)return '숙취 · '+jobs[p.job];if(packingSalt(p))return '소금 창고 · 포대에 담기';if(p.rescue)return p.rescue;if(p.job===4)return workInk.duty(p);if(p.outwork&&p.job===p.outwork.job)return workInk.duty(p);if(postOf(p))return atPost(p)?jobs[p.job]:'출근 중';if(inChapel(p))return '예배 중';if(p.job===7&&p.phase===0)return '예배당 가는 길';if(s.damage?.[p.house]&&p.job===15)return returned(p)?sleeping(p)?'취침 중':'피난 중':'대피 중';return indoors(s,p)?roomDuty(s,p,s.t):p.job===8&&darkAt(clock())?'야간 순찰':jobs[p.job]}
function hud(){
 lightHUD();
 $('doors').hidden=!!view;
 const repairing=!view&&recoveryShot(s);
 $('battleView').hidden=!!view||(!s.rising&&!s.occupation&&!repairing&&!conflict(chosen)?.war?.field);
 $('battleView').textContent=s.rising?s.rising.civil?'내전':s.rising.restore?'탈환':'봉기':s.occupation?'점령':repairing?'복구':'전장';
 $('event').classList.toggle('quietTown',!view);
 const care=!view&&!s.alarm?.inner&&nearbyCare();
 const flight=!view&&s.alarm&&!care&&s.people.some(p=>p.flight);
 const event=!view&&courtEvent(s,clock()+acc);
 $('watchRaid').hidden=view||!flight&&!care&&!event&&!publicScene(s,clock()+acc);
 $('watchRaid').textContent=care?careLabel(care,clock()):flight?'피난':event?event.kind==='oath'?'취임식':'잔치':'현장';
 
 let scope=view?'atlas':'town';
 if($('tools').dataset.scope!==scope){
 $('tools').dataset.scope=scope;
 let controls=view?[['people','people','전체 인구'],['sales','cart','교역 수레'],['wars','crossed','전쟁']]:[['people','people','주민'],['food','grain','식량'],['coin','coin','금화']];
 $('stats').innerHTML=controls.map(([id,ico,title])=>button(id,ic(ico)+'<span></span>').replace('<button','<button aria-label="'+title+'"')).join('')+button('eye',ic('eye'));$('eye').setAttribute('aria-label','지도만 보기');
 $('tools').innerHTML=view?button('atlasList',ic('map')+'영지')+button('prayer',ic('pray')+'기도')+button('network',ic('book')+'기록')+button('affairs',ic('crown')+'정무'):button('continent',ic('map')+'세계')+button('home',ic('home')+'마을')+button('prayer',ic('pray')+'기도')+button('log',ic('book')+'기록')
 }
 const title=$('crest').querySelector('strong'),label=view?'밀밭과 왕관':villages[chosen];
 if(title.textContent!==label)title.textContent=label;
 const crest=$('crest'),arm=view?-1:armsOf(chosen);
 if(crest.dataset.mark!==String(arm)){
  crest.firstElementChild.outerHTML=view?'<i class="royalMark" aria-hidden="true"></i>':crestMark(arm);
  crest.title=view?'일곱 영지':'마을 정보';
  crest.dataset.mark=String(arm)
 }
 const sub=crest.querySelector('.regionName');sub.textContent=view?'웨일스 변경':ruinLabel(s)||estate().name;
 crest.classList.toggle('ruined',!view&&ruins.has(s));
 
 for(let [k,v] of (view?[['people',world.v.reduce((n,v)=>n+count(v),0)],['sales',world.roads.filter(r=>r.trip).length],['wars',world.roads.filter(r=>r.war).length+world.pending.length]]:[['people',pop()],['food',s.food],['coin',s.gold]]))$(k).lastElementChild.textContent=v;
 const pending45=view?world.v.reduce((n,v)=>n+requestCount45(v),0):requestCount45(s);
 $('prayer').className=pending45?'mark':'';
 $('prayer').dataset.count=pending45;
 $('prayer').setAttribute('aria-label','기도 '+pending45+'건');
 $('speed').textContent=speed+'×';$('pause').innerHTML=ic((paused||panelName&&!activeRoom())?'play':'pause');
 let detail=focus>=0?s.people.find(p=>p.id===focus):null;
 let war=conflict(chosen)?.war;
 let latest=world.news.find(o=>o.major&&clock()-o.t<7)||world.news.find(o=>o.kind!=='교역'&&clock()-o.t<7)||world.news[0];
 let msg=detail?detail.name+' · '+duty(detail)+'　'+(detail.flight||detail.station?'':atPost(detail)?roomNames[postOf(detail)]:inChapel(detail)?'예배당':indoors(s,detail)?placeName(staying(s,detail)):detail.mission?villages[world.roads[detail.route].war?.b??partner(world.roads[detail.route],chosen)]+' 방면':detail.phase===2?'돌아오는 길':detail.phase===1||detail.phase===3?'일하는 중':'이동 중'):performance.now()<flashUntil?flash:view?(latest?.text||'수레나 군대를 누르면 목적지로 이동합니다.'):s.raid?villages[s.raid.from]+' · '+(tactics[s.raid.plan?.a]||'침공')+'　수비 '+defense()+' / 공격 '+s.raid.size:war?villages[war.a]+' 군대 · '+campaignLabel(war):s.log[0]?.text;
 if(!view&&!detail&&s.alarm)msg=flightSummary();
 if(saveProtected)msg='임시 세계 · 저장 안 됨 · 다시 불러오기';
 if(!$('latest'))$('event').innerHTML=button('latest','');$('latest').textContent=msg
}
function row(a,b,act=''){return '<'+(act?'button data-do="'+act+'"':'div')+' class=row><span>'+a+'</span><span>'+b+'</span></'+(act?'button':'div')+'>'}
const wide=(a,b,c='')=>'<button class="wide '+c+'" data-do="'+a+'">'+b+'</button>';
function chronicle(entries,n=180){
 const rows=list=>list.map(e=>'<div class=log><small>'+date(e.t)+'　'+esc(e.kind==='강화'?'전쟁 끝':e.kind)+'</small>'+esc(e.text)+'</div>').join('');
 const trade=entries.filter(e=>e.kind==='교역');
 const folded=trade.length?'<details><summary>교역 기록 '+trade.length+'건</summary>'+rows(trade)+'</details>':'';
 return folded+rows(entries.filter(e=>e.kind!=='교역').slice(0,n));
}
function relationList(){
 const tags={war:'전쟁 중',kin:'결혼으로 맺어진 사이',ally:'동맹',friend:'가까운 이웃',foe:'사이가 나쁨',neutral:'보통'};
 const feeling=n=>n>=35?'좋아해요':n<=-35?'싫어해요':n>0?'반가워해요':n<0?'조심해요':'아직 잘 몰라요';
 const list=SIM.view(st).relations.sort((a,b)=>Number(a.tag==='neutral')-Number(b.tag==='neutral'));
 if(!list.length)return '';
 return '<details><summary>영주들은 서로 어떻게 지낼까?</summary>'+list.map(r=>{
  const a=st.lords[r.a],b=st.lords[r.b],A=villages[a.seat],B=villages[b.seat];
  return row(A+' · '+B,tags[r.tag])+'<small>'+esc(SIM.josa(a.nm+'은(는) '+b.nm+'을(를) '+feeling(r.ab)+'. '+b.nm+'은(는) '+a.nm+'을(를) '+feeling(r.ba)+'.'))+'</small>';
 }).join('')+'</details>';
}
function planDetails(z){
 const p=z.plan;
 if(!p)return '';
 return '<p>'+villages[z.a]+' · '+tactics[p.a]+'<br>'+villages[z.b]+' · '+responses[p.d]+
  (p.delay?'<br>길목에서 '+p.delay+'개월을 기다리는 작전이다.':'')+
  (p.env.length?'<br>'+p.env.map(k=>conditions[k]).join(' '):'')+'</p>';
}
function openPane(k,extra=''){
 readingPane(k);panelName=k;$('pane').classList.toggle('faith45',k==='pray'||k==='prayers');
 $('pane').classList.toggle('book',['room','bio','fashion','folks','inspect','fieldBio'].includes(k)||k.startsWith('succession')||k==='home'&&extra==='hall');$('pane').hidden=false;$('pane').scrollTop=0;
 let t='',name='',b=s.b;
 if(k==='room'||k==='home'&&extra==='hall')[name,t]=roomShelf(extra);
 else if(k.startsWith('succession'))[name,t]=charter42(+k.slice(-1));
 else if(k==='restoreSave'){
  name='이전 세계를 열지 못했어요';
  t='<p>기존 기록은 그대로 두었어요. 임시 세계에서 진행한 내용은 저장되지 않아요.</p>'+
    wide('retrySave','다시 불러오기','dark')+wide('dismiss','임시 세계 둘러보기')+wide('new','새 세계 시작')
 }
 else if(k==='updatePage'){name='업데이트 확인';t=updatePage()}
 else if(k==='clinic'){name='치료와 요양';t=medicalPage(s)}
 else if(k==='water'){name=villages[s.i]+' · '+waterPlaces[s.i][1];t=supplyPage(s)}
 else if(k==='commons'){name='살림과 구휼';t=commonsPage(s)}
 else if(k==='intervention'){name='군사 지원과 보복전';t=aidLedger()}
 else if(k==='frontier'){name='망명 · 구원 · 봉기';t=frontierPanel()}
 else if(k==='inspect')[name,t]=facePage();
 else if(k==='fieldBio'){
  const a=inspection.list[inspection.index];
  [name,t]=atVillage(a.i,()=>personalPage(extra,faceStatus(a)))
 }
 else if(k==='bio')[name,t]=personalPage(extra);
 else if(k==='fashion')[name,t]=fashionPage();
 else if(k==='sundial'||k==='older'){name='야간 기록';t=watchBook(k==='older')}else if(/^(affairs|sealed|agent[0-9]+|(?:rule|forces|spies)[0-6])$/.test(k)){[name,t]=legislature(k)}else if(k==='atlasList'){
 name='일곱 영지';
 
 t='<small>1380년 3월 개막 · 잉글랜드 서부와 웨일스의 경계</small><p>와이강과 세번강 하구에서 영감을 얻은 가상의 일곱 영지입니다. 영주와 수비대는 같은 문장을 쓰고 주민은 지역에 따라 다른 옷을 입습니다.</p>';
 t+=button('directorToggle',director.enabled?'감독 카메라 끄기':'감독 카메라 켜기')+'<small>20초 동안 손을 떼면 볼 만한 곳을 찾아갑니다. 화면을 만지면 멈춥니다.</small>';
 t+=realmReport();
 for(const h of houses){
  const i=h.i,l=leader(i);
  t+='<button class="roll" data-do="enter'+i+'"><canvas width="354" height="152" data-plate="'+i+'"></canvas><span>'+h.name+'　'+(ruinLabel(V(i))||count(V(i))+'명')+'<small>'+esc(SIM.nm(l))+'</small><small>'+h.dress+'</small></span></button>';
 }
 t+=wide('labels',['지도에 특산물 재고 표시','지도에 주민 수 표시','지도에 지명만 표시'][atlasMode])+wide('network','교역과 전쟁 소식')+wide('new','새 세계 시작')
 }else if(k==='network'){
 name='일곱 마을 소식';
 t='<small>교역 '+world.trades+'회 · 동맹 '+world.pacts+'회 · 끝난 싸움 '+world.fights+'회 · 싸우지 않고 돌아온 횟수 '+(world.standoffs||0)+'회</small>';
 t+='<p>'+esc(SIM.WX[st.wx.type].n)+' · 수레나 군대를 누르면 목적지로 이동합니다.</p>';
 t+=updateEntry()+wide('intervention','군사 지원과 보복전')+wide('frontier','망명 · 구원 · 봉기')+warMenu()+wide('fieldSample','공성전 미리 보기');
 for(const e of world.pending)t+=row(e.route.map(i=>villages[i]).join(' → '),(e.plan?.battle===false?'들판 습격':'출정 준비')+'　›','enter'+e.target);
 for(const r of world.roads.filter(r=>r.war||r.trip)){
  const z=r.war||r.trip,heading=(z.route||[z.a,z.b]).map(i=>villages[i]).join(' → ');
  const desc=r.war?(z.reprisal?'보복전 · ':'')+campaignLabel(z):z.held?'성 밖 대기 중':items[z.g]+' '+z.n+' · '+Math.ceil(z.end-s.t)+'초';
  t+=row(heading,desc+'　›',(z.field?'battle':'enter')+z.b);
  if(z.field&&V(z.b).alarm)t+=row('주민 피난 · 식량 '+V(z.b).food,'따라가기　›','evTown'+z.b);
  if(z.field)t+='<small>'+companies[z.a][0]+' · '+engines[z.field.engine]+(z.field.price.some(Boolean)?'　'+costLine(z.field.price):'')+'</small>';
  if(z.plan)t+=planDetails(z)
 }
 for(const v of world.v)if(v.occupation||recoveryShot(v))t+=row(villages[v.i],(v.occupation?'점령과 철수':'전후 복구')+'　›','battle'+v.i);
 t+=wide('sundial','야간 기록')+wide('affairs','영지 정무 · 밀서와 판결')+'<h3>동맹과 통치</h3>';
 t+=relationList();
 for(const bond of world.bonds)t+=row(villages[bond.a]+' · '+villages[bond.b],bond.married?'혼인 동맹':'방어 동맹');
 for(const v of world.v){
  const l=leader(v.i),top=SIM.top(st,l);
  t+=row(villages[v.i],esc(l.nm)+(l.regent?' · 대신 다스리는 중':top!==l?' · '+esc(top.nm)+'에게 충성':' · 독립')+'　›','enter'+v.i);
 }
 t+='<h3>기록</h3>'+chronicle(world.news,70)
 }else if(k==='prayers'||k==='pray'){
  [name,t]=faithPage45(extra)
 }else if(k==='home'){
 name=villages[chosen]+(ruins.has(s)?' · '+ruinLabel(s):'');let next=s.build?.key||s.goal;
 const h=houses[chosen],lord=houses[armsOf(chosen)];
 t='<small>'+h.en+'　·　'+estate().name+'　·　'+esc(s.weather)+'　·　평온 '+s.order+'</small>';
 t+='<div class="roll"><canvas width="354" height="152" data-plate="'+chosen+'"></canvas><span>'+lord.device+' 문장<small>'+h.dress+'</small><small>통치자 · 주민 · 수비대</small></span></div>';
 if(s.ale)t+=wide('room'+publicRoom(s),pubName(s)+'　›');
 t+=row('물 공급원',waterPlaces[s.i][1]+'　›','water')+wide('commons','살림과 구휼 · 에일집')+wide('clinic','치료와 요양 · '+careHouse(s))+alarmPanel()+townReport(s)+fortReport(s);
 if(s.marchland||s.lastRising||s.lastAppeal||pleaAt(s))t+=wide('frontier','망명 · 구원 · 봉기');
 const wounds=(world.aid||[]).filter(e=>e.home===chosen);
 if(wounds.length||s.fallen){
  t+=row('다친 주민 '+wounds.filter(e=>!e.dead).length+'명','전사한 주민 '+(s.fallen||0)+'명');
  for(const e of wounds){
   t+=row(esc(e.name)+(e.injury&&!e.dead?' · '+woundLabel(e):''),careLabel(e,clock())+'　›','care'+e.war+'/'+e.uid);
   const crew=e.delivered?[]:(e.crew||[]).map(m=>kin(s,m.uid)?.name).filter(Boolean);
   if(crew.length)t+='<small>운반 · '+esc(crew.join(' · '))+'</small>';
   if(e.helper&&!e.walkHome)t+='<small>간병 · '+esc(kin(s,e.helper)?.name||'')+'</small>'
  }
 }
 t+=row('문화와 배움',(schools[s.arts?.school||0])+'　›','roomculture');
 t+=row('생산과 목장','작업 · 말 따라보기　›','husbandry');
 t+=row('집과 살림',s.relief?'피난처와 수리비　›':'잠자리와 공사비　›','roomhousing');
 t+=row('성 안 보기','주인과 무기고　›','roomhall')+row('구금과 재판',gaolName(s)+'　›','roomgaol')+row('옷과 장신구','유행 살펴보기　›','fashion');
 t+=row('영지 정무','평의회 · 경비 · 첩보　›','rule'+chosen)+link42(s);
 t+='<p>'+(ruins.has(s)?'마을이 불탔어요. 남은 사람들이 함께 버티고 있어요.':h.story)+'</p>';
 const ruler=leader(chosen);
 t+=row(esc(SIM.nm(ruler)),ruler.gen+'대 · '+ruler.age+'세'+(ruler.regent?' · 대신 다스리는 중':''));
 if(ruler.liege!=null)t+=row('충성을 약속한 영주',esc(SIM.nm(st.lords[ruler.liege])));
 t+=row('주민　'+pop()+'명','마을 사람들　›','folks')+row('식량　'+s.food,'밭의 이삭　'+s.crops)+row('나무　'+s.wood,'돌　'+s.stone)+row('금화　'+s.gold,'가죽　'+s.hides);
 t+=row(places[chosen],items[chosen]+' '+stock(s,chosen))+row('교역 실적','수출 '+s.exported+' · 수입 '+s.imported)+row('동맹',allies(chosen).map(i=>villages[i]).join(' · ')||'없음');
 let front=conflict(chosen)?.war;
 if(front)t+=row('전쟁',villages[partner(front,chosen)]+' · '+front.reason)+planDetails(front);
 t+=wide('network','다른 마을과의 교역 · 전쟁');
 t+='<h3>창고</h3><p>'+[1,2,4,5].map(g=>items[g]+' '+stock(s,g)).join('　')+'</p><small>철은 공격과 방어에, 말은 밭일과 운송, 밀사 파견과 원정에 쓰입니다. 소금은 한 계절 식량 소비를 3 줄이고 약초는 평온을 8 높입니다. 대장간이 있으면 원정 때 나무와 돌로 공성 장비를 만듭니다.</small>';
 t+='<p>계절마다 주민 수만큼 식량을 먹고, 겨울을 날 때는 약 1.45배와 땔감을 씁니다. 세금은 주민 다섯 명당 금화 1입니다. 돌 성벽을 유지하려면 매년 금화 8이 듭니다.</p>';
 if(next&&!s.build?.yard&&!s.build?.upgrade&&!ruins.has(s)){let [label,x,y,w,r,g]=buildings[next];t+='<h3>'+label+(s.build?' 공사 중':' 건축 준비')+'</h3><p>'+(s.build?'공정 '+s.build.done+' / '+s.build.need:'필요한 자재　나무 '+w+' · 돌 '+r+' · 금화 '+g)+'</p>'}
 t+='<h3>마을 시설</h3><p>민가 '+houseCount(s)+'채 · '+(Object.keys(b).filter(j=>j[0]!=='h').map(j=>buildings[j][0]).join(' · ')||'성채 · 예배당')+'</p>'+wide('archive','기술과 기록')+wide('continent','세계 지도 보기')
 t+=wide('workplaces','일터 안 보기')
 }else if(k==='husbandry'){name='생산과 목장';t=workInk.panel()
 }else if(k==='workplaces'){name='마을의 일터';t=shopIndex()
 }else if(k==='folks'){
 [name,t]=residentsPage();
 }else if(k==='archive'){
 name='기록 보관소';t='<small>'+(s.damage?.book?'기록관 수리 중':s.b.book?'기록관 운영 중':'구전으로 전하는 시대')+'　·　지식 '+s.lore+'</small><p>계절이 바뀌면 경험이 쌓입니다. 기록관이 생기면 서기가 마을의 일을 글로 남겨 기술 발전을 앞당깁니다.</p>';
 if(s.b.book)t+=wide('roombook','서기 보러 가기');
 t+=techs.map(([v,n,d])=>'<div class=log>'+n+'　'+(s.lore>=v?'습득':s.lore+' / '+v)+'<small>'+d+'</small></div>').join('')+'<h3>해마다 남긴 기록</h3>'+(s.years.map(y=>'<p>'+esc(y)+'</p>').join('')||'<p>첫 겨울을 기다리고 있습니다.</p>')+s.records.map(([a,u])=>'<div class=log><small>'+date(a)+'</small>'+esc(u)+'</div>').join('')
 }else if(k==='log'){
 name='마을 기록';t=updateEntry()+wide('archive','기록 보관소　·　지식 '+s.lore)+chronicle(s.log)
 }else if(k==='new'&&saveProtected){
  name='기존 기록을 지울까요?';t='<p>새 세계를 저장하면 열지 못한 이전 기록이 사라집니다.</p>'+wide('restoreSave','돌아가기')+wide('reset','기록을 지우고 새로 시작')
 }else if(k==='new'){name='새 세계 시작';t='<p>현재 일곱 마을의 주민과 기록이 모두 사라집니다. 처음부터 시작할까요?</p>'+wide('reset','새로 시작','dark')+wide('home','돌아가기')}
 else if(k==='place'){name=extra==='farm'?'밀밭':extra==='bridge'?estate().entrance:buildings[extra][0];t='<p>'+(extra==='farm'?'봄과 여름에 씨를 뿌리고 가을에 거둡니다. 밭의 이삭 '+s.crops+' · 올해 수확 '+s.harvest:extra==='bridge'?'교역 수레와 원정대가 드나드는 길목입니다. 침입자가 보이면 주민들이 이곳에 모입니다. 방어 성공 '+s.def+'회.':extra[0]==='h'?'한 집에 네 명이 삽니다. 봄에는 아기가 태어나고 가을에는 새 주민을 맞습니다.':s.damage?.[extra]?'수리가 끝나면 다시 쓸 수 있어요.':effects[extra])+'</p>'+wide('home','마을 살펴보기')}
 const visiting=k==='room'||k==='home'&&extra==='hall';
 $('pane').classList.toggle('visiting',visiting);
 $('pane').dataset.page=k;
 $('content').innerHTML='<h2>'+name+(visiting?roomControls():'')+'</h2>'+t;
 const head=$('content').querySelector('h2');
 if(!visiting){
  const origin=k==='fieldBio'||k==='inspect'?inspection.list[inspection.index].i:chosen;
  if(['home','bio','fieldBio','inspect','folks','fashion','water','clinic','commons'].includes(k)){
   head.insertAdjacentHTML('afterbegin',crestMark(armsOf(origin)));head.classList.add('signed40')
  }
 }
 if($('pane').classList.contains('book'))head.insertAdjacentHTML('beforeend',flourish40);
 if(k==='fieldBio')atVillage(inspection.list[inspection.index].i,paintRegister);
 else paintRegister();
 if(k==='water')sketch($('wellPlate'),()=>local(53,78,1.27,()=>{drawSource(s.i,s.t);supply54(s.i,s.wards54?.well||1)}));
 if(k==='inspect')paintFace();
 if($('stars50'))paintStars50();
 if($('chapel51'))paintParish51(V(leaf45.i));
 if($('sect45'))paintMeeting45(V(leaf45.i));
 if(k.startsWith('succession'))audience42(+k.slice(-1));
 for(const el of $('content').querySelectorAll('[data-plate]'))insigniaCanvas(el,Number(el.dataset.plate));
 hud();render()
}
function watch(id){
 const p=s.people.find(q=>q.id===id);
 if(p?.mission==='fair55'){
  const v=V(p.route),h=v.fair55?.guest;
  if(h?.uid===p.uid){
   setView(false,v.i,false);if(merchant55(v))return openPane('room','market');
   [cx,cy]=guestPosition55(h,v.t);zoom=2.8;bound();hud();render();return
  }
 }
 if(p?.mission==='pilgrim'){
  const rite=world.grace.book.ways.find(q=>q.uid===p.uid&&still48(q,clock()));
  if(rite){setView(false,rite.to,false);return openPane('room','chapel')}
  setView(true,s.i,false);return openPane('prayers',{i:s.i,tab:4,uid:p.uid})}
 const seat=civicOf(s,p);if(seat)return openPane('room',civicRoom(seat));
 if(p?.mission==='sovereign')return openPane('room','hall');
 if(p?.mission==='claimant')return openPane('succession'+chosen);
 if(s.rising?.civil&&s.rising.line.units.some(u=>u.uid===p?.uid&&u.hp))return trackBorder(chosen,p.uid);
 if(deploymentNames[p?.mission]){
  const i=p.route,z=conflict(i)?.war;
  if(z?.line?.units.some(u=>u.uid===p.uid&&u.hp))return watchAction(z,null,p.uid);
  if(['raider','stranger'].includes(p.mission))return command('justice'+i);
  if(p.mission==='contact'||p.mission==='lookout'){const a=world.politics.agents.find(q=>q.counterpart?.uid===p.uid);if(a)return command('tail'+a.id)}
  if(p.mission==='assistant'&&z)return watchAction(z);
  return trackBorder(p.mission==='appeal'?s.i:i,p.uid)
 }
 if(p?.mission==='covert'){
  const a=world.politics.agents.find(q=>q.uid===p.uid);
  if(a)return command((clock()<a.arrive?'relay':'tail')+a.id)
 }
 if(p?.mission==='prisoner'){setView(false,p.route,false);return openPane('room','gaol')}
 if(p?.mission==='relief'){
  const z=conflict(p.route)?.war;
  if(z?.line?.units.some(u=>u.uid===p.uid&&u.hp))return watchAction(z,null,p.uid);
  return trackBorder(p.route,p.uid)
 }
 if(p?.mission==='lodging'){
  const v=V(p.route),g=v.ale?.visitors?.find(g=>g.uid===p.uid);
  if(g){setView(false,v.i,false);if(g.paid&&!g.end)return openPane('room','inn');
   const t=g.pause||v.t;[cx,cy]=g.end?tread(g.back,(t-g.leave)/(g.end-g.leave)):tread(g.route,(t-g.start)/(g.at-g.start));zoom=2.8;bound();hud();render();return}
 }
 hide();focus=id;zoom=1.85;follow();hud()}
function follow(){let p=s.people.find(p=>p.id===focus);
 const hearing=p&&current47(s)?.actors.find(a=>a.uid===p.uid&&p.rescue===a.role&&a.arrive<=s.t);
 if(hearing&&hearing.role!=='성문 탄원'){focus=-1;return openPane('room',hearing.role==='가족 면회'?'gaol':'hall')}
 if(p&&civicOf(s,p)){focus=-1;return openPane('room',civicRoom(civicOf(s,p)))}if(p&&atAlehouse(p,s.t)){focus=-1;return openPane('room',publicRoom(s))}if(p&&packingSalt(p)){focus=-1;return openPane('room','salt')}if(p?.custody){focus=-1;return openPane('room','gaol')}if(p&&atPost(p)){[cx,cy]=shopSite(s,postOf(p));cy-=44;bound();return}if(p&&inChapel(p)){[cx,cy]=estate().shrine;cy-=44;bound();return}if(p&&indoors(s,p)){[cx,cy]=doorOf(s,p);cy-=44;bound();return}if(p)p=shownResident(p);if(p?.station){focus=-1;setView(true);return}if(p){cx=p.x;cy=p.y-42;bound()}else focus=-1}
function tap(x,y,hits){
 if(panelName){hide();return}
 if(bare)return;
 hits??=hitFaces(mapFaces,x,y);
 const first=hits[0];
 // Keep a tappable roof above people gathered by the door.
 if(first&&(!first.person||first.z||first.trip||first.care||first.docket||first.person.call||first.person.job===8||
     Math.abs(x-first.X)<=first.rw+1&&Math.abs(y-first.Y)<=first.rh+1)&&inspectFaces(hits))return;
 let pt=[cx+(x-w/2)/sc/zoom,cy+(y-h/2)/sc/zoom],near=s.people.filter(p=>!civicOf(s,p)&&!p.rescue&&!atAlehouse(p,s.t)&&!packingSalt(p)&&!p.station&&!p.custody&&!p.flight?.inside&&!atPost(p)&&!inChapel(p)&&!indoors(s,p)).map(p=>shownResident(p)).map(p=>[p.id,dist(pt,[p.x,p.y-16])]).sort((a,b)=>a[1]-b[1])[0];
 const d=estate();
 const patient=world.aid?.find(e=>tendingIn(e,clock())===chosen&&dist(pt,streetPoint(e,...aidSite(aidLayout(e),clock())))<42);
 if(patient)return watchAction(null,patient);
 const z=conflict(chosen)?.war;
 if(s.rising?.line.units.some(u=>u.hp&&dist(pt,offset(streetPoint(u,...u.pt),0,-21))<30))return trackBorder(chosen);
 if(z?.b===chosen&&z.field){
  const hit=z.line?.units.filter(u=>u.hp&&u.enter<=clock()&&dist(pt,offset(streetPoint(u,...u.pt),0,-21))<27)
   .sort((a,b)=>dist(pt,offset(streetPoint(a,...a.pt),0,-21))-dist(pt,offset(streetPoint(b,...b.pt),0,-21)))[0];
  if(hit)return watchAction(z,null,hit.uid);
  if(dist(pt,d.gate)<72)return command('battleView')
 }
 const [wx,wy]=waterSite(d);
 if(Math.abs(pt[0]-wx)<=29&&pt[1]>=wy-54&&pt[1]<=wy+6)return openPane('water');
 for(const k of camps(s))if(dist(pt,offset(tentSite(s,k),0,-16))<32)return openPane('room',k);
 if(near&&near[1]<23&&s.people.find(p=>p.id===near[0])?.job===8)return openPane('bio',s.people.find(p=>p.id===near[0]));
 if(ownPub(s)){
  const [x,y]=innLots[s.i];if(Math.abs(pt[0]-x)<47&&pt[1]<y+7&&pt[1]>y-(pubStage(s)===4?72:56))return openPane('room','inn')
 }
 if(hallHit53(d,pt))return openPane('home','hall');
 if(dwellingKey(s.build?.key)&&!s.b[s.build.key]&&dist(pt,[s.build.x,s.build.y-24])<40)return openPane('room','housing');
 const meeting=meeting45(s);
 for(const k of homeKeys(s)){
  const h=homeProfile(s,k),[x,y]=site(k);
  if(meeting?.key===k&&meeting.tier&&Math.abs(pt[0]-x)<38*h.scale*h.wide&&pt[1]<y-h.cap*h.scale&&pt[1]>=y-(h.cap+56)*h.scale)return openPane('room',k);
  if(Math.abs(pt[0]-x)<40*h.scale*h.wide&&pt[1]<=y+5&&pt[1]>=y-h.cap*h.scale-3)return openPane('room',k)
 }
 if(churchHit51(s,d,pt))return openPane('room','chapel');
 const shop=shopHit(pt);if(shop)return openPane('room',shop);
 if(inspectFaces(hits))return
 if(dist(pt,d.touch)<48||dist(pt,d.gate)<34)return openPane('place','bridge');
 if(d.fields.some(f=>dist(pt,f)<63))return openPane('place','farm')
 for(const k of ['wall','fence'])if(s.b[k]&&dist(pt,offset(site(k),0,-25))<38)return openPane('place',k);
 focus=-1;zoom=1;bound();hud()
}
function command(k){
 if(saveProtected&&k==='latest')return openPane('restoreSave');
 if(saveProtected&&k==='retrySave'){
  stopDirector();groundId=-1;acc=0;init();
  setView(!!view,chosen,false,true);
  if(saveProtected)openPane('restoreSave');
  return
 }
 if(k.startsWith('key50:'))return favoriteCommand50(k);
 if(k.startsWith('q47:'))return trialCommand47(k);
 if(k.startsWith('v46:'))return bookCommand46(k);
 if(k.startsWith('soul:')||k.startsWith('f45:'))return faithCommand45(k);
 if(/^succession[0-6]$/.test(k))return openPane(k);
 if(/^seeChurch[0-6]$/.test(k)){setView(false,+k.slice(-1),false);return openPane('room','chapel')}
 if(k==='updates')return checkUpdate41();
 if(k==='downloadAPK')return download41();
 if(k==='updateBack')return openPane(view?'network':'log');
 if(/^(?:tab|sort|trade|detail|stat|compare)40-/.test(k))return read40(k);
 if(k.startsWith('pick-'))return pickCommand(k.slice(5));
 if(panelName==='fieldBio'&&!['close','pause','speed','eye','back'].includes(k)){
  const origin=inspection.list[inspection.index].i;
  if(origin!==chosen||view)setView(false,origin,false)
 }
 if(k.startsWith('tap-')&&s.ale&&Object.hasOwn(tapLaws,k.slice(4))){
  s.ale.rule=k.slice(4);save();return openPane('commons')
 }
 if(k.startsWith('poor-')&&Object.hasOwn(poorLaws,k.slice(5))){
  commonFund(s).policy=k.slice(5);save();return openPane('commons')
 }
 if(fieldWatch)return fieldCommand(k);
 if(/^revenge[0-9]+$/.test(k))return patrolWatch(+k.slice(7));
 if(/^border[0-6]$/.test(k))return trackBorder(+k.slice(6));
 if(k.startsWith('tail')){
  const z=world.politics.agents.find(q=>q.id===+k.slice(4));
  if(z){setView(false,z.b,false);covertWatch=z;trackVisitor();render()}
  return
 }
 if(k.startsWith('evTown')){setView(false,+k.slice(6),false);return observeFlight()}
 if(k==='fieldSample')return sampleSiege();
 if(k.startsWith('battle')){
  const i=k==='battleView'?chosen:Number(k.slice(6)),z=conflict(i)?.war;
  if(V(i)?.rising)return trackBorder(i);
  if(z?.field)return watchAction(z);
  const v=V(i);
  if(v&&(v.occupation||recoveryShot(v)))return watchAction({id:v.occupation?.war??v.lastSiege.id,b:i})
  return
 }
 if(k==='insideHouse'){
  const weight=k=>s.damage?.[k]?-1:sleepersAt(s,k).reduce((n,p)=>n+(indoors(s,p)?20:1),0);
  return openPane('room',homeKeys(s).sort((a,b)=>weight(b)-weight(a))[0]||'hall')
 }
 if(k==='homeWork'){
  const z=s.build;if(!z||!dwellingKey(z.key))return openPane('room','housing');
  hide();zoom=2.75;cx=z.x;cy=z.y-24;bound();hud();render();return
 }
 if(k==='evacuate'||k==='watchRaid'&&(!nearbyCare()||s.alarm?.inner)&&s.alarm)return observeFlight();
 if(k==='watchRaid'&&!nearbyCare()&&courtEvent(s,clock()+acc))return openPane('room','hall');
 if(k==='watchRaid')return nearbyCare()?watchAction(null,nearbyCare()):followRaid(chosen);
 if(k.startsWith('care')){
  const e=world.aid?.find(e=>'care'+e.war+'/'+e.uid===k);
  return e?watchAction(null,e):hide()
 }
 if($('pan41')&&['hall','gaol'].includes(activeRoom()?.dataset.key)&&['roomhall','roomgaol','upHall','downGaol'].includes(k)){
  const down=k==='roomgaol'||k==='downGaol',area=$('pan41');
  return move41((area.scrollWidth-area.clientWidth)/2-area.scrollLeft,down?area.scrollHeight:court41(area,activeRoom())-area.scrollTop,down?'gaol':'hall')
 }
 if(k==='nextRoom'||k==='previousRoom')return flipRoom(k==='nextRoom'?1:-1);
 if(k==='roomPause'||k==='roomTempo'){
  if(k==='roomPause'){paused=!paused;save()}
  else speed=speed===1?3:speed===3?8:1;
  const plate=activeRoom();if(plate)refreshRoom(plate,true);
  return
 }
 if(k.startsWith('relative')){
  const [i,id]=k.slice(8).split('-').map(Number);
  setView(false,i,false);return openPane('bio',s.people.find(p=>p.id===id))
 }
 if(/^justice[0-6]$/.test(k))return followRaid(+k.slice(7));
 if(/^gaol[0-6]$/.test(k)){setView(false,+k.slice(4),false);return openPane('room','gaol')}
 if(/^writ[0-9]+$/.test(k)){const el=activeRoom();if(el){el.picked=+k.slice(4);refreshRoom(el,true)}return}
 if(k.startsWith('folio-')){
  const el=activeRoom();if(el?.dataset.key==='culture'){el.folio=+k.slice(6);refreshRoom(el,true)}
  return
 }
 if(k.startsWith('room'))return openPane('room',k.slice(4));
 if(k.startsWith('bio')){
  const person=s.people.find(p=>p.id===+k.slice(3));
  if(person)openPane('bio',person);
  return
 }
 if(k==='directorOff'||k==='directorToggle'){
  setDirectorEnabled(k!=='directorOff'&&!director.enabled);
  if(panelName)hide();
  return
 }
 if(k==='eye'||k==='back'){bare=!bare;$('hud').hidden=bare;$('return').hidden=!bare;bound();render();return}
 if(k==='close'||k==='dismiss')return hide()
 if(/^relay\d+$|^wagon\d+$/.test(k)){
  hide();const home=chosen;setView(true,home,false);mountWatch=k;render();return
 }
 if(k==='food'&&!view)return openPane('room','barn');
 if(k==='findWater'){hide();[cx,cy]=waterSite(estate());cy-=20;zoom=2.8;bound();hud();render();return}
 if(k==='pasture'){hide();[cx,cy]=pasture(estate());cy-=14;zoom=2.3;bound();hud();render();return}
 if(k.startsWith('trail')){watch(+k.slice(5));zoom=2.55;follow();hud();render();return}
 if(k.startsWith('watch'))return watch(+k.slice(5));
 if(k==='reset'){
  if(panelName!=='new')return;
  stopDirector();groundId=-1;atlasMode=0;acc=0;createWorld(Math.floor(Math.random()*2e8));paused=false;
  setView(true,0,false,true);
  const protectedBefore=saveProtected;
  saveProtected=false;
  if(!save()){
   saveProtected=protectedBefore;paused=true;
   if(saveProtected)return openPane('restoreSave')
  }
  hud();return
 }
 if(k==='continent')return setView(true);
 if(k.startsWith('enter'))return setView(false,+k.slice(5));
 if(k.startsWith('hear')){setView(false,+k.slice(4),false);openPane('pray');return}
 if(k==='labels'){atlasMode=(atlasMode+1)%3;hide();return}
 if(view&&['crest','people'].includes(k))return openPane('atlasList');
 if(view&&['wars','sales','latest'].includes(k))return openPane('network');
 if(view&&k==='prayer')return openPane('prayers');
 if(k.startsWith('favor')){
  const i=leaf45.i;
  if(atVillage(i,()=>answer(k.slice(5)))){if(view||chosen!==i)setView(false,i,false);hide();notice(villages[i]+' · '+favors[k.slice(5)])}
  return
 }
 if(k==='speed')speed=speed===1?3:speed===3?8:1;
 else if(k==='pause'){paused=!paused;save()}
 else if(k==='plus'||k==='minus'){magnify(k==='plus')}
 else return openPane(({crest:'home',people:'folks',food:'home',coin:'home',prayer:'pray',latest:s.pray?'pray':'log'})[k]||k)
 hud();render()
}
function wire(){
 $("hud").insertAdjacentHTML('beforeend','<i class="margin top"></i><i class="margin bottom"></i>');
 $('tools').innerHTML=button('home',ic('home')+'마을')+button('prayer',ic('pray')+'기도')+button('log',ic('book')+'기록');
 Object.assign(iconPaths,{
  crossed:'M6 25L26 3L25 10L11 26M4 18L14 28M4 28L8 24M28 28L24 24M28 18L18 28M26 24L6 3L6 9L22 26',
  cart:'M2 20L4 13Q7 1 17 6L23 19M3 19L26 19L31 15M3 13H20M9 11Q9 5 15 5M6 24a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M18 24a4 4 0 1 0 8 0a4 4 0 1 0 -8 0'
 });
 $('tempo').innerHTML=button('minus',ic('minus'))+button('plus',ic('plus'))+'<i></i>'+button('speed','1×')+button('pause',ic('pause'));
 for(const [id,name] of Object.entries({close:'닫기',minus:'축소',plus:'확대',speed:'배속',pause:'재생 또는 정지',return:'메뉴 보기'}))$(id).setAttribute('aria-label',name);
 $('close').innerHTML=ic('close');$('return').innerHTML=ic('eye');$('return').onclick=()=>command('back');
 // A tap on the map can open a sheet before Android sends its synthetic click.
 let pressed,pressRoom;
 main.addEventListener('pointerdown',e=>{pressed=e.target.closest('button');
  pressRoom=e.target.id==='roomPlate'?{el:e.target,x:e.clientX,y:e.clientY,hits:roomHit(e.target,e)}:null},true);
 // Some mobile WebViews suppress the first synthetic click after a drag.
 main.addEventListener('pointerup',e=>{
  if(pressRoom&&!pressRoom.el.moved41&&e.target===pressRoom.el&&activeRoom()===pressRoom.el&&Math.hypot(e.clientX-pressRoom.x,e.clientY-pressRoom.y)<8){
   inspectFaces(pressRoom.hits,pressRoom.el.dataset.key);pressRoom=null;return
  }
  if(e.pointerType!=='touch'||!pressed||(!['minus','plus'].includes(pressed.id)&&!['downGaol','upHall','updates','downloadAPK','updateBack'].includes(pressed.dataset.do)))return;
  const b=pressed;pressed=null;
  if(document.elementFromPoint(e.clientX,e.clientY)?.closest('button')===b)command(b.dataset.do||b.id)
 },true);
 main.onclick=e=>{
  const b=e.target.closest('button');
  if(e.detail&&pressed!==b)return;
  if(b&&b.id!=='return')command(b.dataset.do||b.id)
 }
 $('hud').insertAdjacentHTML('beforeend','<nav id="doors" hidden>'+button('insideHouse',ic('home')+'집 안')+button('roomhall',ic('crown')+'성 안')+button('roomchapel','예배당')+button('workplaces','일터')+button('battleView','전장')+button('watchRaid','현장')+'</nav>');
 wireField();wireDirector();gestures();
 window.onresize=resize;window.onpagehide=save;document.onvisibilitychange=()=>{save();now=performance.now()};window.onkeydown=e=>{if(e.key==='Escape'&&goBack())e.preventDefault()}
}
function loop(t){
 try{drawFrame(t)}
 finally{requestAnimationFrame(loop)}
}
function drawFrame(t){
 let elapsed=Math.min(.25,(t-now)/1000);if(elapsed<(view?.029:.039)){return}
 now=t;let prev=s.t;
 if(fieldWatch?.demo){drawField(elapsed);return}
 const room=activeRoom();
 if(!paused&&(!panelName||room)&&!document.hidden){
 acc+=elapsed*speed;while(acc>=.1){animateTick();acc-=.1}
 if(t-lastSave>4200&&prev!==s.t)save();
 }
 if(fieldWatch){drawField();return}
 if(room){
  director.last=t;
  if(!document.hidden)refreshRoom(room);
  return
 }
 if(!panelName&&view&&mountWatch)followArrival();
 if(!panelName&&focus>=0)follow();
 if(mapWatch)panWar();else if(covertWatch)trackVisitor();else directorUpdate(t);
 if(Math.floor(prev*2)!==Math.floor(s.t*2)||main.classList.contains('moonlit')!==(darkness(clock()+acc)>.78))hud()
 if(!panelName||trans||t<500)render();
}
// The app's first frame uses the same print. Only the loading caption changes.
window.fitInsets=(left,right,top,bottom)=>{
 const root=document.documentElement.style;
 const px=n=>Math.max(0,n)/devicePixelRatio+'px';
 root.setProperty('--cutLeft',px(left));root.setProperty('--cutRight',px(right));
 root.setProperty('--cutTop',px(top));root.setProperty('--cutBottom',px(bottom))
};
const painted44=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
function openCover(){
 const cover=document.createElement('div');
 cover.id='openingLeaf';
 cover.innerHTML='<div class="harvest" role="group" aria-label="밀밭과 왕관 · WHEAT &amp; CROWN"><div class="binder"><span role="status">기록을 펼치는 중</span><i class="thread"><b></b></i></div></div>';
 const leaf=cover.firstElementChild,caption=cover.querySelector('span'),thread=cover.querySelector('b');
 const fit=()=>{
  const x=Math.min(w/1254,h/580);
  leaf.style.transform='scale('+x+')';
  leaf.style.bottom=Math.min(0,(h-627*x)/2)+'px'
 };
 main.append(cover);fit();
 window.addEventListener('resize',fit);
 function stage(name,percent){
  caption.textContent=name+'　'+percent+'%';
  thread.style.width=percent+'%';
  cover.dataset.progress=String(percent)
 }
 stage('기록을 펼치는 중',0);
 return {stage,finish(){window.removeEventListener('resize',fit);cover.remove()}}
}
async function enterWorld44(){
 const cover=window.TribeUpdates?openCover():null;
 window.onresize=resize;
 const fonts=Promise.all([document.fonts.load('400 20px Book','잠자리'),document.fonts.load('700 20px Book','잠자리')]).catch(()=>{});
 if(cover){
  await new Promise(requestAnimationFrame);
  try{window.TribeUpdates.coverReady?.()}catch{}
 }
 await fonts;
 if(cover){cover.stage('글꼴 준비 완료',20);await new Promise(requestAnimationFrame)}
 init();resize();
 if(cover){cover.stage('영지 기록 복원',55);await new Promise(requestAnimationFrame)}
 if(!view)makeGround();
 wire();hud();
 if(cover){cover.stage('지도 준비',80);await new Promise(requestAnimationFrame)}
 render();
 if(cover){
  cover.stage('준비 완료',100);
  // Yield only for the first composited frame. No artificial hold or tap gate.
  await painted44();cover.finish()
 }
 ready=true;now=performance.now();director.last=now;
 if(saveProtected)openPane('restoreSave');
 if(flash)flashUntil=now+5400;
 requestAnimationFrame(loop)
}
resize();enterWorld44()
