// Reuse the local nib, paper, heraldry and costume. All offsets are ground contacts.
function inkTent(x,y,q){
 local(x,y,1,()=>{
  c.scale(1,.21+.79*smooth(.03,.7,q));
  path('M-34 0Q-16 -14 -10 -44L11 -40Q19 -18 32 -3L4 2Z',1.9,paper);
  path('M-10 -44Q-5 -16 4 2M-12 -48L-9 -41M-7 -47L-12 -41M15 -22L41 -1M-24 -13L-42 1',1.65);
  path('M-21 0L-11 -29Q-12 -10 -6 1Z',1.6,ink);
  line([8,-26,12,-14,18,-6],1.15)
 })
}
function hayWagon(dir,distance){
 local(0,0,1.5,()=>{
  carter(dir,distance);c.scale(dir,1);
  local(0,.55*sin(distance*.31),1,()=>{
   path('M-16 -10Q-14 -15 -10 -15Q-7 -23 -3 -19Q3 -24 6 -17Q12 -17 13 -10L11 -5H-14Z',1.6,paper);
   path('M-14 -13l-4 -2M8 -13l7 -4M-8 -17l-1 -5M-4 -16l-3 4M0 -18l2 6M6 -15l3 3',1.2);
   path('M-17 -10L14 -9L11 -3L-14 -3ZM12 -5L21 -4',1.7,paper)
  });
  for(const a of [-9,7])local(a,0,1,()=>{
   dot(0,0,5);dot(0,0,3.5,paper);c.rotate(distance/7.5);
   line([-3.5,0,3.5,0],1);line([0,-3.5,0,3.5],1)
  })
 })
}
function wellMeeting(n,t,q){
 path('M-15 -14L-14 -1Q-1 4 15 -1L16 -15Z',1.85,paper);
 path('M-16 -14Q-1 -23 16 -15Q1 -8 -16 -14Z',1.7,ink);
 path('M-13 -17L-14 -34L13 -35L13 -16M0 -34V-17M-13 -7L12 -6M-7 -11V-7M5 -6V0',1.65);
 dot(0,-34,2.6);
 for(let j=0;j<n;j++){
  const side=j%2?1:-1;
  local(side*(31+Math.floor(j/2)*29+18*(1-smooth(0,.48,q))),j*3,.91,()=>{
   c.scale(-side,1);c.rotate(.05+.055*sin(t*2.8+j));
   line([-4,-9,-5,0,0,0,4,-8],2);
   civilian(chosen,j);line([6,-21,14,-18,11,-25],2)
  })
 }
}
function inkAction(d,part,layer,at,fade,factor){
 const {beat:b,q}=part,k=b.k,t=clock()+acc;
 const a=armsOf(part.from??chosen),home=armsOf(chosen);
 const [x,y]=at;
 const draw=fn=>layer(y+3,()=>local(x,y,1,()=>{c.globalAlpha*=fade;fn()}));
 if(k==='ladder')draw(()=>{
  c.scale(x<d.hall[0]?1:-1,1);
  c.rotate(tween(1.38,.31,smooth(0,.41,q)));
  line([-8,0,-9,-77],2.55);line([8,0,7,-76],2.55);
  for(let i=8;i<75;i+=10)line([-8,-i,7,-i-1],1.9);
  const climb=smooth(.38,1,q);
  local(0,-climb*48,.83,()=>{
   c.rotate(-.17);path('M-7 -28H7L9 -9L-9 -8Z',2,ink);helm(a,ink,paper);
   for(const f of [-1,1]){
    const h=f*5*sin(climb*16);
    line([6*f,-24,13*f,-22,10*f,-30+h],2.5);line([4*f,-9,7*f,-6+h,6*f,1+h],2.5)
   }
  })
 });
 else if(k==='ram')draw(()=>{
  c.scale(d.out[0]===1?-1:1,1);
  const hit=(q*2)%1,push=smooth(.27,.45,hit)-smooth(.49,.88,hit);
  c.translate(15*push-6,0);
  for(const u of [-27,1])local(u,0,1,()=>{
   line([-6,-11,-11,0,-8,0,5,-9,8,0,11,0],2.3);
   c.rotate(.14*push);path('M-8 -27L7 -28L9 -8L-9 -7Z',2,ink);helm(a,ink,paper)
  });
  path('M-45 -18L17 -19L18 -10L-45 -9Z',2,paper);
  path('M-43 -14L-9 -15M10 -19V-10M14 -19V-10',1.4);
  for(const u of [-27,1])line([u-4,-23,u,-13,u+6,-16],2.6);
  if(hit>.43&&hit<.56)path('M21 -22l4 -7M25 -17l7 -1M23 -10l5 5',2)
 });
 else if(k==='camp')draw(()=>{inkTent(-16,0,q);troop(28,2,true,false,0,t,a,'watch')});
 else if(k==='kneel')draw(()=>{
  const bend=smooth(.09,.67,q);
  line([-4,-10+6*bend,-5-10*bend,0,0,0,7,-10+6*bend,9,0,13,0],2.65);
  c.translate(0,5*bend);c.rotate(.48*bend);
  civilian(home,1);
  if(b.who==='lord'){path('M-9 -34L-11 -43L-4 -38L1 -44L5 -38L10 -42L9 -34Z',1.6,paper);shield(home,-8,-16,.58)}
  line([6,-19,15,-17,22,-22-5*bend],2.1)
 });
 else if(k==='banner')draw(()=>{
  line([0,0,1,-68],2.3);dot(1,-69,2);
  const down=smooth(.03,.5,q),up=smooth(.5,.93,q);
  local(0,-64+44*(down-up),1,()=>{
   c.scale(1+.07*sin(t*5),1);
   path('M1 0Q11 -4 21 0T38 1L32 9L37 18Q25 21 17 18T0 18Z',1.7,q<.5?ink:verm);
   device(q<.5?(a===home?chosen:a):home,14,9,.8,paper)
  });
  troop(-15,1,false,false,0,0,home,'halt')
 });
 else if(k==='mourn'){
  const track=sceneTrack(d,part,scenePlaces(d)),pos=track.total-Math.min(112,track.total)*(1-q);
  const [u,v,f]=track.point(pos);
  if(!sceneLevel(d.i,[u,v],factor))return true;
  layer(v,()=>local(u,v,1,()=>{
   c.globalAlpha*=fade;c.scale(f,1);
   for(const j of [-1,1])villager({x:19*j,y:0,job:9,id:j+4,dir:1,phase:0,home:d.i,child:0});
   c.translate(0,1.2*sin(t*6));
   path('M-26 -22L-21 -28L12 -29L26 -23L25 -13H-25Z',2,paper);
   path('M-25 -22H25M-4 -18H5M0 -21V-14',1.7)
  }))
 }
 else if(k==='murmur'&&b.at==='square')draw(()=>wellMeeting(3,t,q));
 else return otherAction(k,q,t,a,home,draw);
 return true
}
function warningSite(k){
 return ({hunger:'barn',war:'gate',succession:'hall',creed:'barn',default:'gate',return:'road',league:'road'})[k]||'square'
}
function stageHint(d){
 const list=sceneBooks.get(world)?.brewing||[],spot=director.shot?.spot;
 return (spot?.k==='brewing'&&list.find(b=>b.at===d.i&&b.k===spot.what))||
  list.find(b=>b.at===d.i||b.from===d.i);
}
function stageWarning(d,layer,factor,mix){
 if(!mix)return;
 const warn=stageHint(d);
 if(!warn)return;
 const {k,pct,from}=warn,t=clock()+acc,night=darkAt(t),arm=armsOf(chosen);
 const [x,y]=scenePlaces(d)[warningSite(k)];
 if(sceneLevel(chosen,[x,y],factor)!==2)return;
 layer(y+2,()=>local(x,y,1,()=>{
  c.globalAlpha*=mix;
  const folk=(u,v,id,dir=1,move=false)=>villager({x:u,y:v,job:9,id,dir,phase:move?0:1,home:d.i,child:0});
  if(k==='revolt'){
   if(night)wellMeeting(2+Math.floor(pct/45),t,1);
   else{folk(-14,0,1);folk(14,0,2,-1)}
  }else if(k==='hunger'){
   for(let i=0;i<2+Math.floor(pct/35);i++)folk(-i*19,i*9,i+1);
   path('M5 -16Q12 -8 19 -16Z',1.9,paper)
  }else if(k==='war'){
   troop(0,0,false,false,0,t*4,arm,'watch');
   if(from===chosen)drawCart({x:-45,y:4,dir:1,s:0})
  }else if(k==='creed'||k==='succession'){
   folk(-18+6*sin(t),2,1,1,true);folk(13,0,2,-1);
   if(night)path('M1 -26L-5 -20V-9H5V-20ZM-4 -20H4M-9 -22L-14 -25M9 -22L13 -26M0 -29V-34',1.8,paper)
  }else if(k==='return')inkTent(0,0,1);
  else if(k==='league'||k==='default'){
   const u=k==='league'?sin(t*.7)*31:0;
   folk(u,0,3,1,k==='league');
   local(u+10,-21,1,()=>path('M-6 0H6V8H-6ZM-6 0L0 5L6 0',1.6,paper))
  }
 }))
}
function familyActors(d,part,layer,factor,mix){
 const [x,y]=part.pt,q=part.q,t=clock()+acc;
 if(!sceneLevel(chosen,part.pt,factor))return;
 if(part.kind==='farewell'){
  paintActors(d,{...part,beat:{k:'mourn',who:'folk',at:'church'}},layer,factor,zoom<1.6?1:2);
  return
 }
 layer(y+4,()=>local(x,y,1,()=>{
  c.globalAlpha*=smooth(0,.08,q)*(1-smooth(.90,1,q));
  const gap=part.kind==='birth'?22:part.kind==='wedding'?16+37*(1-smooth(.08,.58,q)):18;
  if(part.kind==='walk')c.translate((q-.5)*104,0);
  for(const [p,side] of [[part.a,-1],[part.b,1]])if(p){
   if(side===1)c.globalAlpha*=.4+.6*mix;
   const walking=part.kind==='walk'||part.kind==='wedding'&&q<.52;
   if(walking)villager({...p,job:9,phase:0,dir:part.kind==='walk'?1:-side,x:side*gap,y:side*2});
   else likeness(p,side*gap,0,1,t,side===1)
  }
  if(part.kind==='birth'){
   c.rotate(.07*sin(3*t));path('M-14 -17L15 -17L11 -5H-11ZM-15 -6Q0 5 16 -6',2,paper);
   path('M-10 -18Q-6 -29 0 -18M1 -18Q5 -22 11 -18',1.6,paper)
  }else if(part.kind==='wedding'&&q>.52){
   path('M-4 -43L-9 -49M0 -46V-54M5 -43L11 -48',1.9)
  }
 }))
}
