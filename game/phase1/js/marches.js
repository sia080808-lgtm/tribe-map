// Wye and Severn borderlands, starting in March 1380. Fictional settlements and families.
// Keep numeric province, object and culture IDs fixed for old saved games and SIM.sync.
const firstYear=1380;
const houses=[
 ['엘름포드','Elmford','영주','에드먼드 헨리 로버트 에드워드 니컬러스 앤드루 제프리 필립 윌프리드 스티븐','밀 이삭','챙 넓은 모자와 허리띠','강을 건너는 나루와 밀밭을 지킨다. 수확한 곡식은 장원 방앗간에 모인다.'],
 ['콜브룩','Colebrook','장원주','월터 길버트 피터 알렉산더 사이먼 아서 에드윈 랠프 리처드 마틴','엇갈린 곡괭이','두건과 가죽 앞치마','광부들이 산비탈에서 철광석을 캐고 대장장이가 농기구와 창날을 벼린다.'],
 ['브린웰','Brynwell','영주','리스 마독 그리피드 이오안 다비드 카독 모건 이드리스 이오르웨르스 에이니온','편자','깃털 모자와 짧은 웃옷','언덕 아래 목장에서 말을 기른다. 마구간을 둘러싼 안뜰은 출정할 때 집결지가 된다.'],
 ['딘우드','Deanwood','영주','휴 래드버트 패트릭 롤런드 필리프 볼드윈 리처드 가이 랠프 로저','참나무 잎','꼬리 달린 후드와 어깨 망토','숲에서 베어 온 참나무를 목책 안에 쌓는다. 벌목꾼이 숲길을 오간다.'],
 ['솔트위크','Saltwick','시장','윌리엄 존 마이클 매슈 제라드 앨런 리처드 오스버트 시먼 토비아스','닻','접어 올린 모자와 줄무늬 옷자락','하구의 부두에 소금 자루와 나무통이 쌓인다. 상인들이 모여 시장을 뽑는다.'],
 ['웨스트펜','Westfen','장원주','토머스 필립 리처드 에드거 앵거스 로런스 피어스 프랜시스 앨프리드 에드윈','갈대','리넨 머릿수건과 긴 겉옷','습지 사이에 물길을 내고 둑을 쌓아 밭을 일군다. 약초를 모아 이웃 장원에 보낸다.'],
 ['카에르브린','Caerbryn','성주','오웨인 이오르스 그리피드 러웰린 카라독 귀온 카달 이반 메레디드 마독','성탑','납작한 모자와 작업용 덧옷','돌을 다듬는 석공들이 비탈을 따라 성을 쌓았다. 성문 앞에서 계곡으로 난 길을 내려다볼 수 있다.']
].map(([name,en,title,pool,device,dress,story],i)=>({i,name,en,title,names:pool.split(' '),device,dress,story}));
const villages=houses.map(h=>h.name);
const oldCulture={},marksByCulture={};
const oldWords=new Map(),oldPeople=new Map();
const peopleNames=('앨리스 존 마거릿 윌 시실리 토머스 아녜스 헨리 마틸다 랠프 이디스 로버트 엘런 휴 조앤 월터 캐서린 사이먼 메리 니컬러스 앤 길버트 로즈 피터 에마 로저 이저벨 필립 엘리너 제프리 모드 루크 베아트리스 마틴 루시 스티븐 마저리 데이비드 크리스티나 리처드 앨리슨 잭 줄리애나 줄리언 엘리자베스 에드먼드 클레어 윌리엄 에바 애덤').split(' ');
const welshNames=('그웬 이오안 엘렌 리스 앙하라드 마독 말리 다비드 네스트 모건 시안 오웨인 그웬리안 이드리스 카트린 귀온 데두 이반 메리 그리피드 로우리 카독 에파 러웰린 안네스트 마레디드 엘린 이오르웨르스 딜리스 에이니온 엘리드 로빈 그웬다 카라독 시빌 하웰 모디 이오르스 엘리스 토모스 자넷 휴 에바 이포르 마르그레드 로저 그웬돌린 에딘').split(' ');
function givenName(i,id){
 const pool=i===2||i===6?welshNames:peopleNames;
 return pool[(id+i*7)%pool.length];
}
function nameOfRuler(l){return marksByCulture[l.cul]??l.seat}
function armsOf(i){return nameOfRuler(leader(i))}
function setMarches(){
 const D=SIM.D,W=D.WORLDS.seven;
 SIM.WX.wet={...SIM.WX.wet,n:'오랜 비'};
 W.intro='1380년 3월, 와이강에서 세번강 하구까지 일곱 영지의 연대기가 시작된다.';
 for(const [i,entry] of [...W.lords,{cul:'town'}].entries()){
  const key=entry.cul,C=D.CULTURE[key],h=houses[i];
  const names=h?h.names:'윌리엄 잭 피터 에드워드 마이클 콜린 루크 제임스'.split(' ');
  const title=h?h.title:'시장';
  oldCulture[key]=C.names.slice();
  if(h){
   marksByCulture[key]=i;
   oldWords.set(C.n,h.name);oldWords.set(C.title,title);
   W.prov[i].n=h.name;entry.nm=names[0];
  }
  C.names.forEach((n,k)=>oldPeople.set(n,names[k]));
  // Scenario metadata only. Do not modify the shared engine source or any other map.
  D.CULTURE[key]={...C,n:h?h.name:C.n,title,names,faith:'church',nomad:false};
 }
}
setMarches();
const oldResidents='여울 다래 산들 온유 가람 누리 하늬 새봄 도담 아라 윤슬 마루 보리 소담 노을 겨울 나루 다온 이솔 해담 초롱 이랑 한결 고운 나래 라온 두리 소리 초아 별하 가온 미르 반디 연우 서리 다솜 이든 서우 모래 하제 이음 새별 은결 바다 해나 잎새'.split(' ');
function chronicleText(text){
 return text.replaceAll('같은 모자를 쓴 사람들의 땅','가문의 옛 영지')
  .replaceAll('긴 장마','오랜 비').replaceAll('올해는 오랜 비이다.','올해는 비가 오래 내린다.')
  .replaceAll('올해는 풍년이다.','올해는 풍년이 들었다.')
  .replaceAll('에게 무릎 꿇리려고','에게 복종을 요구하며')
  .replace(/ 명분: ([^.]+)\.$/u,' ($1)');
}
function adaptNames(){
 if(world.marches)return;
 for(const l of st.lords){
  const old=oldCulture[l.cul]||[],j=old.indexOf(l.nm.replace(/^작은 /,''));
  if(j>=0)l.nm=(l.nm.startsWith('작은 ')?'작은 ':'')+SIM.D.CULTURE[l.cul].names[j];
 }
 st.prov.forEach((p,i)=>p.n=villages[i]);
 // Limit the replacement of short Korean names to complete personal references.
 const words=new Map([...oldWords,...oldPeople]);
 const pattern=new RegExp('(^|[\\s“(])('+[...words.keys()].sort((a,b)=>b.length-a.length).join('|')+')(에게|에서|으로|은|는|이|가|을|를|과|와|로|의|에|도)?(?=$|[\\s.,·!?”)])','g');
 const josa={은:'은(는)',는:'은(는)',이:'이(가)',가:'이(가)',을:'을(를)',를:'을(를)',와:'과(와)',과:'과(와)',로:'(으)로',으로:'(으)로'};
 function revise(text){
  return chronicleText(text.replace(pattern,(m,prefix,n,j='',offset)=>{
   if(!oldWords.has(n)&&!j&&!text.includes('새 ')&&!/(촌장|광산주|칸|족장|선주|무당|석수장|시장|작은|봉신|영주)$/.test(text.slice(0,offset)))return m;
   if(n==='이삭'&&text.includes('밭'))return m;
   return prefix+SIM.josa(words.get(n)+(josa[j]||j));
  }));
 }
 for(const log of [world.news,st.log,world.pending])for(const e of log)e.text=revise(e.text);
 for(const v of world.v){
  if(v.weather==='긴 장마')v.weather='오랜 비';
  const localNames=new Map(oldResidents.map((n,k)=>[n,givenName(v.i,k)]));
  for(const p of v.people){p.name=givenName(v.i,p.id);localNames.set(oldResidents[(p.id+(p.id<10?v.i*6:0))%oldResidents.length],p.name)}
  if(v.pray)v.pray.voice=localNames.get(v.pray.voice)||v.pray.voice;
  function entry(text){
   const first=text.split(/[의 ·]/)[0],nm=localNames.get(first);
   if(nm&&/^( · |의 기도|의 삶| 일가)/.test(text.slice(first.length)))return nm+text.slice(first.length);
   return revise(text);
  }
  for(const e of v.log){e.text=entry(e.text);if(e.kind==='제사')e.kind='예배'}
  for(const rec of v.records)rec[1]=entry(rec[1]);
  v.years=v.years.map(y=>y.replace(/^(\d+)년/,(_,yr)=>(firstYear+Number(yr)-1)+'년'));
 }
 world.marches=1;
}
