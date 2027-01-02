// All figures are residents. The animation samples the distance they travelled.
function drawFlight(p,t){
 const f=p.flight,child=ageOf(p)<13,elder=ageOf(p)>=60,dir=p.dir||1;
 const running=!f.hiding&&f.steps>0;
 if(limitedWork(p)&&!f.hiding)return survivorInk(p,p.x,p.y,t,running,dir);
 const a=(f.steps+acc*100)*(child?.205:.154)+p.id*2;
 const step=running?sin(a):0;
 local(p.x,p.y,child?.74:1,()=>{
  c.scale(dir,1);
  if(f.hiding){
   line([-6,-6,-14,0,-7,0,5,-7,13,-8,12,0,16,0],2.2);
   c.translate(0,7);c.rotate(.43+.05*sin(t*5));
   dressResident(p,true);line([6,-22,14,-20,10,-32,5,-36],2.2);
   return
  }
  for(const side of [-1,1]){
   const lift=running?Math.max(0,side*cos(a))*6:0;
   const x=side*(4+step*7)-2;
   line([side*3,-10,side*3+3+step*side*3,-6-lift*.64,x,-lift,x+3,-lift],2.3)
  }
  c.translate(0,-Math.abs(step)*2.5);c.rotate((elder?.27:.17)+step*.04);
  dressResident(p,true);
  if(!child&&p.id%3!==0){
   local(-12,-19+step,1,()=>{
    c.rotate(-.27);
    path('M-3 -6L-6 -12L0 -10L5 -13L3 -6Q14 3 5 8Q-9 12 -10 4Q-11 -2 -3 -6Z',1.8,paper);
    line([-4,-6,4,-6],2);line([-5,3,-4,6,0,6],1.2)
   });
   line([-14,-25,0,-20,7,-14,11,-18,3,-22],2)
  }else{
   line([-6,-21,-12-step*4,-14,-17-step*4,-18],2);
   line([6,-21,10+step*5,-14,16+step*4,-21],2)
  }
  if(elder)line([11,-23,14+step*4,Math.max(-3,-2*step)],2)
 })
}
// Each leaf runs along the chord between the two physical jambs. A gate
// seen end-on shows its thickness, never an invented diagonal projection.
function posternLeaf(g,k,stone){
 if(k<.025)return;
 const half=g.span/2,h=stone?30:22,vertical=Math.abs(g.ax)<.42;
 const pt=(u,v)=>[u*g.ax,u*g.ay-v];
 for(const sign of [-1,1]){
  const edge=half*sign,tip=edge*(1-k);
  if(vertical){
   const a=pt(edge,10),b=pt(tip,10);
   const side=(p,n)=>[p[0]+n,p[1]];
   path('M'+side(a,-6)+'L'+side(a,6)+'L'+side(b,6)+'L'+side(b,-6)+'Z',1.9,'#e7d5b5');
   for(const r of [-3,2])line([...side(a,r),...side(b,r)],1.2);
   for(const u of [.12,.86]){
    const p=pt(tween(edge,tip,u),10);
    line([...side(p,-6),...side(p,6)],2.3)
   }
  }else{
   const n=Math.max(1,Math.ceil(k*6));
   for(let j=0;j<n;j++){
    const u=tween(edge,tip,j/n),v=tween(edge,tip,(j+1)/n);
    path('M'+pt(u,0)+'L'+pt(u,h)+'L'+pt(v,h)+'L'+pt(v,0)+'Z',1.4,'#eee3cf')
   }
   line([...pt(edge,3),...pt(tip,h-3)],1.8);
   for(const y of [4,h-4])line([...pt(edge,y),...pt(tip,y)],1.9)
  }
 }
 if(k>.96){
  if(vertical)line([-7,-10,7,-10],3.3);else line([...pt(-15,h/2),...pt(15,h/2)],4);
  dot(0,vertical?-10:-h/2,3,paper);dot(0,vertical?-10:-h/2,1.6)
 }
}
function gateClosure(g,actors,alarm,main,inner,t){
 let k=1;
 for(const a of actors){
  const p=a.key;
  if(!p||p.attack||p.special==='rebel')continue;
  if(alarm&&!alarm.clear&&t>=alarm.closed-1){
   if(p.pt&&p.phase!=='sortie'&&!p.road)continue;
   if(p.pt&&p.phase!=='sortie'&&Math.abs((p.pt[0]-g.x)*g.ay-(p.pt[1]-g.y)*g.ax)>14)continue;
   if(p.flight?.hiding||p.flight?.inside)continue;
   if(main&&!inner&&!p.call&&!p.flight&&!p.pt&&!a.stretcher)continue
  }
  const dx=(a.xShown??a.x)-g.x,dy=(a.yShown??a.y)-g.y,side=Math.abs(dx*g.ax+dy*g.ay),depth=Math.abs(dx*g.ay-dy*g.ax);
  if(side>=g.span*.5+18)continue;
  const reach=a.stretcher?54:Math.max(21,Math.abs(g.ay)*Math.max(a.left,a.right)+8);
  const f=Math.max(smooth(reach,reach+45,depth),smooth(g.span*.5-6,g.span*.5+18,side));
  k=Math.min(k,f)
 }
 return k
}
function posternAt(g,k,stone){
 local(g.x,g.y,1,()=>posternLeaf(g,k,stone))
}
function movingDoors(d,layer,visible,t){
 if(!(s.b.wall||s.b.fence))return;
 const shape=rampartShape(d),war=conflict(d.i)?.war;
 const main=shape.gates[d.walls.length-1],inner=d.inner&&shape.gates.at(-1);
 const entries=shape.doors.concat(s.gap?[]:[main],inner&&!(war?.b===s.i&&war.inner?.opened)?[inner]:[]);
 for(const g of entries){
  if(!visible(g.x,g.y,100,114))continue;
  if(d.standing&&g===main&&(
   !d.standing.some(e=>dist(e,d.walls[0][0])<1)||!d.standing.some(e=>dist(e.slice(2),d.walls.at(-1).at(-1))<1)))continue;
  const k=gateClosure(g,layer.actors,s.alarm,g===main,g===inner,t);
  layer(g.y-.1,()=>posternAt(g,k,s.b.wall))
 }
}
function refugeArt(d,layer,visible){
 const t=clock()+acc,a=s.alarm;
 if(!a)return;
 const age=t-(a.clear||a.at);

 if(!a.clear&&age<7&&visible(...d.shrine,90,150)){
  layer(d.shrine[1]+6,()=>local(...offset(d.shrine,0,-16-Math.ceil(chapelRoof52(s))),.83,()=>{
   c.rotate(.46*sin(t*7));path('M-11 4Q-6 0 -7 -6Q-5 -17 1 -16Q8 -16 8 -6Q8 0 13 4Z',1.8,paper);
   dot(2,7,2.5,verm);
   for(const i of [-1,1])for(const j of [-1,1])line([i*16,-5+4*j,i*(21+3*sin(t*7)),-5+8*j],2,verm)
  }))
 }
 for(const p of s.people){
  if(!p.call&&(!p.flight||p.flight.inside))continue;
  const q=townPose(d,interpolate(p));
  walkOnStreet(layer,q,()=>q.call?guardFigure(q,q.phase===1,q.dir||1,t*11):dutyMotion(q,t))
 }
}
function refugeRoom(key,t){
 const list=refugeGuests(s,key);
 if(!list.length)return;
 const hall=key==='hall',cols=hall?Math.max(6,Math.ceil(list.length/2)):Math.max(6,Math.ceil(list.length/4));
 const rows=Math.ceil(list.length/cols);
 const width=hall?(cols>12?345:245):125;
 const scale=hall?Math.min(.58,14/cols*.52):Math.min(.64,4/cols);
 for(const [j,p] of list.entries()){
  const y=(hall?119:207)-(rows-1-Math.floor(j/cols))*25;
  const x=(hall?395-width:94)+(j%cols)*width/(cols-1);
  const q=smooth(0,.55,t-p.flight.enter);
  if(j%cols===0&&y<(hall?119:207))line([x-10,y+1,x+width+8,y+1],1.4);
  local(x,y,1,()=>{
   c.globalAlpha*=q;
   if(s.occupation||s.alarm?.inner&&!s.alarm.clear){
    const raised=s.occupation&&(hall?s.occupation.lord?.contact<=t:s.alarm?.chapel&&t>s.alarm.chapel+(j%4)*.13);
    frightened(p,t,scale,raised);return
   }
   const eat=s.food>0&&((t+p.id)%7<1.7);
   atSupper({p,act:eat?'eat':'rest'},t,0,0,scale,j%2?-1:1,false)
  })
 }
}
function evacuee(v){
 return v.people.filter(p=>p.flight&&!p.flight.inside)
  .sort((a,b)=>Number(!!a.flight.hiding)-Number(!!b.flight.hiding)||b.path.length-a.path.length)[0]
}
function observeFlight(){
 const p=evacuee(s);stopDirector();mapWatch=covertWatch=null;
 // A second tap opens the refuge even if a straggler has to stay in cover.
 if(p&&(focus<0||!refugeGuests(s,'hall').length&&!refugeGuests(s,'chapel').length)){watch(p.id);zoom=2.54;follow();render();return}
 const k=refugeGuests(s,'hall').length?'hall':'chapel';
 return openPane('room',k)
}
function warRefugeRows(key){
 const list=refugeGuests(s,key);
 return list.length?'<h3>전시 피난처 · '+list.length+'명</h3><small>적군이 물러나면 차례로 집과 일터로 돌아가요.</small><details><summary>대피한 주민 보기</summary>'+list.map(p=>row(esc(p.name),ageOf(p)+'세　›','bio'+p.id)).join('')+'</details>':''
}
function alarmPanel(){
 const a=s.alarm||s.lastSiege;if(!a)return '';
 const h=refugeGuests(s,'hall').length,c=refugeGuests(s,'chapel').length;
 const running=s.people.filter(p=>p.flight&&!p.flight.inside).length;
 let text='<h3>'+(a.clear?'지난 전투와 식량':'주민 피난과 식량')+'</h3>';
 if(!a.clear){
  text+=row('성 안 '+h+'명','예배당 '+c+'명')+row('이동·엄폐 '+running+'명','피난 따라가기　›','evacuate');
  text+=warLedger(a)+'<small>'+(a.full?'성 안에서 비축분으로 버텨요. ':'안전한 뒷길로만 일하러 나가요. ')+'보급 수레 '+a.blocked+'대가 성 밖에서 기다려요.</small>'
 }
 return text+wardPanel(a)+row('경보 당시 식량 '+a.stock,(a.clear?'전투 직후 ':'남은 식량 ')+(a.clear?(a.left??s.lastSiege?.left??s.food):s.food))+row('배급 '+a.issued,'부족 '+a.short)
}
function flightSummary(){
 const a=s.alarm;
 if(s.occupation)return occupationShot(s,clock()+acc).say;
 if(a.inner&&!a.clear)return '성 안 전투 · 두 번째 피난 '+a.moves+'명 · 식량 '+s.food;
 if(a.clear)return '전투가 끝나 주민들이 차례로 돌아가요.';
 const safe=s.people.filter(p=>p.flight?.inside).length;
 const all=s.people.filter(p=>p.flight).length;
 const alert=s.food===0?'식량 고갈':s.food<count(s)?'식량 부족 '+s.food:'식량 '+s.food;
 return (a.breach?'방어선 붕괴':s.t<a.closed?'비상종':a.full?'완전 포위':'부분 포위')+' · 대피 '+safe+'/'+all+'명 · '+alert
}
