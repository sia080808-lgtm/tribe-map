// Church property outlasts a decline in attendance. The latest service is a
// count of distinct villagers who actually arrived, not a count of orders.
const churchNames=['','작은 예배당','마을 교회','석조 본당','대형 본당'];
// The completed building persists through a decline in attendance or influence.
const churchStyles=['강변의 목조 박공','광산촌의 사각 석탑','목장의 둥근 종탑','숲길의 겹지붕','항구의 석조 종탑','수로의 팔각 종루','산성의 흉벽 종탑'];
const reed52=['#997049','#83715b','#ac8451','#80704b','#7d7058','#948052','#895f44'];
const parishPlaces52=['강변','광산촌','목장','숲길','항구','수로','산성'];
function parishStyle51(v,n=churchStage(v)){
 const place=parishPlaces52[v.i];
 if(n===4)return ['강 위의 쌍탑','광산촌의 계단식 지붕','목장의 둥근 본당','숲길의 겹지붕','항구의 독립 종탑','수로의 나무 회랑','산성의 흉벽 본당'][v.i];
 return n===3?churchStyles[v.i]:place+(n===1?'의 초가지붕 예배당':'의 작은 본당')
}
function profile51(region,n){
 const [roof,w]=parishExtent54[region][n-1],scale=[0,.64,.65,.66,.66][n];
 const towerX=[[-19,-13,0,-8,-23,0,8],[-16,-11,0,-17,-37,-15,-4],[-37,-42,0,0,-46,0,0],[47,-40,0,0,-56,0,0]][n-1][region];
 return {type:n===4&&region===0?2:1,scale,towerX,roof,wide:w*scale}
}
const churchWorks=['','판자벽과 나무 제단','설교단과 작은 종','아치와 성가대석','큰 본당과 부속 기도실'];
const churchCost=[0,18,35,62];
function chapelRoof52(v){
 const p=profile51(v.i,churchStage(v));return p.roof*p.scale
}
function foundChurch(v,legacy=false){
 if(v.parish)return;
 const stage=legacy?Math.max(1,Math.min(3,townRank(v))):1;
 v.parish={stage,work:0,power:16,attendance:0,visits:[],service:-1,staff:0,care:0,appeal:null}
}
function churchStage(v){return v.parish?.stage||1}
function serviceVisit(v,p){
 const a=v.parish;if(!a||civicOf(v,p))return;
 if(!a.visits.includes(p.uid)){a.visits.push(p.uid);worship45(v,p)}
 a.attendance=a.visits.length
}
function nextParish56(a){
 return a.stage===1?288:a.stage===2?1152:2880
}
function construction(v){
 const a=v.parish;
 if(a.stage===4)return '증축 완료';
 if(ruins.has(v)||sealed(v)||v.occupation||v.raid||v.rising)return '분쟁으로 공사 중단';
 if(v.hunger||v.food<count(v))return '식량 부족으로 중단';
 if(townRank(v)<a.stage)return townRanks[a.stage]+'부터 증축 가능';
 if(v.t<nextParish56(a)&&a.work>=churchCost[a.stage])return '본당 터를 준비하는 중';
 if(a.staff<.12)return '사제 공석으로 지연';
 if(a.attendance<2)return '저조한 예배 참여로 지연';
 return a.power<42?'교세가 약해 공사 지연':'증축 중'
}
function churchTick(v){
 const a=v.parish;if(!a||v.t%2!==0)return;
 const minister=office(v,'priest'),warden=office(v,'warden');
 a.staff=(a.staff*35+Number(!!minister))/36;
 a.care=(a.care*35+Number(!!warden))/36;
 if(v.t%8)return;
 const n=count(v),reach=limit(a.attendance/Math.max(4,Math.min(6,n*.45)),0,1);
 const goodwill=activeLaw(v,'bread')||activeLaw(v,'court');
 const target=parishStanding(v,reach)+reach*39+a.staff*25+a.care*8+(a.stage-1)*5+(goodwill?8:0)+Math.min(5,v.faith||0)+churchEffect45(v);
 a.power=limit(Math.round((a.power*.8+target*.2)*10)/10,0,100);
 if(a.stage>=4||v.hunger||v.food<n||townRank(v)<a.stage||v.raid||v.occupation||sealed(v)||v.rising||ruins.has(v))return;
 const pace=(.12+a.power/100)*(.35+.65*a.staff)*(.4+.6*reach);
 a.work+=Math.round(100*pace)/100;
 if(a.work>=churchCost[a.stage]){
  if(v.t<nextParish56(a)){a.work=churchCost[a.stage];return}
  a.stage++;a.work=0;
  minute(v.i,'교회',churchNames[a.stage]+' 완공 · '+churchWorks[a.stage],-1,true)
 }
}
// A priest may bring a petition. No extra votes are created. Both sides use
// exactly the same three ballot draws, so we can record who actually changed.
function petition41(v,l,scores){
 const a=v.parish,p=office(v,'priest');
 if(!a||rank42(a)<2||!p||v.occupation||ruins.has(v))return null;
 const hardship=v.hunger||v.food<count(v)*1.85,burden=v.gold<7;
 const cause=hardship?'bread':burden?'tax':v.order<70||v.council.cases.length?'court':null;
 if(!cause)return null;
 const against=cause==='tax';
 const weight=limit((a.power-30)/70,0,1)*(.65+abilityAt(p,5,v.t)/140);
 const wish=against?'특별 징세 반대':cause==='bread'?'빈민 구휼 청원':'재판 개혁 청원';
 const before=Object.keys(scores).sort((x,y)=>scores[y]-scores[x])[0];
 const steers=a.synod?.bond?.mode==="교회 주도"&&a.synod.bond.owner===holder(v.i);
 const heard=steers||weight*100>=(l.legit>75?49:32);
 if(steers){
  if(against){scores.tax=-1;scores.court+=24}
  else scores[cause]+=30
 }else if(heard)scores[cause]+=weight*(against?-9:9);
 return {name:p.name,uid:p.uid,cause,against,weight,wish,before,heard,changed:[],power:Math.round(a.power)}
}
function churchRecord(v,l,appeal,key,yes,outcome){
 if(!appeal)return;
 parishVerdict(v,appeal,key,outcome);
 const {before,heard,wish,changed,against,cause,name,power}=appeal;
 const decision=before!==key?ordinances[before][0]+' 대신 '+ordinances[key][0]+' 상정':heard?'청원 검토 · 기존 안건 유지':'기존 안건 유지';
 const result=changed.length?changed.map(j=>estatesOfPower[v.i][j]).join(' · ')+(against?' 반대로 전환':' 찬성으로 전환')+' ('+appeal.oldYes+' → '+yes+'석 찬성)':'표결 입장 변화 없음';
 let adjustment=0;
 if(power>=60&&cause===key&&outcome==='시행')adjustment=against?-2:1;
 if(adjustment)l.legit=limit(l.legit+adjustment,0,100);
 const text=name+' 사제 · '+wish+' / '+decision+' / '+result+' · '+ordinances[key][0]+' '+outcome+(adjustment?' · 정통성 '+(adjustment>0?'+':'')+adjustment:'');
 v.parish.appeal={t:v.t,uid:appeal.uid,text};
 minute(v.i,'교회',text,-1,before!==key||!!changed.length)
}
