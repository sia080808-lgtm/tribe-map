// Everything on the cross section shares one canvas coordinate system, including hit targets.
function sectionHTML(key,plate){
 if(!['hall','gaol','chapel'].includes(key))return plate;
 const church=key==='chapel';
 return '<div class="section41"><div id="pan41">'+plate+'</div><div class="nav41">'+(church?'<b id="stage41"></b>':'<button data-do="upHall">성 안</button><button data-do="downGaol">지하</button>')+'<small id="hint41"></small></div></div>'
}
const wing41=[0,0,32,56,82,108],rise41=[0,0,12,24,64,121];
function court41(area,el){
 return Math.max(0,(222+rise41[el.layout41])*el.clientHeight/(el.height/2)-area.clientHeight)
}
function fit41(el,level,church,compact=false){
 const area=$('pan41'),x=church?0:wing41[level],y=church?0:rise41[level],w=church?440+churchSpan[level]+leftTower52(level):440+x*2,h=church?236+churchRise[level]:compact?303:390+y;
 if(el.layout41!==level||el.height!==2*h){
  el.width=2*w;el.height=2*h;el.style.width=w/4.4+'%';el.layout41=level;
  if(church){
   el.style.maxWidth='calc((var(--leafH) - 11.5em) * '+w/h+')';
   el.style.margin='0 auto'
  }
  area.scrollLeft=church?0:(area.scrollWidth-area.clientWidth)/2;
  if(el.dataset.key==='gaol')area.scrollTop=area.scrollHeight;
  else area.scrollTop=church?0:court41(area,el);
  if(church)$('stage41').textContent=churchNames[level]+' · '+level+'단계';
  $('hint41').textContent=church?(area.scrollWidth>area.clientWidth+1?'좌우로 끌어보기':parishStyle51(s)):(level>1?'상하좌우로 끌어보기':'위아래로 끌어보기');
  area.onwheel=e=>{e.preventDefault();move41(e.shiftKey?e.deltaY:e.deltaX,e.shiftKey?0:e.deltaY)};
  area.onpointerdown=e=>{
   if(!e.isPrimary)return;
   const ox=e.clientX,oy=e.clientY,sx=area.scrollLeft,sy=area.scrollTop;
   el.setPointerCapture(e.pointerId);
   el.onpointermove=q=>{
    if(q.pointerId!==e.pointerId)return;
    const dx=ox-q.clientX,dy=oy-q.clientY;
    if(Math.hypot(dx,dy)>6){el.moved41=true;move41((rot?dy:dx)+sx-area.scrollLeft,(rot?-dx:dy)+sy-area.scrollTop)}
   };
   el.moved41=false;
   el.onlostpointercapture=()=>{el.onpointermove=null}
  }
 }
 if(!church)mark41(el.dataset.key);
 return [x,y]
}
function mark41(key){
 const area=$('pan41');if(!area||area.dataset.floor===key)return;
 area.dataset.floor=key;
 for(const b of document.querySelectorAll('.nav41 button'))b.classList.toggle('marked',b.dataset.do===(key==='hall'?'upHall':'downGaol'))
}
function move41(dx,dy,force){
 const area=$('pan41'),el=activeRoom();
 if(!area||!el)return;
 area.scrollLeft+=dx;area.scrollTop+=dy;
 if(el.dataset.key==='chapel')return;
 const end=area.scrollHeight-area.clientHeight;
 const dest=force||(end>1?(area.scrollTop>end*.52?'gaol':'hall'):el.dataset.key);
 if(dest===el.dataset.key)return;
 el.dataset.key=dest;el.members=null;
 $('pane').scrollTop=0;$('roomList').parentElement.scrollTop=0;
 refreshRoom(el,true)
}
function wholeKeep(el,t){
 const level=fortLevel(s),life=roomLife('hall',t),jail=justiceLife('gaol',t);
 const compact=level===1&&!current47(s)&&!jail.e?.charge;
 const [x,y]=fit41(el,level,false,compact);
 const below=el.dataset.key==='gaol';
 if(below){
  const html=gaolRows(jail,t);
  if(el.members!==html){el.members=html;$('roomList').innerHTML=html}
 }else updateRoomList(el,life,t);
 roomText($('roomLine'),below?jail.line:refugeGuests(s,'hall').length?'주민들이 성 안으로 대피했어요.':life.line);
 sketch(el,()=>local(x,y,1,()=>{
  if(level>1)castleWings(level,t);
  keepInterior(t,life);
  if(compact){
   local(0,108,1,()=>lowCellar53(t,jail.e));
   path('M30 286H411',2);sectionBase54(chosen,1,44,399,286,true)
  }else{
   local(0,173,1,()=>gaolRoom(t,jail,true));
   sectionBase54(chosen,level,31,410,210,false);
   path('M58 212H109',5,'',paper);staircase(55,271,108,210,8);
   path('M17 375H423',2)
  }
  if(level>=3)for(const X of [27,411])for(let n=0;n<4;n++)line([X,217+n*14,X+(X===27?10:-10),217+n*14],1.3)
 }))
}
function castleWings(level,t){
 const span=wing41[level],up=rise41[level],stone=level>=3;
 const arm=armsOf(chosen);
 for(const side of [-1,1])local(side===-1?29:410,0,1,()=>{
  c.scale(side,1);
  const edge=span+4;
  path('M0 372V57H'+edge+'V372ZM0 120H'+edge+'M0 210H'+edge+'M0 272H'+edge,2,paper);
  if(stone){
   wingSection54(chosen,level,side,edge,up);
  }else{
   localRoof53(chosen,18,60,24,48);
   path('M7 65V367M32 65V367M4 122L32 142M4 202L33 180M4 206L34 244M4 244L34 206',1.85)
  }
  if(level>=3){
   roomWindow(edge*.56,113,true);
   if(side===1){
    for(let j=0;j<(level===5?4:2);j++)local(17+17*j,199,.8,()=>bladeSample(j));
    line([4,188,edge-5,188],2.5)
   }else{
    for(let j=0;j<3;j++){
     const Y=166+j*13;
     line([6,Y,edge-4,Y],2);
     for(let f=0;f<edge-22;f+=13)path('M'+(10+f)+' '+Y+'v-9h10v9m-5 0v-9',1.2,paper)
    }
   }
   for(let j=0;j<(level>3?2:1);j++)local(edge*(j+1)/(level>3?3:2),266,.88,()=>{
    path('M-12 0V-24L0 -31L13 -24V0ZM-12 -19H12M0 -30V0M-12 -8H12',1.4,paper)
   });
   if(side===1)for(let j=0;j<(level===5?2:1);j++)local(6+j*edge/2,371,1,()=>{
    path('M0 0V-52Q19 -72 38 -52V0M1 -39H37M1 -10H37M9 0V-57M19 -61V0M29 -58V0',1.7);
    path('M30 -26H39V-18H30Z',1,ink)
   });
   else for(let j=0;j<(level>=4?2:1);j++)local(21+36*j,371,1,()=>{
    path('M-13 -36Q-19 -18 -13 0H13Q19 -18 13 -36ZM-14 -30H14M-16 -21H16M-15 -6H15M-4 -33V-1M5 -34V-2',1.65,paper)
   })
  }else for(const y of [111,182,258,350])local(18,y,1,()=>path('M-3 0V-26H3V0Z',1,ink));
  line([-5,375,edge+5,375],2.1)
 });
 if(level>=3)gallery53(level,t);
}
function dressedCourt(level,t){
 if(level===2){
  path('M30 62L74 64L40 100M412 64L366 63L399 97M270 61L310 62L270 95M270 119V61M32 122L72 122L33 145M342 122H307L342 150',2);
  path('M278 114H336V118H278ZM278 99H336',2,paper)
 }
 if(level>=3){
  for(const X of [113,268,343])local(X,0,1,()=>{
   path('M-4 117V70H4V117ZM-7 69V63H7V69ZM-7 118V112H7V118Z',1.4,paper)
  });
  path('M112 93Q126 63 154 63H231Q257 65 269 93M176 167Q188 126 238 126Q287 126 303 167',2);
  if(chosen===3||chosen===5)path('M115 69L139 100M265 68L247 94M277 66L337 115M277 116L337 65',2,'','#6f4c36');
  if(chosen===1||chosen===6)path('M48 62V65H76M285 76H314V67M307 87H337M363 65V73H398',1.6);
  if(chosen===0||chosen===2||chosen===4)path('M273 116V90Q303 49 339 90V117',1.7);
  path('M135 210L150 201H315L336 210Z',1.3,'#b98e61');
  if(level>=4)for(const X of [189,289]){
   local(X,126,.71,()=>{path('M-17 0H17V47L0 39L-17 47Z',1.5,verm);device(armsOf(chosen),0,19,1.1,paper)});
   if(level===5)local(X+(X<220?-16:17),186,.7,()=>roomCandle(0,0,t))
  }
  if(level===5)path('M196 134Q237 109 282 134L282 141L269 137L260 144L239 136L219 143L206 136L196 142Z',1.5,verm)
 }
}

