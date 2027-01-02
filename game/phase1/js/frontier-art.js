// Each person has a delayed footfall on the saved route. A halted party
// spreads out on the last few steps instead of stacking in a doorway.
function caravanPoint(e,j,t){
 const path=e.road,dt=Math.max(.1,(e.walkEnd??e.until)-e.start-1.58);
 const p=limit((t-e.start-j*.38)/dt,0,1);
 const [x,y,dir]=tread(path,p);
 const spread=1-smooth(0,.12,p)+smooth(.88,1,p);
 return [x+dir*(1-j)*33*spread,y+(j%2?6:-6),dir,p>0&&p<1]
}
function rebelArt(u,t,a){
 indoorWalk(0,0,u.face,1,t+u.j,u.walking,()=>{
  disguise50(u);
  const jab=a>=0&&a<.72?sin(Math.PI*a/.72):0;
  local(6+9*jab,-18,1,()=>{
   c.rotate(.44+jab*1.05+.09*sin(t*6+u.j));
   line([0,17,0,-23],2.4);
   line([-5,-30,-4,-21,4,-21,5,-30],1.7);line([0,-22,0,-30],1.5)
  });
  line([0,-21,10+8*jab,-16],2.4)
 })
}
function writ(x,y,k){
 local(x,y,k,()=>{
  path('M-10 -6H10V6H-10Z',1.65,paper);line([-9,-5,0,1,9,-5],1.4);dot(0,1,2.7,verm)
 })
}
function escortArt(e,j,n,t,dir,moving,army,plead=false){
 const arm=e.arm;
 if(!army&&!j){
  indoorWalk(0,0,dir,1,t,moving,()=>{
   if(plead)c.rotate(.19+.14*sin(t*2));
   if(e.home!=null)exileSign(arm,t);
   else if(liveRuler?.place==='parade')showRuler('parade',()=>lordFigure(arm,t,true));
   else civilian(arm,1)
  });
  
 }else if(!army&&j<=e.kin){
  indoorWalk(0,0,dir,j===3&&e.heir?.age<14?.72:.96,t+j,moving,()=>{
   const relative=enlisted(e.family?.[j-1]);if(relative)dressResident(relative,true,false);else civilian(arm,j);path('M-6 -24Q-20 -31 -17 -12Q-15 -7 -7 -11Z',1.75,paper);
   line([-12,-23,-7,-16,6,-22],1.9);line([-15,-24,-13,-29,-9,-24],1.7)
  })
  }else {
  const soldier=enlisted(army?e.army?.[j]:(e.parade?e.guards:e.escort)?.[j-e.kin-1]);
  if(soldier)dutyFigure50(soldier,t,moving,dir);else fieldSoldier(arm,true,t,j,moving,false,dir>0,false,false,j===0);
  if(army&&!j)standard(arm,-dir*11,-14,.94,t,true)}
}
function frontierArt(d,layer,visible){
 const t=clock()+acc,g=s.marchland,r=s.returnParade;
 let walker=0;
 function put([x,y],fn,depth=0){
  if(!depth)return onStreet(layer,"border"+walker++,x,y,()=>local(x,y,1,fn));
  if(visible(x,y,94,112))layer(y+depth,()=>local(x,y,1,fn))
 }
 if(g){
  put(front(d,-27,55),()=>standard(g.arm,0,0,1.48,t,true),57);
  if(!s.rising&&!s.occupation&&!conflict(s.i)?.war?.line){
   for(let j=0;j<g.post;j++){
    const pace=(t-g.at)*.24+Math.PI*2*j/g.post;
    const [x,y,dir]=tread(g.patrol,.5-.45*cos(pace)),face=dir*(sin(pace)>0?1:-1);
    put([x,y+j*7],()=>{
     tagFace({person:enlisted(g.posts[j]),role:"주둔군",action:"border"+s.i,military:true,i:g.seat,act:"순찰 중",serial:j+1});
     if(!j)standard(g.arm,-face*12,-16,.82,t,true);
     if(watchLamp(t))local(0,0,1,()=>{
      dutyFigure50(enlisted(g.posts[j]),t,Math.abs(sin(pace))>.08,face,true)
     });
     else dutyFigure50(enlisted(g.posts[j]),t,Math.abs(sin(pace))>.08,face)
    })
   }
  }
 }
 if(s.rising)onMapArmy(d,s.rising,layer,visible);
 if(r&&t>=r.t&&t<r.end){
  const e={...r,parade:true,road:r.path,start:r.t,until:r.end},n=1+(r.kin??0)+(r.guards?.length??0);
  for(let j=0;j<n;j++){
   const [x,y,dir,move]=caravanPoint(e,j,t);
   put([x,y],()=>{tagFace({...roleParty(s,{e},j),act:"귀환 중",serial:j+1});escortArt(e,j,n,t,dir,move,false);if(!j)standard(e.arm,-dir*12,-18,.93,t,true)})
  }
 }
 for(const town of world.v){
  const e=town.marchland?.exile;
  if(!e||e.here!==chosen||!e.road||['journey','fight','returning','wait'].includes(e.stage))continue;
  if(leader(chosen).seat===chosen&&leader(chosen).id===e.id&&leader(chosen).house===e.house)continue;
  const hearing=['hearing','denied'].includes(e.stage),army=e.stage==='muster';
  if(e.stage==='shelter'&&t>=e.until)continue;
  if(e.stage==='camp'&&t>=e.until)put(e.road.nodes.at(-1),()=>inkTent(0,0,1),-10);
  const n=army?e.troops:e.kin+e.guards+1;
  for(let j=0;j<n;j++){
   const [x,y,dir,move]=caravanPoint(e,j,t);
   put([x,y],()=>{tagFace({...roleParty(town,{e},j),serial:j+1,act:hearing?"망명 교섭 중":army?"탈환 준비 중":"피신 중"});escortArt(e,j,n,t,dir,move,army,hearing)})
  }
  if(hearing&&enlisted(e.reception)){
   const [x,y,dir]=caravanPoint(e,1,t);
   put([x+dir*56,y+7],()=>{
    tagFace({person:enlisted(e.reception),role:"교섭 담당",act:"망명 교섭 중"});indoorWalk(0,0,-dir,1,t,false,()=>civilian(armsOf(chosen),1));
    const off=e.stage==='denied'?4:14+5*sin(t*3);
    line([-dir*4,-21,-dir*off,-17],2);writ(-dir*off,-18,.83)
   })
  }
 }
}
function pleaAt(v){const z=conflict(v.i)?.war;return z?.b===v.i?z.appeal:null}
function travelParty(v){
 const h=pleaAt(v),e=v.marchland?.exile;
 if(h?.stage==="cargo"&&!enlisted(h.carrier))return;
 if(h?.trip&&h.stage!=="march"&&h.stage!=="cargo"&&!enlisted(h.messenger))return;
 if(h?.stage==='cargo')return {trip:h.trip,cargo:h};
 if(h?.trip)return {support:h,roster:h.stage==='march'?h.roster:null,enemy:h.enemy,trip:h.trip,arm:armsOf(h.trip.a),letter:h.stage!=='march',n:h.stage==='march'?h.roster.length:1};
 if(e?.trip&&['journey','returning'].includes(e.stage))return {trip:e.trip,arm:e.arm,e,n:e.stage==='journey'?1+e.kin+e.guards:e.troops}
}
function roadMark(trip,t,j=0){
 const path=itinerary({trip});
 const elapsed=t-trip.at-(trip.ambush?limit(t-trip.ambush,0,3):0);
 const f=limit(elapsed/(trip.end-trip.at-(trip.ambush?3:0)),0,1);
 const p=path.total*f-34*j;
 return [...path.at(p),Math.sign(path.at(p+10)[0]-path.at(p-10)[0])||1]
}
function frontierAtlas(t){
 for(const v of world.v){
  const g=v.marchland;
  if(g)standard(g.arm,towns[v.i][0]-47,towns[v.i][1]-22,1.33,t,true);
  const a=travelParty(v);if(!a)continue;
  if(a.cargo){courierArt(a,t);continue}
  const {trip,arm,n,e}=a;
  const age=t-trip.ambush,ambush=age>=0&&age<3;
  if(ambush&&enlisted(a.support?.ambusher)){
   const [x,y,dir]=roadMark(trip,t);
   local(x+dir*(36+41*(1-smooth(0,.6,age))),y+6,1.15,()=>{
    tagFace({person:enlisted(a.support.ambusher),role:"매복조",act:"원군 저지 중",military:true});dutyFigure50(enlisted(a.support.ambusher),t,age<.6,-dir,false,age>=.6?age%.86:5);
    if(age>.6)wardClash({face:-dir,struck:t-age%.7},t)
   })
  }
  for(let j=n-1;j>=0;j--){
   if(age>=3&&j)continue;
   const [x,y,dir]=roadMark(trip,t,j);
   local(x,y+j%2*7*openLane(x,y),1.14,()=>{
    tagFace({...roleParty(v,a,j),serial:j+1});
    if(e)escortArt(e,j,n,t,dir,t<trip.end,e.stage==='returning');
    else{
     const member=roleParty(v,a,j).person;
     if(member&&!a.letter)dutyFigure50(member,t,!ambush&&t<trip.end,dir,false,ambush?(age+.5)%.9:5);
     else fieldSoldier(arm,false,t,j,!ambush&&t<trip.end,ambush,dir<0,false,a.letter,true,ambush?(age+.5)%.9:undefined);
     if(a.letter)writ(12*dir,-42,1.1);
     else if(!j)standard(arm,-dir*11,-12,1,t,true)
    }
   })
  }
 }
}
function borderLine(v){
 const g=v.marchland,e=g?.exile,h=pleaAt(v),z=v.rising;
 if(z){
  const n=role=>z.line.units.filter(u=>u.special===role&&u.hp).length;
  if(z.sect46)return '종교 내전 · 교파군 '+n('rebel')+'명 · 영주군 '+n('loyal')+'명';
  if(z.civil)return '내전 · 추대파 '+n('rebel')+'명 · 영주파 '+n('loyal')+'명';
  return (z.restore?'고향 탈환전 · 탈환군 '+n('return')+'명':'주민 봉기')+' · 봉기군 '+n('rebel')+'명 · 주둔군 '+n('post')+'명'
 }
 if(v.returnParade)return SIM.nm(leader(v.i))+' · 성으로 들어가 통치를 시작해요.';
 if(h?.joined&&conflict(v.i)?.war?.line?.units.some(u=>u.special==='relief'&&u.hp&&clock()-u.swing<2.6))
  return villages[h.host]+' 구원군이 '+villages[h.enemy]+' 공격군과 맞붙었어요.';
 if(h)return villages[v.i]+' · '+h.reason;
 if(v.occupation)return occupationShot(v,clock()+acc).say;
 if(!e)return g?villages[g.seat]+' 주둔군 '+g.post+'명 · 주민 불만 '+g.anger+'/100':v.lastRising?(v.lastRising.won?'주둔군이 물러났어요.':'주둔군이 봉기를 진압했어요.'):v.lastAppeal?.reason||'';
 const host=villages[e.candidate?.i];
 return ({
  wait:g.news,leave:e.title+' 일가와 호위병이 '+host+' 방면으로 떠나요.',
  journey:villages[e.trip?.a]+' → '+host+' · 가족 '+e.kin+'명과 호위병 '+e.guards+'명이 동행해요.',
  arrive:host+' 성에 도착해 보호를 청하러 가요.',hearing:host+' 평의회가 망명 요청을 심의해요.',
  denied:g.news,shelter:clock()>=e.until?host+'에 머무는 사이 고향은 '+villages[g.seat]+' 주둔군이 지켜요.':host+'에서 망명을 받아들였어요. 탈환 기회를 기다려요.',
  camp:'변방에 야영하며 지지자를 모아요.',muster:host+'에서 탈환군 '+e.troops+'명이 출정해요.',
  returning:e.title+' 가문이 고향 '+villages[v.i]+' 탈환에 나섰어요.'
 })[e.stage]||g.news
}
function trackBorder(i,uid){
 stopDirector();covertWatch=null;setView(false,i,false);
 mapWatch={border:i,b:i,uid};panWar(true);hud();render()
}
function followBorder(shot,immediate){
 const v=V(shot.border),e=v.marchland?.exile,z=v.rising,t=clock()+acc,r=v.returnParade,h=pleaAt(v);
 const g=v.marchland,j=g?.posts.findIndex(r=>r.uid===shot.uid)??-1;
 const party=!z&&j<0&&travelParty(v);
 if(shot.uid&&!z&&conflict(v.i)?.war?.line?.units.some(u=>u.uid===shot.uid&&u.hp))return watchAction(conflict(v.i).war,null,shot.uid);
 director.last=performance.now();
 let i=v.i,k=2.65,p=estates[i].gate;
 if(z){
  const units=z.line.units.filter(u=>u.hp);
  const clash=units.filter(u=>t-u.swing<2.3||t-u.struck<2.3),target=clash.length?clash:units;
  if(target.length)p=[0,1].map(j=>target.reduce((n,u)=>n+u.pt[j],0)/target.length);
  k=clash.length?2.7:1.85;
  const u=units.find(u=>u.uid===shot.uid);if(u){p=u.pt;k=2.65}
 }else if(j>=0)p=tread(g.patrol,.5-.45*cos((t-g.at)*.24+Math.PI*2*j/g.post));
 else if(r)p=tread(r.path,(t-r.t)/(r.end-r.t));
 else if(v.occupation)p=occupationShot(v,t).pt;
 else if(h?.drop&&t-h.lift<6){p=h.drop;k=2.8}
 else if(h?.joined){
  const u=conflict(i)?.war?.line?.units.find(x=>x.special==='relief'&&x.hp&&(!shot.uid||shot.uid===x.uid));
  if(u){p=u.pt;k=2.75}else if(conflict(i)?.war?.line){mapWatch={war:h.war,b:i};return panWar(true)}
 }else if(e?.stage==='shelter'&&t>=e.until){p=tread(v.marchland.patrol,.5)}
 else if(e?.road&&!party){
  i=e.here;p=caravanPoint(e,1,t);k=2.84
 }else if(v.marchland)p=tread(v.marchland.patrol,.5);
 if(!!view!==!!party||chosen!==i){setView(!!party,i,false,true);mapWatch=shot;immediate=true}
 if(party)return;
 const q=immediate?1:.18;
 cx=tween(cx,p[0],q);cy=tween(cy,p[1]-38,q);zoom=tween(zoom,k,q);bound();
 if(!v.marchland&&!r&&!z&&!h&&!v.occupation)mapWatch=null
}
function frontierPanel(){
 let out='';
 const note=a=>'<small>'+esc(a)+'</small>';
 const vote=(i,b)=>note(voteText(i,b));
 for(const v of world.v){
  const i=v.i,g=v.marchland,e=g?.exile,h=pleaAt(v)||v.lastAppeal,r=v.lastRising;
  if(!g&&!h&&!r)continue;
  out+='<h3>'+villages[i]+' · '+esc(SIM.nm(leader(i)))+'</h3>';
  if(v.rising||g||pleaAt(v)||v.returnParade)out+=wide('border'+i,'따라보기 · '+(v.rising?v.rising.civil?'내전':v.rising.restore?'탈환전':'봉기':v.returnParade?'귀환':pleaAt(v)?'구원 교섭':e?'망명 가문':'주둔군'),'dark')+note(borderLine(v));
  if(g){
   out+=row(villages[g.seat]+' 주둔군',g.post+'명 · 주민 불만 '+g.anger+'/100');
   if(g.paid!=null)out+=note((g.paid?'군량 지급':'보급 부족')+(g.backer>=0?' · '+villages[g.backer]+' 내통 세력의 선동':''));
   if(e)out+=row(esc(e.title),'가족 '+e.kin+'명 · 호위병 '+e.guards+'명')
  }
  for(const a of e?.tries||r?.tries||[]){
   out+=row(villages[a.i]+' 망명',a.yes?'수락':'거절')+note(a.reason)+vote(a.i,a.ballot)+(a.spy?note(a.spy):'')
  }
  if(r)out+=row(r.restore?'최근 탈환전':'최근 주민 봉기',r.won?r.restore?'고향 탈환':'독립':'진압')+note('참여 주민 '+r.locals+'명 · 전후 통치자 '+r.leader);
  if(h){
   out+=row('구원 요청',h.ballot.yes+'/9석 · 금화 '+h.offer+'닢')+vote(i,h.ballot)+(h.spy?note(h.spy):'');
   for(const a of h.answers)out+=row(villages[a.i]+' · '+a.offer+'닢',a.result)+note(a.detail)+vote(a.i,a.ballot)+(a.spy?note(a.spy):'');
   out+=note(h.payment||h.reason)
  }
 }
 if(!out)out='<p>아직 구원 요청이나 점령 소식이 없어요. 성문을 걸어 잠근 수비군이 불리해지면 동맹에 도움을 청해요.</p>';
 const log=world.politics.history.filter(x=>['내통','구원 교섭','전후 약속','주둔','망명','주민 봉기','탈환전'].includes(x.kind));
 return wide('intervention','군사 지원과 보복전')+out+wide('affairs','일곱 영지 정무')+(log.length?'<h3>최근 소식</h3>'+journalRows(log.slice(0,16)):'')
}
