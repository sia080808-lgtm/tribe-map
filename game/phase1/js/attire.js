// The register and map both read appearance50 at the time of drawing.
function garment49(p,z,t){
 return ageOf(p,t)<12?'아이 옷':p.sex==='여'?veils[z.women]:doublets[z.men]
}
function labels49(v,p){return appearance50(v,p).labels}
function trip49(labels){
 return '<div class="labels49">'+labels.map(x=>'<span>'+x+'</span>').join('')+'</div>'
}
function summary49(v,p){
 const labels=labels49(v,p);
 return '<button class="mini49" data-do="tab40-attire" aria-label="차림과 무기 확대"><canvas width="900" height="170" id="mini49"></canvas>'+trip49(labels)+'</button>'
}
function plate49(v,p,j=0){
 const z=v.trends[j]||v.styles,{a,z:mine,labels,civil}=appearance50(v,p);
 const note=a?[a.role,a.ride?'기마':a.ranged?'궁병':a.k==='fork'?'봉기군':'보병'].filter((x,i,t)=>i===0||t[0]!==x).join(' · '):ageOf(p,v.t)<12?'아이 옷':clothNames[mine.cut]+(v.arts?.trim&&p.coins>=5?' · 금실 옷깃':'');
 const trends=v.trends.length?v.trends:[v.styles];
 const title=j?'지난 유행':'지금 유행';
 $('legend40').innerHTML='<b>'+esc(p.name)+'</b><small>'+rankName(p)+' · '+ageOf(p,v.t)+'세</small>';
 $('plot40').innerHTML='<div class="attire49"><canvas width="1080" height="498" id="personal49" role="img" aria-label="'+labels.join(' · ')+'"></canvas>'+trip49(labels)+'<small>'+note+'</small></div>';
 $('info40').innerHTML='<div class="parish49"><b>'+villages[v.i]+'의 '+title+'</b><span>'+z.year+'년</span></div>'+
 '<canvas id="trend49" width="900" height="273" role="img" aria-label="'+[veils[z.women],doublets[z.men],bladeNames[z.blade]].join(' · ')+'"></canvas>'+trip49([veils[z.women],doublets[z.men],bladeNames[z.blade]])+
 '<div class="detail49">'+houses[v.i].dress+' · '+clothNames[z.cut]+'</div>'+
 '<div class="detail49 gem49"><canvas id="badge49" width="118" height="118"></canvas><span>'+jewelNames[z.jewel]+'<small>'+(z.source!=null?villages[z.source]+'에서 들여온 장식':'영지의 장식')+'</small></span></div>'+
 '<div class="years49">'+trends.map((t,n)=>'<button data-do="tab40-attire-'+n+'" aria-pressed="'+(n===j)+'">'+t.year+'년</button>').join('')+'</div>'+
 '<details class="notes49"><summary>유행과 개인 차림 자세히</summary>'+
 (a?'<div>평상시　'+garment49(p,mine,v.t)+' · '+bladeNames[mine.blade]+' · '+jewelNames[mine.jewel]+'</div>':'')+
 '<small>옷과 장신구는 5년마다, 무기고의 검은 15년마다 바뀌어요. 무장을 풀면 그때의 유행과 개인 취향에 맞게 옷을 입어요.</small></details>';
 atVillage(v.i,()=>{
  personalPlate49($('personal49'),p,true);
  sketch($('trend49'),()=>{
   c.scale(1.5,1.5);
   for(const [n,sex] of ['여','남'].entries()){
    const model={uid:'plate',id:n,sex,birth:v.t-25*96,home:v.i,coins:4,taste:v.i};
    local(50+100*n,84,1.64,()=>{
     c.scale(n?-1:1,1);line([-5,-9,-5,0,-2,0],2);line([4,-9,6,0,9,0],2);
     dressResident(model,true,false,z);line([6,-20,13,-15,11,-12],2.1)
    })
   }
   local(250,68,1.02,()=>bladeSample(z.blade));
   for(const x of [50,150,250])line([x-31,85,x+31,85],1,leaf48)
  });
  sketch($('badge49'),()=>medal49(29.5,29.5,1.16,z.jewel))
 });
 $('info40').scrollTop=0
}
function medal49(x,y,z,id){
 local(x,y,z,()=>{
  dot(0,0,22,ink);dot(0,0,20,wheat48);dot(0,0,18,wine48);
  device(id,0,0,1.24,wheat48);
  for(let j=0;j<12;j++){c.rotate(Math.PI/6);dot(0,19,.82,wine48)}
 })
}
function sample49(a,blade){
 if(!a||a.k==='sword')return local(0,18,1,()=>bladeSample(a?0:blade));
 const k=a.k;
 if(k==='fork'){path('M-8 -34V-15H8V-34M0 -34V33',2.5);return}
 if(k==='bow'||k==='short'){
  const l=k==='bow'?34:25;
  path('M-9 -'+l+'Q16 -14 7 0Q16 14 -9 '+l+'Z',1.65);
  line([-24,0,25,0,20,-3,20,3,25,0],1.8);return
 }
 if(k==='cross'){
  path('M-3 31L-2 -30H2L3 31ZM-27 -12Q0 -31 27 -12L0 5Z',2,paper);
  line([0,7,0,-32,-3,-27,3,-27,0,-32],1.7);return
 }
 line([0,-27,0,33],3);
 if(k==='hammer'||k==='axe')path(k==='axe'?'M-6 -28L16 -31Q25 -21 17 -9L-6 -18Z':'M-13 -30H14V-18H-13Z',2,ink);
 else path('M0 -38L-5 -20H5ZM-5 -15H5',1.8,ink)
}
function personalPlate49(el,p,large=false){
 const v=V(p.home),{z,a:gear,age,civil,blade}=appearance50(v,p);
 sketch(el,()=>{
  const f=large?1.8:1.5;
  c.scale(f,f);c.translate(0,large?72:29);c.scale(large?1.34:.61,large?1.34:.61);
  for(let i=0;i<3;i++){
   const x=(50+100*i)/(large?1.34:.61);
   local(x,0,1,()=>{
    if(large){
     path('M-34 38V-20Q-32 -39 0 -47Q32 -39 34 -20V38M-30 38V-19Q-30 -35 0 -43Q30 -35 30 -19V38',.72,'',leaf48);
     path('M-34 38H34M-37 41H37M-34 -18H-28M28 -18H34',1.3,'',leaf48)
    }
    if(i===0)likeness(p,gear?-4:0,36,gear?1.28:1.50,0);
    if(i===1&&(gear||blade!=null))sample49(gear,z.blade);
    if(i===2&&!civil){
     if(gear.ranged)local(0,6,1.83,quiver50);
     else shield(gear.i,0,-3,1.67,gear.dark)
    }else if(i===2&&age>=12){
     path('M-21 -31Q-16 -19 0 -8Q16 -19 21 -31',1.5);
     medal49(0,12,1,z.jewel)
    }
    if(i===1&&!gear&&blade==null||i===2&&age<12)line([-8,0,8,0],1.6,leaf48)
   })
  }
 })
}
