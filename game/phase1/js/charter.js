// Read-only charter. Only synodMonth and the battle can change the outcome.
function status42(v){
 const b=v.parish.synod,x=b?.case;
 if(x)return x.phase==='war'?'내전 중':x.phase==='demand'?'퇴위 요구':'공개 비판';
 if(b?.bond?.owner===holder(v.i))return b.bond.mode;
 return b?.history[0]?.kind==='폐위 실패'&&b.after>st.t?'폐위 실패':v.parish.appeal?'청원 기록':'평상시'
}
function link42(v){
 return row('교회와 영주',status42(v)+'　›','succession'+v.i)
}
function charter42(i){
 const v=V(i),a=v.parish,b=a.synod||{},x=b.case,c=x?.candidate,l=leader(i),k=rank42(a),bond=b.bond?.owner===holder(i)&&b.bond;
 const roll=b.lastVote,priest=office(v,'priest'),p=c?.uid&&kin(v,c.uid),lord=residentLord42(l);
 const meter=(label,n,color)=>'<div class="bar42"><span>'+label+'</span><i><u style="background:var(--'+color+');width:'+score100(n)+'%"></u></i><b>'+score100(n)+'</b></div>';
 const head='<div class="rubric42"><b>'+esc(status42(v))+'</b><span>'+date(v.t).split(' · ')[0]+'</span></div>';
 const action=(person,caption)=>person?'<button data-do="relative'+person.home+'-'+person.id+'">'+esc(caption)+' ›</button>':esc(caption);
 const sponsor=x?kin(v,x.priest):priest;
 const pair='<div class="pair42"><span>'+action(sponsor,x?x.sponsor+' 사제':priest?priest.name+' 사제':'사제 공석')+'</span><span>'+action(lord,l.nm+' '+houses[l.seat].title)+'</span></div>';
 const left=head+'<canvas id="audience42" width="840" height="250"></canvas>'+pair+
  meter('교세',a.power,'red')+meter('정통성',l.legit,'green')+meter('평온',v.order,'gold')+
  '<div class="bookNav">'+wide('seeChurch'+i,'교회 보기')+wide('rule'+i,'평의회','dark')+'</div>';
 let right='';
 if(x){
  right+='<h3>'+ (x.phase==='war'?'영지 내전':c?'다음 영주 후보':'시정 요구')+'</h3>';
  if(c)right+=row(esc(c.role),esc(c.name)+' · '+c.age+'세'+(p?'　›':''),p?'relative'+i+'-'+p.id:'');
  right+='<p>'+esc(x.cause)+'</p>';
  if(x.phase==='war')right+=wide('border'+i,borderLine(v)+'　›','dark');
  else right+='<small>'+(c?rank42(a)<5?'교세 90에 이르면 폐위를 표결합니다.':'표결까지 '+remain(x.due)+' · 가결에 5석 필요':'교세 80부터 후임자를 추대할 수 있어요.')+'</small>'
 }else if(bond){
  right+='<h3>즉위 이후</h3>'+row('전임 통치자',esc(bond.prior))+row('추대한 사제',action(kin(v,bond.sponsor),bond.name))+
   '<small>'+({'후원':'즉위한 통치자가 교회의 후원을 받고 있어요.','협력':'교회와 함께 구휼과 재판 개혁을 우선해요.','교회 주도':'교회가 의제를 정하고 의석별로 표결해요.','결별':'새 통치자가 자신을 추대한 교회와 갈라섰어요.'}[bond.mode])+'</small>'
 }
 if(roll){
  const votes=roll.seats.flatMap((n,j)=>Array(n).fill(roll.support[j]));
  right+='<h3>최근 폐위 표결</h3><div class="ballot42">'+votes.map(y=>'<i class="'+(y?'aye':'nay')+'"></i>').join('')+'<b>'+roll.yes+' / 9석 찬성</b></div>'+
   '<small>'+date(roll.t).split(' · ')[0]+' · '+esc(roll.name)+' 추대안 '+(roll.yes>=5?'가결':'부결')+'<br>수비대 '+roll.guards+'명 · 영주 지지 '+roll.loyal+'명</small>'+
   '<details><summary>세력별 표결</summary>'+roll.seats.map((n,j)=>row(estatesOfPower[i][j],n+'석 · '+(roll.support[j]?'찬성':'반대'))).join('')+'</details>'
 }
 if(!x&&!bond&&!roll){
  right+='<h3>영지의 사정</h3><p>'+esc(complaint42(v).join(' · ')||'영주의 통치에 큰 반발이 없어요.')+'</p><small>'+(l.seat!==i?'영주가 있는 본거지에서 추대를 논의해요.':b.after>st.t?'다음 청원까지 '+remain(b.after):'사제가 주민의 지지를 얻으면 영주에게 시정을 요구할 수 있어요.')+'</small>'
 }
 if(!roll&&!x)right+=row('교세로 가능한 활동',ranks42[k]);
 right+='<h3>교회 기록</h3>'+(journalRows(b.history||[])||'<small>아직 공개 청원이 없어요.</small>')+
  '<details><summary>교세와 권력 이양</summary>'+row('교회 헌금',(b.purse||0)+'닢')+
  '<p>교세 20부터 민심을 모으고 40부터 평의회에 청원해요. 60부터 공개 비판, 80부터 퇴위 요구, 90부터 폐위 표결이 가능해요.</p><p>아홉 석 중 다섯 석이 찬성하면 수비대의 결정에 따라 평화적으로 권력을 넘기거나 내전을 치러요. 그전에 영지 사정이 나아지면 청원을 거둘 수 있어요.</p></details>';
 return [villages[i]+' · 교회와 영주','<section class="charter42"><div>'+left+'</div><article>'+right+'</article></section>']
}
function audience42(i){
 const v=V(i),a=v.parish,b=a.synod,x=b?.case,t=clock(),j=armsOf(i);
 sketch($('audience42'),()=>{
  const wash='#c4ab80',color=churchInk[i];
  path('M12 114H408M24 112V51Q33 19 70 9Q111 21 119 51V112M301 112V51Q309 19 350 9Q389 21 396 51V112M128 112V49Q145 17 210 5Q277 17 292 49V112',1.7,'',wash);
  path('M13 119H407M20 52H31M112 52H132M286 52H306M390 52H402M70 15V46M60 27H80',1.6,'',wash);
  for(const X of [29,119,301,391])path('M'+X+' 108h-6v6h12v-6Z',1.45,paper);
  for(const X of [153,265])local(X,39,.70,()=>roomWindow(0,23,true));
  churchRose(210,41,23,i);
  if(x||office(v,'priest'))local(70,114,1.45,()=>priestBody(t,'service'));
  else local(70,113,1,()=>{path('M-12 0V-30H12V0M-20 -30H20V-37H-20Z',2,paper);roomCandle(0,-37,t)});
  local(349,113,1.42,()=>{c.scale(-1,1);lordFigure(j,t)});
  path('M135 88H285V95H135ZM144 95V113H150V95M270 95V113H276V95',1.7,paper);
  path('M187 95V117L210 109L233 117V95Z',1.6,color);
  path('M182 89L190 75H228L237 89ZM193 80H221M192 84H210',1.3,paper);
  dot(219,87,4,verm);device(j,210,101,.44,paper);
  for(const X of [172,248]){path('M'+X+' 88v-11m-5 1h10',1.6);roomCandle(X,77,t)}
 })
}
