function short46(v){
 const a=v.worship.lore.acts;
 return Math.max(...a)?divine46(a).split('의 신')[0].replace('여러 얼굴','복합'):'미정'
}
function dreamPanel46(v,p){
 const a=p.soul;
 const detail=a.dream?(a.dream.heard?'잠에서 깨기를 기다리는 중':'다음 잠자리를 기다리는 중')+' · '+commands46[a.dream.k][0]:'신성 1 · 계절마다 한 명';
 const html=Object.entries(commands46).map(([k,[label,effect]])=>'<div>'+action45('v46:dream:'+k,label,1,oracleBlock46(v,p,k))+'<small>'+effect+'</small></div>').join('');
 return '<details class="oracle46" '+(a.dream?'open':'')+'><summary>꿈으로 신탁 전하기　<small>'+detail+'</small></summary><div>잠든 뒤 계시를 듣습니다. 믿음과 형편에 따라 거절할 수 있습니다.</div>'+(a.dream?'':'<div class="options46">'+html+'</div>')+'</details>'+
 (a.lastDream?'<div class="answer45">'+esc(a.lastDream)+'</div>':'')+(a.origin?'<small>'+esc(a.origin)+'</small>':'')
}
function sectInfo46(v){
 const id=st.prov[v.i].creed,f=st.faiths[id];
 if(!f)return '';
 const elder=kin(v,v.worship.lore.elder),k=f.vow??(Math.max(...V(f.at).worship.lore.acts)?highest46(V(f.at).worship.lore.acts):f.at%4);
 const arms=armed46(v,id),z=v.rising;
 let out='<div class="oath46"><b>“'+vows46[k]+'”</b>　'+['검술 훈련','기력 회복','기록 수련','재산 나눔'][k]+'</div>';
 if(elder&&elder.soul.sect===id)out+=row('지역 설교자',esc(elder.name)+'　›','soul:'+elder.uid);
 if(z?.sect46)out+=row('종교 내전',borderLine(v)+'　›','border'+v.i);
 else out+=row('무장 가능한 신도',arms.length+'명 · '+(barred45(v)?'지하 활동':v.worship.pressure>=65?'충돌 위험':'공개 집회'));
 return out+row('영주의 신앙',esc(st.faiths[SIM.faithOf(leader(v.i))]?.n||'교회'))
}
function bookLeaf46(v){
 const g=world.grace.book,l=v.worship.lore,tales=g.tales.filter(e=>e.places.includes(v.i));
 const a=l.acts,total=a.reduce((x,y)=>x+y,0),k=highest46(a);
 const h=shrineHere46(v),w=g.war;
 let out='<div class="image46">'+seal45(total?icons46[k]:'altar')+'<div><small>'+villages[v.i]+'에서 부르는 이름</small><strong>'+divine46(a)+'</strong></div><div><small>일곱 영지의 응답</small><b>'+divine46(g.acts)+'</b></div></div>';
 out+='<div class="axes46">'+facets46.map((label,j)=>'<div><span>'+label+'</span><i><u style="width:'+(total?100*a[j]/total:0)+'%"></u></i><b>'+a[j]+'</b></div>').join('')+'</div>';
 out+='<small>직접 내린 가호와 다른 영지에서 전해진 이야기가 이곳의 믿음을 만듭니다.</small>';
 if(w&&(w.a===v.i||w.b===v.i))out+=row(w.cause,w.result||villages[w.a]+' → '+villages[w.b]+' · 성전');
 if(v.rising?.sect46)out+=row('종교 내전',borderLine(v)+'　›','border'+v.i);
 if(tales.length){
  out+='<h3>입에서 입으로　<small>'+tales.length+'편</small></h3>';
  out+=tales.slice(0,2).map(tale46).join('')
 }
 out+='<h3>성인과 순례　<small>방문 '+l.visits+'명 · 수입 '+l.trade+'닢</small></h3>';
 if(!h)out+='<small>신앙 82 이상인 주민이 가호를 두 번 이상 받고 이웃의 증언이 두 번 쌓이면 성인으로 추앙받습니다.</small>';
 for(const spot of l.saints){
  const p=kin(v,spot.uid);
  out+=row(esc(spot.name)+(spot.dead?'의 묘소':'의 거처'),'순례 '+spot.visits+'명　›',spot.dead?'v46:shrine':'soul:'+p?.uid)
 }
 for(const q of g.ways)if(q.i===v.i||q.to===v.i){
  const p=kin(V(q.i),q.uid);
  if(p&&still48(q,clock())){out+=row(esc(p.name)+' · 묘소 참배',villages[q.to]+' 예배당　›','v46:visit:'+q.to);continue}
  if(p)out+=row(esc(p.name)+' · '+(q.back?'귀향 중':'순례 중'),villages[q.trip.a]+' → '+villages[q.trip.b]+'　›','soul:'+p.uid)
 }
 if(!tales.length)out+='<h3>첫 전승을 남기려면</h3><div>가족을 위해 올린 기도에 응답하거나 마을을 도와주세요. 수레꾼과 순례자가 소식을 전합니다.</div>';
 if(tales.length>2)out+='<details><summary>지난 전승 '+(tales.length-2)+'편</summary>'+tales.slice(2).map(tale46).join('')+'</details>';
 const news=world.grace.history.filter(e=>e.i===v.i&&['성전','순례','전파','계시','종교 내전','개종','통치','성지','교파'].includes(e.kind));
 if(news.length)out+='<h3>영지의 증언</h3>'+news.map(entry45).join('');
 return out
}
function tale46(e){
 const person=living45(e.uid);
 return '<div class="tale46"><small>'+date(e.t)+'　·　'+villages[e.i]+'　·　'+facets46[e.axis]+'</small><div>'+esc(e.line)+'</div><small>전해진 곳　'+e.places.map(i=>villages[i]).join(' · ')+'</small>'+(person?'<button class="link45" data-do="soul:'+person.p.uid+'">'+esc(person.p.name)+' ›</button>':'')+'</div>'
}
function bookCommand46(key){
 if(/^v46:visit:[0-6]$/.test(key)){setView(false,+key.slice(-1),false);return openPane('room','chapel')}
 if(key==='v46:history')return openPane('pray',{tab:4,i:chosen});
 const [,op,arg]=key.split(':'),d=leaf45,v=V(d.i),p=kin(v,d.uid);
 if(op==='shrine'){setView(false,v.i,false);return openPane('room','chapel')}
 if(op==='dream'&&p&&sendDream46(v,p,arg)){
  save();openPane(view?'prayers':'pray',{...d,msg:world.grace.history[0].line})
 }
}
function pilgrimsInk46(t){
 for(const q of world.grace.book.ways){
  const p=kin(V(q.i),q.uid);if(!p||p.mission!=='pilgrim')continue;
  const stop=still48(q,t);
  const hold=q.back&&q.paid&&V(q.to).worship.lore.saints.some(h=>h.uid===q.site&&h.dead);
  const [x,y,dir]=roadMark(hold?{...q.trip,at:q.trip.at+4}:q.trip,t);
  local(x,y-6,1.04,()=>{
   c.scale(dir,1);
   tagFace({person:p,i:q.i,act:stop?'묘소에서 기도 중':q.back?'성지에서 귀향 중':'성지로 가는 중',role:'순례자'},0,0,44,28);
   const f=sin(t*9)*5;
   if(stop)path('M-14 0L-5 -8H5L8 -1Z',2,ink);
   else{line([-4,-9,-4+f,0,-1+f,0],2.4);line([4,-9,4-f,0,7-f,0],2.4)}
   pilgrimBody48(t,stop,q.i)
  })
 }
}
