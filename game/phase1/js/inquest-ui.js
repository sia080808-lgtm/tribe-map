function short47(v){
 const b=book47(v);
 return b.live?stages47[b.live.stage]:mood47(b.m[5])+' '+b.m[5]
}
function trialLink47(v){
 const x=current47(v);
 return row('주술 심리',esc(x?x.name+' · '+stages47[x.stage]:short47(v))+'　›','q47:open:'+v.i)
}
function trialSlip47(v){
 const x=current47(v);
 return '<div class="petition47">'+scales47()+'<div><b>'+esc(x.name)+'　·　'+stages47[x.stage]+'</b><div>“제가 한 일을 있는 그대로 보게 하소서.”</div></div>'+
 '<button data-do="q47:open:'+v.i+'">사건 보기 ›</button></div>'
}
function scales47(){
 return '<svg class="scales47" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27"/><circle cx="30" cy="30" r="24.5"/><path d="M20 47H40M25 43H35L30 38ZM30 38V11M26 15L30 10L34 15L30 20ZM11 23Q19 20 26 23L30 21L34 23Q41 20 49 23M11 34L17 22L23 34M37 34L43 22L49 34M10 34H24Q17 44 10 34ZM36 34H50Q43 44 36 34Z"/></svg>'
}
function gauge47(key,n,accent=''){
 return '<div class="meter47 '+accent+'">'+key+' <b>'+n+'</b><i><u style="width:'+n+'%"></u></i></div>'
}
function who47(id,label,extra){
 const r=living45(id);
 return row(esc(label),esc(extra)+(r?'　›':''),r?'soul:'+id:'')
}
function trialLeaf47(v,file){
 const b=book47(v),m=b.m,x=file?b.files.find(a=>a.id===file):b.live;
 const link=(op,title)=>'<button data-do="q47:'+op+':'+v.i+'">'+title+'</button>';
 let out='';
 if(x){
  const live=x===b.live,p=living45(x.uid)?.p;
  const heading=live?(x.stage===3?'판결까지 ':'다음 단계까지 ')+time45(x.next):date(x.end).split(' · ')[0];
  const chapter=leaf45.chapter||'witness';
  out+='<div class="case47">'+scales47()+'<div><small>'+villages[v.i]+' 제'+x.id+'호　·　'+heading+'</small><div><b>'+esc(x.name)+'</b>　'+(live?'주술 의혹':esc(x.result))+'</div></div><aside>'+
  (live&&x.stage===3?(x.writ?link('cell','감옥'):'')+link('hall','대청'):live?(x.stage===2?link('sermon','교회'):'')+link('watch','따라가기'):link('open','목록'))+'</aside></div>';
  if(live)out+='<div class="steps47">'+stages47.map((s,j)=>'<span class="'+(j===x.stage?'now':j<x.stage?'was':'')+'">'+s+'</span>').join('')+'</div>';
  out+='<div class="scores47">'+gauge47('주민 의심',x.suspicion,'red')+gauge47('증거 신빙성',x.proof)+gauge47('반박 근거',x.defense)+'</div>';
  out+='<nav class="sub47">'+[['witness','증언과 관계'],...(live?[['prayer','기도와 개입']]:[]),['log','경과 기록']].map(([k,label])=>'<button aria-pressed="'+(chapter===k)+'" data-do="q47:'+k+':'+v.i+':'+(file||0)+'">'+label+'</button>').join('')+'</nav>';
  if(chapter==='prayer'&&live){
   out+='<div class="voices47"><div><b>'+esc(x.name)+'</b>　“'+(x.writ?'이 감옥에서 가족에게 돌아가게 하소서.':x.why==='가호'?'받은 은총이 어찌 죄가 됩니까.':'제 억울함을 살펴 주소서.')+'”</div><div><b>'+esc(x.acc)+'</b>　“'+(x.why==='치료'?'그날의 죽음에 답을 주소서.':x.why==='가호'?'그 힘이 어디서 왔는지 알려 주소서.':'우리 마을을 지켜 주소서.')+'”</div></div>';
   if(x.dream)out+='<div class="answer45">'+rites47[x.dream.k][0]+' · 다음 밤을 기다립니다.</div>';
   out+='<div class="decrees45 rites47">'+Object.entries(rites47).map(([k,[title,cost,hint]])=>'<div>'+action45('q47:pray:'+v.i+':'+x.id+':'+k,symbols48(k)+title,cost,block47(v,x,k))+'<div>'+hint+'</div></div>').join('')+'</div><small>신탁은 개인 가호와 합쳐 계절마다 한 번입니다. 응답하지 않으면 주민과 영주가 스스로 결정합니다.</small>'
  }else if(chapter==='log'){
   out+=x.log.map(e=>'<div class="line45"><small>'+date(e.t)+'</small><div>'+esc(e.msg)+'</div></div>').join('')
  }else{
   out+='<p class="fact47"><b>확인된 사실　</b>'+esc(x.source)+' <small>소문의 수는 증거에 포함하지 않습니다.</small></p>';
   if(x.restored)out+='<div class="answer45">'+(x.martyr?'순교자 추앙 · 성지 형성':'재심 · 명예 회복')+'</div>';
   out+=who47(x.uid,x.name,(live&&p?.custody?'구금 중':x.writ?'피고인':'당사자')+(' · '+x.age+'세'));
   out+=who47(x.by,x.acc,((x.closedAt??x.stage)===0?'소문을 낸 주민':'고발인')+' · '+x.bond);
   if(x.lord)out+=row('심리를 맡은 영주',esc(x.lord));
   if(x.clerk)out+=who47(x.clerk,x.clerkName,(x.minister?'사제':'조사관')+(x.strict?' · 엄벌 요청':' · 변호'));
   const allies=x.heard.filter(h=>h.side<0).length;
   out+='<h3>소문을 들은 이웃　<small>의심 '+(x.heard.length-1-allies)+'명 · 반박 '+allies+'명</small></h3>';
   for(const h of x.heard.slice(1))out+=who47(h.uid,h.name,h.place+' · '+(h.side<0?'반박':'의심'));
   if(x.heard.length===1)out+='<small>아직 이웃에게 퍼지지 않았습니다.</small>'
  }
 }
 out+='<div class="mood47"><div class="case47">'+(x?'':scales47())+'<div><small>'+year47(v)+'년　·　'+names47[era47(year47(v))]+'</small><div><b>'+villages[v.i]+'</b>　'+mood47(m[5])+'</div></div><aside>'+(x?'':link('church','교구 보기'))+'</aside></div>'+
 '<div class="scores47">'+m.map((n,j)=>gauge47(fears47[j],n,j===5?'red':'')).join('')+'</div><div class="effect45">지난 계절　'+esc(b.cause)+'</div></div>';
 if(b.travel?.end>v.t)out+='<p class="fact47">'+esc(b.travel.line)+'</p>';
 if(!x)out+='<small>이웃들이 불행의 원인을 누군가에게 돌리기 시작하면 이곳에 소문과 증언이 모입니다. 구휼과 관용은 마을의 불안을 덜어 줍니다.</small>';
 if(b.live&&file)out+=trialLink47(v);
 if(b.files.length)out+='<h3>지난 사건</h3>'+b.files.map(f=>row(date(f.at).split(' · ')[0]+'　'+esc(f.name),esc(f.restored?'명예 회복':f.result)+'　›','q47:file:'+v.i+':'+f.id)).join('');
 return out
}
function trialCommand47(key){
 const [,op,area,number,k]=key.split(':'),v=V(+area),x=current47(v);
 if(fieldWatch)leaveField();
 if(op==='cell'||op==='hall'||op==='sermon'||op==='watch'){
  setView(false,v.i,false);
  if(op==='sermon')return openPane('room','chapel');
  if(op==='watch'){const p=x&&kin(v,x.uid);if(p)return watch(p.id);return}
  return openPane('room',op==='cell'?'gaol':'hall')
 }
 const d={tab:op==='church'?2:5,i:v.i,chapter:op==='file'?'log':op};
 if(op==='pray'){
  d.chapter='prayer';
  if(x&&x.id===+number&&pray47(v,x,k)){d.msg=world.grace.history[0].line;save();hud()}
  else d.msg='지금은 응답할 수 없습니다.'
 }else if(number)d.file=+number;
 openPane(view?'prayers':'pray',d);
 if(['prayer','log'].includes(op)){
  const body=document.querySelector('.right45'),nav=body?.querySelector('.sub47');
  if(nav)body.scrollTop+=nav.getBoundingClientRect().top-body.getBoundingClientRect().top-2
 }
 document.querySelector('.left45 [aria-pressed=true]')?.scrollIntoView({block:'nearest'})
}
function procession47(layer,t){
 response48(layer,t);
 const x=current47(s);if(!x)return;
 for(const a of x.actors){
  const p=kin(s,a.uid);
  if(p?.rescue!==a.role||t>=a.arrive&&a.role!=='성문 탄원')continue;
  const [u,v,dir]=tread(a.path,limit((t-a.start)/(a.arrive-a.start),0,1));
  if(a.role==='성문 탄원'){onStreet(layer,p,u,v,()=>petitioner48(p,u,v,dir,t,t<a.arrive),{left:17,right:18});continue}
  onStreet(layer,p,u,v,()=>civilMotion({...p,x:u,y:v,dir},'appeal',t,t<a.arrive))
 }
}
function visitInk47(t){
 const x=current47(s),a=x?.actors.find(a=>a.role==='가족 면회'&&t>=a.arrive);
 const p=a&&kin(s,a.uid);
 if(p&&p.rescue===a.role){
  tagFace({person:p,role:a.role},212,202);
  indoorWalk(212,202,1,.9,t,false,()=>{dressResident(p,true,false);handTalk(t)})
 }
}
function bench47(x,j,u,dir,t,stance){
 const a=x.actors.find(a=>a.role===(j?'증언 출석':'고발인 출석')&&t>=a.arrive),p=a&&kin(s,a.uid);
 if(!p||p.rescue!==a.role)return false;
 tagFace({person:p,role:a.role,act:'심리 중'},u,201);
 indoorWalk(u,201,dir,1,t,false,()=>testify48(p,t,j,stance==='speak'));
 return true
}
