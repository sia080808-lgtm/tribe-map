function tint54(i,n){return n===1?['#d5bd93','#c4af8b','#dbbc81','#bdab84','#c7b69b','#c9ba90','#bca485'][i]:roofInk53[i]}
function board54(x,y,w,h,color=paper,b=1.65){
 path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',b,color)
}
function ridge54(i,n,x,y,w,d,h){
 const r=x+w*.48,back=-d*.16,end=x+w,roof=tint54(i,n);
 path('M'+(x-3)+' '+y+'L'+r+' '+(y-h)+'L'+(end+3)+' '+y+'Z',1.85,paper);
 const q='M'+r+' '+(y-h)+'l'+d+' '+back+'L'+(end+d+3)+' '+(y+back)+'L'+(end+2)+' '+y+'Z';
 path(q,1.95,roof);c.save();c.clip(new Path2D(q));
 for(let j=1;j<d;j+=4.4)line([r+j,y-h+back-2,end+j+3,y+1],.93,n===1?'#725334':paper);
 c.restore();line([x-4,y+2,r,y-h-1,end+3,y+1],2.55);
 if(i===1||i===6)for(let j=0;j<3;j++)line([r+j*3,y-h+j*4,r+j*3+6,y-h+j*4-1],1.7);
 if(i===3)line([r-5,y-h-5,r+6,y-h+6],2);
 if(i===5)line([x-4,y+3,end+4,y+3,end+d+4,y+back+3],1.65);
}
function workshopBlock54(i,n,h,lit=false,open=false){
 const raised=i===5?6:i===1||i===6?4:0,w=i===2?38:34,d=34,x=-34;
 const y=-h-raised,end=x+w;
 if(raised){
  if(i===5)path('M-37 -6H4L38 -11M-31 -6V0M-10 -6V0M1 -6V0M28 -10V-4M-29 -6L-18 0M1 -6L11 -1',2.1);
  else path('M-37 0L-33 -8H32L37 -5L2 1ZM-19 -1V-6M7 0V-7',1.85,'#d7cdb8')
 }
 board54(x,y,w,h);
 local(end,y,1,()=>{
  c.transform(1,-.16,0,1,0,0);
  board54(0,0,d,h,'#eee2ca');
  if(i===3||i===5||n>=3&&i!==2)for(const X of [0,17])line([X,0,X+17,h,X+17,0,X,h],1.55,'#644934');
  if(i===1||i===6)for(let a=h-5;a>h-16;a-=5){line([0,a,d,a],1,'#75624d');line([8+a%8,a,8+a%8,a+5],1)}
  if(i===2)path('M3 5H23V20H3ZM3 5L23 20M23 5L3 20',1.45,paper);
  else for(const a of n>1?[8,24]:[12]){
   board54(a-3,6,6,8,ink);
   if(lit&&a<14)pane49(a,10,4,6)
  }
  if(h>32){line([0,20,d,20],2);board54(14,24,6,9,ink)}
 });
 if(h>32){line([x,y+16,end,y+16],2);board54(-23,y+4,11,9,ink);line([-18,y+4,-18,y+13],1.1,paper)}
 if(!open)local(-17,-raised,1,()=>path('M-7 0V-13Q0 -22 7 -13V0Z',1.9,ink));
 else board54(-30,-raised-19,25,19,ink);
 const pitch=[23,20,17,29,21,22,20][i];
 ridge54(i,n,x,y,w,d,pitch);
 if(i===3||n>=2)line([x,y,end,y,end,-raised],2.05);
 if(i===4)line([end+2,y+1,end+d,y-5],2.5);
 if(i===0||i===2)line([-17,y,-17,y-pitch+5],1.6)
}
function yardActive54(v,k){
 const p=staffOf(v,k);
 return !!(p&&atPost(p)===k&&working(v,k)&&!ruins.has(v)&&(!(k==='mill'||k==='barn')||unmilled(v)>0))
}
function drive54(v,n,t,active){
 const angle=active?millAngle(t):0;
 if(n===1)return;
 if(hasMillRace54(v)){
  local(-22,-21,1,()=>{
   c.scale(.9,1);c.rotate(angle);
   dot(0,0,21.3);dot(0,0,18.8,paper);
   for(let j=0;j<12;j++){c.rotate(Math.PI/6);line([0,0,0,-20],1.65);line([-3,-21,4,-21],2.8)}
   dot(0,0,4)
  })
 }else local(-8,-56,1,()=>{
  c.rotate(.63+angle);
  for(let j=0;j<4;j++){
   c.rotate(Math.PI/2);
   path('M0 0V-39H-9V-12L0 -10',1.9,paper);
   for(let h=15;h<39;h+=6)line([-9,-h,0,-h],1.3)
  }
  dot(0,0,3.7)
 })
}
function yardFront54(v,k,n,t,atlas=false){
 const i=v.i,act=!atlas&&yardActive54(v,k);
 const lit=act&&darkness(t)>.98;
 inkshade(0,1,.9);
 if(k==='tower'){
  path('M-17 0L-12 -56H13L18 -3L6 1ZM-18 -1L5 -53M-12 -53L5 0M6 0L8 -56',2,paper);
  if(n>=2)path('M-18 1L-15 -31H14L18 -3L5 1ZM-13 -8H5L17 -11M3 -31V0M-8 -13V-22H-4V-13Z',1.8,'#e4d5b9');
  local(-3,-51,.49,()=>workshopBlock54(i,n,34,false,true));
  if(n===3)path('M-22 -48V-56H-16V-52H-10V-56H-4V-52H2V-56H9V-52H14V-56L20 -59V-50L5 -47ZM-16 -46L-10 -37M12 -48L8 -38',1.9,paper);
  return
 }
 if(k==='market')return marketFront542(v,n,lit);
 if(k==='mill'){
  if(n===1){
   local(1,-5,.82,()=>ridge54(i,1,-31,-35,30,31,20));
   path('M-24 -33V0M2 -33V-2M28 -37V-5M-28 -4H26',2.4);
   path('M-25 -4V-17L-13 -22H10L18 -16V-5L1 -2ZM-24 -17L2 -14L18 -16M-3 -19V-29H10',1.9,paper);
   if(unmilled(v))local(28,-1,.45,()=>bundleSack(0,0,1));
   return
  }
  if(n===3)local(23,1,.62,()=>workshopBlock54(i,2,28,false));
  if(hasMillRace54(v)){
   local(n===3?0:8,-4,.84,()=>workshopBlock54(i,n,n===3?47:33,lit));
   path('M-43 -4H27L43 -9M-43 1H21L36 -4M-31 4H-13M-5 4H15',1.6,'','#557577')
  }else{
   path('M-28 0L-20 -63L4 -63L12 0ZM-21 -45H6M-26 -19H10',1.9,paper);
   path('M4 -63L21 -67L27 -5L12 0ZM10 -47L22 -50M13 -34H18V-24H13Z',1.65,'#e7dac3');
   ridge54(i,n,-22,-62,28,17,i===3?27:20);
   board54(-13,-16,10,16,ink)
  }
  if(!atlas)drive54(v,n,t,act);return
 }
 if(k==='forge'&&n===1){
  board54(-25,-26,31,25,'#d7c9af');board54(-20,-41,14,15);
  path('M-6 -41L3 -44V-30L13 -28V-4L6 0V-26L-6 -26ZM-21 -1V-14Q-10 -31 1 -14V0Z',1.6,'#b9a990');
  path('M12 -15H34L27 -10L30 0H15L18 -10Z',1.7,ink);
  if(act)smallFlame(-10,-2,.58,t);return
 }
 if(n===3&&(k==='barn'||k==='forge'||k==='salt'||k==='book'))local(21,-2,.56,()=>workshopBlock54(i,2,32,false));
 const z=n===1?.79:n===2?.95:.9;
 local(n===3?-9:0,k==='barn'&&n>1?-6:0,z,()=>{
  if(k==='barn'&&n>1)path('M-37 0H0L36 -6M-30 0V6M-9 0V6M13 -2V5M32 -5V1',2.4);
  const h=n===3?41:n===2?30:23;
  workshopBlock54(i,n,h,lit,k==='forge'||k==='barn');
  if(k==='barn')path('M-30 -1V-19H-5V-1ZM-30 -1L-5 -19M-30 -19L-5 -1M-17 -18V0',1.55,'#e6d4b6');
  if(k==='forge'){
   local(15,-h,1,()=>path('M-6 -8V-35H5V-6M-8 -37H7V-32H-8Z',1.85,paper));
   if(act)smallFlame(-18,-1,.58,t);
   if(n===3)path('M20 -2L25 -22M24 -3L29 -23M20 -17L30 -15',2.15)
  }
  if(k==='book')schoolSign(-2,n===3?-4:1,Math.max(n,v.arts?.school||0));
  if(k==='salt'&&stock(v,4)>0)local(16,0,.6,saltBarrel)
 })
}
// The cutaway keeps the old station anchors so grips, faces and stairs stay selectable.
function roomAccent54(i,n){
 const color=tint54(i,n);
 for(const dir of [-1,1])local(220,75,1,()=>{
  c.scale(dir,1);line([0,1,184,1],3,color);
  if(i===1||i===6){
   for(let j=0;j<9;j++)line([165+8*(j%2),9+j*13,186,9+j*13,186,22+j*13],1.3,'#886d53');
   if(i===6)path('M120 0V9H135V19H149V30H161V43H180',2.4)
  }else if(i===3||i===5){
   line([148,0,182,57,182,0,149,57,149,0],2.3,'#795438');
   if(i===5)line([175,129,175,140,167,129,130,129,130,140,121,129],2.3)
  }else if(i===2)path('M0 0Q155 -2 181 62',2.3);
  else if(i===4)path('M128 1Q150 65 177 4M119 2Q158 50 171 2',1.9,'',color);
  else path('M128 0L179 35M143 0L179 26',2.4,'',color)
 })
}
function tradeRoom54(k,t,n){
 const i=chosen,r=[42,34,32,52,39,36,41][i]+(n-2)*7,top=69-r;
 if(k==='market'||k==='tower')return;
 if(k==='forge'&&n===1){
  for(const x of [23,132,306,382])tuft(x,205,1.5);
  path('M36 189L39 131L49 124V189M45 145H153V164M122 172V139M143 172V143',2);
  line([307,108,396,104,415,122,427,117],1.65,'#b19d75');return
 }
 path('M33 202L34 69L219 '+top+'L407 69V203ZM28 69L413 69M36 74L404 75',2.25,paper);
 const hue=tint54(i,n);
 for(const d of [-1,1])local(219,69,1,()=>{
  c.scale(d,1);
  path('M0 -'+(r+4)+'L195 -2L201 5L0 -'+(r-4)+'Z',1.8,hue);
  line([0,0,0,-r,73,-1],1.8);path('M178 5L179 133M177 43L134 6M171 40L133 6',2.05);
  if(n>1)line([62,-1,62,-r*.6,124,-1],2.1);
  if(n===3){line([6,-22,85,-22,99,-15,99,-1],2);for(let j=10;j<88;j+=13)board54(j,-17,9,15,j%2?paper:hue,1.4)}
 });
 roomAccent54(i,n);
 if(n>1)local(220,36,.64,()=>hangingShield(0,0,armsOf(i),t));
 for(const x of [24,416])tuft(x,204,1.2)
}
function supply54(i,level){
 if(level>=2){
  path('M-32 -3L-22 -9M-28 -1L-19 -7M21 -2L34 0M20 -5L33 -3',1.55,'','#91724f');
  local(23,0,.47,saltBarrel)
 }
 if(level>=3){
  if(i===0||i===3||i===5)ridge54(i,2,-21,-40,26,17,14);
  else path('M-32 -12H-9L1 -15V-7L-7 -3H-31ZM-31 -10L-7 -9L0 -13M-8 -8V-4',1.65,'#dfd3b7')
 }
}
function estateTrades54(d,layer,visible,t){
 const a=s.wards54;if(!a)return;
 const i=d.i;
 if(a.land)for(let j=0;j<Math.min(4,a.land+1);j++){
  const [x,y]=d.fields[j];
  if(!visible(x,y,65,58))continue;
  layer.ground.push(()=>local(x,y,1,()=>{
   if(a.land>=2)path('M-53 19L36 10L47 -6M-53 23L38 14L50 -6',1.75,'','#73908a');
   if(a.land>=3)path('M-47 -18L27 -26M-47 -13L27 -21M-47 -8L27 -16',1.45,'','#977d56')
  }))
 }
 if(i===4){
  for(const [x,y,x2] of saltBerths.slice(0,Math.max(0,workshopStage54(s,'salt')-1))){
   layer(y+3,()=>local(x2-21,y,.75,()=>{
    path('M-17 3H14L20 -2H-14ZM-4 0V-51H2V0M-3 -28L18 -45M-12 -45H26M23 -43V-18L18 -14L23 -9',2,paper);
    if(stock(s,4)>0)board54(-23,-17,16,15,'#ede1c9')
   }))
  }
 }
 const stable=i===2,n=stable?a.stable:a.yard;
 if(n<2||![1,2,3,6].includes(i))return;
 const site=stable?[146,435]:i===3?d.wood:d.ore;
 const [x,y]=site;
 const pt=stable?[[x,y-111],[x+45,y-96]]:[[x+46,y-12],[x-42,y+16],[x,y-47]];
 const xy=pt.find(([u,v])=>clearProp(d,u,v,29,48,5));
 if(xy&&visible(...xy,40,70))layer(xy[1],()=>local(...xy,.64,()=>{
  if(n===3)workshopBlock54(i,2,32,false,true);
  else{ridge54(i,1,-34,-30,32,34,22);path('M-32 0V-29H-1V0M31 -34V-5M-31 -27L-14 -9',2.2)}
  if(stable)path('M-32 0V-15H17V-2M-32 -8H17',1.9);
  else if(i===3)for(let j=0;j<3;j++)local(7,-j*6,.55,()=>path('M-33 0L32 -4V-13L-33 -9Z',1.8,'#e4cfa3'));
  else path('M-24 0L-8 -22H8L22 0M7 -23L27 -41V-20M25 -21H30V-16H25Z',2.2)
 }))
}
// The ledger reuses the street drawing at every stage without changing a lot.
function worksNote56(v,k,n){
 if(!n||n>=3||!workMonths56[k])return '';
 const months=workMonths56[k][n-1],a=v.wards54?.sites?.[k];
 const pct=Math.min(100,Math.floor((a?.use||0)*100/(8*months)));
 const needs={
  barn:['수확기 비축 2회 · 운반 8회','수확기 비축 4회 · 운반 22회 · 저장 수요'],
  book:['지식 23 · 필사 8회','학사관 · 필사 24회'],
  mill:['수확기 1회 · 제분 5회','주민 16명 · 제분 18회'],
  tower:['석벽 · 경비 5회','확장 석벽 · 경비 16회'],
  forge:['작업 5회','작업 16회 · 망루 또는 주민 22명']
 };
 if(!needs[k])return '';
 const runs=v.wards54?.batches?.[k]||0;
 const text=!working(v,k)?'수리 대기':!pace56(v)?'마을 사정으로 중단':pct===100?'증축 조건 확인 중':pace56(v)<1?'더디게 준비 중':pace56(v)>1?'순조롭게 준비 중':'준비 중';
 return '<small>다음 단계　'+siteLabel54(v,k,n+1)+' · '+text+'</small>'+
  '<div class="storeBar"><i style="width:'+pct+'%"></i></div><small>운영 기간 충족도 '+pct+'% · 누적 작업 '+runs+'회<br>'+needs[k][n-1]+'</small>'
}
function stageBook54(v,k){
 const home=dwellingKey(k);
 if(!home&&!trades[k])return '';
 const now=home?dwelling(v,k).level+1:workshopStage54(v,k);
 const max=home?4:3;
 const cells=Array.from({length:max},(_,j)=>'<div class="'+(j+1===now?'now51':'')+'"><canvas width="224" height="232" data-building="'+(j+1)+'"></canvas>'+(j+1)+'단계</div>').join('');
 const names=home?extensionsOfHome:[1,2,3].map(n=>siteLabel54(v,k,n));
 return '<details class="parish51 lot54"><summary>'+(home?'민가':roomNames[k])+' 성장 단계　'+(now?now+' / '+max:'미리 보기')+'</summary><div class="stages51" style="grid-template-columns:repeat('+max+',minmax(0,1fr))">'+cells+'</div><small>'+names.join(' · ')+'</small>'+worksNote56(v,k,now)+'</details>'
}
function paintStages54(root,k,expand){
 const el=root.querySelector('.lot54');if(!el)return;
 const v=s;
 el.ontoggle=()=>{
  if(!el.open||el.dataset.ready)return;
  for(const plate of el.querySelectorAll('canvas')){
   const n=Number(plate.dataset.building);
   sketch(plate,()=>local(56,106,1,()=>{
    if(trades[k])yardFront54(v,k,n,8);
    else{
     const h=homeProfile(v,k),j=n-1;
     h.level=j;h.loft=j>=2;h.high=j===3;h.wear=false;h.shop=j>0&&(v.i===4||h.n>=9)&&!!v.b.market&&h.band>0;
     h.eave=22+[-4,3,12,24][j]+(v.i===5?5:0);h.cap=h.eave+h.pitch-(j===0?7:0);
     homePrint(h,0,0,.89)
    }
   }))
  }
  el.dataset.ready='1'
 };
 if(expand)el.open=true
}
