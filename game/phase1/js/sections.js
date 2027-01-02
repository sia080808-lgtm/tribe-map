// Floor and stair contacts stay fixed for live workers, captives and visitors.
function sectionCrown54(i,n){
 const color=roofInk53[i];
 if(i===0){
  path('M-143 0L-110 -32H78L141 0Z',2,color);
  path('M-67 1L-27 -43L16 1ZM-55 0L-27 -34L3 0M-27 -35V0',2,paper)
 }else if(i===1||i===6){
  for(let j=0;j<3;j++)local(-135+j*90,0,1,()=>{
   const y=i===6?-10-j*14:j===1?-41:-16;
   path('M0 0V'+y+'h15v9h22v-9h18v9h21v-9h14V0Z',2,paper);
   line([1,y+13,88,y+13],1.6);
   if(y< -20)path('M18 -1V-13H26V0M60 -1V-13H68V0',1.5,ink)
  })
 }else if(i===2){
  path('M-140 1Q-95 -31 -29 -47H31Q97 -31 140 1Z',2,color);
  for(let x=-115;x<=120;x+=19)line([x,0,x*.2,-45],1,paper);
  path('M-138 1Q0 16 138 1',2,paper)
 }else if(i===3){
  path('M-144 0L-100 -32H100L144 0ZM-58 -28L-34 -45H33L58 -28Z',2,color);
  path('M-66 0L-35 -35L-4 0ZM-35 -35V0M20 0L49 -35L78 0ZM49 -35V0',2,paper)
 }else if(i===4){
  path('M-145 0L-116 -24H119L145 0Z',2,color);
  for(let j=-112;j<119;j+=14)line([j,-21,j-7,-1],1,paper)
 }else{
  path('M-146 0L-106 -23H106L146 0ZM-41 -23V-38H41V-23Z',1.8,paper);
  path('M-144 0L-107 -24H-39V0ZM39 0V-24H107L144 0ZM-53 -37L-30 -46H30L53 -37Z',1.9,color);
  for(let j=-31;j<40;j+=13)line([j,-36,j,-24],3)
 }
 line([-138,1,138,1],2.4)
}
function courtLintel54(i,n){
 if(n===3){
  path('M29 60H410M29 60V34H159V60M278 60V34H410V60',2,paper);
  for(const x of [94,344])local(x,34,1,()=>{
   if(i===1||i===6)path('M-65 1V-14H-50V-5H-20V-14H0V-5H30V-14H50V-5H65V1Z',2,paper);
   else path('M-68 0L-43 -19H42L68 0Z',1.8,roofInk53[i])
  })
 }
 for(const x of [56,384])local(x,59,1,()=>{
  if(n>3)path('M-28 0V-19H28V0Z',1.9,paper);
  if(i===2)path('M-25 0Q0 -33 25 0',2);
  else if(i===3||i===5)path('M-25 0L25 -17H-25L25 0',2.3);
  else path('M-17 -2V-11H-10V-2M10 -2V-11H17V-2',1.6,ink)
 })
}
function sideBell54(n){
 return (chosen===4&&n>=2)||(chosen===1&&n>=3)||(chosen===0&&n===3)
}
function bellAxis54(){return chosen===4?-47:-3}
function sideBelfry54(n){
 local(bellAxis54(),0,1,()=>{
  path('M-30 209V24H30V209ZM-34 24H34V29H-34ZM-30 101H30M-32 108H30M-30 207H30',2,paper);
  if(chosen===4){
   path(n===2?'M-36 23L0 7L36 23Z':'M-36 23L0 -14L36 23Z',2,roofInk53[4]);
   path(n===2?'M0 7V-5M-5 0H5M31 208H74M31 201H74':'M0 -14V-25M-5 -21H5M31 208H74M31 201H74',2);
   if(n===2)path('M-29 200L28 107M29 200L-28 107',2);
  }else regionalSpire(chosen,0,24,1);
  path('M-21 96V62Q0 29 21 62V96Z',1.9);
  if(n>2)roomWindow(0,173,true)
 })
}
function sectionBase54(i,n,l,r,y,exposed){
 const w=r-l;
 local(l,y,1,()=>{
  if(i===0||i===4||i===5){
   const bays=i===0?Math.min(3,n-1):i===4?6:8;
   const beams=i===5||n<3,span=w/(beams?8:bays);
   if(exposed){
    for(let j=0;j<8;j++)line([j*w/8,12+(j%3),j*w/8+w/11,12+(j%3)],1.2,'#5d8280')
   }
   for(let j=0;j<(beams?8:bays);j++)local(j*span,0,1,()=>{
    if(beams)path('M0 0V12H5V0M4 10L16 1M0 9L-9 1',1.8,'','#795637');
    else{
     const h=exposed?13:31;
     path('M0 0V'+h+'H6Q'+span*.5+' '+(-h*.7)+' '+(span-6)+' '+h+'H'+span+'V0Z',1.7,'#ede1cc')
    }
   })
  }else if(i===1||i===6){
   for(let j=0;j<8;j++)local(j*w/8,0,1,()=>path('M0 0V9H'+w/8+'V0ZM8 2L4 7M15 2L11 6',1.35,'#e7d8bd'))
  }else if(i===3){
   for(let j=0;j<10;j++)local(j*w/10,0,1,()=>path('M0 0L18 10L36 0',2.2,'','#6a4731'))
  }else path('M0 0Q'+w/2+' 19 '+w+' 0',1.9,'#efdec2');
  line([0,0,w,0],2.25)
 })
}
function wingSection54(i,n,side,w,up){
 const timber=i===5||i===3;
 const offset=([side<0?1:.55,side<0?.65:.42,.54,.37,side<0?.10:1,.13,side<0?.32:1])[i];
 const base=31-Math.floor(up*offset),x=w/2;
 path('M-3 60V'+base+'h'+(w+6)+'V60ZM-3 58H'+(w+3),2,paper);
 if(i===1||i===6){
  const step=w/4;
  for(let j=0;j<4;j++)path('M'+j*step+' '+base+'v-12h'+step*.55+'v12',2,paper);
  for(let j=0;j<4;j++)line([w-17,base+7+j*9,w,base+7+j*9],1.2,'#927e64')
 }else if(i===4&&side<0||i===5){
  path('M-6 '+base+'l16 -17h'+(w-21)+'l17 17Z',2,roofInk53[i])
 }else{
  const h=Math.min(base+up-6,i===3?48:37);
  path('M-7 '+base+'L'+x+' '+(base-h)+'L'+(w+7)+' '+base+'Z',2,roofInk53[i]);
  for(let j=1;j<9;j++)line([x+(j-5)*.6,base-h+6,w*j/10,base-2],.92,paper)
 }
 if(i===4&&side===1&&n>3){
  path('M-5 '+base+'h'+(w+10)+'v27h-'+(w+10)+'Z',1.7,'#e9ce8d');
  for(let j=1;j<6;j++)line([w*j/6,base,w*j/6,base+27],2.3);
  for(let y=base+29;y<56;y+=24)line([2,y,w-2,y],1.9)
 }else if(timber){
  line([4,base,w-4,58,w-4,base,4,58,4,base],2.3,'#69452c')
 }else{
  for(const x of [w*.31,w*.69])path('M'+(x-3)+' '+(base+23)+'v-16h6v16Z',1.6,ink);
  if(base< -7){line([0,base+31,w,base+31],2);local(x,Math.min(51,base+73),.69,()=>roomWindow(0,0,true))}
 }
 if(timber){
  for(const y of [60,120,210,272]){
   const h=y===272?96:y===120?88:58;
   for(const d of [0,1])local(d?w:0,y,1,()=>{
    c.scale(d?-1:1,1);line([3,0,3,h,11,h,11,0,39,0,11,31],2,'#72472f');
    if(i===3)line([12,h-25,42,h],2,'#72472f')
   })
  }
 }else{
  for(let j=0;j<21;j++)line([w-9,69+j*14,w,69+j*14],1.12,'#867563');
  for(const f of [120,210,272,372])path('M0 '+(f-12)+'V'+(f-34)+'Q'+x+' '+(f-81)+' '+w+' '+(f-34),1.35);
  if(i===2)for(const y of [58,118,208,270])path('M0 '+y+'Q'+x+' '+(y+15)+' '+w+' '+y,2.1)
 }
}
