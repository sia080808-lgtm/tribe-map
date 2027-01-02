// A smaller first dwelling, with its own shutter, patching and regional plinth.
// All sizes are local. World and street invoke the same homePrint transform.
function firstHome54(h){
 const {i,wear,band,n,light49}=h;
 const top= -h.cap,e=-h.eave,r=-17-(n%3),foot=i===5?-6:0;
 inkshade(0,0,.78);
 if(i===5){path('M-34 -6H33L41 -10H-26ZM-27 -6V0M25 -7V-2M-6 -6V0',1.8,'#e9dbbd')}
 if(i===6||i===1)path('M-35 0L-32 -7H33L38 -3L-2 1ZM-19 -6V0M4 -5V0M18 -6V-2',1.6,'#dbd0bc');
 local(0,foot,1,()=>{
  const y=e-foot;
  path('M-30 0L-29 '+y+'L'+r+' '+(top-foot)+'L28 '+(y-2)+'L30 -3L-3 1Z',2,paper);
  path('M-3 1L-3 '+y+'L28 '+(y-2)+'L30 -3Z',1.65,'#ecdfc7');
  path('M-23 0L-22 -12Q-17 -19 -11 -13V0Z',1.7,ink);
  if(i===3||i===5)path('M-28 0L-28 -15M-4 0L-4 -16M18 -18L28 -4M28 -19L18 -4',1.65);
  if(i===2)path('M13 -1V-17H29V-3ZM13 -17L29 -3M13 -1L29 -17',1.4,paper);
  local(i===2?5:11,-10,1,()=>{
   path('M-3 -4L4 -5V3L-3 4Z',1.3,ink);
   if(light49)pane49(0,-.3,light49===2?5:3,5);
   if(band>1)path('M-4 -5H-8V4H-4M5 -5H9V3H5',1.35,paper)
  });
  if(wear)path('M-29 -14l3 4 -3 3 4 5M21 -6l4 -7',1.5);
  else path('M-27 -5H-24M1 -4L6 -5',1.2,'','#87694b');
 });
 shadeRoof('M'+r+' '+top+'L13 '+(top-2)+'L36 '+(e-3)+'L-2 '+e+'Z',r,top-2,36,e,['#e7d5af','#ddd4c3','#e6d1a6','#deceb3','#e4dbca','#e4d0a2','#dbd0be'][i]);
 path('M-35 '+(e+2)+'L'+r+' '+(top-1)+'L2 '+e+'L-3 '+(e+1)+'L'+r+' '+(top+5)+'L-31 '+(e+2)+'Z',1.65,ink);
 for(let j=0;j<34;j+=4)line([j,e-1-j*.09,j-1,e+2-j*.09-j%3],1.25,'#735432');
 if(wear)path('M9 '+(e-4)+'l3 -7 7 2 -3 6Z',1.3,paper);
 tuft(-35,0,.48)
}
