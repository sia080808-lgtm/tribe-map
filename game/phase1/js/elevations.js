// Keep the approved frontal silhouettes. Houses and workshops retain their oblique roofs.
function elevation54(i,church,n,lights=false,atlas=null,t=0){
 const mono=false,arm=armsOf(i);
 const origin=c.getTransform();
 function pennant(x,y,k){
  if(atlas){
   const q=origin.inverse().multiply(c.getTransform()).transformPoint({x,y});
   if(!atlas.pole||q.y<atlas.pole.y)atlas.pole=q;
   return
  }
  standard(arm,x,y,k,t)
 }
 const fill=mono?'#c3bdb2':roofInk53[i],wash=mono?'#e1ded5':'#eadfc9',light=paper;
 const P=(s,f=light,w=2.05)=>path(s,w,f),L=(s,w=1.55)=>path(s,w),B=(x,y,w,h,f=light)=>P('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',f);
 const at=(x,y,z,f)=>local(x,y,z,f);
 function roof(s){
  P(s,fill,2.2);c.save();const q=new Path2D(s);c.clip(q);
  c.strokeStyle=light;c.lineWidth=.82;c.beginPath();
  for(let j=-200;j<170;j+=5.6){c.moveTo(j,-175);c.lineTo(j+77,10)}c.stroke();c.restore();L(s,1.8)
 }
 function cross(x,y,k=1){at(x,y,k,()=>L('M0 1V-19M-7 -12H7',2.9))}
 function banner(x,y,k=.66){pennant(x,y,k*.81)}
 function top(x,y,k=1){church?cross(x,y,k):banner(x,y,k*.68)}
 function slit(x,y,w=4,h=12){at(x,y,1,()=>P('M-'+w/2+' 0v-'+h+'h'+w+'v'+h+'Z',ink,1));if(lights&&h>=6&&w<=8)pane49(x,y-h*.5,w*.73,h*.65)}
 function row(x,y,n,g=12,w=4,h=12){for(let j=0;j<n;j++)slit(x+j*g,y,w,h)}
 function arch(x,y,w,h,dark=true){
  at(x,y,1,()=>{P('M-'+w+' 0V-'+h*.62+'Q-'+w+' -'+h*.86+' 0 -'+h+'Q'+w+' -'+h*.86+' '+w+' -'+h*.62+'V0Z',dark?ink:paper,1.8);if(lights&&dark&&w<6)pane49(0,-h*.44,w*1.3,h*.54)})
 }
 function gate(x,y,z=1){
  at(x,y,z,()=>{arch(0,0,14,29,false);arch(0,0,9,24);path('M0 -20V0M-7 -7H7',.95,'',paper);L('M-17 1H17M-20 4H20',1.8)})
 }
 function rose(x,y,r){
  at(x,y,r/14,()=>{
   dot(0,0,15);dot(0,0,13,paper);dot(0,0,11);
   if(lights)pane49(0,0,4,4);const m=petals53[i];for(let j=0;j<m;j++){c.rotate(2*Math.PI/m);dot(0,7.7,2.55,paper)}dot(0,0,3.1,paper)
  })
 }
 function bell(x,y,z=1){
  at(x,y,z,()=>{arch(0,0,11,25);P('M-7 -5Q-4 -8 -4 -14Q0 -21 4 -14Q4 -8 7 -5Z',paper,1);dot(0,-2.8,1.65,light)})
 }
 function tooth(x,y,w,n){
  at(x,y,1,()=>{const u=w/(n*2-1);let d='M0 9V-7h'+u;
   for(let j=1;j<n;j++)d+='v7h'+u+'v-7h'+u;
   P(d+'V9Z');L('M0 5H'+w,1.45)})
 }
 function brick(x,y){at(x,y,1,()=>L('M0 0H12M4 0V-5H15M9 0V5H-2',1.25))}
 function water(y){at(0,y,1,()=>{L('M-92 0H-65M-54 0H9M19 0H62M70 0H93M-72 5H-34M-28 9H-6M38 5H79M2 5H23',1.55);L('M-88 7H-83M-53 9H-45M26 9H42M59 9H67',.9)})}
 function half(x,y,w,h,n){at(x,y,1,()=>{B(0,0,w,h,wash);for(let j=0;j<n;j++){const a=j*w/n,b=(j+1)*w/n;L('M'+a+' 0V'+h+'L'+b+' 0V'+h+'Z',1.8)}})}
 function platform(){
  for(const x of [-65,-38,-12,12,38,65])at(x,0,1,()=>{P('M-3 0V-23H3V0Z',wash);L('M-3 -9L-14 -20M3 -9L14 -20',2)});
  B(-77,-26,154,6,wash);water(0)
 }
 function tower(x,y,w,h,t=4,cap=0){
  at(x,y,1,()=>{
   B(-w/2,-h,w,h);if(!cap)tooth(-w/2-3,-h,w+6,t);
   else roof('M-'+(w/2+4)+' -'+h+'L0 -'+(h+cap)+'L'+(w/2+4)+' -'+h+'Z');
   row(-w*.19,-h+24,2,w*.38,3.4,11);if(h>53)brick(-w/2+2,-12)
  })
 }
 function roundTower(x,y,r,h,k){
  at(x,y,1,()=>{
   P('M-'+r+' 0V-'+h+'H'+r+'V0Q0 6 -'+r+' 0Z');
   at(0,-h,1,()=>{roof('M-'+(r+6)+' 0L0 -'+k+'L'+(r+6)+' 0Q0 6 -'+(r+6)+' 0Z');L('M-'+r+' 8Q0 13 '+r+' 8');row(-r*.56,25,3,r*.56,3.3,11)});
   L('M-'+r+' -9Q0 -5 '+r+' -9');return
  })
 }
 function steps(x,y,n,dx,dy){
  at(x,y,1,()=>{let d='M0 0';for(let j=0;j<n;j++)d+='h'+dx+'v'+dy;L(d,2)})
 }
 function cliff(shape){P(shape,wash);L('M-72 -2l14 -14m4 12l18 -22M-41 -6l6 -6M34 -4l12 -20M58 -3l6 -10M-7 -5l8 -11',1.15)}
 const baseline=()=>L('M-87 1H86M-64 5H-27M50 5H72',1.55);
 // The hamlet starts with local timber, thatch and a few stones. Even
 // the first porch sits on its permanent foundation (jetty, piles, or ledge).
 function ground(w){L('M-'+w+' 1H'+w+'M-'+(w*.6)+' 5h17M'+(w*.36)+' 4h11',1.5)}
 function ripples(w){ground(w);L('M-35 9H-18M-9 5H9M20 9H32',1.15)}
 function landing(w,h,n){
  for(let j=0;j<n;j++){
   let x=-w+6+(w*2-12)*j/(n-1);B(x-2,-h,4,h,wash);
   if(h>=14)at(x,-h,1,()=>L('M-7 2L0 10L7 2',1.9))
  }
  B(-w,-h-2,w*2,4,wash);ripples(w+10)
 }
 function bridge(w,h,n){
  B(-w,-h,w*2,h,wash);
  const bay=w*2/n;
  for(let j=0;j<n;j++)at(-w+bay*(j+.5),0,1,()=>{
   const r=bay*.37;P('M-'+r+' 0Q-'+r+' -'+(h-5)+' 0 -'+(h-5)+'Q'+r+' -'+(h-5)+' '+r+' 0',light,2)
  });
  L('M-'+w+' -'+(h-4)+'H'+w,1.4);ripples(w+6)
 }
 function hut(x,y,z){
  at(x,y,z,()=>{
   const pitch=[45,40,49,56,42,46,43][i],slope=church?pitch+5:pitch;
   const wood=mono?'#b2aa9e':reed52[i];
   P('M-36 0L-33 -26L-12 -'+slope+'L34 -25L36 0Z',wash);
   for(let x=-28;x<35;x+=6)L('M'+x+' -23l'+(x%4)+' 22',1.05);
   P('M-34 -24L-13 -'+slope+'L8 -24V0H-35Z');
   const ridge='M-13 -'+slope+'Q4 -'+(slope-4)+' 21 -'+(slope-2)+'L41 -22L33 -24L30 -21L21 -24L6 -22Z';
   P(ridge,wood);
   for(let x=-9;x<22;x+=5)L('M'+x+' -'+(slope-3)+'L'+(x+16)+' -'+(22+Math.abs(x%3)),1);
   P('M-41 -21L-14 -'+(slope+4)+'L-10 -'+(slope+1)+'L13 -21L7 -23L-13 -'+(slope-5)+'L-33 -22Z',wood,2.5);
   L('M-27 -21V0M3 -20V0M-34 -1H35M-13 -'+(slope-6)+'V-26',2.25);
   P('M-21 0L-20 -17L-7 -18L-6 0Z',ink);path('M-18 -5L-9 -13M-14 -15L-13 -2',1.2,'',light);
   slit(21,-7,7,11);
   if(church)cross(-13,-slope-3,1.06);
   else if(n===1)pennant(-13,-slope-2,.44)
  })
 }
 function watch(x,y,k){
  at(x,y,k,()=>{
   half(-12,-49,24,49,1);B(-16,-68,32,22);slit(0,-53,20,7);if(lights)pane49(0,-56.5,9,4);
   roof('M-22 -67L0 -88L22 -67Z');banner(0,-88,.5)
  })
 }
 function chapel(x,y,k,kind=0){
  at(x,y,k,()=>{
   B(-38,-32,76,32,wash);roof('M-17 -55H21L43 -31H-1Z');
   P('M-38 0V-32L-17 -57L4 -32V0Z');L('M-42 -30L-17 -61L8 -30',2.6);
   gate(-17,0,.74);for(const a of [14,28])arch(a,-7,3.5,17);
   if(kind===0)cross(-17,-60,.87);
   if(kind===1){B(-26,-74,18,18);bell(-17,-58,.55);roof('M-30 -74L-17 -86L-4 -74Z');cross(-17,-85,.75)}
   if(kind===2){rose(-17,-36,7);cross(-17,-60,.85)}
  })
 }
 function belfry(x,y,w,h,kind){
  at(x,y,1,()=>{
   B(-w,-h,w*2,h);L('M-'+w+' -'+(h-31)+'H'+w,2.1);
   bell(0,25-h,Math.min(w/12,.91));arch(0,-11,4,h*.36);
   if(kind===0){tooth(-w-2,-h,2*w+4,3);cross(0,-h-7)}
   else{roof('M-'+(w+4)+' -'+h+'L0 -'+(h+kind)+'L'+(w+4)+' -'+h+'Z');cross(0,-h-kind)}
  })
 }
 if(n===1){
  if(i===0){hut(-8,-6,.86);L('M-43 -6H49M-31 -7V0M30 -7V0M43 -5V-20M45 -12L53 -3',2);ripples(55)}
  function sign(x,y){
   if(church)cross(x,y,.93);
   else pennant(x,y,.37)
  }
  const straw=mono?'#b2aa9e':reed52[i];
  if(i===1){
   P('M-48 0L-35 -13H27L47 0Z',wash);steps(-25,0,3,5,-4);brick(14,-6);ground(50);
   B(-25,-42,47,29,wash);brick(-22,-26);brick(6,-19);slit(13,-28,5,9);B(-10,-30,12,17,ink);
   P('M-33 -38L-20 -52L15 -49L30 -39L19 -40L14 -38L1 -40L-23 -38Z',straw);
   L('M-18 -51L-24 -39M-13 -50L-16 -39M-6 -50L-8 -39M1 -49L2 -40M9 -49L12 -40M14 -48L21 -40',1.25);sign(-17,-51)
  }
  if(i===2){
   ground(55);tuft(-43,0,.61);tuft(47,-1,.65);L('M-53 -10L-29 -7M-48 0V-14M-37 -1V-13',1.8);
   P('M-30 -23L29 -23V-3Q0 4 -30 -3Z',wash);
   L('M-25 -22V-3M-19 -22V-2M-12 -22V-1M12 -22V-1M19 -22V-2M25 -22V-3M-29 -9Q0 -4 28 -9');
   P('M-38 -20Q-26 -29 -1 -46Q18 -37 37 -20L29 -21L21 -17L13 -18L3 -15L-7 -17L-19 -16Z',straw);
   for(let x=-30;x<=30;x+=6)L('M'+x*.25+' -40L'+x+' -'+(17+Math.abs(x)*.11),1.25);
   B(-7,-16,14,16,ink);if(lights)pane49(0,-8,5,7);sign(0,-45)
  }
  if(i===3){
   ground(45);tuft(43,-1,.45);
   P('M-37 0L-7 -54L25 0Z');P('M-7 -54L14 -51L39 -3L23 -4L18 -1Z',straw);
   L('M-1 -52L24 -4M5 -51L29 -4M10 -51L35 -5',1.35);
   L('M-38 0L-3 -60M21 0L-12 -60',4);L('M-23 -22H4M-8 -46V-21M-24 -20L-11 -33M4 -20L-6 -31',2);
   B(-15,-19,14,19,ink);if(lights)pane49(-8,-9,5,7);sign(-8,-55)
  }
  if(i===4){
   B(-42,-5,84,5,wash);L('M45 0L47 -30M47 -23L37 -5M-47 -2V-16',2.4);ripples(54);
   half(-33,-26,65,21,4);P('M-40 -25L-28 -41L21 -40L39 -25L29 -26L20 -24L4 -26L-10 -24Z',straw);
   for(let x=-28;x<23;x+=6)L('M'+x+' -40l'+x*.3+' 14',1.25);
   B(-23,-22,12,17,ink);slit(9,-14,6,8);slit(23,-14,6,8);sign(-23,-41)
  }
  if(i===5){
   landing(39,16,4);half(-24,-38,48,20,3);
   P('M-34 -37L-13 -55L14 -54L34 -37L25 -39L16 -36L-7 -37L-18 -35Z',straw);
   for(let x=-12;x<14;x+=4)L('M'+x+' -54l'+x+' 17',1.3);B(-7,-34,14,16,ink);if(lights)pane49(0,-26,5,7);sign(0,-55);
   L('M-18 -15L-30 1M-6 -15L-18 1M-24 -7H-12',1.7)
  }
  if(i===6){
   P('M-54 0L-25 -9L-11 -23H33L50 0Z',wash);steps(-46,0,5,7,-4.5);L('M32 -10L26 -2M40 -8L36 -2');ground(52);
   half(-7,-48,36,25,2);B(4,-38,11,15,ink);P('M-13 -46L8 -60L34 -46L18 -47L10 -45Z',straw);L('M7 -58L-5 -47M10 -58L16 -46M13 -57L25 -47');if(lights)pane49(9.5,-30,5,7);sign(8,-59)
  }
  return
 }
 if(n===2){
  if(i===0){
   landing(52,12,5);
   if(church)chapel(0,-14,.95,0);
   else{hut(12,-14,.97);watch(-32,-14,.77)}
  }
  if(i===1){
   P('M-57 0L-46 -21H36L55 0Z',wash);
   if(church){chapel(5,-21,.95);brick(20,-32)}
   else{tower(-13,-21,51,48,4);gate(-15,-21,.75);top(-15,-76,.69);hut(26,-18,.67)}
   steps(-43,0,5,6,-4.2);L('M-26 -1L0 -20M38 -3L31 -12');ground(58)
  }
  if(i===2){
   if(church){P('M-35 -2V-37H35V-2Q0 5 -35 -2Z');roof('M-43 -36Q-25 -52 0 -67Q28 -52 43 -36Q0 -29 -43 -36Z');cross(0,-65);gate(0,0,.9);for(const x of [-23,23])arch(x,-9,3,14)}
   else{roundTower(-13,-2,28,41,33);top(-13,-74,.74);hut(26,-1,.69);gate(-16,0,.69)}
   for(const x of [-52,51])tuft(x,1,.64);ground(60)
  }
  if(i===3){
   if(church){chapel(0,0,1,1);L('M-35 -23L-48 0M34 -29L48 0',2.8)}
   else{watch(22,-1,.87);half(-43,-33,54,33,2);roof('M-51 -32L-17 -69L19 -32Z');B(-24,-24,14,24,ink);L('M-47 -28L-12 -74M13 -28L-22 -73',2)}
   ground(56)
  }
  if(i===4){
   B(-54,-8,104,8,wash);
   if(church){chapel(13,-8,.79);bell(-37,-38,.6);L('M-48 -9V-58H-26V-9M-52 -57L-37 -70L-22 -57',2.45)}
   else{watch(30,-8,.84);hut(-14,-8,.91)}
   ripples(62)
  }
  if(i===5){
   landing(54,21,5);
   if(church)chapel(0,-22,.89);
   else{half(-39,-52,78,29,4);roof('M-49 -52L-22 -77H22L49 -52Z');B(-7,-44,14,21,ink);if(lights)pane49(0,-34,5,8);banner(0,-77,.49)}
   L('M-27 -20L-41 1M-12 -20L-26 1M-34 -10H-20',1.8)
  }
  if(i===6){
   P('M-57 0L-33 -15L-17 -30H43L55 0Z',wash);
   if(church){chapel(9,-30,.78);L('M-37 -15H-15V-29H-4',2)}
   else{tower(11,-30,51,42,4);banner(18,-79,.54);gate(9,-30,.77)}
   steps(-49,0,6,8,-5);L('M-29 0L14 -30M40 -20L28 -4M44 -13L38 -5');ground(59)
  }
  return
 }
 if(church&&n===3){
  if(i===0){bridge(61,24,2);chapel(15,-24,1.09,2);belfry(-37,-24,13,64,24)}
  if(i===1){P('M-67 0L-54 -26H49L67 0Z',wash);chapel(14,-27,1.08,2);belfry(-42,-27,16,74,0);brick(-5,-39);steps(-37,0,5,6,-5.4);ground(73)}
  if(i===2){
   roundTower(0,-4,44,57,39);B(-12,-116,24,18);bell(0,-100,.61);
   roof('M-17 -116L0 -132L17 -116Z');cross(0,-132,.78);gate(0,0,.92);rose(0,-37,10);ground(60)
  }
  if(i===3){
   half(-42,-48,84,48,4);roof('M-53 -47L0 -91L53 -47Z');B(-17,-98,34,24);bell(0,-76,.76);
   roof('M-26 -98L0 -126L26 -98Z');cross(0,-125);P('M-19 0V-36L0 -60L19 -36V0Z');gate(0,0,.89);rose(0,-38,7);ground(65)
  }
  if(i===4){belfry(-46,-2,12,87,22);chapel(20,-1,1.04,2);L('M-33 -11H-18',2.2);ripples(70)}
  if(i===5){
   landing(59,20,6);B(-34,-81,68,60);roof('M-45 -81L-24 -105H24L45 -81Z');B(-13,-120,26,15);bell(0,-105,.52);
   roof('M-19 -120L-8 -132H8L19 -120Z');cross(0,-132,.77);gate(0,-22,.93);rose(0,-63,10);for(const x of [-24,24])arch(x,-36,3,23)
  }
  if(i===6){P('M-71 0L-52 -29L52 -29L69 0Z',wash);B(-34,-104,68,77);tooth(-38,-104,76,6);cross(0,-111);bell(0,-70,.87);gate(0,-27);for(const x of [-22,22])arch(x,-39,4,26);steps(-39,0,6,6,-4.5);L('M-23 0L13 -28',2);ground(74)}
  return
 }
 if(!church&&n<5){
  const big=n===4;
  if(i===0){
   bridge(big?73:60,big?27:23,big?3:2);
   const floor=big?-27:-23;
   if(big){tower(-38,floor,39,67,4,26);banner(-38,-120,.66);half(-18,-63,68,36,3);roof('M-25 -62L-5 -87H38L58 -62Z');B(-2,-57,30,30);gate(13,floor,.84)}
   else{tower(-17,floor,47,61,4);banner(-17,-91,.7);gate(-16,floor,.88);half(7,-57,36,34,1);roof('M4 -56H48L28 -72Z')}
  }
  if(i===1){
   P(big?'M-73 0L-60 -31L-23 -52H38L67 -22L74 0Z':'M-62 0L-53 -30H44L62 0Z',wash);
   if(big){tower(-19,-38,62,81,5);tower(31,-31,37,44,3);banner(-19,-127,.63);gate(-19,-37,.9);steps(-61,0,7,6,-5.3);L('M-43 0L-4 -37M48 -21L39 -7M51 -10L46 -4',2)}
   else{tower(-5,-30,69,60,5);banner(-6,-97,.71);gate(-5,-30,.89);brick(-31,-47);steps(-44,0,6,6,-5);L('M-31 0L6 -31M37 -21L26 -7')}
   ground(big?80:65)
  }
  if(i===2){
   if(big){
    roundTower(-21,-13,35,68,39);top(-21,-120,.84);roundTower(39,-8,24,45,30);
    P('M-71 -36Q0 -20 71 -36V-6Q0 5 -71 -6Z');L('M-71 -30Q0 -15 71 -30');
    for(const x of [-45,43])slit(x,-8,4,10);gate(2,-1,1.06)
   }else{roundTower(-6,-3,39,60,38);banner(-6,-101,.63);gate(-6,0);L('M-60 -28V-1H-46V-19H-36M51 -21V-1H33V-26')}
   ground(big?77:65)
  }
  if(i===3){
   if(big){half(-39,-88,78,88,3);roof('M-45 -88L-20 -117H19L46 -88Z');banner(0,-117,.66);
    for(const x of [-47,47])at(x,0,1,()=>{half(-20,-47,40,46,2);roof('M-27 -46L0 -81L27 -46Z')});
    P('M-24 0V-47L0 -73L24 -47V0Z');for(const x of [-17,17])slit(x,-28,4,10);gate(0,0);shield(i,0,-43,.48)
   }else{
    tower(15,0,50,69,4,30);banner(15,-99,.66);half(-52,-42,61,42,3);roof('M-58 -41L-26 -76L16 -41Z');B(-30,-25,16,25,ink)
   }
   ground(big?78:61)
  }
  if(i===4){
   B(-61,-12,121,12,wash);
   if(big){P('M15 -12L24 -105H51L60 -12Z');B(18,-112,39,7);B(24,-125,27,13);roof('M18 -125L38 -143L57 -125Z');L('M31 -124V-112M44 -124V-112M21 -74H55');slit(38,-82);slit(38,-40)}
   else{tower(28,-12,41,75,4);banner(26,-94,.74)}
   B(-56,-52,72,40);roof('M-64 -51L-47 -74H5L22 -51Z');row(-48,-30,4,16,5,14);gate(-19,-12,.57);
   if(big)banner(-38,-74,.59);ripples(74)
  }
  if(i===5){
   landing(big?71:61,23,big?6:5);
   if(big){B(-25,-109,50,51);row(-15,-88,3,15,5,12);roof('M-33 -109L-14 -128H14L33 -109Z');banner(0,-128,.55)}
   half(-48,-63,96,38,4);roof('M-60 -62L-31 -88H33L60 -62Z');B(-15,-57,30,32);gate(0,-26,.77);
   if(!big){banner(0,-88,.71);if(lights)pane49(0,-34,5,7)}else{row(-39,-49,2,14,5,10);row(24,-49,2,14,5,10)}
  }
  if(i===6){
   P(big?'M-78 0L-52 -21L-12 -47L57 -53L75 0Z':'M-62 0L-28 -34L39 -42L54 0Z',wash);
   if(big){tower(30,-48,53,63,5);banner(28,-118,.69);tower(-23,-23,52,42,4);gate(-23,-23,.68);steps(-54,0,5,6,-4.5);L('M-15 -16L25 -42H61M36 -2L53 -28M50 -4L56 -18',2)}
   else{tower(9,-37,55,51,4);banner(11,-94,.67);gate(8,-37,.72);steps(-48,0,7,7,-5.3);L('M-26 -1L18 -37M24 -3L36 -18',2)}
   ground(big?78:62)
  }
  return
 }
 if(i===0){
  // Ford: buildings carried over a river on a stone arcade.
  if(!church){
   tower(-46,-31,44,81,4,34);top(-46,-146,.87);tower(54,-31,30,36,3,29);
   B(-25,-69,65,40);roof('M-31 -69L-12 -95H31L48 -69Z');half(-24,-68,63,19,4);row(-13,-35,4,13);
   P('M-28 -28V-64L-7 -87L14 -64V-28Z');L('M-31 -62L-7 -90L17 -62',2.5);gate(-7,-30,.87);shield(arm,-7,-66,.45);
   L('M-67 -77H-25M-64 -72H-31');row(-58,-46,2,19,5,15)
  }else{
   for(const x of [-47,47])at(x,0,1,()=>{
    B(-12,-101,24,73);bell(0,-74,.85);roof('M-16 -100L-6 -115L0 -151L6 -115L16 -100Z');cross(0,-151,.91);
    arch(0,-39,4,24);L('M-13 -70H13')
   });
   P('M-35 -29V-77L0 -114L35 -77V-29Z');roof('M-38 -76L0 -120L38 -76L0 -108Z');
   cross(0,-118,.74);rose(0,-78,15);gate(0,-30);for(const x of [-24,24])arch(x,-37,4,23)
  }
  P('M-82 -30H82V0H69C69 -29 35 -29 35 0H24C24 -34 -24 -34 -24 0H-35C-35 -29 -69 -29 -69 0H-82Z');
  L('M-84 -26H84M-74 -18L-71 -15M74 -18L71 -15');water(1)
 }
 if(i===1){
  // Quarry: vertical stepped block, cut terraces, hauling stair.
  cliff('M-86 0L-75 -28L-51 -33L-45 -49L12 -47L29 -60L64 -45L77 -15L86 0Z');
  if(!church){
   B(-45,-124,68,77);tooth(-50,-127,78,6);B(-32,-147,28,14);tooth(-35,-147,34,3);top(-17,-154,.72);
   row(-34,-91,3,16,5,19);L('M-44 -83H22M-44 -78H23');brick(-38,-65);
   tower(37,-37,38,59,4);B(-52,-62,74,30);gate(-22,-33,.87);brick(-2,-44);
   L('M-51 -30H-38M-8 -30H31M33 -30H67');steps(-64,1,7,6,-5);L('M-50 0L-10 -32M-70 -10L-42 -33',1.7)
  }else{
   tower(-40,-31,38,103,4);bell(-40,-89,1.04);top(-40,-141);
   B(-26,-83,84,54);
   P('M-22 -37V-85H-13V-98H-2V-111H9V-123H24V-111H34V-98H46V-85H55V-37Z');
   rose(16,-85,13);gate(16,-34,1.09);brick(-17,-52);brick(34,-63);
   L('M-59 -78H-22M-59 -74H-22');row(-51,-49,2,19,4,14);L('M-65 -31H65');steps(-10,0,7,4,-4.5);L('M6 0L34 -31',2)
  }
  baseline()
 }
 if(i===2){
  // Open pasture: circular curtains and a low rounded sanctuary.
  if(!church){
   roundTower(-24,-34,35,61,43);top(-24,-138,.93);roundTower(36,-31,25,45,29);
   P('M-74 -50Q0 -29 74 -50V-9Q0 14 -74 -9Z');L('M-74 -44Q0 -23 74 -44M-65 -34Q0 -17 65 -34');
   for(const x of [-76,76])roundTower(x,-6,17,47,24);
   for(const x of [-47,47])slit(x,-13,5,12);
   P('M-20 0V-37Q0 -56 20 -37V0Z');gate(0,-1,1.05);shield(arm,0,-36,.4)
  }else{
   P('M-48 -8V-79H48V-8Q0 0 -48 -8Z');roof('M-55 -76Q-44 -106 -13 -117H13Q43 -106 55 -76Q0 -67 -55 -76Z');
   B(-12,-134,24,18);bell(0,-117,.64);roof('M-16 -134Q-14 -145 0 -150Q14 -145 16 -134Z');top(0,-149,.88);
   for(const x of [-56,56])roundTower(x,-5,23,34,23);
   for(const x of [-24,24])arch(x,-25,5,26);
   rose(0,-53,13);gate(0,0,1.13);L('M-48 -67Q0 -58 48 -67')
  }
  baseline()
 }
 if(i===3){
  // Forest: timber trestles, interlocking steep gables and stacked eaves.
  if(!church){
   half(-35,-91,76,53,3);roof('M-47 -90L-19 -127H23L50 -90Z');top(1,-127,.9);
   for(const x of [-53,54])at(x,0,1,()=>{
    half(-24,-58,48,57,2);roof('M-33 -58L0 -99L33 -58Z');B(-19,-36,38,10);row(-14,-28,3,14,5,6)
   });
   half(-33,-49,66,48,3);P('M-35 -48L0 -90L35 -48Z');L('M-40 -47L5 -96M40 -47L-5 -96M0 -82V-49M-14 -69L0 -54L14 -69',3);
   B(-14,-39,28,39);gate(0,0);shield(arm,0,-51,.54)
  }else{
   for(const [w,h,y] of [[21,24,124],[34,22,86],[49,20,62],[70,19,39]]){
    B(-w+9,-y,2*w-18,35);roof('M-'+w+' -'+y+'L-'+w*.46+' -'+(y+h*.72)+'L0 -'+(y+h)+'L'+w*.46+' -'+(y+h*.72)+'L'+w+' -'+y+'Z');
    if(y===124)bell(0,-105,.68)
   }
   B(-9,-124,18,16);bell(0,-109,.59);top(0,-148);half(-61,-38,122,37,6);P('M-28 0V-40L0 -76L28 -40V0Z');L('M-33 -39L4 -82M33 -39L-4 -82',2.9);rose(0,-46,10);gate(0,0)
  }
  baseline()
 }
 if(i===4){
  // Harbour: light tower and a long, windward customs house.
  if(!church){
   P('M17 -14L30 -126H64L76 -14Z');B(25,-133,44,9);B(31,-150,32,17,wash);
   roof('M24 -150L47 -168L70 -150Z');L('M39 -150V-134M48 -150V-134M56 -150V-134M29 -99H66M27 -95H66M23 -62H69M22 -58H69',2.2);
   for(let y of [-110,-76,-38])slit(47,y,5,10);
   B(-72,-61,98,47);roof('M-81 -60L-60 -87H15L33 -60Z');top(-58,-86,.83);
   row(-62,-35,6,15,5,14);L('M-71 -30H26');P('M-85 -14H80V0H-85Z',wash);
   for(let x=-71;x<61;x+=24)arch(x,0,7,12);shield(arm,-20,-64,.54)
  }else{
   B(-70,-124,28,124);L('M-75 -118H-37M-75 -85H-37M-69 -43H-43',2.4);
   roof('M-76 -124L-56 -151L-36 -124Z');top(-56,-151,.88);bell(-56,-92,.87);arch(-56,-56,4,19);arch(-56,0,7,24);
   B(-23,-57,92,57);roof('M-30 -55L-9 -82H54L77 -55Z');
   P('M-25 0V-56L2 -92L30 -56V0Z');L('M-30 -55L2 -97L34 -55',2.8);cross(2,-95,.78);
   rose(2,-53,12);gate(2,0);for(const x of [41,58])arch(x,-10,5,29);
   L('M-40 0H-25M-39 -14H-25');shield(arm,-56,-31,.42)
  }
  water(1)
 }
 if(i===5){
  // Waterways: visible piles, raised galleries and a faceted lantern.
  platform();
  if(!church){
   half(-57,-77,114,50,5);roof('M-73 -76L-45 -105H39L73 -76Z');L('M-48 -74H48M-53 -70H53',1.85);
   B(-61,-71,122,13);row(-53,-60,9,13,6,9);
   B(-23,-129,46,55);roof('M-33 -128L-19 -146H18L33 -128Z');top(0,-146,.73);
   row(-14,-106,3,14,6,14);L('M-23 -99H23M-18 -96L0 -78L18 -96M0 -78V-96');B(-16,-62,32,35);gate(0,-27);
   L('M-74 -24L-94 0M-55 -24L-75 0M-88 -7H-69M-84 -13H-65M-79 -18H-61',2)
  }else{
   P('M-48 -28V-92L-23 -112H23L48 -92V-28Z');roof('M-55 -88L-29 -116H29L55 -88Z');
   B(-22,-137,44,21);bell(0,-117,.8);L('M-13 -136V-117M13 -136V-117');roof('M-29 -136L-12 -151H14L29 -136Z');top(0,-151,.85);
   L('M-23 -88V-39M23 -88V-39M-40 -87V-39M40 -87V-39',2.3);rose(0,-69,14);
   roof('M-75 -42L-51 -58L-23 -57L-9 -42ZM9 -42L23 -57H51L75 -42Z');
   row(-61,-27,4,14,3,15);row(19,-27,4,14,3,15);gate(0,-26)
  }
 }
 if(i===6){
  // Ridge: stepped outer courts connected by a zig-zag ascent.
  cliff('M-89 0L-79 -21L-54 -26L-28 -55L9 -63L26 -75L68 -80L88 0Z');
  if(!church){
   tower(44,-55,51,82,5);top(44,-144,.85);tower(-10,-40,56,54,5);tower(-57,-23,47,32,4);
   L('M20 -99H69M19 -94H68');row(35,-71,3,11,4,12);brick(47,-80);
   P('M-32 -34L20 -60H72V-38H16L-32 -14Z');tooth(17,-61,57,5);
   gate(-55,-24,.7);steps(-87,0,6,5,-4);L('M-74 0L-44 -23M-37 -12L21 -40H71',2.2)
  }else{
   P('M-67 -19V-63H66V-19L29 -10H-28Z');
   for(const x of [-57,57])tower(x,-13,23,65,3);
   B(-33,-125,66,109);tooth(-37,-128,74,6);top(0,-135,1.13);
   bell(0,-91,1.04);L('M-33 -85H33M-33 -81H33M-43 -39H-33M33 -39H44',2.3);
   rose(0,-60,13);gate(0,-14,1.06);
   for(const x of [-24,24]){slit(x,-52,4,16);slit(x,-26,4,13)}
   L('M-22 -10H22M-29 -6H29M-34 -2H34',2.3)
  }
  baseline()
 }
}
