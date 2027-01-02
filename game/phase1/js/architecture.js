// Local silhouettes follow the estate, while the flying banner follows its ruler.
// The same seven elevations are used on the atlas, street and indoor sections.
const roofInk53=['#87432d','#595055','#9e7039','#435741','#425e78','#32645e','#703738'];
const roofShape53=[
 'M-20 0L0 -40L20 0ZM0 -40V0M-13 0L0 -29L13 0',
 'M-20 0V-10H-15V-18H-10V-27H-5V-35H5V-27H10V-18H15V-10H20V0ZM-15 -10H15M-9 -19H9',
 'M-20 0Q-20 -18 -9 -25L0 -40L9 -25Q20 -18 20 0ZM-12 0Q-12 -18 0 -34Q12 -18 12 0M0 -32V0',
 'M-21 0L-9 -14H-17L-6 -26H-12L0 -40L12 -26H6L17 -14H9L21 0ZM-15 -14H15M-10 -26H10',
 'M-20 0L-12 -10V-26H-17L0 -40L17 -26H12V-10ZM-12 -10H12M-12 -26H12',
 'M-21 0L-16 -14L0 -40L16 -14L21 0ZM-16 -14H16M-8 0L-6 -14L0 -40L6 -14L8 0',
 'M-21 0V-15H-16V-9H-11V-23H-7V-33H-3V-28H3V-33H7V-23H11V-9H16V-15H21V0ZM-20 -5H20M-10 -18H10'
];
function localRoof53(i,x,y,w,h){
 local(x,y,1,()=>{
  c.scale(w/20,h/40);
  const pen=Math.min(2.9,1.8/Math.sqrt(w*h/800));
  path(roofShape53[i],pen,roofInk53[i]);
  const P=new Path2D(roofShape53[i]);
  c.save();c.clip(P);
  if(i===4){
   path('M-9 -22H9V-12H-9Z',1.2,'#f4de9e');
   path('M-3 -23V-11M4 -23V-11',1.6)
  }else if(i===1||i===6){
   path('M-17 -5H17M-11 -13H11M-5 -22H5M-5 -5V-12M5 -5V0M2 -13V-22',pen*.4,'','#f1dbb4')
  }else{
   for(let j=-30;j<24;j+=5.5)line([j,-41,j+16,1],pen*.41,'#f1dbb4')
  }
  c.restore();
  line([-20,0,20,0],pen)
 })
}
function hallHit53(d,pt){
 const {wide,mast}=hallDims53(d.i,fortLevel(s)),x=pt[0]-d.hall[0],y=d.hall[1]-pt[1];
 return y>=-10&&y<=mast+6&&Math.abs(x)<=wide+4
}
function hallElevation53(i,n,t,atlas=null,lights=false){
 const {scale}=hallDims53(i,n);
 local(0,0,scale,()=>elevation54(i,false,n,lights,atlas,t))
}

