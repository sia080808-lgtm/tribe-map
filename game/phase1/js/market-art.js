// Each strip of dyed cloth belongs to a specific seller. A stall is not an
// estate upgrade. Use the one-adult wealth threshold against personal cash.
const clothLimit542=wealthyPurse542;
const tradeNames542=houses.map(h=>h.device);
const marketNames542=['나루 곡물장','광산 철물장','목장 마구장','참나무 목재장','부두 소금장','물길 약초장','산성 석재장'];
function canDye542(p){
 return !!p&&p.coins-(p.debt?.sum||0)-(p.tab?.sum||0)>=clothLimit542
}
function sellers542(v){
 if(!working(v,'market')||ruins.has(v)||sealed(v)||v.raid)return [null,null];
 const p=staffOf(v,'market');
 const q=merchant55(v)||v.people.find(x=>x.stall&&x.errand?.kind==='shop'&&v.t>=x.errand.at&&v.t<x.errand.end&&!x.mission);
 return [p&&atPost(p)==='market'?p:null,q||null]
}
function tradeCloth542(v,n,pair=sellers542(v)){
 if(n<2)return 0;
 const [a,b]=pair;
 return (canDye542(a)?1:0)|(canDye542(b)?2:0)
}
function marketRows542(v){
 const n=workshopStage54(v,'market'),[a,b]=sellers542(v);
 const style=n===1?'무염색 천':n===2?'덧댄 천막':tradeNames542[v.i]+' 문장';
 let html=row(marketNames542[v.i],style);
 if(n>1){
  for(const [p,role] of [[a,'장터 상인'],[b,'좌판 주인']])if(p&&canDye542(p))
   html+=row('줄무늬 차양',esc(p.name)+' · '+(p.home===v.i?role:'외지 상인')+'　›',p.home===v.i?'bio'+p.id:'relative'+p.home+'-'+p.id);
  html+='<small>빚과 외상값을 빼고 '+clothLimit542+'닢 이상 가진 상인만 장사할 때 줄무늬 차양을 펼쳐요.</small>'
 }
 return html+saleRows55(v)
}
// Front edge hangs lower at the centre. A small selvage, not alternating
// coloured panels, marks the privately bought cloth.
function sail542(i,n,rich){
 const dye=roofInk53[i],faded=['#d7b7a0','#c8bbb0','#d6bc8a','#b6b99b','#afbdc4','#a8bfb6','#c9aaa1'][i];
 const body=n===1?'#eadcc1':n===2?faded:'#f5e8ce';
 const shape='M-31 0Q-3 4 27 0L39 17Q23 23 1 22Q-21 24 -41 18Z';
 path(shape,1.85,body);
 if(rich){
  c.save();c.clip(new Path2D(shape));
  for(const x of [-22,0,19])local(x,0,1,()=>{
   c.transform(1,0,x*.018,1,0,0);
   path('M-2 -2H3L4 25H-3Z',0,dye);line([5,-2,6,25],1,dye)
  });
  c.restore();path(shape,1.65)
 }else if(n===2){
  path('M-19 6L-7 7L-9 17L-23 15Z',1.2,'#ebdcbf','#725840');
  path('M-20 5L-18 8M-16 5L-15 8M-13 6L-12 9M-20 14L-20 17M-15 15L-15 18M-11 16V19',.88,'','#735b43')
 }
 if(n===3)path('M-40 17Q-6 24 38 16L39 20Q-5 29 -41 21Z',1.25,dye);
 else path('M-41 18Q-21 21 0 20M12 20Q30 19 39 16M-29 2L-34 12M27 1L31 11',1,'','#856f56')
}
function stall542(i,n,rich,open){
 const y=i===5?-4:0;
 if(i===5)path('M-37 -4H24L38 -8H-22ZM-30 -4V1M18 -4V1M30 -6V-2',2,'#ddc7a1');
 if(i===1||i===6)path('M-38 0L-34 -6H31L38 -2L26 1ZM-13 -5V0M11 -5V0',1.6,'#d0c1a7');
 local(0,y,1,()=>{
  path('M-31 -2L-32 -49M26 -3L28 -50M35 -9V-32M-31 -26L-17 -37M28 -23L15 -38',2.65);
  if(i===2)path('M-36 -44H33M-27 -45V-51M24 -45V-52',2.5);
  if(i===3)path('M-35 -47L-23 -40M33 -48L21 -41',2.35);
  if(i===4)path('M-30 -31Q-5 -14 27 -32',1.7);
  if(i===0)path('M-37 -44L-21 -52L18 -51L32 -44',2);
  if(i===1)path('M-36 -41L-17 -55H19L32 -43Z',1.7,'#cdb793');
  if(i===6)path('M-36 -42V-50H-18V-55H14V-50H30V-42Z',1.7,'#d3bfa0');
  if(i===5)path('M-33 -44L-21 -51H21L31 -44M-19 -51L-13 -57M-14 -51L-9 -57',1.75);
  path('M-32 -1L-23 -16L-16 -1M9 -1L17 -16L24 -1M30 -16V-5',2.5);
  path('M-36 -16H21L36 -20V-16L21 -12H-36ZM21 -16V-12',1.8,'#d5b990');
  local(-19,-17,.28,()=>localTrade(0,0,i));
  if(open)for(const x of [-4,3,10])dot(x,-19,2.9,roofInk53[i]);
  else line([2,-19,12,-19],2.2,'#826742');
  local(-1,-46,1,()=>sail542(i,n,rich))
 })
}
function marketHall542(i,lit){
 const dye=roofInk53[i];
 path('M-32 -6V-43H13L33 -47V-10L13 -6ZM13 -43V-6',1.9,paper);
 path('M13 -43L33 -47V-10L13 -6Z',1.6,'#e4d7bd');
 if(i===0){
  path('M-37 -43L-9 -65L16 -44L36 -48L12 -68L-9 -65Z',1.9,dye);
  path('M-35 -43L-9 -65L16 -43Z',1.8,paper);
  line([-17,-52,0,-52],1.8)
 }else if(i===1){
  path('M-36 -43L-24 -58L26 -61L37 -48L13 -43Z',2,dye);
  path('M-29 -49V-64H-20V-49M-31 -64H-18M15 -41L32 -44M23 -42V-36',1.8,paper)
 }else if(i===2){
  path('M-37 -44Q-34 -64 -9 -65L13 -66Q31 -63 37 -48Q1 -39 -37 -44Z',1.9,dye);
  path('M-36 -44Q-13 -74 12 -43M16 -44L10 -55M23 -45L20 -54',1.55,'',paper)
 }else if(i===3){
  path('M-37 -42L-10 -73L17 -43L36 -47L11 -76L-10 -73Z',1.9,dye);
  path('M-35 -42L-10 -71L16 -42ZM-10 -70V-44M-22 -56L1 -56M-23 -56L-10 -44L2 -56M14 -42L33 -26M33 -46L13 -26',2,paper)
 }else if(i===4){
  path('M-38 -43L-21 -57L21 -60L37 -48L13 -42Z',1.9,dye);
  path('M-14 -51V-65H4V-52ZM-18 -64L-5 -72L8 -64ZM-10 -61V-56M-5 -61V-56M0 -61V-56',1.7,paper);
  line([29,-42,29,-29],2.3)
 }else if(i===5){
  path('M-38 -44L-19 -63L13 -65L37 -48Q4 -36 -38 -44Z',1.9,dye);
  path('M-25 -49Q-3 -42 26 -50M-14 -64L-8 -70M-10 -63L-4 -71M-6 -63L0 -70',1.7,'',ink);
  path('M-31 -51Q0 -44 30 -52',1.6,'',paper)
 }else{
  path('M-34 -42V-51H-26V-59H-18V-66H-2V-59H6V-52H15L34 -56V-46L14 -42Z',1.9,dye);
  path('M-25 -46H5M-17 -51H-5M-10 -61V-56',1.5,'',paper)
 }
 board54(19,-39,7,9,ink);
 if(lit)pane49(22.5,-34.5,4,6);
 shield(i,-8,-40,.55)
}
function marketFront542(v,n,lit){
 const i=v.i,pair=sellers542(v),mask=tradeCloth542(v,n,pair),[a,b]=pair;
 if(n===1){
  local(-4,0,.84,()=>stall542(i,1,false,!!a||!!b));
  local(32,0,.50,()=>localTrade(0,0,i));return
 }
 if(n===3)marketHall542(i,lit);
 else{
  const h=[40,44,45,52,46,43,49][i];
  path('M-28 -6V-32H22V-6M-34 -32L-16 -'+h+'L17 -'+(h+3)+'L32 -36L20 -32Z',1.9,'#e7d5b0');
  local(-3,-h+6,.53,()=>device(i,0,0,1))
 }
 const visitor=merchant55(v);
 local(21,-3,.51,()=>stall542(i,n,mask&2,!!b));
 if(visitor)shield(visitor.home,34,-26,.46);
 local(-19,0,.56,()=>stall542(i,n,mask&1,!!a))
}
function canopy54(n){
 const i=s.i,hue=roofInk53[i],mask=tradeCloth542(s,n);
 if(n===3){
  const h=[14,25,15,8,19,19,10][i];
  path('M31 202V71H409V203M22 72L113 '+h+'H318L418 72Z',2.3,paper);
  path('M22 72L113 '+h+'H318L418 72H400L313 '+(h+10)+'H118L39 72Z',1.9,hue);
  roomAccent54(i,n);
  for(const x of [129,278]){
   board54(x,43,32,23,'#e4d5bb');line([x+16,43,x+16,66],2);
   if(i===3||i===5)path('M'+x+' 44l32 21v-21l-32 21',1.6)
  }
  shield(i,220,48,1.14)
 }
 if(n===2){
  for(const x of [9,353])local(x,0,1,()=>path('M0 194V104H72V194M-4 104L12 69H59L79 104ZM6 145H69M6 167H69',1.9,'#ede1c9'));
  line([47,79,47,25,64,25],2.5);
  path('M48 26H87L80 37L86 49H48Z',1.9,'#e8d8b9');device(i,64,38,.86)
 }
 const y=n===1?47:n===2?38:66;
 if(n>1){
  path('M46 '+y+'H391L394 81H42Z',1.7,'#dfcda9');
  if(n===3)line([37,69,405,69],2.4,hue)
 }
 if(n===1)local(218,y,1,()=>{c.scale(4.7,1.95);sail542(i,1,false)});
 else for(let j=0;j<2;j++)local(j?314:126,y,1,()=>{c.scale(2.34,n===2?2.12:1.03);sail542(i,n,mask&(1<<j))});
 if(n>1){
  local(37,200,.83,()=>localTrade(0,0,i));
  local(399,200,.85,()=>localTrade(0,0,i));
  if(i===4)path('M386 96Q375 140 353 110M383 95Q367 132 352 110',1.8);
  if(i===2||i===3)device(i,336,113,1.16,hue);
  if(i===5)path('M347 93L343 110Q355 112 349 121M347 94L354 106Q367 105 362 114',2.1,'',hue)
 }
}

