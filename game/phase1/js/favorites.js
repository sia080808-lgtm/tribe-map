// The stars in the folio, prayer menu and world list all reference the original uid.
function star50(uid){
 const g=world.grace;
 if(g.pinned.includes(uid))g.pinned=g.pinned.filter(id=>id!==uid);
 else if(living45(uid))g.pinned.unshift(uid);
 save()
}
function starControl50(p){
 const set=world.grace.pinned.includes(p.uid);
 return '<button id="star50" data-do="key50:mark" aria-pressed="'+set+'" aria-label="'+(set?'관심 해제':'관심 등록')+'">'+(set?'★':'☆')+'</button>'
}
function favoritePage50(filter){
 const rows=world.grace.pinned.map(living45).filter(Boolean).map(({p,v})=>{
  const a=arms49(v,p),gift=activeGift45(p,v.t),ask=requestFor45(p.uid);
  const hurt=!!(p.rescue==='부상'||p.custody||p.flight||p.mission==='prisoner'||healthScore(v,p)<40);
  const state=p.custody||p.mission==='prisoner'?'수감 중':p.rescue==='부상'?'부상':p.flight?'피난 중':a?.role||atVillage(v.i,()=>duty(p));
  return {v,p,a,ask,gift,hurt,state}
 });
 const opts=[['전체',x=>true],['위기',x=>x.hurt],['복무 중',x=>x.a],['기도',x=>x.ask],['가호',x=>x.gift]];
 const tabs=opts.map(([name,fn],j)=>'<button data-do="key50:list:'+j+'" aria-pressed="'+(j===filter)+'">'+name+' '+rows.filter(fn).length+'</button>').join('');
 const items=rows.filter(opts[filter][1]).map(({v,p,a,ask,gift,hurt,state})=>{
  const uid=p.uid;
  return '<article class="fav50"><button class="mark50" data-do="key50:drop:'+uid+'" aria-label="'+esc(p.name)+' 관심 해제">★</button>'+
   '<button class="see50" data-do="relative'+v.i+'-'+p.id+'"><canvas width="186" height="152" data-star="'+uid+'"></canvas><span><small>'+villages[v.i]+'</small><strong>'+esc(p.name)+'</strong><em class="'+(hurt?'warn50':'')+'">'+esc(state)+'</em></span></button>'+
   '<div><button data-do="key50:watch:'+uid+'">따라가기</button><button data-do="soul:'+uid+'">'+(ask?'기도 도착':gift?gifts45[gift.k][0]+' 중':'개인 가호')+' ›</button></div></article>'
 }).join('');
 const empty=rows.length?'해당하는 인물이 없어요.':'인물 장부에서 ☆을 누르면 일곱 영지의 관심 인물을 여기에 모아 볼 수 있어요.';
 return ['관심 인물 <button class="open50" data-do="f45:tab:1">개인 가호 ›</button>'+wheat49(world.grace),
 '<div class="tabs45 filters50">'+tabs+'</div><section class="stars50" id="stars50">'+(items||'<div class="empty50"><b>☆</b>'+empty+'<button data-do="f45:tab:1">주민 찾기 ›</button></div>')+'</section>']
}
function paintStars50(){
 for(const el of document.querySelectorAll('canvas[data-star]')){
  const entry=living45(el.dataset.star);if(!entry)continue;
  const {v,p}=entry;
  atVillage(v.i,()=>sketch(el,()=>{line([8,68,83,68],1.1,leaf48);likeness(p,46,67,1.34,0)}))
 }
}
function follow50(uid){
 const target=living45(uid);if(!target)return;
 const {p,v}=target,dep=deployment50(p);
 const hurt=world.aid?.find(e=>e.uid===p.uid&&!e.dead);
 if(hurt)return watchAction(null,hurt,uid);
 if(dep?.z){
  if(dep.z===V(dep.z.b).rising)return trackBorder(dep.z.b,uid);
  if(dep.z.line&&dep.u.enter<=clock())return watchAction(dep.z,null,uid);
  if(dep.r){hide();setView(true,v.i,false);mountWatch='march'+dep.r.id;marchFollow={z:dep.z,uid};render();return}
 }
 if(dep?.back||dep?.occupied!=null){
  hide();setView(false,dep.back?.b??dep.occupied,false);
  const pt=dep.back?tread(dep.back.path,(clock()-dep.back.t)/(dep.back.end-dep.back.t)):occupierPose(dep.u,clock()).pt;
  cx=pt[0];cy=pt[1]-30;zoom=2.6;bound();hud();render();return
 }
 setView(false,v.i,false);return watch(p.id)
}
function favoriteCommand50(k){
 const [,act,arg]=k.split(':');
 if(act==='mark'){
  const p=leaf40.p;star50(p.uid);$('star50').outerHTML=starControl50(p);return
 }
 if(act==='watch')return follow50(arg);
 const offset=$('stars50')?.scrollTop||0;
 if(act==='drop')star50(arg);
 const filter=act==='list'?Number(arg||0):leaf45.filter||0;
 openPane(view?'prayers':'pray',{i:leaf45?.i??chosen,tab:6,filter});
 if(act==='drop')$('stars50').scrollTop=offset
}