function leftTower52(level){return level===4&&chosen===0?68:chosen===4&&level>=2?96:level>=3&&(chosen===0||chosen===1)?68:0}
const churchSpan=[0,0,72,140,212],churchRise=[0,0,13,36,58];
function churchPanel(v,inRoom){
 const a=v.parish;if(!a)return '';
 const n=Math.round(a.power),stage=a.stage;
 const pct=stage===4?100:Math.min(99,Math.floor(a.work*100/churchCost[stage]));
 const gauge=(name,x,value)=>'<div class="churchGauge"><span>'+name+'</span><i><u style="width:'+x+'%"></u></i><b>'+value+'</b></div>';
 let html='<h3>'+churchNames[stage]+'　<small>'+stage+' / 4단계</small></h3>'+gauge('교세',n,n+' / 100');
 if(inRoom){
  html+='<small>'+parishStyle51(v)+' · '+churchWorks[stage]+'</small>'+
    row('최근 예배',a.service<0?'첫 예배 전':a.attendance+'명 참석')+
    (stage<4?gauge('증축',pct,pct+'%')+'<small>'+churchNames[stage+1]+'　·　'+construction(v)+'</small>':'')+
    '<details><summary>교세와 증축 조건</summary><p>사제와 성당지기의 활동, 예배 참석, 신앙과 구휼이 교세에 반영돼요. 마을이 성장하고 교세가 높을수록 증축이 빨라져요. 식량이 부족하거나 전란이 닥치면 공사를 쉬어요.</p></details>'
 }
 html+=link42(v)+(a.appeal?'<p>'+date(a.appeal.t).split(' · ')[0]+'　'+esc(a.appeal.text)+'</p>':'<small>아직 사제의 청원이 없어요. 교세 40부터 사제가 평의회에 청원할 수 있어요.</small>');
 if(inRoom)html+=row('영주의 결정','평의회 기록　›','rule'+v.i);
 return html
}
function regionalSpire(i,x,y,z){
 local(x,y,z,()=>{
  const tops=[
   'M-35 0L0 -39L35 0ZM-19 0L0 -24L19 0M0 -38V0',
   'M-30 0V-27H-18V-18H-6V-27H6V-18H18V-27H30V0ZM-29 -10H29',
   'M-32 0Q-32 -21 -13 -25L0 -38L13 -25Q32 -21 32 0ZM-15 0Q-14 -19 0 -36Q14 -19 15 0',
   'M-36 0L-14 -19H-23L0 -40L23 -19H14L36 0ZM-15 -19H15M-12 -9H12',
   'M-35 0L0 -21L35 0ZM-22 0L0 -14L22 0',
   'M-36 0L-26 -15L0 -40L26 -15L36 0ZM-26 -15H26M-12 0L-9 -15L0 -39L9 -15L12 0',
   'M-35 0V-30H-25V-20H-13V-29H-4V-20H4V-29H13V-20H25V-30H35V0ZM-30 -5L-22 -13L-14 -5L-6 -13L2 -5L10 -13L18 -5L27 -13L33 -5'
  ];
  path(tops[i],1.9,paper);
  const top=[-39,-27,-38,-40,-21,-40,-29][i];
  for(const x of [0])path('M'+x+' '+top+'v-12m-5 5h10',2)
 })
}
// Cross sections preserve the altar, stairs, bunks and working positions.
const petals53=[8,6,7,6,8,8,6];
function spire52(x,base){
 localRoof53(chosen,x,base,35,63/height53(chosen,1));
 local(x,base,1,()=>path('M0 -63V-79M-6 -73H6M-33 1H33',2.4))
}
function woodNave52(stage,end,mid){
 const first=stage===1,peak=first?[60,62,54,52,64,58,57][chosen]:36;
 path('M27 209V101L'+mid+' '+peak+'L'+end+' 101V209Z',2,paper);
 local(mid,peak,1,()=>{
  const w=mid-27,r=101-peak;
  for(const sign of [-1,1])local(0,0,1,()=>{
   c.scale(sign,1);
   path('M0 -6Q'+.56*w+' '+(.43*r)+' '+(w+11)+' '+r+'l-4 5L0 2Z',1.9,first?reed52[chosen]:churchInk[chosen]);
   for(let j=3;j<w;j+=7)line([j,j*r/w-6,j+6,j*r/w+3],.82,first?'#77543b':paper);
   line([0,3,w-6,r+3,w-6,208-peak],2.8,'#614333');
   line([w*.44,r*.5+5,w*.44,r+3,w*.18,r*.18+4],2,'#674a32')
  });
  path('M0 -5V-27M-9 -19H9M0 3V'+(r+3),2.9)
 });
 line([26,105,end,105],3.1,'#674a32');
 if(first){
  for(let x=43;x<end;x+=14)line([x,107,x+(x%3)-1,207],.82,'#b39972');
  path('M33 142L64 106M227 142L196 106M34 199H226',2.25,'','#674a32');
  if(chosen===1||chosen===6)path('M29 187H229M56 187V199M121 187V199M175 187V199',1.65);
  if(chosen===3||chosen===5)path('M36 196L69 107M224 196L190 107',2,'','#674a32');
  local(140,151,.83,()=>roomWindow(0,0,false))
 }else{
  for(const x of [89,226])local(x,105,1,()=>path('M0 103V0M-23 0L0 28L23 0',2.6,'','#68462f'));
  for(const x of [122,192])local(x,152,.86,()=>roomWindow(0,0,true))
 }
}
const churchInk=roofInk53;
function churchRoof(stage,end,mid,top){
 const i=chosen,w=mid-27,high=top-7;
 // Symmetric roof profiles use the same eaves and a common altar datum.
 const ridge=[
  [[0,high],[1,93]],
  [[0,high],[.28,high+14],[.28,high+25],[.58,high+25],[.58,high+44],[.8,high+44],[.8,high+60],[1,93]],
  [[0,high],[.52,high+22],[.8,high+52],[1,93]],
  [[0,high],[.53,high+41],[.41,high+41],[.84,high+72],[.71,high+72],[1,93]],
  [[0,high],[.56,high+59],[.79,high+31],[1,93]],
  [[0,high],[.52,high+25],[.68,high+65],[1,93]],
  [[0,high],[.45,high+34],[.45,high+51],[1,high+51],[1,93]]
 ][i];
 const coords=ridge.map(([x,y])=>[x*w,y]);
 const shape=[...coords.slice(1).reverse().map(([x,y])=>[mid-x,y]),...coords.map(([x,y])=>[mid+x,y])];
 const band=dy=>shape.map(([x,y])=>x+' '+(y+dy));
 path('M27 209V93L'+band(0).join('L')+'V209Z',2,paper);
 path('M'+band(0).join('L')+'L'+band(6).reverse().join('L')+'Z',1.6,churchInk[i]);
 path('M'+mid+' '+high+'v-16m-7 6h14M28 97H'+end,1.9);
 for(const sign of [-1,1])local(mid,0,1,()=>{
  c.scale(sign,1);
  if(i===3||i===0)path('M54 97V'+(high+46)+'M54 62L89 '+(high+55)+'M54 56L24 '+(high+28),2.1,'','#826747');
  if(i===1||i===6){
   for(let j=0;j<6;j++)line([w-10,105+j*16,w,105+j*16],1.2,'#807466');
   if(i===6)for(let j=0;j<4;j++){
    const x=w*(.46+.142*j);
    path('M'+x+' '+(high+51)+'v-11h12v11',1.75,paper)
   }
  }
  if(i===4&&stage===3&&!sideBell54(stage))local(.79*w,high+52,1,()=>path('M0 0v-29m-6 7h12M-8 25V6L0 -2L8 6V25Z',1.5,churchInk[i]));
  if(i===5)path('M'+w*.51+' '+(high+33)+'L92 95M'+w*.67+' '+(high+70)+'V97',2);
 });
}
function churchRose(x,y,r,i){
 local(x,y,r/20,()=>{
  dot(0,0,20,ink);dot(0,0,18,paper);
  for(let j=0;j<petals53[i];j++)local(0,0,1,()=>{
   c.rotate(j*2*Math.PI/petals53[i]);
   path('M0 -8Q-8 -15 0 -17Q8 -15 0 -8Z',1,j%2?'#b78747':churchInk[i])
  });
  dot(0,0,8,ink);device(i,0,0,.52,paper)
 })
}
function nave41(t,stage,span,lift){
 const end=233+span,mid=130+span/2,top=38-lift;
 sectionBase54(chosen,stage,27,end+177,210,true);
 line([9,210,end+197,210],2.25);
 if(stage<3)woodNave52(stage,end,mid);
 else{
 churchRoof(stage,end,mid,top);
 for(let j=0;j<stage+2;j++){
  const x=59+j*(142+span)/(stage+1);
   local(x,98,1,()=>{
    path('M-31 29Q-24 5 0 -5Q26 6 31 29M-31 30V66M31 30V66',1.5);
    path('M-34 31H-28M28 31H34',2.5)
   })
   if(j>0&&!(stage===4&&j===stage+1))roomWindow(x,152,true)
 }
  for(const sign of [-1,1])for(let j=0;j<(stage===3||chosen===4?1:2);j++){
   const x=mid+sign*(72+j*43);local(x,86,.67,()=>roomWindow(0,0,true))
  }
  if(stage===4)for(const sign of [-1,1])local(mid+sign*38,63,1,()=>path('M0 22V-18L6 -29L12 -18V22ZM6 -19V21',1.55,paper))
  churchRose(mid,48,stage===3?25:31,chosen);
 }
 if(sideBell54(stage))sideBelfry54(stage);
 if(stage>=2){
  path('M89 175V155H113V175L103 184V206M87 154H116M93 167H110M101 159V171',1.75,paper);

 }
 if(stage>=3){
  path('M36 208V177L28 170V126L65 99L96 125V173L87 177V207M29 132L64 107L96 132',1.7,paper);
  for(const x of [143,185,227])local(x,183,1,()=>path('M0 0V-17H32V0M0 -6H32M3 -7V-12H29V-7M3 0H29',1.25,'#dfd1b6'))
 }
 if(stage===4)local(end-57,205,1,()=>{
  path('M-8 2V-63Q20 -99 48 -63V2ZM-3 -56Q21 -87 43 -56M10 -13V-28H34V-13M8 -29H36M22 -57V-32M15 -50H29',1.8,paper);
  roomCandle(12,-30,t);roomCandle(32,-30,t+.6)
 });
 if(stage===4&&chosen===0){
  // The second tower is an extra bay to the left, never on top of the altar.
  local(-3,0,1,()=>{
   path('M-30 209V31H30V209ZM-34 31H34V37H-34ZM-29 104H29M-29 112H29M-33 209H30',2,paper);
   spire52(0,31);
   path('M-20 96V64Q-18 50 0 44Q18 50 20 64V96Z',1.7);
   bellAt(0,58,t,false,false);
   roomWindow(0,172,true);path('M-28 193H-16M17 181H29M-28 125H-13M17 119H29',1.5)
  })
 }
 local(span,0,1,()=>{
  const sill=[0,101,65,23,31][stage];
  path('M233 209V'+sill+'H293V208Z',2,paper);
  path(stage===1?'M294 209V86L354 63L410 85V208Z':'M294 209V91L355 52L410 91V208Z',2.05,paper);
  if(stage===1){
   path('M229 100L293 78L354 57L416 83L413 89L354 64L292 86L229 106Z',1.8,reed52[chosen]);
   path('M238 103L266 92V102M294 86V118M353 65V100M298 85H408',2,'','#68462f');
   return
  }
  path('M288 87L355 46L417 89L409 91L355 53L294 92Z',1.6,churchInk[chosen]);
  if(chosen===0||chosen===3)path('M295 92H409M355 52V92M320 78L355 92L389 78',1.8);
  if(stage===2&&chosen===4){line([233,68,293,68],2)}else if(stage===2){
   localRoof53(chosen,263,65,34,25/height53(chosen,1));line([233,68,293,68],2);
   path('M263 40V23M257 30H269M238 69V111M288 69V111',2.4)
  }else if(sideBell54(stage)){
   path('M232 18L263 2L295 18V59H232Z',1.9,paper);
   for(const x of [245,263,281])path('M'+x+' 51v-22h5v22Z',1.3,ink)
  }else{
   if(stage===4&&chosen===0)spire52(263,sill);
   else regionalSpire(chosen,263,sill,1);
   for(const x of [247,263,279])local(x,54,1,()=>path('M-3 0V-13L0 -17L3 -13V0Z',1.3,ink))
  }
 })
}