// Use the visitor's own coat and clothes. Travel is indexed on the street,
// while the open stall is selectable inside the host's market.
function fairStreet55(layer,t){
 const h=s.fair55?.guest;if(!h)return;
 const p=kin(V(h.from),h.uid);if(!p||p.mission!=='fair55')return;
 const [x,y,dir]=guestPosition55(h,t);
 const [X,Y]=wallPose(estate(),x,y,18,14);
 const walking=!!h.back||t<h.at;
 onStreet(layer,p,X,Y,()=>indoorWalk(X,Y,dir,1,t,walking,()=>{
  dressResident(p,true);
  path('M-9 -22Q-19 -23 -16 -9L-9 -10ZM-6 -22L7 -9',1.75,paper);
  shield(h.from,-12,-15,.32)
 }),{left:20,right:18})
}
function fairRoom55(t){
 const p=merchant55(s);if(!p)return;
 const h=s.fair55.guest;
 local(320,165,1.55,()=>{
  c.scale(-1,1);
  tagFace({person:p,role:'외지 상인',act:villages[h.from]+' · '+goodsName55(h)+(h.sold?' 판매 완료':' 판매 중')});
  dressResident(p,true,false);
  counterSleeve561(counterArm561(5,-19,1,15+sin(t*2),-14+1.4*sin(t*3),.58));
  path('M-8 -22L6 -8H1L-9 -19Z',1,roofInk53[h.from]);
 });
 shield(h.from,372,111,.79);
 if(!h.sold)local(358,161,.74,()=>h.g===7?path('M-14 -22Q-3 -12 16 -26L10 -8L14 -3Q-4 -9 -16 0L-11 -14Z',2,'#ba8256'):localTrade(0,0,h.g));
 else for(let i=0;i<3;i++)dot(348+6*i,158,3,'#b38032')
}
function fairStatus55(v){
 const h=v.fair55?.guest;
 if(!h)return '';
 return h.back?'귀향길':h.sold?'판매 완료':v.t<h.at?'장터로 이동 중':guestOpen55(v,h)?'좌판 영업 중':'개장 대기'
}
function marketBook55(v,bar){
 const m=v.fair55;if(!m||!v.b.market)return '';
 const stage=workshopStage54(v,'market'),h=m.guest;
 let out='';
 const guild=v.guild57;
 if(guild){
  const active=guild.until>v.t?guild.guards.map(id=>kin(v,id)).filter(Boolean):[];
  out+=stockStrip('중계 교역',guild.traffic+'회','중계 통행세',guild.tolls+'닢')+
   stockStrip('상단 기금',guild.fund+'닢','고용 용병',active.length+'명')+
   '<small>'+(shunned57(v)?'잦은 징세로 외지 상인이 다른 장터로 가요.':active.length?
    active.map(p=>esc(p.name)).join(' · ')+' / 수레 호위와 마을 수비를 맡아요.':'교역 대금 일부를 모아 상단이 반년 단위로 용병을 고용해요.')+'</small>'
 }
 if(h){
  const p=kin(V(h.from),h.uid);
  if(p)out+='<div class="guest55">'+row(villages[h.from]+' · '+esc(p.name),goodsName55(h)+' '+h.ask+'닢　›','relative'+h.from+'-'+p.id)+
    '<small>외지 상인 · '+fairStatus55(v)+(p.custom55?.[v.i]?' · 거래 '+p.custom55[v.i]+'회':'')+'</small></div>'
 }
 if(stage<3){
  const months=Math.floor(m.days/8),target=stage===1?12:36,goal=stage===1?5:20;
  const score=Math.min(m.days/(target*8),m.trades/goal,stage===2?count(v)/20:1);
  out+='<div class="stockHead"><strong>'+yardNames54.market[stage]+'까지</strong><b>'+Math.floor(score*100)+'%</b></div>'+bar(score,1)+
   stockStrip('운영',months>=target?months+'개월 달성':months+' / '+target+'개월','교역',m.trades>=goal?m.trades+'회 달성':m.trades+' / '+goal+'회');
  if(stage===2)out+='<small>주민 '+(count(v)>=20?count(v)+'명 달성':count(v)+' / 20명')+'</small>';
  if(!fairSafe55(v))out+='<small>장터가 안정을 되찾으면 성장이 이어져요.</small>'
 }
 out+=stockStrip('외지 직거래',m.sales+'회','정착',m.moved+'명')+stockStrip('좌판세',m.dues+'닢','통행세',m.tolls+'닢');
 return out
}
function saleRows55(v){
 const m=v.fair55;
 if(!m||!m.book.length)return '';
 return '<details class="deals55"><summary>외지 거래 기록</summary>'+
   m.book.map(a=>'<small>'+villages[a.from]+' · '+esc(a.name)+' → '+esc(a.buyer)+'　'+goodsName55(a)+' '+a.price+'닢</small>').join('')+
   '<small>세 번째 직거래마다 좌판세 1닢을 걷어요. 동맹과 장시 특혜가 적용된 상단은 통행세를 면제받아요.</small></details>'
}
