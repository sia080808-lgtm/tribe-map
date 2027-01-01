const roomNames={forge:'대장간',mill:'방앗간',book:'기록 보관소',barn:'곳간',market:'장터',tower:'망루'};
const workSteps={
 forge:[[1.6,'불에 쇠를 달궈요.'],[2.45,'집게로 쇠를 모루에 올려요.'],[5.5,'망치로 두드려 날을 길게 펴요.'],[6.35,'뜨거운 칼날을 물통으로 옮겨요.'],[7.5,'물에 담가 칼날을 식혀요.'],[8.3,'칼을 들어 날이 곧은지 살펴봐요.'],[9,'다음 칼을 만들러 돌아가요.']],
 mill:[[1.5,'맷돌 위에 밀알을 부어요.'],[3.5,'돌아가는 맷돌이 밀을 곱게 빻아요.'],[5,'밀가루를 자루에 받아요.'],[6,'자루 입구를 끈으로 묶어요.']],
 book:[[.9,'깃펜에 잉크를 묻혀요.'],[3.8,'장부에 마을 소식을 적어요.'],[5,'다 쓴 장을 넘겨요.']],
 barn:[[1,'곡식 자루를 들어 올려요.'],[3.5,'자루를 선반으로 날라요.'],[4.4,'다른 자루 옆에 내려놔요.'],[6,'다음 자루를 가지러 가요.']],
 market:[[2,'저울에 물건을 올리고 무게를 맞춰요.'],[4,'천으로 감싸고 끈을 묶어요.'],[5,'보낼 물건을 차곡차곡 쌓아요.']],
 tower:[[2,'성벽 너머를 살펴봐요.'],[5,'반대편 창으로 걸어가요.'],[7,'숲과 언덕을 살펴봐요.']]
};
function shopIndex(){
 return (chosen===4?row('소금 창고','소금 '+stock(s,4)+'　›','roomsalt'):'')+shops.map(k=>{
  const p=staffOf(s,k);
  const label=!s.b[k]?'미리 보기':s.damage?.[k]?'수리 중':p&&postOf(p)===k?(atPost(p)?p.name+' · 일하는 중':'출근 중'):dayTime(s.t)>=21?'문 닫음':'비어 있음';
  return row(roomNames[k],esc(label)+'　›','room'+k)
 }).join('')+'<small>미리 보기는 아직 짓지 않은 건물의 작업 모습를 보여 줘요. 마을의 물건과 일손은 그대로예요.</small>'
}
function workshopLife(key,t){
 const demo=!s.b[key],worker=demo?null:staffOf(s,key);
 const on=worker&&postOf(worker)===key,inside=on&&atPost(worker)===key;
 const damage=s.damage?.[key],lost=ruins.has(s);
 const active=demo||inside&&!lost&&!damage;
 const since=demo?0:worker?.benchAt??t,dt=Math.max(0,t-since),q=dt%trades[key].cycle;
 const group=worker?[worker]:[];
 const person=demo?{id:chosen+3,home:chosen}:inside?worker:null;
 const line=active?workSteps[key].find(a=>q<a[0])[1]:damage?(damage.out?'불이 꺼졌어요. 수리를 기다려요.':'불이 나서 모두 피했어요.'):
  lost?'마을이 다시 일어설 날을 기다려요.':sealed(s)||s.raid?'습격을 피해 일을 멈췄어요.':
  on?SIM.josa(worker.name+'이(가) 일하러 오고 있어요.'):
  worker&&returned(worker)?SIM.josa(worker.name+'이(가) '+(sleeping(worker)?'집에서 자고 있어요.':'집에서 쉬고 있어요.')):
  worker&&worker.job===15?SIM.josa(worker.name+'이(가) 집으로 돌아가요.'):
  dayTime(t)>=21?'하루 일을 마치고 문을 닫았어요.':'아직 일하러 온 사람이 없어요.';
 return {key,group,worker,active,person,damage,demo,q,dt,line,people:inside?[worker]:[],shop:true}
}
function workshopList(f){
 const {key,worker:p,demo}=f;
 let html='<h3>'+trades[key].title+(demo?' · 미리 보기':'')+'</h3>';
 if(demo)html+='<p>아직 짓지 않은 곳이에요. 건물이 완성되면 마을 사람이 이 일을 맡아요.</p>';
 else if(p){
  html+='<div class="roomMember"><canvas width="78" height="100" data-resident="'+p.id+'"></canvas>'+registerRow(p)+'</div>'+
   row('사는 집',homeName(p.house)+'　›','room'+p.house)+row('지도에서 보기','따라가기　›','watch'+p.id)+
   row(trades[key].item,'<span id="batchCount"></span>')
 }else html+='<p>농사와 사냥을 마친 사람이 있으면 일을 맡아요.</p>';
 if(key==='book')html+=row('기술과 기록','장부 보기　›','archive');
 return html+row('다른 일터','목록 보기　›','workplaces')+'<small>'+({forge:'병사들이 철로 만든 무기를 써요.',mill:'가을에 더 많은 식량을 얻어요.',market:'이웃 마을에 가죽과 곡식을 팔아요.',barn:'곡식을 155까지 보관할 수 있어요.',book:'마을의 경험을 글로 남겨요.',tower:'멀리서 오는 적을 일찍 발견해요.'})[key]+'</small>'
}
function updateWorkshop(f){
 if(!f.worker)return;
 if(!$('batchCount'))return;
 const batch=s.shifts[f.key];
 roomText($('batchCount'),(Math.floor(s.t/dayLength)===batch.day?'오늘 ':'지난번 ')+batch.count+trades[f.key].unit)
}
function shopHit(pt){
 if(chosen===4){
  const [x,y]=saltYard(estate());
  if(Math.abs(pt[0]-x)<49&&pt[1]>y-63&&pt[1]<y+6)return 'salt'
 }
 let key=null,min=Infinity;
 for(const k of shops)if(s.b[k]){
  const tall=k==='tower'||k==='mill',pos=shopSite(s,k);
  const d=dist(pt,offset(pos,0,tall? -46:-27));
  if(d<min&&d<(tall?51:38)){min=d;key=k}
 }
 return key
}
