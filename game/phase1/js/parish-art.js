// One elevation for the street, the church register and the upgrade drawings.
function churchHit51(v,d,pt){
 const {scale,wide,roof}=profile51(v.i,churchStage(v));
 const x=pt[0]-d.shrine[0],y=d.shrine[1]-pt[1];
 return y>=-6&&y<=roof*scale+4&&Math.abs(x)<=Math.min(61,wide+3)
}
function parishFront(v){
 const n=churchStage(v),z=profile51(v.i,n).scale;
 churchDrawing51(v,n,!ruins.has(v));
 // The medical plaque stands beside the church, clear of its windows.
 if(v.clinic?.level)local(profile51(v.i,n).wide+1,0,.61,()=>{
  path('M0 1V-26H17M1 -20L7 -26',1.8);
  local(-7,-4,.78,()=>clinicSign(1));
  if(v.clinic.level>1){
   path('M-4 0V-24H17L29 -26V-3L15 0ZM15 0V-24M19 -12H24V-19H19Z',1.65,paper);
   ridge54(v.i,2,-4,-24,19,12,11);local(-15,5,.85,()=>clinicSign(1))
  }
 });
 if(v.worship?.lore?.saints.some(h=>h.dead))local(-profile51(v.i,n).wide-4,2,.78,()=>{
  dais48(-5,0,v.t+acc,.71,book47(v)?.files.some(f=>f.martyr));tuft(-11,1,.72)
 })
}
function churchDrawing51(v,n,lights=false){
 local(0,0,profile51(v.i,n).scale,()=>elevation54(v.i,true,n,lights))
}

// The progress plate is a read-only drawing of all four stages, including
// future stages. Previewing it never edits the active parish or the save.
function parishCard51(v){
 const n=churchStage(v),a=v.parish;
 const progress=n===4?100:limit(Math.floor(a.work*100/churchCost[n]),0,99);
 return '<section class="parish51"><button class="visit51" data-do="seeChurch'+v.i+'">'+
  '<canvas id="chapel51" width="224" height="252"></canvas><span><b>'+churchNames[n]+'</b><small>'+parishStyle51(v)+'</small>'+
  '<small>'+(n===4?'증축 완료':'증축 '+progress+'%　·　'+construction(v))+'</small></span><strong>내부 보기 ›</strong></button>'+
  '<details><summary>교회 성장 단계　'+n+' / 4</summary><div class="stages51">'+[1,2,3,4].map(j=>
   '<div class="'+(j===n?'now51':j>n?'next51':'')+'"><canvas width="224" height="252" data-church="'+j+'"></canvas>'+churchNames[j]+'</div>').join('')+
  '</div><small>작은 예배당에서 시작해 '+parishStyle51(v,4)+'까지 자라요. 예배에 많이 참여하고 교세가 강할수록 증축이 빨라져요.</small></details></section>'
}
function paintParish51(v){
 for(const el of document.querySelectorAll('#chapel51,canvas[data-church]')){
  const stage=Number(el.dataset.church)||churchStage(v);
  sketch(el,()=>local(56,118,1,()=>churchDrawing51(v,stage,false)))
 }
}
