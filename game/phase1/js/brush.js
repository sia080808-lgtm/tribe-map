// Seeded terrain and nib pressure. No simulation random numbers are consumed.
const verm='#973c23';
const tween=(a,b,q)=>a+(b-a)*q;
const smooth=(a,b,n)=>{let u=limit((n-a)/(b-a),0,1);return u*u*(3-2*u)};
const gust=t=>.78*sin(t*.31+1.13)+.22*sin(t*.79+.9);
const millAngle=t=>t*.68+.21*sin(t*.87);
function line(a,b=1.5,k=ink){
 let [x,y]=a;c.save();c.lineJoin='round';c.lineCap='round';c.strokeStyle=k;
 for(let i=2;i<a.length;i+=2){
  let dx=a[i]-x,dy=a[i+1]-y,l=Math.hypot(dx,dy)||1,n=Math.ceil(l/12),r=sin(x*142+y*28);
  c.beginPath();c.moveTo(x,y);
  for(let j=1;j<=n;j++){let f=j/n,off=(.65*sin(j*30.74+x*3.6+y*.84)+.53*r)*sin(Math.PI*f);c.lineTo(x+dx*f+dy*off/l,y+dy*f-dx*off/l)}
  c.lineWidth=b*(1+.12*r);c.stroke();x=a[i];y=a[i+1];
 }c.restore()
}
function inkshade(x,y,z){local(x,y,z,()=>{for(let i=0;i<8;i++){const X=32-i*6,D=i%3;line([X,1+D,X+14+3*sin(i*5),-2+D],1.3,'#9a896e')}})}
function pine(x,y,size){local(x,y,size,()=>{
 const a=fr()*6-3,h=42+fr()*15,g=['#5d6951','#4f5640','#805c39','#777774'][season()];line([0,0,a*.35,-h*.5,a,-h],2,g)
 for(let i=0;i<4;i++){let w=(season()===3?2:4)+i*3.3+fr()*2,v=-h+i*9.3+1;
 for(let d of [-1,1]){let ym=v+fr()*4,X=a*(1-i/4);line([X,ym,d*w*.43,ym+6,d*w,ym+11+fr()*3],2.05,g);if(i)line([X,ym+5,d*w*.68,ym+14],1.45,g)}}
})}
function hill(x,y,z){local(x,y,z,()=>{
 const side=fr()>.48?1:-1;c.scale(side,1);c.scale(1.08,.83+fr()*.26);const axis=fr()*41-20,
 a=[-160,0,-135,-9,-118,-21,-110,-22,-94,-40,-79,-47,-59,-69,-51,-75,-35,-88,-29,-100,axis,-128,axis+7,-132,axis+22,-117,axis+29,-101,51,-76,65,-69,80,-47,94,-41,114,-21,136,-9,159,-4];
 for(let i=2;i<a.length-2;i+=2){a[i]+=fr()*8-4;a[i+1]+=fr()*8-4}
 let g='#786b57';path('M'+a.join(' ')+'Z',0,paper);line(a,2.15,g);
 line([a[22],a[23],axis+4,-109,axis-8,-95,-12,-78,-21,-71,-36,-46,-62,-31,-63,-26,-88,-14],1.85,g)
 line([axis+7,-125,axis+11,-100,axis+25,-81,29,-67,46,-55,56,-40,83,-24],1.45,g);
 line([-13,-76,-6,-64,-10,-54,11,-37,21,-35,28,-22],1.4,g)
 for(let i=0;i<10;i++){const r=fr(),A=tween(axis+10,64,r),B=-115+r*79;line([A,B,A+5+fr()*5,B+9],1.15,'#93816a')}
 for(let i=0;i<6;i++){let b=-92+fr()*46;line([b,-19,b+11,-28],1.1,g)}
 line([-85,-38,-75,-39,-63,-52,-57,-54,-50,-67],1.3,g);line([21,-57,35,-45,42,-34,63,-20],1.3,g)
})}
function shadeRoof(P,x1,y1,x2,y2,f){
 path(P,1.95,f||'#e6dac3');c.save();c.clip(new Path2D(P));
 for(let i=x1-26;i<x2;i+=4.35)line([i,y2+2,i+23,y1-5],1.1+sin(i)*.3,'#695643')
 c.restore()
}
function house(x,y,z=1,kind='home',lit=false){local(x,y,z,()=>{
 let forge=kind==='forge',barn=kind==='barn',book=kind==='book';
 c.transform(1,0,.025*sin(x),.98+.068*cos(y),0,0);
 inkshade(0,0,1.1);path('M-32 -24L-32 -3L-2 1L35 -5L35 -29L-14 -46Z',2.4,paper)
 shadeRoof('M-19 -48L19 -52L40 -27L-1 -22Z',-18,-53,40,-22);
 path('M-39 -23L-18 -50L0 -22L-3 -22L-18 -46L-36 -23Z',1.55,ink)
 line([-3,-24,-2,0,32,-4],2.1);
 path('M-24 -2V-14Q-20 -21 -14 -14L-14 -1ZM9 -16L16 -17L16 -10L9 -9ZM23 -18L28 -19L28 -13L23 -12Z',1,ink)
 if(lit)pane49(25.5,-15.5,3.6,4);
 if(!barn){path('M8 -43L7 -58L16 -59L16 -46M6 -58L6 -62L17 -62V-58Z',1.7,paper);line([-19,-30,-18,-26],3)}
 if(book)path('M-12 -45V-68L6 -69L7 -48ZM-17 -67L-4 -84L12 -68Z M-6 -60V-55',2,paper)
 if(forge)path('M-5 -43L-4 -71L9 -71L12 -43ZM-6 -72V-77H11V-72Z',2,paper)
 if(barn)path('M0 -21L32 -5M33 -25L1 -1',2.4)
 line([-31,-6,-25,-6],1.1);line([2,-19,34,-24],1.4);line([3,-6,8,-6],1.4)
})}
function keep(x,y,z=1,lit=false){local(x,y,z,()=>{
 inkshade(0,0,2.2);
 path('M-27 -31L-26 -101L20 -100L34 -94L33 -39Z',2.6,paper);
 shadeRoof('M-33 -97L-3 -136L38 -95L18 -91Z',-33,-138,41,-91);
 path('M-32 -97L-3 -136L6 -94Z',1.9,paper);
 line([18,-91,17,-48],2);
 for(let u of [-18,-5,8,25])line([u,-83,u,-73],3.9);
 if(lit)pane49(-5,-78,3,9);
 path('M-63 -43L-35 -45L-34 -58L-23 -57L-22 -48H-11V-59H2V-49H12V-59L24 -58V-49H34L35 -58H45V-47L63 -49L63 -5L-2 1L-65 -5Z',2.6,paper)
 line([-47,-38,-8,-35,35,-37,46,-40],1.4)
 for(let v of [-1,1])local(v*57,-2,1,()=>{
 path('M-21 0L-17 -53L-20 -57L-20 -73L-12 -74L-12 -66H-4V-74L4 -73V-66L12 -67V-74H20L20 -59L17 -54L21 0Q0 6 -21 0Z',2.5,paper);
 path('M-18 -58Q0 -54 18 -58M-16 -52Q0 -49 17 -52M-20 -5Q0 -1 19 -5',1.5)
 for(let i=0;i<8;i++)line([9,-44+i*5,16,-49+i*5],1.35);
 line([-3,-41,-3,-31],4);if(lit)pane49(-3,-36,3,8);line([-15,-19,-9,-19,-9,-15,-5,-15],1.15)
 });
 path('M-14 0L-13 -17Q-12 -26 0 -31Q12 -25 12 -18L12 0Z',1.8,ink);
 path('M-19 0V-19Q-17 -29 0 -36Q16 -30 18 -19V0M-33 -25H-27V-20H-23M27 -9H35M26 -27V-20',2)
})}
function field(x,y,i){local(x,y,1,()=>{
 const ripeness=season()===3?0:season()===2?1:.65;
 const color='#6e5a41';
 line([-76,-1,-23,-37,8,-32,71,-9,16,32,-2,28,-74,1],1.38,color);
 for(let a=0;a<7;a++){
  let u=a*12.7-62,v=a*4.7-1;
  line([u,v,u+17,v-10,u+50,v-33],1.3,'#a08a67');
  if(ripeness&&s.crops>(i*6+a*4+2))for(let j=0;j<4;j++)local(u+12*j+5,v-8*j-2,ripeness*(.9+.16*sin(j*7+a*4)),()=>{
   const b=gust(clock()+acc)*2.6+1.15*sin((clock()+acc)*2.3+(x+u)*.038+y*.042)+.45*j;
   line([0,0,b*.3,-7,b,-13],1.7,season()===2?color:'#677552');
   line([0,-2,-3,-8],1.24,color);line([0,-5,3,-10],1.15,color)
   line([b,-13,b+.7,-15],3.1,season()===2?'#9c6b27':'#677552')
  })
 }
})}
