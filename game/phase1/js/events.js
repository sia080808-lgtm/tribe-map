// Read the ledger even when there is no story. Never remove a driver or soldier in transit.
function depart(v,n,caravan=[]){
  // 한 집씩 함께 떠난다. 남은 자리에 맞는 집이 없으면 그만둔다(js/hardship.js).
  const wanted=Math.max(0,Math.min(n,count(v)-hungerFloor));
  let moved=0;
  while(moved<wanted){
    const group=leavingHousehold(v,wanted-moved);
    if(!group)break;
    const gone=leaveTogether(v,group);
    if(!gone.length)break;
    caravan.push(...gone);moved+=gone.length;
  }
  return moved;
}
function settlePeople(i,n,from=-1){
  const dest=V(i);
  if(!dest||from===i||sealed(dest))return;
  const available=[...homeKeys(dest),...(dest.lodging?['hall']:[])].reduce((n,k)=>n+Math.max(0,freeBeds(dest,k)),0);
  n=Math.max(0,Math.min(n,capacity(dest)-count(dest),available));
  const caravan=[];if(from>=0)n=depart(V(from),n,caravan);
  if(from>=0)arriveTogether(i,caravan.slice(0,n));
  else atVillage(i,()=>{for(let j=0;j<n;j++)person(false)});
}
function applyFx(e){
  for(const f of e.fx){
    const v=V(f.at);
    if(f.k==='gold'){
      const n=f.from>=0?Math.min(f.n,V(f.from).gold):f.n;
      if(f.from>=0)V(f.from).gold-=n;
      if(f.to>=0)V(f.to).gold+=n;
    }else if(f.k==='order')v.order=limit(v.order+f.n,0,100);
    else if(f.k==='food')v.food=Math.max(0,Math.round(v.food*(1+f.frac)));
    else if(f.k==='people'){
      if(f.frac<0){
        const lost=depart(v,Math.floor(count(v)*-f.frac+1e-9));
        if(f.to>=0)settlePeople(f.to,Math.floor(lost/2));
      }else if(f.n>0)settlePeople(f.at,Math.max(1,Math.round(f.n/st.scale)),f.from);
    }else if(f.k==='ruin'&&f.frac>0){
      // Expanded walls use the breach and repair system, preserving the street plan.
      const keys=Object.keys(v.b).filter(k=>k[0]!=='h'&&v.b[k]&&!(k==='wall'&&(v.fort||v.build?.upgrade)));
      const n=Math.min(keys.length,Math.floor(keys.length*f.frac));
      for(const k of keys.slice(keys.length-n))delete v.b[k];
      // Lost facilities return through the village's normal construction queue.
    }
  }
}
const warGoals={raid:'약탈',subjugate:'항복 요구',conquer:'땅 차지',claim:'땅 되찾기',rebel:'반란 진압',free:'독립 전쟁'};
const topics={war:'전쟁 시작',peace:'강화',ally:'동맹',marriage:'결혼',betray:'깨진 약속',vassal:'새 약속',
  rebel:'독립',tribute:'약속',succ:'새 영주',weather:'날씨',demand:'요구',spy:'비밀',omen:'점괘',fall:'잃어버린 땅',
  rise:'새 출발',settle:'이사',release:'돌려준 땅',league:'동맹',ransom:'몸값',loan:'빌린 돈',default:'갚지 않은 돈',
  works:'큰 공사',alms:'나눔',waste:'낭비',rebuild:'마을 수리',improve:'마을 살림',faith:'새 믿음',pest:'돌림병',expire:'동맹 끝',sabotage:'수상한 일'};
