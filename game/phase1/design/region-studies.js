// Standalone elevation studies. Drawn at 180 units per frontage, 0 = ground.
// No town state is changed and this file is not in the released pack.
function study54(i,church,mono=false){
 const fill=mono?'#c3bdb2':roofInk53[i],wash=mono?'#e1ded5':'#eadfc9',light=paper;
 const P=(s,f=light,w=2.05)=>path(s,w,f),L=(s,w=1.55)=>path(s,w),B=(x,y,w,h,f=light)=>P('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',f);
 const at=(x,y,z,f)=>local(x,y,z,f);
 function roof(s){
  P(s,fill,2.2);c.save();const q=new Path2D(s);c.clip(q);
  c.strokeStyle=light;c.lineWidth=.82;c.beginPath();
  for(let j=-200;j<170;j+=5.6){c.moveTo(j,-175);c.lineTo(j+77,10)}c.stroke();c.restore();L(s,1.8)
 }
 function cross(x,y,k=1){at(x,y,k,()=>L('M0 1V-19M-7 -12H7',2.9))}
 function banner(x,y,k=.66){
  at(x,y,k,()=>{L('M0 2V-40',2.7);dot(0,-41,2.6);P('M1 -38Q11 -42 20 -38T45 -36L38 -27L43 -17Q34 -13 21 -18T1 -18Z',mono?ink:verm,2.3);device(i,15,-28,.86,paper)})
 }
 function top(x,y,k=1){church?cross(x,y,k):banner(x,y,k*.68)}
 function slit(x,y,w=4,h=12){at(x,y,1,()=>P('M-'+w/2+' 0v-'+h+'h'+w+'v'+h+'Z',ink,1))}
 function row(x,y,n,g=12,w=4,h=12){for(let j=0;j<n;j++)slit(x+j*g,y,w,h)}
 function arch(x,y,w,h,dark=true){
  at(x,y,1,()=>{P('M-'+w+' 0V-'+h*.62+'Q-'+w+' -'+h*.86+' 0 -'+h+'Q'+w+' -'+h*.86+' '+w+' -'+h*.62+'V0Z',dark?ink:paper,1.8)})
 }
 function gate(x,y,z=1){
  at(x,y,z,()=>{arch(0,0,14,29,false);arch(0,0,9,24);path('M0 -20V0M-7 -7H7',.95,'',paper);L('M-17 1H17M-20 4H20',1.8)})
 }
 function rose(x,y,r){
  at(x,y,r/14,()=>{
   dot(0,0,15);dot(0,0,13,paper);dot(0,0,11);
   const m=petals53[i];for(let j=0;j<m;j++){c.rotate(2*Math.PI/m);dot(0,7.7,2.55,paper)}dot(0,0,3.1,paper)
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
 if(i===0){
  // Ford: buildings carried over a river on a stone arcade.
  if(!church){
   tower(-46,-31,44,81,4,34);top(-46,-146,.87);tower(54,-31,30,36,3,29);
   B(-25,-69,65,40);roof('M-31 -69L-12 -95H31L48 -69Z');half(-24,-68,63,19,4);row(-13,-35,4,13);
   P('M-28 -28V-64L-7 -87L14 -64V-28Z');L('M-31 -62L-7 -90L17 -62',2.5);gate(-7,-30,.87);shield(0,-7,-66,.45);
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
   P('M-20 0V-37Q0 -56 20 -37V0Z');gate(0,-1,1.05);shield(2,0,-36,.4)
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
   B(-14,-39,28,39);gate(0,0);shield(3,0,-51,.54)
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
   for(let x=-71;x<61;x+=24)arch(x,0,7,12);shield(4,-20,-64,.54)
  }else{
   B(-70,-124,28,124);L('M-75 -118H-37M-75 -85H-37M-69 -43H-43',2.4);
   roof('M-76 -124L-56 -151L-36 -124Z');top(-56,-151,.88);bell(-56,-92,.87);arch(-56,-56,4,19);arch(-56,0,7,24);
   B(-23,-57,92,57);roof('M-30 -55L-9 -82H54L77 -55Z');
   P('M-25 0V-56L2 -92L30 -56V0Z');L('M-30 -55L2 -97L34 -55',2.8);cross(2,-95,.78);
   rose(2,-53,12);gate(2,0);for(const x of [41,58])arch(x,-10,5,29);
   L('M-40 0H-25M-39 -14H-25');shield(4,-56,-31,.42)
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
