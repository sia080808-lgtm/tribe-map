// The village clock advances by 0.1 seconds per tick. One engine month is 8 seconds.
function campaignTime(event,war){
 const p=event.plan;
 const reach=clock()+15+5*(event.roads.length-1);
 // Time spent waiting for a road also counts towards the delay.
 const earliest=Math.max(reach,war.start*8+15+5*(event.roads.length-1)+(p?.delay||0)*8);
 const phase=dayTime(earliest);
 const slot={day:[0,19],night:[26,33],dawn:[36,37]}[p?.when];
 const wait=!slot||phase>=slot[0]&&phase<=slot[1]?0:(slot[0]-phase+dayLength)%dayLength;
 const arrive=Math.round((earliest+wait)*10)/10;
 const deadline=(war.start+12)*8;
 return {reach,arrive,end:Math.min(arrive+21,deadline),viable:arrive+12<=deadline};
}
const tactics={storm:'정면 공격',night:'밤에 기습',feint:'두 갈래 공격',ruse:'수레로 위장',starve:'식량길 차단',ravage:'들판 습격'};
const responses={hold:'성 안에서 버티기',sally:'성 밖으로 나가기',scorch:'들판 비우기',ambush:'숨어서 기다리기',watch:'밤낮으로 지키기'};
const conditions={frost:'물길이 얼었다.',cold:'추위에 행군이 더디다.',flood:'물이 불어 길이 막혔다.',harvest:'추수철이라 일손이 모자란다.',mud:'비로 길이 질척인다.'};
function planStory(p,A,B){
 const action={
  storm:B+'의 성문을 정면으로 친다.',night:'어둠을 틈타 '+B+'에 몰래 다가간다.',
  feint:'두 갈래로 나뉘어 '+B+'의 앞뒤를 노린다.',
  ruse:'장사꾼으로 꾸미고 '+B+'의 뒷문을 노린다.',
  starve:B+'에 먹을 것이 들어가는 길을 막는다.',
  ravage:B+'의 들판에 불을 지른다.'
 }[p.a];
 const response={hold:'성 안에서 버틴다.',sally:'성 밖으로 나가 맞선다.',scorch:'적이 가져갈 곡식을 미리 없앤다.',ambush:'몸을 숨기고 기다린다.',watch:'밤낮으로 성문을 지킨다.'}[p.d];
 return A+' 군대가 '+action+' '+B+' 사람들은 '+response;
}
function battlePlace(z){
 const p=z.plan;
 if(p?.gate==='back')return p.ok?'안에서 뒷문을 열어 주었다.':'뒷문에서 변장을 들켰다.';
 if(p?.gate==='both')return p.d==='watch'?'보초가 양쪽에서 다가오는 적을 발견했다.':'한쪽이 시선을 끄는 동안 다른 쪽이 뒤를 쳤다.';
 if(p?.a==='night')return p.d==='watch'?'보초가 밤길에 다가오는 적을 발견했다.':'한밤중에 적이 들이닥쳤다.';
 return p?.walls===0?'성 밖에서 두 군대가 맞붙었다.':estates[z.b].entrance+'에서 싸움이 시작됐다.';
}
function campaignLabel(z){
 if(z.field?.camp&&clock()>=z.field.start&&clock()<z.field.advance)return '포위 중';
 if(clock()>=z.arrive)return '싸우는 중';
 if(clock()>=z.reach)return z.plan?.a==='starve'?'포위 중':z.plan?.when==='night'?'밤을 기다리는 중':z.plan?.when==='dawn'?'새벽을 기다리는 중':'성 앞에서 대기 중';
 return '행군 중';
}
