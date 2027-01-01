// Three scales of the same seven badges: standard, shield and roll of arms.
// All marks remain readable in black ink. Dark coats are reserved for an attacking army.
const devices=[
 'M0 10V-6M0 -3L-5 -8M0 2L-6 -3M0 7L-6 2M0 -3L5 -8M0 2L6 -3M0 7L6 2M0 -5V-10',
 'M-7 9L6 -6M-1 -9Q5 -8 9 -2M7 9L-6 -6M1 -9Q-5 -8 -9 -2',
 'M-5 -7Q-13 8 0 9Q13 8 5 -7M-8 -7H-3M3 -7H8',
 'M-5 9L3 -4M-2 5Q-10 4 -7 -1Q-10 -7 -3 -5Q-4 -11 2 -8Q9 -10 7 -3Q11 2 5 2Q6 8 -2 5Z',
 'M0 -4V9M-5 -2H5M-9 3Q0 15 9 3M-9 3L-9 7M9 3V7M0 -4Q-5 -9 0 -10Q5 -9 0 -4Z',
 'M-2 10L-4 -7M3 9L5 -5M-3 5L-9 0M3 6L9 1M-5 -10L-4 -6M6 -8L5 -3',
 'M-7 8L-5 -3L-8 -5V-9H-4V-6H0V-9H4V-6H8V-3L5 -2L7 8H-7M0 8V3'
];
function device(i,x,y,size,k=ink){
 local(x,y,size,()=>path(devices[i],i===2?3.65:2.55,'',k))
}
function shield(i,x,y,z,dark=false){
 local(x,y,z,()=>{
  const black=dark!==[1,3,6].includes(i);
  path('M-14 -14L14 -15Q16 8 0 19Q-15 10 -14 -14Z',2,black?ink:paper);
  device(i,0,-1,.91,black?paper:ink)
 })
}
function standard(i,x,y,z,t,battle=false){
 local(x,y,z*1.12,()=>{line([0,0,.7,-43],2.1);dot(0,-44,2.1);
 const motion=t??clock()+acc,wind=gust(motion);
 // Luff briefly at a wind reversal, with the device facing the reader.
 const sign=wind<0?-1:1;
 c.scale(sign*(.18+.82*smooth(0,.21,Math.abs(wind))),.97);
 let a=Math.sin(motion*3+i)*3,b=Math.sin(motion*3+i-.9)*4;
 path('M1 -40Q11 -44 24 '+(-40+a)+'T'+(40+Math.abs(wind)*6)+' '+(-40+b-wind*2)+'l-7 11 6 10Q31 '+(-14+b)+' 22 '+(-19+a)+'T1 -18Z',2,battle||i===armsOf(chosen)?verm:ink);local(13,-30,.8,()=>{c.scale(sign,1);device(i,0,0,1,paper)})})
}
function civilian(i,n){
 const alt=n%3===1;
 const hem=[-8,-7,-10,-9,-10,-4,-7][i];
 path('M-8 -24L-6 -27L7 -26L10 '+hem+'L-10 '+(hem+1)+'Z',1.95,paper);
 // Head and linen coif under region-specific working clothes.
 path('M-6 -26L-6 -32Q0 -40 7 -32L7 -25Q2 -20 -6 -26Z',1.85,paper);
 dot(4,-29,1.08);
 if(i===0){
  path('M-15 -30Q-12 -32 -7 -33L-5 -39L6 -38L8 -33L15 -31Q2 -28 -15 -30Z',1.85,paper);
  line([-7,-33,7,-33],2);line([-8,-16,8,-17],2.3);
  if(alt)path('M-6 -16L-7 -8H5L4 -16Z',1.45,ink)
 }else if(i===1){
  path('M-10 -23L-8 -34Q-5 -41 4 -37L9 -31L0 -32L-3 -24Z',1.8,ink);
  path('M-7 -24L-1 -20L6 -24L8 -8H-7Z',1.4,ink);
  line([-4,-15,5,-16],1.4,paper)
 }else if(i===2){
  path('M-9 -31L-6 -39L8 -36L11 -31Z',1.9,paper);
  path('M-4 -34Q-15 -34 -16 -45Q-6 -45 -4 -34Z',1.8,ink);
  path('M-8 -24L6 -21L-5 -16L-10 -19Z',1.5,ink);
  line([-8,-13,8,-14],1.9)
 }else if(i===3){
  path('M-13 -18L-8 -29L-18 -34L-3 -39Q5 -40 9 -33L2 -33Q-4 -26 7 -24L12 -18L-3 -13Z',1.9,ink);
  line([-8,-21,-3,-18,4,-21],1.5,paper)
 }else if(i===4){
  path('M-9 -32L-7 -40Q-3 -41 7 -38L9 -31Z',1.9,ink);
  path('M-10 -35L9 -34L10 -30L-9 -31Z',1.7,paper);
  path('M-7 -22L6 -18M-9 -13H9M-9 -10L10 -10',1.85);
 }else if(i===5){
  path('M-10 -15L-12 -32Q-4 -42 5 -37L9 -32L1 -33L-2 -23L5 -20L-7 -14Z',1.95,paper);
  path('M-1 -18L7 -21L9 -7L-3 -5Z',1.5,alt?ink:paper)
 }else{
  path('M-10 -31L-12 -36L-4 -39L9 -37L9 -32Z',1.8,ink);
  path('M-9 -24L6 -23L10 -9L-9 -7Z',1.7,paper);
  path('M-7 -19L6 -11M-6 -11L4 -21',2.2)
 }
}
function helm(i,coat,trim){
 if(i===0||i===4){
  path('M-10 -27L-8 -37L6 -37L9 -26Z',2,coat);
  path('M-14 -32L-8 -36Q-6 -45 4 -42L9 -36L14 -32Z',2,coat)
 }else if(i===3||i===5){
  path('M-11 -25L-8 -34L-15 -38L-4 -42Q8 -43 10 -30L6 -25Z',2,coat);
  path('M0 -33L7 -31V-27L-1 -28Z',1,trim,trim)
 }else{
  path('M-9 -26Q-11 -38 -1 -44Q8 -41 9 -32L12 -28L6 -25Z',2.15,coat);
  if(i===2)path('M-3 -41Q-17 -40 -16 -49L-8 -48Z',1.8,ink);
  if(i===6)line([-6,-34,7,-35],1.55,trim);
 }
 if(i!==3&&i!==5)line([1,-30,7,-30],2.2,trim)
}
// A landholder or borough officer is a political actor, not an extra farm worker.
function lordFigure(i,t,walking=false){
 const sway=sin(t*1.75)*1.4,black=i%2===0,fill=black?ink:paper,trim=black?paper:ink;
 if(!walking){line([-5,-10,-5,-1,-2,0],2.5);line([6,-11,7,-1,11,0],2.5)}
 path('M-10 -33Q-14 -22 '+(-20+sway)+' -4L-4 -7L10 -5L8 -32Z',2,fill);
 path('M-8 -31L7 -30L13 -8L-6 -6Z',1.95,paper);
 line([-6,-18,9,-19],1.8);
 path('M-7 -32L-6 -43L7 -44L9 -35L5 -29L0 -29Z',1.85,paper);
 dot(5,-38,1.15);
 if(i===4)path('M-9 -42Q-10 -53 1 -52Q12 -52 10 -42Z M-10 -41L-11 -35L-16 -29L-13 -44Z',1.8,ink);
 else if(i===2||i===3)path('M-13 -41L-7 -48L7 -46L11 -42ZM-5 -46Q-18 -45 -21 -55Q-9 -56 -5 -46Z',1.8,ink);
 else path('M-11 -42L-12 -47L-5 -51L8 -49L10 -43Z',1.9,fill);
 line([-7,-46,5,-46],1.2,trim);
 path('M-13 -29L-9 -35L1 -30L8 -33L13 -27L2 -22Z',1.8,fill);
 dot(2,-27,1.8,trim);
 line([9,-26,16,-19,21,-23],2);
 line([20,-4,21,-37],2);dot(21,-38,2.7);
 shield(i,-10,-16,.62);
}
function stewardPosition(d){
 return offset(d.hall,28+12*sin(s.t*.34+d.i),27+3*sin(s.t*.68+d.i));
}
function insigniaCanvas(canvas,place){
 const old=c;
 try{
  c=canvas.getContext('2d');c.scale(2,2);c.lineJoin=c.lineCap='round';
  const arm=armsOf(place);
  local(29,69,1.04,()=>lordFigure(arm,0));
  local(82,69,1.04,()=>civilianSample(place));
  local(125,69,1.04,()=>troop(0,0,false,false,0,0,arm));
 }finally{c=old}
}
function civilianSample(i){
 line([-4,-9,-5,0],2.3);line([4,-9,5,0],2.3);
 civilian(i,0);line([-7,-21,-13,-14],2);line([7,-21,13,-14],2)
}