// Keep both the court floor and the stairs fixed so saved processions, sleepers,
// visiting relatives and the wardens stay attached to their old coordinates.
function timberCourt53(n,i){
 const first=n===1;
 path('M29 210L27 66L405 65L410 210ZM28 120H111M120 120H410',2,paper);
 if(first){
  const peak=[19,23,14,11,19,15,26][i];
  for(const sign of [-1,1])local(218,peak,1,()=>{
   c.scale(sign,1);
   const dy=66-peak;
   path('M0 -5Q98 '+(.55*dy)+' 204 '+dy+'l-6 7L0 3Z',2,reed52[i]);
   for(let j=4;j<200;j+=8)line([j,dy*j/200-3,j+6,dy*j/200+6+(j%3)],1,'#876948');
   line([0,4,181,dy+3,181,208-peak],2.7,'#684730');
   line([0,6,82,dy],2.8,'#684730')
  });
  for(let j=46;j<396;j+=19)line([j,71,j+(j%4)-2,119],.8,'#bbaa8b');
  path('M29 69H407M218 22V68M35 103L68 70M397 100L362 71M35 153L63 121M400 164L362 121M41 201H401',2.3,'','#674631');
  if(i===1||i===6)path('M31 194H407M89 195V201M109 201V208M305 195V201',1.35);
  if(i===3||i===5)path('M302 72L353 119M300 118L354 72',2.1);
  if(i===2||i===4)for(const x of [115,327])line([x,46,x,65],2);
 }else{
  path('M30 63L93 28L339 28L408 63Z',2.1,roofInk53[i]);
  for(let j=96;j<338;j+=9)line([j,31,j-22,60],1,'#e5d4b0');
  localRoof53(i,214,63,85,52);
  path('M29 64H410M31 64V208M405 62V208M268 66V119M343 121V208M115 64V119',2.5);
  for(const x of [269,342])path('M'+(x-16)+' 70l32 32m0 -32l-32 32',1.8,'','#67432d')
 }
}
function gallery53(n,t){
 const i=chosen;
 if(n===3){
  if(i===1||i===6)path('M164 57V5H179V16H202V5H220V16H246V5H263V57Z',2,paper);
  else localRoof53(i,219,44,61,50);
  path('M161 44H277M183 45V60M255 45V60',2.1);
  return
 }
 const y=n===5?-54:-12;
 local(220,y,1,()=>{
  const H=72-y;
  path('M-136 '+H+'V1H136V'+H+'Z',2,paper);
  sectionCrown54(i,n);
  if(n===5){
   for(const x of [-82,82]){
    path('M'+(x-40)+' 11h80v31h-80Z',1.5,'#e2ccb0');
    for(let f=-37;f<=31;f+=8)line([x+f,16+f%4,x+f,39],2.7,roofInk53[i])
   }
   path('M-134 46H134M-36 6V44M36 6V44',2.2);
   local(0,9,.86,()=>hangingShield(0,0,armsOf(i),t))
  }
 });
 for(let j=0;j<7;j++){
  const x=111+j*36;
  local(x,34,1,()=>path('M-9 0V-24L0 -35L9 -24V0ZM0 -28V0M-9 -15H9',1.65,paper))
 }
 if(n===5)for(const x of [130,309])local(x,3,.74,()=>hangingShield(0,0,armsOf(i),t))
}
function lowCellar53(t,e){
 // In peacetime a simple store and watch bench. The timber pen below the loft
 // can still hold a detainee as soon as an existing or new docket arrives.

 path('M42 102V178H399V102ZM42 107H399M45 145L82 108M396 141L364 108M51 176V110M390 109V177',2,'#f6eedc');
 for(let x=57;x<388;x+=24)line([x,110,x+1,175],.9,'#b4a486');
 path('M109 104H398M175 177H399',2.3,'','#684632');
 staircase(168,177,99,102,9);
 for(const x of [77,214,247])local(x,176,.72,()=>saltBarrel());
 path('M281 177V122H377V177M279 132H379M279 163H379M284 178H378',2,'#e1d3b9');
 if(e&&e.exit==null&&t>=e.inside){
  const trip=gaolTrip(e,t),x=168+(trip[0]-58)*.62,y=116+(trip[1]-98)*.57;
  tagFace({docket:e,person:kin(s,e.uid)},x,y);
  prisoner(x,y,trip[2],t,trip[3],'wait',.72)
 }
 for(let x=288;x<377;x+=14)line([x,123,x,176],2.2,'#795531');
 if(!e)line([284,166,372,131],2.6,'#795531');
 keepGuard(194,177,1,t,armsOf(chosen),false,.78,'jail');
 return true
}
function hallStages53(v){
 const n=fortLevel(v);
 return '<details class="parish51 hall53"><summary>영주성 성장 단계　'+n+' / 5</summary>'+
 '<div class="stages51">'+[1,2,3,4,5].map(j=>'<div class="'+(j===n?'now51':'')+'"><canvas width="416" height="436" data-keep="'+j+'" aria-label="'+fortNames[j]+'"></canvas>'+j+'단계</div>').join('')+
 '</div><small>'+fortStyles[v.i]+' · '+(n<5?'다음 단계　'+fortNames[n+1]:'증축 완료')+'</small></details>'
}
function drawHallStages53(root){
 const el=root.querySelector('.hall53');
 if(!el)return;
 el.ontoggle=()=>{
  if(!el.open||el.dataset.ready)return;
  for(const pic of el.querySelectorAll('[data-keep]'))sketch(pic,()=>local(104,207,1,()=>hallElevation53(chosen,+pic.dataset.keep,3)));
  el.dataset.ready='1'
 }
}
