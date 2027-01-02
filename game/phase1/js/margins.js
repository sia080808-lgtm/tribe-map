// Map lettering is measured in CSS pixels so that a phone and a tablet keep a similar hierarchy.
function mapLabel(i){
 const [,,x,y]=towns[i],a=V(i),hot=conflict(i),night=darkness(clock()+acc)>.78;
 const fg=night?'#f7ecda':ink,base=night?'#20354d':paper;
 const selected=i===chosen,color=selected?(night?'#ffce88':verm):fg;
 const k=limit(h/400,.77,1.52)/sc*aw/W;
 local(x,y,k,()=>{
  const size=selected?15:14;
  c.font='bold '+size+'px Book,serif';
  c.textBaseline='middle';c.textAlign='left';
  const label=villages[i],num=ruinLabel(a)||(atlasMode===1?items[i]+' '+stock(a,i):atlasMode===2?count(a)+'명':'');
  const len=c.measureText(label).width;
  const left=-(len+18)/2,tx=left+18;
  const outline=(str,u,v,cl)=>{
   c.strokeStyle=base;c.lineWidth=4.6;c.strokeText(str,u,v);c.fillStyle=cl;c.fillText(str,u,v)
  };
  outline(label,tx,0,color);
  dot(left+6,0,9,base);
  local(left+6,-.5,selected?.48:.43,()=>{
   path('M-14 -14Q0 -12 14 -15Q16 7 0 19Q-16 10 -14 -14Z',1.65,color,color);
   device(i,0,-.5,1,base)
  });
  if(selected&&!num)line([left,11,tx+len,10.7],.83,color);
  if(num){
   c.font='12px Book,serif';
   // The two southern settlements sit directly above the bottom controls.
   outline(num,tx+len+6,0,fg)
  }
  if(hot||requestCount45(a))local(left-10,0,.5,()=>{
   if(!hot){const m=c.getTransform();prayerPins45.push({i,x:m.e/dpr,y:m.f/dpr,trial:!!current47(a)})}
   const col=night?'#ffcb77':verm;
   if(hot){c.translate(-13,-15);path(iconPaths.crossed,6,'',base);path(iconPaths.crossed,2.55,'',col)}
   else if(current47(a)){
    const mark='M-8 14H8M0 13V-14M-14 -7H14M-15 4L-10 -7L-5 4M5 4L10 -7L15 4M-16 4H-4Q-10 13 -16 4ZM4 4H16Q10 13 4 4Z';
    path(mark,5.3,'',base);path(mark,2.38,'',col)
   }else path('M0 -16Q1 -2 12 0Q2 3 0 16Q-2 3 -12 0Q-1 -3 0 -16Z',1.7,col,col)
  })
 })
}
function crestMark(i){
 return '<svg class="seal" viewBox="-20 -19 40 41" aria-hidden="true"><path d="M-14 -14Q0 -12 14 -15Q16 7 0 19Q-16 10 -14 -14Z"/><path d="'+devices[i]+'"/></svg>'
}
function readingPane(k){
 main.classList.toggle("ledgerOpen",["network","log","updatePage"].includes(k));
 const pane=$('pane');
 pane.classList.toggle('chronicle',k==='sundial'||k==='older');
 main.classList.toggle('reading',(k==='sundial'||k==='older')&&!view&&zoom===1);
}
function watchBook(full){
 const list=world.dusk.records;
 const total=world.v.reduce((n,v)=>n+v.people.filter(sleeping).length,0);
 const guards=world.v.reduce((n,v)=>n+watchmen(v),0);
 let html='<div class="census"><span>일곱 영지</span><span>취침 '+total+'명</span><span>야경 '+guards+'명</span></div>';
 if(!list.length)html+='<p>아직 고요합니다. 밤이 되면 야경대와 밀사가 움직입니다.</p>';
 for(const e of list.slice(0,full?36:3)){
  html+='<button class="nightEntry" data-do="enter'+e.i+'"><span>'+crestMark(e.i)+villages[e.i]+' · '+esc(e.kind)+'<small>'+date(e.t).split(' · ')[0]+'</small></span>'+esc(e.text)+'</button>'
 }
 if(list.length>3)html+=wide(full?'sundial':'older',full?'최근 기록':'전체 기록 · '+list.length+'건');
 return html
}