function tellEvent(e){
  const war=e.kind==='peace'?st.wars.find(w=>w.id===e.war):null;
  const [x,y]=e.villages,a=e.route?.[0]??x,b=e.target??war?.target??y;
  const place=e.place>=0?e.place:a;
  const A=villages[a],B=villages[b],P=villages[place],lord=st.lords[e.lords[0]]?.nm;
  const text=story(e,A,B,P,lord,war);
  if(!text)return;
  const message=SIM.josa(text);
  const other=e.kind==='sabotage'?(e.caught?b:undefined):place===a?b:a;
  broadcast(message,topics[e.kind],place,other);
  if(e.kind==='sabotage'&&!e.caught&&world.dusk)nightRecord(V(place),'수상한 일',message,estates[place].hall);
  Object.assign(world.news[0],{eventId:e.id,warId:e.war,major:e.big||e.kind==='peace'||e.kind==='war'});
}
function story(e,A,B,P,lord,war){
  const says=word=>e.text.includes(word);
  switch(e.kind){
    case 'sabotage':{
      const act={granary:'의 곳간에 불이 나 곡식이 탔다.',cattle:'에서 키우던 소 떼가 사라졌다.',rumor:'에 나쁜 소문이 퍼져 사람들이 불안해한다.',gate:e.caught?'에서 누군가 문지기에게 돈을 건네다 붙잡혔다.':'의 문지기가 몰래 돈을 받았다.'};
      return P+act[e.sub]+(e.caught?' '+B+' 영주가 시킨 일이었다.':' 누가 시켰는지는 모른다.');
    }
    case 'war':if(e.plan)return planStory(e.plan,A,B);
      return e.goal==='raid'?A+' 군대가 먹을 것을 빼앗으러 '+B+'(으)로 떠날 준비를 한다.':A+' 군대가 '+B+'을(를) 공격할 준비를 한다.';
    case 'peace':{
      if(e.field)return A+' 군대가 '+B+'의 들판을 태우고 성을 공격하지 않은 채 돌아갔다.';
      switch(e.terms){
        case 'tribute':return B+'이(가) '+A+'에 해마다 돈을 주기로 하고 싸움을 끝냈다.';
        case 'vassal':return B+' 영주가 앞으로 '+A+' 영주를 따르기로 했다.';
        case 'puppet':return A+'이(가) '+B+'의 영주를 쫓아내고 새 영주를 세웠다.';
        case 'annex':return '이제 '+A+' 영주가 '+P+'도 다스린다.';
        case 'raze':return A+' 군대가 '+P+'에 불을 질렀다. 많은 사람이 마을을 떠났다.';
        case 'free':return A+'과(와) 이웃들이 이겼다. '+B+'은(는) 더는 이웃에게 돈을 받지 못한다.';
      }
      if(war?.over==='def')return B+'이(가) '+A+' 군대를 막아 냈다.'+(war.goal==='rebel'?' 이제 스스로 마을을 다스린다.':'');
      if(war?.over==='att')return A+' 군대가 '+B+'에서 먹을 것을 빼앗아 돌아갔다.';
      return A+'과(와) '+B+'이(가) 승부를 가리지 못하고 싸움을 멈췄다.';
    }
    case 'fall':return lord+'의 집안이 가진 땅을 모두 잃었다.';
    case 'rise':
      if(e.sub==='caught')return P+'의 옛 주인이 땅을 되찾으려다 붙잡혔다.';
      if(e.sub==='exile')return P+'을(를) 떠났던 '+lord+'의 가족이 고향으로 돌아왔다.';
      if(e.sub==='return')return P+' 사람들이 성문을 열어 옛 주인을 맞았다.';
      if(e.sub==='creed')return P+'에서 같은 믿음을 가진 사람들이 새 나라를 세웠다.';
      if(e.sub==='revolt')return P+' 사람들이 새 영주를 몰아내고 '+lord+'을(를) 지도자로 뽑았다.';
      if(e.sub==='abandon')return '영주가 물러나자 '+P+' 사람들이 직접 지도자를 뽑았다.';
      if(e.sub==='wander')return P+'에 사람들이 모여 새 나라를 세웠다.';
      return P+' 사람들이 '+lord+'을(를) 새 지도자로 뽑았다.';
    case 'settle':return A+' 영주가 사람들을 보내 '+P+'에 다시 마을을 세우기로 했다.';
    case 'release':return A+' 영주가 '+P+'을(를) 옛 주인에게 돌려주었다.';
    case 'league':return A+'과(와) '+B+'이(가) 힘이 커진 이웃에 함께 맞서기로 했다.';
    case 'ransom':return A+' 영주가 싸움에서 붙잡혔다가 몸값을 내고 풀려났다.';
    case 'loan':
      if(e.sub==='paid')return A+'이(가) '+B+'에서 빌린 돈을 모두 갚았다.';
      if(e.sub!=='lend')return; // Keep each instalment off the ticker.
      return A+'이(가) '+B+'에 돈을 빌려주었다. 다섯 해 동안 나눠 갚기로 했다.';
    case 'default':return A+'이(가) '+B+'에서 빌린 돈을 갚지 않았다.';
    case 'works':{
      if(e.sub==='pay'||(!e.sub&&!e.big&&!e.done))return;
      const work={minster:'큰 성당',grove:'큰 신전',hall:'궁전',road:'돌다리와 큰길'}[e.work];
      if(work)return P+'에 '+work+((e.sub==='done'||e.done)?'이(가) 완성됐다.':e.work==='road'?'을(를) 만들기 시작했다.':'을(를) 짓기 시작했다.');
      return;
    }
    case 'alms':return P+'에서 곳간을 열어 배고픈 이웃에게 곡식을 나눠 주었다.';
    case 'waste':return A+' 영주가 '+(['사냥과 잔치','마상 시합','비단과 보석','선물'].find(says)||'자기 즐거움')+'에 돈을 너무 많이 썼다.';
    case 'rebuild':return P+' 사람들이 무너진 마을을 고치기 시작했다.';
    case 'improve':return P+'에서 '+({assart:'나무를 베고 새 밭을 일궜다.',drain:'물길을 파서 젖은 땅을 말렸다.',boats:'고깃배를 더 만들었다.',flock:'양을 더 사서 풀밭에 풀었다.'}[e.improve]||'더 많은 사람이 먹고살 길을 마련했다.');
    case 'faith':{
      const group=st.faiths[e.creed]?.n||'새 모임';
      if(e.sub==='fade')return '이제 ‘'+group+'’ 모임에 나오는 사람이 없다.';
      if(e.sub==='convert')return A+' 영주도 ‘'+group+'’ 모임의 가르침을 따르기로 했다.';
      if(e.sub==='uprising')return P+'에서 새 믿음을 따르는 사람들이 마을의 주인을 바꿨다.';
      if(e.sub==='crush')return P+'에서 새 믿음을 따르는 사람들이 모이지 못하게 됐다.';
      if(e.sub==='preach')return P+'에 가진 것을 나누자는 모임이 생겼다. 이름은 ‘'+group+'’이다.';
      return P+'에도 ‘'+group+'’ 모임을 따르는 사람들이 생겼다.';
    }
    case 'pest':return P+'에 병이 퍼졌다. 집집마다 문을 걸어 잠갔다.';
    case 'expire':return A+'과(와) '+B+'이(가) 서로 돕기로 한 기간이 끝났다.';
    case 'ally':return says('도우러')?A+' 군대가 '+B+'을(를) 도우러 나섰다.':A+'과(와) '+B+'이(가) 서로 돕기로 했다.';
    case 'marriage':return A+'과(와) '+B+'의 두 집안이 결혼으로 한 가족이 됐다.';
    case 'betray':return A+'이(가) '+B+'과(와) 한 약속을 깼다.';
    case 'rebel':return A+'이(가) 이제 스스로 마을을 다스리겠다고 나섰다.';
    case 'vassal':
      if(e.place>=0)return A+' 영주가 부하에게 '+P+'을(를) 맡겼다.';
      return st.lords[e.lords[0]].liege===e.lords[1]?A+'이(가) '+B+'의 보호를 받기로 했다.':B+'이(가) '+A+' 영주를 따르기로 했다.';
    case 'tribute':{
      const from=treaty(...e.lords)?.tribute?.from===e.lords[1];
      return (from?B:A)+'이(가) 싸움을 피하려고 '+(from?A:B)+'에 해마다 돈을 주기로 했다.';
    }
    case 'succ':return says('어른이 되어')?lord+'이(가) 어른이 되어 직접 마을을 다스리기 시작했다.':B?A+' 영주가 세상을 떠나 '+B+' 영주가 땅을 물려받았다.':lord+'이(가) '+A+'의 새 영주가 됐다.';
    case 'demand':return B+'이(가) '+A+' 영주의 명령을 따르지 않겠다고 했다.';
    case 'spy':return A+'에서 '+B+'(으)로 몰래 돈을 보냈다.';
    case 'weather':return chronicleText(e.text);
    case 'omen':return A+' 영주가 제비를 뽑아 보고 싸움을 미뤘다.';
  }
}
