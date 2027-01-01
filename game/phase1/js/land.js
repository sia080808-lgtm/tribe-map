// Atlas in pen and wash. Only terrain and buildings are cached, at twice map scale.
let atlasPaper;
function drawLand(){
 if(!atlasPaper){
  atlasPaper=document.createElement('canvas');
  atlasPaper.width=aw*2;atlasPaper.height=ah*2;
  const pen=c,oldSeed=seed;
  try{
   seed=251;
   c=atlasPaper.getContext('2d');c.scale(2,2);c.lineCap=c.lineJoin='round';
   c.fillStyle=paper;c.fillRect(0,0,aw,ah);
   landscape();
   settlements();
   for(let j=0;j<18000;j++)dot(fr()*aw,fr()*ah,.25+fr()*.55,'#73552c12');
  }finally{c=pen;seed=oldSeed}
 }
 c.drawImage(atlasPaper,0,0,aw,ah);
 for(const [i,x,y] of [[0,768,373],[1,252,270],[2,870,164],[3,1467,226],[4,1207,592],[5,454,687],[6,196,459]]){
  // Distant allies have no shared road. Put matching ring marks on their standards.
  const far=world.bonds.some(b=>involved(b,i)&&!world.roads.some(r=>involved(r,b.a)&&involved(r,b.b)));
  if(far)ringMark(x-17,y-17,.84);
  local(x,y,.86,()=>{
   line([0,0,.4,-33],2);dot(0,-34,2);
   const wave=sin(clock()*3+i)*3;
   path('M1 -31Q10 -35 21 -30T37 '+(wave-30)+'l-7 6 5 7Q24 -15 17 -19T1 -18Z',1.9,conflict(i)?'#983d29':paper);
  })
 }
}
function grove(x,y,rx,ry,n,z=1){
 const points=[];
 for(let i=0;i<n*6&&points.length<n;i++){
  const angle=fr()*6.283,r=Math.sqrt(fr()),a=x+cos(angle)*rx*r,b=y+sin(angle)*ry*r;
  if(points.every(([u,v])=>Math.hypot((u-a)*1.4,v-b)>24*z))points.push([a,b,z*(.46+.55*fr())]);
 }
 for(const [a,b,k] of points.sort((a,b)=>a[1]-b[1]))pine(a,b,k)
}
function waterline(d,width){
 path(d,width+3,'','#5c5349');path(d,width,'','#f3f3eb');
 c.setLineDash([13,12,3,20]);path(d,1.1,'','#8e8c7e');c.setLineDash([]);
}
function strip(x,y,z){
 local(x,y,z,()=>{
  path('M-42 0L-9 -23L44 -18L12 6Z',1.6,paper);
  for(let j=-35;j<11;j+=5)line([j,j*.1+2,j+28+fr()*4,j*.11-18],1.5);
 })
}
function ship(x,y,z){
 local(x,y,z,()=>{
  path('M-27 -8Q0 -2 29 -11L17 0L-18 1ZM-3 -8V-52L9 -49L-3 -45M-5 -41Q-11 -20 -25 -14L-5 -12ZM1 -43Q28 -33 20 -15L1 -13Q7 -28 1 -43Z',2,paper);
  path('M-33 4q17 -2 41 0t28 -2M-19 9l27 -1M-10 -31l-4 9M15 -29l-1 9',1.5)
 })
}
function landscape(){
 for(let i=0;i<200;i++){
  const x=fr()*aw,y=fr()*ah;
  if(towns.some(([a,b])=>Math.hypot(a-x,b-y)<122))continue;
  if(fr()<.2)tuft(x,y,.78);
  else for(let k=0;k<4;k++)dot(x+fr()*21,y+fr()*8,.55+fr()*.78,'#786951');
 }
 const shore='M1692 421Q1616 457 1590 445T1506 467Q1486 489 1457 486C1375 483 1398 576 1306 592Q1244 602 1243 673Q1242 730 1281 720T1262 759Q1213 769 1206 787Q1196 841 1326 863T1440 958';
 path(shore+'H1700Z',2,'#f6f5ee');
 local(-9,-7,1,()=>{c.setLineDash([27,10,9,11]);path(shore,1.25);c.setLineDash([])});
 for(let i=0;i<72;i++){
  const x=1250+fr()*408,y=460+fr()*450;
  if(x+(y-500)*.6>1475&&x>1304)local(x,y,.6+fr()*.5,()=>path('M-12 1q4 1 8 -2q5 3 13 0',1.45,'','#706e63'));
 }
 ship(1435,703,.87);ship(1549,621,1.13);
 path('M1415 574q10 -10 17 0q4 -12 15 -10M1377 595q8 -7 13 1q7 -9 14 -5',2);
 path('M1447 799l21 -7 12 -17 8 -2 9 14 16 4 9 6Q1481 806 1447 799ZM1473 794l11 -16 -2 9M1541 785l13 -13 12 10Z',1.6,paper);
 waterline('M676 115Q683 147 643 174C572 213 734 207 645 257Q565 308 718 291C838 281 789 366 868 359Q949 353 899 406Q834 461 907 496C959 534 819 582 922 616C980 645 1020 574 1058 645S1033 763 1148 750Q1210 741 1236 721',11);
 waterline('M364 163Q349 232 453 226T577 271Q603 315 645 291',5);
 path('M266 710Q292 692 331 731T417 772Q445 780 412 805T324 812Q249 791 278 767T266 710Z',1.7,'#f3f3eb');
 path('M294 747l27 1M318 776q13 3 24 -1t21 1M305 791l18 1M366 796l25 -1',1.4);
 for(const [x,y] of [[285,719],[301,733],[269,775],[317,810],[360,823],[415,802]])tuft(x,y,1.38);
 for(const p of [[551,157,.62],[648,143,.81],[733,124,.49],[530,198,.72],[423,208,.45],
 [216,258,.9],[305,258,1.15],[374,277,.72],[155,310,.91],[68,343,.58],[249,314,.59],
 [98,531,.6],[161,537,.42],[402,510,.4],[521,462,.45],[1116,422,.53],[1183,426,.79],[1260,423,.55],
 [1042,160,.72],[1136,156,.93],[1231,174,.7],[1304,163,.42],[1536,431,.68],[1614,437,.86],
 [651,876,.55],[754,898,.85],[829,904,.59],[914,890,.45]])hill(...p);
 for(const p of [[83,357,69,48,10],[363,231,48,53,10,.79],[567,174,74,22,9,.76],
 [1475,159,169,61,34,1.2],[1577,246,84,80,18,1.37],[1323,237,86,37,14,.9],
 [1192,328,66,24,9,.74],[1150,446,57,18,7,.8],[156,597,41,35,8,.76],
 [99,710,84,58,20,1.1],[187,749,85,46,11,.89],[490,623,72,28,10,.81],[633,836,70,23,9,.81],
 [978,825,56,32,7,.84],[975,358,48,33,6,.76]])grove(...p);
}
function settlements(){
 // River keep and windmill
 keep(768,511,1.02);
 house(864,520,.56);house(688,530,.51,'barn');
 strip(704,553,.95);strip(762,560,1.1);strip(819,565,.76);
 local(655,508,.84,()=>{
  path('M-19 0l6 -45 12 -18 12 18 8 45ZM-12 -44L13 -44M-4 0v-15h8V0Z',2.4,paper);
  for(let k=0;k<4;k++)local(0,-43,1,()=>{c.rotate(.56+k*Math.PI/2);path('M0 0V-42H11V-14H0M1 -23H11M1 -32H11',2,paper)});dot(0,-43,4)
 });
 local(901,515,1,()=>{path('M-35 5Q1 -35 35 7L35 21Q1 -19 -35 19Z',2,paper);path('M-26 0v11M-16 -7V5M-5 -10V2M7 -10V3M17 -6V6M26 0v10',1.4)});
 // Iron mine and timber supports
 local(295,355,1,()=>{
  path('M-92 0l16 -17 19 -7 14 -22 12 -6 10 -22 13 -5 18 21 26 9 8 19 16 6 18 23Z',2,paper);
  path('M-3 -70l7 19 19 11 7 17M-30 -46l-12 15 -19 12M-8 -56l-10 18M46 -18l6 10M13 -47l6 4',1.6);
  path('M-16 0V-20Q0 -42 16 -20V0Z',2,ink);
  path('M-23 -1V-27L0 -38L22 -27V0M-9 -5l-13 17M9 -5l14 16M-14 5L18 4',2.4);
 });
 house(236,363,.55,'forge');house(347,364,.49);
 tent(872,219,.9);tent(812,236,.54);tent(926,232,.61);horse(970,254,.5);horse(1001,263,.34);
 house(1386,298,1.05,'book');house(1327,322,.69);house(1445,316,.6,'barn');
 local(1467,279,.88,()=>path('M-14 0l3 -37H13L17 0M-14 0l26 -36M17 0l-27 -36M-19 -36V-50L0 -61L18 -50V-36ZM-17 -49H18M0 -49V-36',2.4,paper));
 local(1207,710,.89,()=>{
  path('M-28 0L-13 -95H14L28 0ZM-20 -95V-112L0 -134L20 -112V-95ZM-22 -112H22M-8 -110V-95M8 -110V-95M-15 -78H16M-17 -69H17M-21 -40H21M-22 -31H22',2.45,paper);
  path('M-7 0V-17Q-1 -27 7 -17V0Z',1.5,ink)
 });
 house(1144,708,.84);house(1096,715,.52,'barn');
 for(let i=0;i<3;i++)local(1099+i*37,735+i*3,.58,()=>path('M-32 0L-2 -34L31 1Z M-14 -19l7 6 5 -8 13 4',2,paper));
 path('M1233 706l88 19 -2 9 -87 -20M1250 706v19M1270 708v22M1290 714v18M1313 718v21',2.4,paper);
 house(455,743,1.03,'barn');house(393,758,.66);house(516,750,.62);
 strip(466,772,.74);strip(519,774,.8);
 local(196,536,.82,()=>{
  path('M-32 0L-22 -64L-29 -68V-91H-17V-80H-6V-92H7V-80H18V-91H29V-67L22 -64L32 0ZM-21 -64H22M0 -52v11',2.6,paper);
  path('M-8 0V-16Q0 -29 8 -16V0Z',2,ink)
 });
 house(244,540,.61);
 for(const [x,y] of [[159,567],[197,571],[179,555],[238,565]])local(x,y,.82,()=>path('M-17 0v-15l11 -5H17V-4L6 1ZM-16 -14H6L17 -20M6 -14V0',2,paper));
}
