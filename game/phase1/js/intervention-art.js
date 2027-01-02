// Art is clock-driven. Looking at a convoy must not run a second detection roll.
function contraband(x,y,kind,z){
 local(x,y,z,()=>{
  if(kind==='food'){
   bundleSack(-6,0,.51);bundleSack(7,1,.47);
   path('M-13 -7L-3 -6L12 -8',1.4);
   line([-4,-13,-5,-6],1.5,verm)
  }else{
   path('M-13 -2V-16Q-11 -21 0 -20Q11 -21 13 -16V-2Z',1.85,paper);
   line([-13,-13,13,-13],1.55);line([-8,-19,-8,-3],2);line([8,-19,8,-3],2);
   path('M-3 -14H3V-9H-3Z',1.2,verm);dot(0,-11,1,paper)
  }
 })
}
function courierArt(a,t){
 const h=a.cargo,trip=a.trip;
 const [x,y,dir]=roadMark(trip,t),q=limit((t-trip.at)/(trip.end-trip.at),0,1);
 const distRun=itinerary({trip}).total*q;
 local(x,y,1.04,()=>{
  c.scale(dir,1);
  if(h.kind==='food'){
   inkBeast(34,1,.89,1,t,false,true);
   line([-19,-8,29,-16,33,-26],2.3);
   local(-17,.8*sin(distRun/5),1,()=>{
    contraband(-11,-12,h.kind,1);contraband(11,-12,h.kind,1);
    path('M-29 -21L26 -21L23 -7H-25Z',2,paper);
    line([-27,-17,25,-17],1.35);line([-18,-21,-16,-8],1.6);line([16,-21,15,-8],1.6);
    for(const k of [-15,14])local(k,-7,1,()=>{
     dot(0,0,9);dot(0,0,6.6,paper);c.rotate(distRun/9);
     for(let j=0;j<3;j++){c.rotate(Math.PI/3);line([-7,0,7,0],1.55)}
    })
   });
   tagFace(roleParty(V(h.home),a,0),-55,3);indoorWalk(-55,3,.99,.9,t,true,()=>{civilian(h.host,1);line([4,-20,16,-10],2)})
  }else{
   inkBeast(0,0,1,1,t,true,true,true);
   local(1,-20-2*sin(t*13),.95,()=>{
    tagFace(roleParty(V(h.home),a,0));civilian(h.host,0);path('M-8 -24Q-13 -41 1 -39L11 -29L1 -31L-4 -21Z',1.8,ink);
    line([4,-19,19,-14,36,-23],2);line([-2,-10,9,-4,5,8,11,8],2.5);
    contraband(-17,-1,'gold',.73)
   })
  }
 });
 if(h.exposed&&enlisted(h.observer)){
  const gap=65-14*smooth(0,.8,t-h.inspect);
  local(x-dir*gap,y-51,.95,()=>{
   tagFace({person:enlisted(h.observer),role:"길목 경비",act:"보급대 감시 중"});indoorWalk(0,0,dir,1,t,false,()=>{civilian(h.enemy,1);line([1,-18,11,-30,6,-30],2.3)});
   for(let j=-1;j<=1;j++)line([j*6,-43,j*12,-52+Math.abs(j)*4],2.2,verm)
  })
 }
}
function hoistArt(d,layer,visible,t){
 const h=pleaAt(s);
 if(!h?.drop||t-h.lift>5.7)return;
 const [x,y]=h.drop;if(!visible(x,y,155,160))return;
 const dir=d.out[0]||1,age=t-h.lift,height=s.b.wall?[28,30,22,25,28,19,34][s.i]:17;
 const approach=1-smooth(0,.85,age),lift=smooth(.93,3.2,age),haul=smooth(3.2,4.2,age);
 const retreat=smooth(4.2,5.7,age),pull=sin(age*11);
 layer(y+105,()=>local(x,y,1,()=>{
  c.scale(dir,1);
  // A timber crane with a turning sheave and a taut return line.
  const top=-height-48;
  line([-16,-height,-16,top,24,top,-16,top+22],4.1);
  line([-16,-height,-16,top,24,top,-16,top+22],1.4,paper);
  const X=20-52*haul,Y=6-(height+14)*lift;
  line([X,top+3,X,Y-22],1.7);
  line([X,top,-16,top,-33,-height-19+pull*4],1.6);
  local(X,top,1,()=>{
   dot(0,0,5.5);dot(0,0,3.6,paper);c.rotate(lift*13);
   line([-4,0,4,0],1.4);line([0,-4,0,4],1.4)
  });
  if(enlisted(h.handler))indoorWalk(-37,-height,1,.94,t,false,()=>{
   tagFace({person:enlisted(h.handler),role:"보급대",act:"보급품 인계 중"});
   c.rotate(.07+pull*.1);civilian(h.home,1);line([1,-21,12,-26+pull*5,4,-16],2.2)
  });
  const px=50+approach*66+retreat*88;
  if(enlisted(h.carrier))indoorWalk(px,9,age>4.2?1:-1,.98,t,!!(approach||retreat),()=>{
   tagFace({person:enlisted(h.carrier),role:"보급대",act:"보급품 인계 중"});
   civilian(h.host,1);
   if(age<1.5)line([0,-19,15,-14,22,-16],2.4)
  });
  if(age<4.35){
   const xx=X+approach*66;
   contraband(xx,Y,h.kind,1.2);
   if(!approach)line([xx-12,Y-14,xx,Y-25,xx+13,Y-14],1.6)
  }else if(h.kind==='gold')coinBag(-33,-height-16,1.05);
  else bundleSack(-31,-height,.46)
 }))
}
function reprisalAt(id){return world.roads.find(r=>r.war?.id===id)?.war}
function patrolWatch(id){
 const z=reprisalAt(id);if(!z)return openPane('intervention');
 if(clock()>=z.field.start)return watchAction(z);
 stopDirector();covertWatch=null;setView(true,z.b,false);mapWatch={revenge:id,b:z.b};panWar(true);hud();render()
}
function followReprisal(shot){
 director.last=performance.now();
 const z=reprisalAt(shot.revenge);
 if(!z){mapWatch=null;return}
 if(clock()>=z.field.start){
  setView(false,z.b,false,true);mapWatch={war:z.id,b:z.b};panWar(true)
 }
}
function revengeCaption(){
 const w=mapWatch?.revenge??mapWatch?.war,z=w!=null&&reprisalAt(w);
 if(!z?.reprisal)return '';
 const x=world.wrongs?.find(q=>q.war===w);
 if(!x)return '';
 const banner=villages[z.a]+'의 보복전 · ';
 if(view){
  const n=x.started-x.last;
  return banner+(n>=12?Math.floor(n/12)+'년 ':'')+(n%12?n%12+'개월 ':'')+'전 '+villages[x.home]+' 지원을 기억해요.'
 }
 const troops=z.line?.units.filter(u=>u.hp)||[];
 if(troops.some(u=>clock()-u.swing<1.8||clock()-u.struck<1.2))return banner+villages[z.b]+' 수비군과 교전 중';
 if(z.line&&!troops.some(u=>u.attack))return banner+'보복군이 물러났어요.';
 return banner+(z.inner?wardMessage(z):lineOfBattle(z,clock()+acc).line)
}
function aidLedger(){
 let active='',past='',debts='';
 const note=x=>'<small class="dispatchLine">'+esc(x)+'</small>';
 for(const v of world.v){
  const running=pleaAt(v),h=running||v.lastAppeal;
  if(!h)continue;
  const kind=h.kind,host=h.host!=null?villages[h.host]:'평의회',dest=villages[h.home];
  let text='<h3>'+host+' → '+dest+'</h3>';
  if(kind==='army'){
   text+=row('정규군 '+h.troops+'명',running?'공식 참전':'참전 종료')+
    note(villages[h.enemy]+' 측과 '+(running?'교전 중':'전쟁 종료')+(h.leak?' · 진군로 유출':''))
  }else if(kind){
   text+=row('비밀 '+supportTitle[kind]+' 지원',h.amount+(kind==='food'?'포대':'닢'))+
    note((h.refunded?'운송 중단':h.delivered?'인수 완료':'운송 중')+' · '+(h.exposed?'발각 · 외교 항의':h.checked?'검문 통과':'발각 여부 미정'));
   if(h.ban)text+=note(villages[h.enemy]+' 교역 금지 '+(h.ban>st.t?remain(h.ban):'기한 만료'))
  }
  text+=note(h.payment||h.reason);
  if(running&&!['done','delivered'].includes(h.stage))active+=text+wide('border'+v.i,(kind==='army'?'파병 부대':kind?'지원 물자':'밀사')+' 따라보기','dark');
  else if(running&&h.delivered)active+=text;
  else if(kind)past+=text
 }
 for(const x of world.wrongs||[]){
  const z=x.war&&reprisalAt(x.war);
  let item='<h3>'+villages[x.a]+' → '+villages[x.b]+'</h3>';
  item+=row('원한 '+x.score+'/100',x.closed?'종결':x.war?'보복전':'기회 대기');
  item+=note(date(x.last*8).split(' · ')[0]+' · '+villages[x.home]+'에 '+supportTitle[x.kind]+' 지원'+(x.decisive?' · 승패를 가른 참전':'')+(x.count>1?' · 누적 '+x.count+'회':''));
  item+=note(x.reason);
  if(x.war&&x.closed)item+=note('출병 당시 · '+x.window);
  if(z)active+=item+wide('revenge'+x.war,'보복군 따라보기','dark');
  else if(!x.closed)debts+=item;
  else past+=item
 }
 const news=world.politics.history.filter(e=>['외교 항의','교역 금지','보복전','참전','비밀 지원','물자 인수','원한','운송 중단'].includes(e.kind)).slice(0,12);
 return (active||'')+(debts?'<h3>가문이 기억하는 원한</h3>'+debts:'')+(past?'<h3>지난 원정과 지원</h3>'+past:'')+
 (!active&&!past&&!debts?'<p>아직 군사 지원 기록이 없어요. 포위된 영지가 도움을 청하면 식량과 군자금을 몰래 보내거나 정규군을 파병할 수 있어요.</p>':'')+
 wide('frontier','표결과 구원 교섭 보기')+note('관찰자에게는 비밀 지원도 보입니다. 들키지 않은 지원은 공격국의 원한으로 남지 않습니다.')+journalRows(news)
}
