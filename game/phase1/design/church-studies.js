function steeple50(i,n){
 const z=.74+n*.08,high=n>=3,cap=i===0?'#785640':i===1?'#53585b':'#4b535a',stone='#eee6d6';
 function cross(x,y,b=1){local(x,y,b,()=>path('M0 1V-12M-4 -8H4',2))}
 function arch(x,y,k=1,lamp=true){
  local(x,y,k,()=>{
   path('M-3 0V-11Q-3 -15 0 -17Q3 -15 3 -11V0Z',1.3,ink);
   if(lamp)pane49(0,-7,4.2,11);
   path('M0 -12V0M-3 -9H3',.86,paper);
   line([-4,1,4,1],1.25)
  })
 }
 function rose(x,y,r){
  local(x,y,r/7,()=>{
   dot(0,0,8.6,ink);dot(0,0,7.2,paper);dot(0,0,6.3,ink);
   for(let h=0;h<8;h++){c.rotate(Math.PI/4);dot(0,4.4,1.5,paper)}
   dot(0,0,1.8,paper)
  })
 }
 function roof(P,x0,y0,x1,y1){
  path(P,1.7,cap);c.save();c.clip(new Path2D(P));
  for(let x=x0-25;x<x1;x+=3.6)line([x,y0,x+15,y1],.69,'#f1e0bd');
  c.restore()
 }
 function tower(x,y,k,mode){
  local(x,y,k,()=>{
   path('M-10 0V-28H10V0ZM-12 -26H12V-30H-12ZM-10 -6H10',1.6,paper);
   path('M-6 -9V-17Q-6 -23 0 -24Q6 -23 6 -17V-9Z',1.4,ink);
   path('M-4 -12Q-2 -14 -2.5 -18Q0 -22 2.5 -18Q2 -14 4 -12Z',1,paper,paper);
   dot(0,-10,1,paper);
   if(mode===0){roof('M-15 -30L0 -50L15 -30Z',-15,-50,15,-30);cross(0,-50)}
   if(mode===1){path('M-12 -29V-36H-7V-32H-3V-36H3V-32H7V-36H12V-29Z',1.65,paper);cross(0,-36)}
   if(mode===2){roof('M-13 -30L-7 -41L0 -63L7 -41L13 -30Z',-13,-63,13,-30);path('M0 -61V-32M-7 -40H7',1,'',paper);cross(0,-63,.88)}
  })
 }
 local(0,0,z,()=>{
  inkshade(-7,0,1.17);inkshade(8,1,1.1);
  if(i===2){
   for(const d of [-1,1]){
    local(d*25,0,1,()=>{
     path('M-9 0V-41H9V0Z',1.8,stone);arch(0,-9,.94);tower(0,-34,high?.95:.8,2);
     path('M-11 -3H11M-9 -30H9M-11 0L-8 -23M11 0L8 -23',1.35)
    })
   }
   path('M-16 0V-42L0 -65L16 -42V0ZM-19 -41L0 -68L19 -41',1.9,paper);
   cross(0,-68,.88);rose(0,-36,high?10:8);
   for(const d of [-1,1])arch(d*12,-8,.75);
   if(high)path('M-12 -46H12M-6 -48L0 -58L6 -48M-15 -2V-36M15 -2V-36',1.2);
  }else{
   const end=26+3*n;
   if(i===0)tower(-13,-47,high?.96:.86,0);
   else tower(17,-39,high?1.18:1,1);
   path('M-26 0V-27H'+end+'V0Z',1.6,stone);
   roof('M-14 -46L'+(end-13)+' -46L'+(end+3)+' -27H-2Z',-14,-46,end+3,-27);
   path('M-30 0V-27L-13 -49L4 -27V0ZM-34 -26L-13 -53L8 -26',1.85,paper);
   if(i===1)cross(-13,-52);
   if(i===0)path('M-29 -24H3M-27 -24V-1M1 -24V-1M-29 -26L-14 -44L2 -26',1.42);
   else path('M-31 0L-29 -20H-26L-25 0ZM-2 0L0 -21H3L5 0Z',1.45,stone);
   rose(-13,-31,high?7.4:5.5);
   for(let k=0;k<n+1;k++){
    const gap=(end-6)/(n+1),x=6+(k+.5)*gap;
    arch(x,-6,Math.min(gap/9.8,.88));if(high)line([x-gap*.51,-24,x-gap*.51,-2],.65)
   }
   line([5,-3,end,-3],1.35);
   if(i===1&&high)path('M-24 -23H-20M-24 -20H-22M-26 -36H-23M-6 -22H-3M-6 -18H-3',1);
  }
  local(i===2?0:-13,0,i===2?1.12:1,()=>{
   path('M-9 0V-10Q-9 -17 0 -21Q9 -17 9 -10V0ZM-6 0V-11Q-6 -15 0 -18Q6 -15 6 -11V0Z',1.45,paper);
   path('M-5 0V-10Q-5 -14 0 -16Q5 -14 5 -10V0Z',1.3,ink);
   path('M0 0V-15M-5 -4H5M-4 -10H4',.87,'',paper);
   path('M-12 1H12M-14 3H14',1.4)
  })
 })
}
