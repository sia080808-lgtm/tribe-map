function croft(x,y,z,lit=false){
 local(x,y,z,()=>{
  path('M-34 -23V-1L-5 1L35 -3V-26L-19 -42Z',2,paper);
  path('M-40 -20L-18 -53L18 -54L42 -24L-4 -20L-18 -52L-4 -21V0Z',2,paper);
  shadeRoof('M-18 -53L18 -54L42 -24L-4 -20Z',-19,-54,42,-20);
  path('M-30 -20L-9 -2M-12 -20L-28 -2M-2 -17L14 -4M15 -18L0 -2M33 -20L17 -4M15 -21V-1',1.65);
  path('M-24 -1V-14H-15V0ZM22 -15H28V-9H22Z',1.2,ink);if(lit)pane49(25,-12,5,5)
 })
}
function manor(x,y,z){
 local(x,y,z,()=>{
  path('M-66 -45V0L66 -2L67 -45ZM-75 -45L-45 -87L44 -89L76 -46Z',2.1,paper);
  path('M24 -81V-102H34V-74ZM-52 -46V-3M-39 -45V-3M44 -45V-3M-70 -38L73 -39M-67 -16L66 -17',1.8,paper);
  for(const k of [-34,-20,21,35,52])local(k,-22,1,()=>path('M0 0V-10L4 -15L8 -10V0Z',1.3,ink));
  path('M-15 1V-41H17V1ZM-22 -40L2 -67L24 -40Z',2.05,paper);
  path('M-7 0V-19Q1 -34 9 -19V0Z',1.8,ink);
  path('M-2 -45V-51L2 -56L6 -51V-45Z',1.5,ink);pane49(2,-49,5,6);
  path('M-53 -54l11 -16M-46 -54l8 -11M46 -64l8 10M31 -100v-10',1.45)
 })
}
function horse(x,y,z){local(x,y,z,()=>{path('M-31 -12Q-21 -44 12 -33L24 -52L28 -61L32 -52L43 -43L38 -37L29 -40L20 -17L-12 -15L-18 -24Q-23 -24 -31 -12Z',1.7,paper);path('M-13 -22L-18 -1M-8 -18L-3 0M11 -16L10 0M17 -19L23 -2M17 -32L25 -50',2)})}
function stones(x,y,z=1){
 local(x,y,z,()=>path('M-24 0L-14 -17L0 -20L15 -4L12 0Z M-12 -16L-4 -3L-8 0M8 -2L14 -12L23 -14L34 -1Z',1.6,paper))
}
function block(x,y,z=1){
 local(x,y,z,()=>path('M-30 -25L4 -37L37 -27L37 -7L4 5L-30 -4ZM-30 -25L4 -16L37 -27M4 -16V5M-14 -20V0M19 -20V0',1.9,paper))
}
function ledge(x,y,z){
 local(x,y,z,()=>{
  path('M-121 12l24 -7 29 -23 28 -5 12 -8 39 3 15 -9 36 1 27 21 48 9M-99 18l45 -10 13 2 49 -4 14 5 35 -7 19 1',1.65)
  for(let j=-62;j<67;j+=12){
   const a=j+fr()*5,b=-19-7*fr()-(a>22?6:0);
   line([a,b,a-2,b+10,a-7,fr()*4-3],1.25);line([a+3,b+2,a+2,b+10],.92);
  }
 })
}
function logs(x,y,z=1){
 for(let k=0;k<3;k++)for(let j=0;j<3-k;j++)local(x+(j+k*.5)*13*z,y-k*10*z,z,()=>{
  path('M-6 -3L24 -17Q37 -18 34 -7L4 6Q-7 10 -6 -3Z',1.6,paper);
  path('M-6 -3Q4 -10 6 2L4 6M7 -5L26 -13',1.35);dot(0,0,1.7)
 })
}
function timberSpan(x,y,width,rails=true){
 local(x,y,1,()=>{
  const a=width/2;
  path('M-'+a+' -20L'+a+' -19V20L-'+a+' 21Z',1.9,paper);
  for(let u=-a+5;u<a;u+=10)line([u,-18,u+1,18],1.15);
  if(rails)for(const v of [-19,18]){
   line([-a,v-12,a,v-13],1.7);
   for(let j=-a;j<=a;j+=width/4)line([j,v+4,j+1,v-24],2.6)
  }
 })
}
function reeds(x,y,z){
 local(x,y,z,()=>path('M-10 1l-4 -14M0 2Q-7 -13 -4 -28M4 0Q4 -9 15 -19M-5 -27l-1 -8M8 0l5 -7M-6 2l-3 -19',1.75))
}
function estuary(d){
 const bank=[];
 for(let y=-10;y<=920;y+=6)bank.push(coastline(y),y);
 path('M'+bank.join(' ')+'H1610V-10Z',1.95,'#f1f2eb');
 for(let i=0;i<134;i++){
  const x=890+fr()*700,y=fr()*885;
  if(x>coastline(y)+13)local(x,y,fr()*.7+.5,()=>path('M-13 0q6 2 10 -2q7 4 14 0',1.35,'','#5b5e55'))
 }
 // The landing starts on dry bank beyond both circuits. Guide stones lead
 // through the two aligned water gates. No pier forms a walkable shortcut.
 for(let j=0;j<9;j++)for(const sign of [-1,1]){
  const x=1084+j*16,y=349+sign*(11+j%3);
  line([x,y,x+7,y+(j%3-1)],1.8,'#ad977d')
 }
 for(const [left,y,right] of saltBerths){
  const w=right-left,x=left+w/2;
  timberSpan(x,y,w,false);
  for(let u=-w/2;u<=w/2;u+=31)line([x+u,y+23,x+u,y+8],3.5)
 }
 ship(1436,475,1.67);ship(1285,708,1.05);ship(1393,269,.92);
 path('M1305 301q10 -10 22 -2q4 -11 15 -11M1331 315q7 -9 14 -1q6 -9 13 -5',2);
 const [sx,sy]=saltYard(d);local(sx-581,sy-683,1,()=>{
 // Evaporation beds in front of the warehouse.
 path('M512 710L549 699H660L631 719H511Z',1.6,'#eff0e5', '#786951');
 for(let j=0;j<6;j++)line([528+j*19,718,550+j*19,699],1.1,'#ab9476');
 })
}
function saltLayers(d,layer){
 const [sx,sy]=saltYard(d);layer(sy,()=>local(sx,sy,.9,()=>yardFront54(s,'salt',workshopStage54(s,'salt'),s.t+acc)));
 for(const [x,y] of saltCasks(d))layer(y,()=>local(x,y,1,saltBarrel))
}
function saltBarrel(){
  path('M-10 -25Q-15 -12 -10 -1Q0 4 10 -1Q15 -12 10 -25Q0 -31 -10 -25Z',1.7,paper);
  path('M-10 -25Q0 -19 10 -25M-11 -18Q0 -13 11 -18M-11 -7Q0 -2 11 -7M0 -22V0',1.45)
}
function wetlands(){
 for(const [u,v,w] of wetChannels){
  const left=[],right=[];
  for(let y=-8;y<=914;y+=6){
   const mid=streamX(u,y),span=w+sin(y/42)*5+sin(y/18)*2+(u===252?11*sin(y/29):0);
   left.push([mid-span,y]);right.push([mid+span,y]);
   if(fr()<.12)local(mid+fr()*24-12,y,.81,()=>path('M-7 0Q1 -4 12 0M-1 4l4 1',1.4))
  }
  path('M'+[...left,...right.reverse()].flat().join(' ')+'Z',1.65,'#eef1e9');
  for(let k=0;k<50;k++){
   const y=50+fr()*831,x=streamX(u,y);
   if(Math.abs(y-v)<55)continue;
   if(k%2)local(x+fr()*30-15,y,.88,()=>path('M-9 0q7 -3 18 0M-2 4h6',1.2,'','#686451'));
   else reeds(x+(k%4?1:-1)*(w+7),y,.58+fr()*.54);
  }
  timberSpan(streamX(u,v),v,w*2+38);
 }
 for(let k=0;k<4;k++)for(let j=0;j<7;j++){
  const x=1117+31*j+14*k,y=685+k*25-j*5;
  tuft(x,y,1.1);dot(x+3,y-14,2.1);dot(x-7,y-11,1.9);
 }
 for(const [x,y] of [[streamX(252,634),634],[streamX(252,234),234],[streamX(1009,770),770],[streamX(638,376),376]])local(x,y,1,()=>path('M-35 -6Q-5 0 36 -7L24 3Q-14 9 -35 -6ZM-17 -17L12 10M9 6l8 7',1.8,paper))
}
function meadow(d){
 for(let k=0;k<128;k++){
  const x=45+fr()*1510,y=143+fr()*680;
  if(x<385||x>1200||y<212)tuft(x,y,.42+fr()*.45);
 }
 for(const [x,y,u,v] of penFence(d)){
  const n=Math.ceil(dist([x,y],[u,v])/37);
  for(const h of [6,16])line([x,y-h,u,v-h],1.6);
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=y+(v-y)*j/n;
   line([a,b+1,a-1,b-(j===0||j===n?27:22)],2.2)
  }
 }
}
function mine(){
 ledge(285,328,1.09);ledge(242,393,.62);ledge(595,775,1.41);ledge(1308,435,.89);
 local(273,398,1.28,()=>{
  path('M-83 2L-57 -20L-38 -52L-11 -69L4 -62L14 -66L47 -38L57 -14L79 2Z',1.95,paper);
  path('M-23 0V-26Q0 -56 22 -26V0Z',2,ink);
  path('M-29 0V-37H29L28 0M-34 -40L34 -41M-54 -12L-36 -28M39 -24l7 11M-16 -52l6 -9',2.2);
  for(let j=1;j<6;j++)line([-16+j*8,j*11,10+j*11,j*11],1.5)
  line([-13,0,30,61,15,61],2);line([10,0,69,60],2);
  path('M8 19l36 -3 -5 22 -23 2ZM8 18l10 -9 9 4 7 -7 9 10',1.9,paper);
  dot(20,41,4);dot(37,39,4)
 });
 local(396,355,1,()=>path('M-24 0L-11 -88L10 -88L25 0M-20 -4L16 -49L-11 -86M17 -3L-18 -49L9 -88M-21 -88H21V-99H-21ZM-26 -100L-6 -122L24 -100ZM-12 -79L-90 -5',2.25,paper));
 for(let j=0;j<7;j++)stones(196+j%4*19,420+Math.floor(j/4)*17+sin(j)*3,.43+fr()*.22)
}
function quarry(){
 ledge(252,375,.94);ledge(866,349,.65);ledge(1388,656,1.27);ledge(316,584,1);
 for(const [x,y] of [[199,358],[251,375],[214,395],[286,399],[253,414],[226,434],[283,434]])block(x,y,.64);
 local(313,446,1.05,()=>{
  path('M-12 0L-5 -109H5L12 0ZM-84 -87L49 -108V-99L-84 -78ZM-58 -82L0 -30L36 -97M-80 -80V-51M-88 -45L-80 -51L-64 -46',2,paper);
  block(-78,-25,.58)
 });
 for(let j=0;j<6;j++)line([851-2*j,348+6*j,886+2*j,348+6*j],1.4);
 for(const x of [1255,1300,1345])block(x,578,.75)
}
function terrain(d){
 if(d.i===0)water();
 if(d.i===1)mine();
 if(d.i===2)meadow(d);
 if(d.i===3){
  for(const [x,y] of [[251,336],[294,381],[345,288],[1317,642],[1412,578]])if(clearProp(d,x,y,41,26,7))logs(x,y,1.17);
 }
 if(d.i===4)estuary(d);
 if(d.i===5)wetlands();
 if(d.i===6)quarry();
 for(let j=0;j<4;j++){
  if(d.i===1&&!d.district)stones(217+j*17,458+fr()*9,.34+fr()*.18);
  else if(d.i===6&&!d.district)stones(236+j*25,449+fr()*5,.4+fr()*.22);
  else stones(d.ore[0]-49+j*31,d.ore[1]+fr()*21,.55+fr()*.28)
 }
}
function lodge(x,y,z,lit=false){
 local(x,y,z,()=>{
  path('M-48 -31L-46 -1L-7 2L46 -4L48 -35L-18 -58Z',2,paper);
  for(let j=0;j<5;j++)line([-46,-4-j*5,-7,-1-j*5,45,-7-j*5],1.2);
  path('M-57 -27L-29 -65L28 -68L55 -32L-6 -26L-29 -59L-51 -26ZM-8 -24V1M-33 0L-33 -17L-21 -18L-20 0Z',2,paper);
  shadeRoof('M-29 -65L28 -68L55 -32L-6 -26Z',-29,-68,55,-26);
  path('M-31 -2V-16H-23V-1ZM12 -20L21 -21V-12L12 -11Z',1,ink);if(lit)pane49(16,-16,6,6);
  path('M-28 -56V-29M-43 -29H-12M-12 -53L1 -34M-17 -48L-7 -35M24 -28V-3L46 -30M24 -28L45 -4',1.6);
 })
}
function stilts(x,y,z,lit=false){
 local(x,y,z,()=>{
  for(let i=-33;i<=33;i+=16)line([i,-17,i,0],2.5);
  path('M-41 -16L39 -17V-11L-41 -10ZM-35 -1l18 -10M-14 -1L0 -10M4 0L24 -12M20 0L34 -12',1.5,paper);
  house(0,-16,.88,'barn',lit);
  line([-26,-15,-37,3,-21,3,-13,-15],1.55)
 })
}
function heritageHall(i){
 const d=estates[i];
 local(...d.hall,1,()=>{
  if(i===0){keep(0,0,1.07,true);flag(0,-145,s.t)}
  if(i===1){
   house(0,0,1.74,'forge');house(-76,2,.93,'barn');house(76,2,.89,'forge');
   smoke(22,-115);smoke(87,-57);flag(-32,-87,s.t,.82)
  }
  if(i===2){
   manor(0,0,1.03);flag(2,-91,s.t,.9);
   if(!s.b.wall)for(const x of [762,838])flag(x-d.hall[0],745-d.hall[1],s.t,1.12);
  }
  if(i===3){lodge(0,0,1.66);flag(-48,-112,s.t,.82)}
  if(i===4){
   path('M-38 0L-18 -111H19L37 0Z M-27 -112V-140L0 -164L27 -140V-112Z M-28 -140H25M-23 -89H22M-24 -79H23M-31 -46H30M-32 -37H30M-10 -136V-116M9 -136V-116',2.55,paper);
   path('M-8 0V-22Q0 -32 9 -22V0Z',2,ink);pane49(9,-126,2,16);house(-56,2,.87);flag(0,-164,s.t,.75)
  }
  if(i===5){stilts(0,0,1.68);flag(-21,-100,s.t,.84);reeds(42,6,.89)}
  if(i===6){
   path('M-87 0L-75 -69L-41 -65L-42 -101H41V-65L74 -68L88 1ZM-47 -99V-117H-34V-108H-21V-118H-7V-109H6V-118H18V-107H32V-118H47V-99Z',2.4,paper);
   path('M-76 -65H77M-80 -55H77M-44 -52V-1M41 -55V0M-18 0V-21Q0 -42 18 -22V0M-28 -88v12M0 -89v12M26 -88v12M-60 -44v12M60 -43v12M-34 -18h9M33 -42h6',2.1);
   path('M-12 0V-19Q0 -36 12 -19V0Z',1.8,ink);pane49(0,-83,2,10);flag(-3,-115,s.t)
  }
 })
}
