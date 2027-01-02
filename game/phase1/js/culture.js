// One local commission per prosperous season. Buildings survive a lean year,
// but a dormant school earns no knowledge, attendance or fees.
const pursuits=['글공부','채색 필사본','하프 연주','활쏘기 대회','학문 연구'];
const schools=['배움터 준비','예배당 글방','기록관 부설 학교','학사관'];
function culturePause(v){
 if(!courtSafe(v)||v.raid||v.incident||v.gap||v.marchland?.exile)return '전란과 복구로 휴식 중';
 if(v.hunger||v.food<2*count(v))return '식량 비축이 먼저예요';
 if(v.gold<24||v.order<52)return '살림과 치안 회복 중';
 return ''
}
function cultureSeason(v){
 if(v.t<192)return;
 const a=v.arts??={run:0,school:0,scores:[0,0,0,0,0],spent:0,history:[],turn:0};
 const season=Math.floor(v.t/24);
 if(a.season===season)return;
 a.season=season;
 if(culturePause(v)){a.run=0;return}
 const hands=v.people.filter(p=>able(p)&&!p.custody&&!p.flight&&ageOf(p,v.t)>=18);
 if(hands.length<5||++a.run<2)return;
 const rank=townRank(v),book=working(v,'book'),[classes,art,music,sport,research]=a.scores;
 const target=!a.school?1:a.school===1&&book&&rank>=2&&classes>=2?2:
  a.school===2&&book&&rank>=3&&v.lore>=36&&classes>=4&&research>=1?3:0;
 const wood=target*2,bill=target?target*3:0;
 if(target&&v.t>=288&&v.t-(a.term56??-288)>=192&&v.wood>=wood+6&&v.gold>=bill+24){
  v.wood-=wood;v.gold-=bill;a.spent+=bill;a.school=target;a.term56=v.t;
  add(schools[target]+' 문을 열었다. 목재 '+wood+' · 금화 '+bill,'교육')
 }
 if(!a.school)return;
 const schedule=[0,1,2,3,0,4,1+v.i%3,0,2,4];
 const eligible=k=>k===3||k===2||k===1&&book||k===0&&(a.school===1||book)||k===4&&book&&a.school>=2;
 let k;do{k=schedule[a.turn++%schedule.length]}while(!eligible(k));
 const cost=[1,3,2,2,3][k];
 const teacher=hands.find(p=>p.job===(k===3?8:6))||hands[(v.i+a.turn)%hands.length];
 const pupils=v.people.filter(p=>p!==teacher&&able(p)&&!p.custody&&!p.flight&&ageOf(p,v.t)>=7&&
  (k!==3||ageOf(p,v.t)>=16&&!limitedWork(p)));
 if(!pupils.length)return;
 pupils.sort((p,q)=>k===0?(p.lessons||0)-(q.lessons||0)||ageOf(p,v.t)-ageOf(q,v.t):standing(q)-standing(p));
 const group=pupils.slice(0,k===0?a.school+1:2);
 v.gold-=cost;a.spent+=cost;teacher.coins+=1;a.scores[k]++;
 if(k===0){
  for(const p of group){p.lessons=(p.lessons||0)+1;trainCraft(p,10,4,v.t);if(p.lessons===3)noteLife(p,'글방에서 읽고 쓰는 법을 익혔다.',v.t)}
  if(classes%2===1)v.lore++
 }else if(k===4)v.lore+=a.school-1;
 else if(k===3)v.council.drill=Math.min(9,v.council.drill+1);
 else if(k===2)v.order=Math.min(100,v.order+2);
 else if(art>=1&&working(v,'market')&&!a.trim){
  a.trim=true;add('필사본의 덩굴 무늬가 옷깃과 금장식에 유행한다.','유행')
 }
 if(k===4||k===1)commend(v,teacher,"works",group[0]);
 const entry={k,t:v.t,cost,school:a.school,artist:teacher.name,people:group.map(p=>p.name),uids:[teacher,...group].map(p=>p.uid)};
 a.history.unshift(entry);a.history.length=Math.min(10,a.history.length);
 add(pursuits[k]+' · '+entry.artist+' 외 '+group.length+'명 · 금화 '+cost,'문화')
}
