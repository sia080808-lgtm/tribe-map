// Atlas in pen and wash. Only terrain and buildings are cached, at twice map scale.
let atlasPaper,atlasSeason=-1,groundSeason=-1;
function drawLand(){
 if(!atlasPaper||atlasSeason!==season()){
  atlasSeason=season();
  atlasPaper=document.createElement('canvas');
  atlasPaper.width=aw*2;atlasPaper.height=ah*2;
  const pen=c,oldSeed=seed;
  try{
   seed=251;
   c=atlasPaper.getContext('2d');c.scale(2,2);c.lineCap=c.lineJoin='round';
   c.fillStyle=paper;c.fillRect(0,0,aw,ah);
   c.globalAlpha=.8;landscape();c.globalAlpha=1;
   settlements();
   for(let j=0;j<5100;j++)dot(fr()*aw,fr()*ah,.25+fr()*.55,'#73552c12');
  }finally{c=pen;seed=oldSeed}
 }
 c.drawImage(atlasPaper,0,0,aw,ah);
 currents(true);atlasDistricts()
}
function grove(x,y,rx,ry,n,z=1,stamp=pine){
 const points=[];
 for(let i=0;i<n*6&&points.length<n;i++){
  const angle=fr()*6.283,r=Math.sqrt(fr()),a=x+cos(angle)*rx*r,b=y+sin(angle)*ry*r;
  if(points.every(([u,v])=>Math.hypot((u-a)*1.4,v-b)>24*z))points.push([a,b,z*(.46+.55*fr())]);
 }
 for(const [a,b,k] of points.sort((a,b)=>a[1]-b[1]))stamp(a,b,k)
}
function waterline(d,width){
 path(d,width+3,'','#786e5b');path(d,width,'','#dae2dc');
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
 for(let i=0;i<72;i++){
  const x=1250+fr()*408,y=460+fr()*450;
  if(x+(y-500)*.6>1475&&x>1304)local(x,y,.6+fr()*.5,()=>path('M-12 1q4 1 8 -2q5 3 13 0',1.45,'','#706e63'));
 }
 ship(1435,703,.87);ship(1549,621,1.13);
 path('M1415 574q10 -10 17 0q4 -12 15 -10M1377 595q8 -7 13 1q7 -9 14 -5',2);
 path('M1447 799l21 -7 12 -17 8 -2 9 14 16 4 9 6Q1481 806 1447 799ZM1473 794l11 -16 -2 9M1541 785l13 -13 12 10Z',1.6,paper);
 waterline(atlasStream,11);
 waterline('M364 163Q349 232 453 226T577 271Q603 315 645 291',5);
 path('M266 710Q292 692 331 731T417 772Q445 780 412 805T324 812Q249 791 278 767T266 710Z',1.7,'#dae2dc');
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
 // Fields, water, mine entrances and docks belong to the land.
 strip(704,553,.95);strip(762,560,1.1);strip(819,565,.76);
 local(901,515,1,()=>{path('M-35 5Q1 -35 35 7L35 21Q1 -19 -35 19Z',2,paper);path('M-26 0v11M-16 -7V5M-5 -10V2M7 -10V3M17 -6V6M26 0v10',1.4)});
 // Iron mine and timber supports
 local(217,309,.7,()=>{
  path('M-92 0l16 -17 19 -7 14 -22 12 -6 10 -22 13 -5 18 21 26 9 8 19 16 6 18 23Z',2,paper);
  path('M-16 0V-20Q0 -42 16 -20V0Z',2,ink);
  path('M-23 -1V-27L0 -38L22 -27V0M-9 -5l-13 17M9 -5l14 16M-14 5L18 4',2.4);
 });
 for(let i=0;i<3;i++)local(1099+i*37,735+i*3,.58,()=>path('M-32 0L-2 -34L31 1Z M-14 -19l7 6 5 -8 13 4',2,paper));
 path('M1233 706l88 19 -2 9 -87 -20M1250 706v19M1270 708v22M1290 714v18M1313 718v21',2.4,paper);
 strip(466,772,.74);strip(519,774,.8);
 for(const [x,y] of [[159,567],[197,571],[179,555],[238,565]])local(x,y,.82,()=>path('M-17 0v-15l11 -5H17V-4L6 1ZM-16 -14H6L17 -20M6 -14V0',2,paper));
}
