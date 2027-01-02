function theftPose(z,t){
 if(t<z.gone){
  const taking=t>=z.at&&t<z.hit;
  return {pt:t<z.hit?tread(z.route,(t-z.start)/(z.at-z.start)):tread(z.hide,(t-z.hit)/(z.gone-z.hit)),
   thief:true,moving:!taking,say:taking&&z.fraud?'장부의 액수를 고쳐 적어요.':taking?z.goods+'에 손을 뻗어요.':t>=z.hit?'도둑이 장물을 들고 달아나요.':z.site+' 쪽으로 몰래 다가가요.'}
 }
 const i=Math.min(2,Math.floor((t-z.gone)/5)),q=(t-z.gone-i*5)/3.4;
 return {pt:tread(z.search[i],q),i,moving:q<1,say:['경비가 발자국을 살펴요.','주민에게 목격한 일을 물어요.','길가에 숨긴 장물을 찾아요.'][i]}
}
function escortPose(e,t){
 const exit=e.exit!=null,route=exit?e.back:e.path,a=exit?e.exit:e.start,b=exit?e.end:e.inside;
 if(!route||t<a||t>=b)return;
 return {pt:tread(route,(t-a)/(b-a)),guard:!exit||e.transfer,say:e.name+(exit?e.transfer?' · 재판관에게 인계 중':' · 풀려나 돌아가는 길':' · 경비가 구금실로 호송해요.')}
}
function justiceScene(v,t){
 const z=v.theft,e=custody(v).find(a=>escortPose(a,t));
 const pose=z?theftPose(z,t):e&&escortPose(e,t);
 if(!pose)return null;
 return {action:true,justice:true,ph:'local',pt:pose.pt.slice(0,2),at:v.i,kind:'sabotage',event:'justice/'+v.i+'/'+(z?.start??e.start),beat:{k:'sneak',at:'barn',say:pose.say},q:0}
}
function prisoner(x,y,dir,t,moving,pose,z=1){
 indoorWalk(x,y,dir,z,t,moving,()=>{
  if(pose==='reach')c.rotate(.26+.14*sin(t*5));
  civilian(chosen,1);
  if(pose==='loot'||pose==='reach'){
   path('M-9 -20Q-12 -41 3 -39L11 -31H0L-3 -24L-10 -18Z',1.7,ink);
   if(pose==='loot')coinBag(-13,-21,1.45);
   line([3,-19,10,-12,16,-17+4*sin(9*t)],2.4)
  }else if(pose==='speak')handTalk(t);
  else path('M-5 -19L6 -12L12 -14M5 -19L10 -13',2.3)
 })
}
function justiceArt(layer,t){
 procession47(layer,t);
 const z=s.theft,guard=(key,x,y,d,moving,uid)=>kin(s,uid)&&onStreet(layer,key,x,y,()=>{tagFace({person:kin(s,uid),role:"경비병",act:"치안 업무 중"},x,y);keepGuard(x,y,d,t,armsOf(chosen),moving,1)});
 if(z){
  const a=theftPose(z,t),[x,y,dir]=a.pt;
  if(a.thief&&z.uid&&kin(s,z.uid)){
   const p=kin(s,z.uid);
   onStreet(layer,p,x,y,()=>civilMotion({...p,x,y,dir},z.fraud?'fraud':'theft',t,a.moving,t>=z.hit))
  }else if(a.thief&&enlisted(z.visitor))onStreet(layer,z,x,y,()=>{tagFace({person:enlisted(z.visitor),name:z.name,role:'도둑',act:a.say},x,y);prisoner(x,y,dir,t,a.moving,t>=z.hit?'loot':'reach')});
  else{
   guard(z,x,y,dir,a.moving,z.searcher);
   if(!a.moving){
    if(a.i===1&&kin(s,z.witness))onStreet(layer,kin(s,z.witness),x+38*dir,y,()=>prisoner(x+38*dir,y,-dir,t,false,'speak'));
    else if(a.i===0)for(let i=1;i<5;i++){const u=tread(z.hide,i*.022);local(u[0],u[1]+i%2*4,1,()=>path('M0 0l3 -1',2.2,'','#836f55'))}
    else if(z.clues.length)layer(y,()=>local(x+23*dir,y-7,1,()=>path('M-10 4L-3 -4L6 -2L11 4M0 -1L4 -9',1.7)))
   }
  }
 }
 for(const e of custody(s)){
  const a=escortPose(e,t);if(!a)continue;
  const [x,y,d]=a.pt;
  onStreet(layer,e,x,y,()=>{
   const p=e.charge&&kin(s,e.uid);
   if(!p)return prisoner(x,y,d,t,true,'walk');
   const loved=s.worship.inquest?.crowd?.party.find(a=>a.role==='가족 면회');
   indoorWalk(x,y,d,1,t,true,()=>{
    dressResident(p,true,false);
    if(e.exit==null){line([-6,-19,5,-12,13,-13,7,-21],2.4);line([6,-15,10,-11],2.5,leaf48)}
    else if(loved)line([-6,-20,-12,-15,-18,-19],2.4);else handTalk(t)
   })
  });
  if(a.guard){
   // Follow the prisoner's actual turns through posterns, including the
   // southern arch above Saltwick's yard. A fixed x offset cuts the wall.
   const path=e.exit==null?e.path:e.back;
   const q=e.exit==null?(t-e.start)/(e.inside-e.start):(t-e.exit)/(e.end-e.exit);
   const [u,v,dir]=tread(path,q-37/Math.max(1,path.total));
   guard('bailiff'+e.id,u,v,dir,true,e.officer||(!e.escorted&&e.bailiff))
  }
 }
}
function custodyState(e,t){
 if(e.exit!=null)return e.transfer?'인계 중':e.uid!=null?'귀가 중':'성문으로 이동';
 if(t<e.inside)return t<e.start?'체포':'호송 중';
 if(e.judged!=null)return t>=e.release?'성문 개방 대기':e.transfer?'인계 대기':'석방 준비';
 return e.due*8-t<=4?'심리 중':'심리까지 '+Math.max(1,e.due-st.t)+'개월'
}
function justiceLife(key,t){
 if(key==='salt'){
  const p=s.people.find(p=>p.outwork?.kind==='salt'&&!p.mission&&!p.rescue),inStore=p&&packingSalt(p);
  return {key,p,inStore,group:[],line:p?p.name+' · '+['염전으로 가요.','소금 결정을 긁어모아요.','창고로 소금을 날라요.','자루에 담아 입구를 묶어요.'][p.phase]:curfew(t)?'창고 문을 닫았어요.':'소금 자루가 다음 출고를 기다려요.'}
 }
 const all=custody(s),e=all.find(a=>a.id===activeRoom()?.picked)||all.find(a=>a.charge&&a.exit==null)||all.find(a=>a.exit==null)||all[0];
 const state=e&&custodyState(e,t);
 return {key,e,state,group:[],line:e?e.name+' · '+state:s.theft?theftPose(s.theft,t).say:fortLevel(s)===1?'지하 창고 한쪽에 구금용 나무 칸이 있어요.':'간수가 빈 감방을 살펴요.'}
}
function gaolRows(life,t){
 const g=s.gaol,z=s.theft;
 let out='<h3>'+gaolName(s)+'　'+cellCount(s)+' / '+gaolBeds(s)+'명</h3>';
 if(current47(s))out+=trialLink47(s);
 if(z)out+=row(z.site+' · '+(z.loss?'절도':'수상한 인기척'),'현장　›','justice'+chosen)+row('단서',z.clues.join(' · ')||'확인 중');
 if(cellCount(s)>gaolBeds(s))out+='<small>자리가 모자라 경비실도 함께 써요.</small>';
 for(const e of custody(s)){
  out+=row((e===life.e?'◆ ':'')+esc(e.name),custodyState(e,t)+'　›','writ'+e.id);
  if(e===life.e){
   out+=row(e.a===chosen?'사건':villages[e.a]+' 출신',esc(e.crime));
   if(e.outcome)out+=row('판결',esc(e.outcome));
   else if(e.short)out+=row('배식','식량 부족');
   if(escortPose(e,t))out+=row('호송 경로','따라가기　›','justice'+chosen)
  }
 }
 if(!custody(s).length)out+=row('구금 명부','현재 비어 있음');
 out+=row('간수의 장부','배식 '+(g?.meals||0)+'회 · 남은 벌금 '+(g?.purse||0)+'닢');
 if(s.thefts?.length){
  out+='<h3>절도 사건</h3>';
  for(const h of s.thefts)out+=row(h.site+' · '+h.goods+' '+h.loss,'회수 '+h.found+' · '+h.outcome)+'<small>'+esc([h.name,...h.clues].filter(Boolean).join(' · ')||'단서 없음')+'</small>'
 }
 out+='<h3>구금과 재판 기록</h3>'+(g?.ledger.map(a=>row(date(a.t).split(' · ')[0],esc(a.text))).join('')||'<small>아직 접수된 사건이 없어요.</small>');
 return out+row('성 안','대청　›','roomhall')+row('다른 영지','일곱 영지 정무　›','affairs')
}
function justiceRoom(el,life,t){
 const salt=life.key==='salt',p=life.p;
 const html=salt?'<h3>솔트위크 소금 창고</h3>'+row('보관한 소금',stock(s,4)+'단위')+row('마을 식량',s.food+' / '+foodCapacity(s)+'　›','roombarn')+
  (p?row('염전 일꾼',esc(p.name)+'　›','bio'+p.id):row('작업','일꾼 없음'))+
  row('오늘의 작업',p?['염전으로 이동','소금 모으기','창고로 운반','포대에 담기'][p.phase]:'대기')+
  '<h3>염전에서 식탁까지</h3><p>염전에서 긁어모은 소금을 한 번에 두 단위씩 들여와요. 식량을 보존하고 남은 소금은 다른 영지에 팔아요.</p>'+row('마을 안','일터 목록　›','workplaces'):gaolRows(life,t);
 if(el.members!==html&&!(director.held.size&&el.members)){el.members=html;$('roomList').innerHTML=html}
 roomText($('roomLine'),life.line);
 sketch(el,()=>salt?saltRoom(t,life):gaolRoom(t,life))
}
// Two connected floors. One selected case follows the same door and staircase
// in both directions. The street takes over only at the time of departure.
function gaolTrip(e,t){
 const u=t-e.inside,d=e.due*8-t,cell=[319,202];
 if(u<3.4&&d>4)return [...stairTrip(u/3.4,58,116,189,319,98,202),1,true];
 if(e.judged==null&&d>4)return [...cell,-1,false];
 if(e.judged!=null&&t>=e.release-1.9&&!sealed(s)&&!s.occupation&&!s.rising&&!ruins.has(s)){
  const q=limit((t-e.release+1.9)/1.9,0,1);
  return e.release-e.judged>3?[...stairTrip(q,319,189,116,58,202,98),-1,true]:[tween(236,58,q),98,-1,true]
 }
 const q=e.judged!=null?1-limit((t-e.judged)/2.2,0,1):limit((4-d)/2.3,0,1);
 return [...stairTrip(q,319,189,116,236,202,98),q===1||e.judged!=null?1:-1,q>0&&q<1]
}
function gaolRoom(t,life,joined=false){
 const e=life.e,stone=fortLevel(s)>=3,arm=armsOf(chosen);
 const trip=e&&e.exit==null&&t>=e.inside?gaolTrip(e,t):null;
 const court=trip&&trip[1]===98&&trip[0]>210;
 const inside=trip&&trip[0]>248;
 const open=trip&&trip[1]>174&&trip[0]<300&&trip[0]>184;
 // Vault and masonry, or the timber watch room of a smaller manor.
 if(joined)path('M27 203V37H412V203ZM29 96H411V101H29Z',2,paper);
 else{
 path('M27 203V37L64 17H375L412 37V203ZM19 203H421M18 38H422L376 13H63Z',2,paper);
 path('M29 96H411V101H29ZM55 35L72 18L90 36L108 18L126 36M306 36L325 18L343 36L360 18L378 36',1.7,paper);
 }
 if(stone){
  path('M27 161Q54 81 134 118M197 139Q237 81 283 121Q351 75 412 153M197 148Q237 90 283 130Q349 84 412 163',1.8);
  for(let j=0;j<7;j++)for(const x of [28,390])local(x,105+j*14,1,()=>path(j%2?'M0 0H20V9':'M0 0H12V8',1.24,'','#8d806e'))
 }else path('M36 102V202H43V103L87 143L106 103M403 103V201H397V103L351 144L312 102M30 170H408',1.7);
 for(const x of (joined?[144,377]:[56,144,377]))local(x,90,1,()=>{
  path('M-13 0V-30L0 -45L13 -30V0ZM-16 0H16M0 -37V0M-13 -19H13',1.65,paper);
  path('M-9 -6L-3 -13M3 -10L8 -16',1.1)
 });
 local(219,38,.76,()=>hangingShield(0,0,arm,t));
 const writing=!(current47(s)?.stage===3&&!office(s,'scribe'));
 local(0,-103,1,()=>{delegate(299,0,t,court?'speak':'no',-1,'judge');if(writing)delegate(348,1,t,'write',-1,'recorder')});
 local(320,98,1,()=>{c.scale(1.23,1);trestle(0,0,0)});
 path('M304 78L313 72H340L336 78Z',1.4,paper);dot(325,76,2.1,verm);
 if(writing&&office(s,'recorder'))quill48(335,76,.84,t);
 roomCandle(280,77,t);staircase(116,98,189,202,12);
 path('M327 150V126Q340 111 354 126V150ZM322 150H359M331 124V150M339 120V150M348 123V150M327 137H354',1.65,paper);
 path('M308 201L323 193L356 192L367 188L389 195L392 201Z',1.3,'#e8dfcc');
 for(let j=0;j<10;j++)line([320+j*7,200,327+j*7,194-(j%4)],1.05,'#887453');
 path('M39 202V179H92V202M39 184H92M45 185L52 201M85 185L78 201M64 180V201',2,paper);
 roomCandle(52,178,t);coinBag(79,171,.85);
 local(91,132,1,()=>{
  c.rotate(.09*sin(t*3));
  path('M0 0a5 5 0 1 0 .01 0M0 10V25H5V22M2 10L9 22L13 19',1.85)
 });
 const x=114+27*sin(t*.94);
 keepGuard(x,202,cos(t*.94)>0?1:-1,t,arm,true,.91,"jail");
 const trial=e?.charge&&kin(s,e.uid);
 const family=trial&&trip&&!trip[3]&&trip[1]===202&&guest48(t)&&e.charge===current47(s)?.id;
 if(joined&&!family)visitInk47(t);
 if(trip)tagFace({docket:e,person:kin(s,e.uid)},family?tween(trip[0],284,smooth(guest48(t).a.arrive,guest48(t).a.arrive+1.8,t)):trip[0],trip[1]);
 if(trial&&trip)gaolInk48(e,trip,t,court,.92);
 else if(trip)prisoner(trip[0],trip[1],trip[2],t,trip[3],court?'speak':'wait',.92);
 if(stone)path('M247 202V153Q265 128 283 153V202M243 202V151Q265 119 287 151V202',2);
 else path('M242 202V143H288V202M239 151H291M250 144L241 153M278 144L288 154',2.4,'','#644831');
 local(247,202,1,()=>{
  c.scale(open?.14:1,1);
  path('M0 -47H36M0 -28H36M0 -7H36M6 -47V0M14 -47V0M22 -47V0M30 -47V0',1.9);
  path('M28 -32H36V-22H28Z',1.4,ink)
 });
 if(inside&&!e.short)path('M288 195H305L301 201H292ZM291 195Q296 186 302 195',1.5,paper);
 if(inside&&curfew(t)&&!trip[3])line([318,169,324,166],1.4)
}
function saltRoom(t,life){
 path('M27 202V77L106 16H333L412 77V202ZM19 202H423',2.1,paper);
 shadeRoof('M16 78L104 12H336L424 78H399L327 25H112L40 78Z',16,12,425,78);
 path('M32 78H408V84H32ZM103 84V30M331 84V30M152 77L220 25L286 77M220 25V78M42 85V201M398 85V201M42 121L82 84M358 84L398 121',1.9,paper);
 path('M190 136V94H251V136ZM183 136H258M220 95V136M192 122H249M210 118L228 118L223 123H212ZM218 117V99L211 114H217M221 102L229 115H221Z',1.5);
 for(const x of [78,341])path('M'+(x-29)+' 198v-68h60v68m-60 -62h59m-54 1l49 58m1 -58l-49 58',1.7,paper);
 for(const x of [65,94,329,357])local(x,129,.98,saltBarrel);
 const stage=workshopStage54(s,'salt');roomAccent54(4,stage);
 if(stage>=2)path('M45 98H162V125H45ZM52 101L71 122M82 101L101 122M112 101L131 122',1.7);
 if(stage>=3)path('M292 89H385V117H292ZM296 95H381M296 102H381M296 109H381',1.7);
 const goods=stock(s,4);
 for(let j=0;j<Math.min(9,Math.ceil(goods/2));j++){
  const x=267+31*(j%4)+(j>3?13:0),y=200-31*Math.floor(j/4);
  local(x,y,1,()=>{path('M-10 0Q-20 -11 -5 -27L-8 -34L7 -33L4 -27Q20 -11 11 0ZM-6 -27H5',1.8,paper);path('M-7 -8L0 -17L7 -8ZM-4 -8L0 -13',1.3)})
 }
 local(82,200,1.5,saltBarrel);local(119,200,1.26,saltBarrel);
 if(life.inStore){
  const a=t-life.p.outwork.unload,q=limit(a/.93,0,1);
  indoorWalk(147+54*q,201,1,1.29,t,q<1,()=>{
   tagFace({person:life.p});dressResident(life.p,true,false);
   line([0,-17,12,-12,20,-18+4*sin(t*10)],2);
   if(a<1.4)coinBag(17,-12,1.22);
   else path('M7 -18L20 -12L25 -15',2)
  });
  if(a>1&&a<1.9)for(let j=0;j<6;j++)dot(228+sin(j*11)*4,169+(t*33+j*3)%17,1)
 }
 path('M211 201Q205 189 219 179L217 174H239L236 180Q251 195 243 201ZM219 179H236',1.8,paper);
 for(let j=0;j<13;j++)dot(155+j*7,199-j%3,1.06)
}
