// A single seasonal plate covers the complete viewport. All road, hit and
// settlement coordinates remain in the original atlas coordinate system.
let atlasPaper,atlasSeason=-1,groundSeason=-1,atlasPadX=0,atlasPadY=0;
function drawLand(){
 const scale=.96*Math.min(w/W,h/H);
 const padX=Math.max(128,Math.ceil((w*aw/(scale*W)-aw)/128+1)*64);
 const padY=Math.max(128,Math.ceil((h*ah/(scale*H)-ah)/128+1)*64);
 if(!atlasPaper||atlasSeason!==season()||padX>atlasPadX||padY>atlasPadY){
  atlasSeason=season();atlasPadX=padX;atlasPadY=padY;
  const span=aw+padX*2,rise=ah+padY*2;
  // Keep the long side texture-safe on phones, and bound the cache on tablets.
  const dpi=Math.min(2,4096/span,4096/rise,Math.sqrt(6600000/(span*rise)));
  if(!atlasPaper)atlasPaper=document.createElement('canvas');
  atlasPaper.width=Math.floor(span*dpi);atlasPaper.height=Math.floor(rise*dpi);
  const pen=c,oldSeed=seed;
  try{
   seed=251;
   c=atlasPaper.getContext('2d');c.scale(atlasPaper.width/span,atlasPaper.height/rise);c.translate(padX,padY);c.lineCap=c.lineJoin='round';
   c.fillStyle=paper;c.fillRect(-padX,-padY,span,rise);
   c.globalAlpha=.8;landscape();c.globalAlpha=1;
   settlements();
   for(let j=0;j<5100;j++)dot(fr()*aw,fr()*ah,.25+fr()*.55,'#73552c12');
  }finally{c=pen;seed=oldSeed}
 }
 c.drawImage(atlasPaper,-atlasPadX,-atlasPadY,aw+2*atlasPadX,ah+2*atlasPadY);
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
// Keep the backdrop fixed as the town grows. Check the trunk, crown,
// outbuildings, tall banners and the separate line reserved for lettering.
function atlasFree(x,y,w,h){
 return !towns.some(([a,b,u,v])=>
  Math.abs(x-a)<155+w&&y>b-73&&y-h<b+64||
  Math.abs(x-a)<53+w&&y>b-191&&y-h<b||
  Math.abs(x-u)<111+w&&y>v-23&&y-h<v+23)
}
function mapFir(x,y,z){
 if(x<16*z||x>aw-16*z||x<1199&&x>1054&&y<327&&y>253)return;
 if(atlasFree(x,y,z*18,z*59))pine(x,y,z)
}
const atlasShore='M1692 421Q1616 457 1590 445T1506 467Q1486 489 1457 486C1375 483 1400 570 1348 590Q1285 604 1294 668C1311 728 1274 732 1265 766Q1262 784 1242 798Q1236 834 1334 864T1440 958';
const atlasPond='M196 720Q227 686 269 724T337 748Q362 767 331 795T248 802Q173 791 201 767T196 720Z';
function landscape(){
 for(let i=0;i<200;i++){
  const x=fr()*aw,y=fr()*ah;
  if(!atlasFree(x,y,22,14))continue;
  if(fr()<.2)tuft(x,y,.78);
  else for(let k=0;k<4;k++)dot(x+fr()*21,y+fr()*8,.55+fr()*.78,'#786951');
 }

 // Carry the shoreline beyond both ends of the central district.
 const east=Math.max(2250,aw+atlasPadX+50),south=Math.max(1380,ah+atlasPadY+50);
 const coast='M'+east+' 265 L2190 265 Q2090 288 2032 346 T1894 371 Q1832 357 1782 388 T1692 421'+
  atlasShore.slice('M1692 421'.length)+' C1460 1038 1295 1052 1223 1132 S1186 1220 1138 '+south;
 path(coast+'H'+east+'Z',0,'#edf1eb');path(coast,2);
 atlasBeyond();
 for(let i=0;i<72;i++){
  const x=1250+fr()*408,y=460+fr()*450;
  if(x+(y-500)*.6>1475&&x>1304)local(x,y,.6+fr()*.5,()=>path('M-12 1q4 1 8 -2q5 3 13 0',1.45,'','#706e63'));
 }
 ship(1435,703,.87);ship(1549,621,1.13);
 path('M1415 574q10 -10 17 0q4 -12 15 -10M1377 595q8 -7 13 1q7 -9 14 -5',2);
 path('M1447 799l21 -7 12 -17 8 -2 9 14 16 4 9 6Q1481 806 1447 799ZM1473 794l11 -16 -2 9M1541 785l13 -13 12 10Z',1.6,paper);
 // The marsh drains west of the raised settlement.
 path(atlasPond,1.7,'#dae2dc');
 path('M224 747l27 1M249 776q13 3 24 -1t21 1M235 791l18 1M296 788l20 -1',1.4);
 for(const [x,y] of [[212,715],[238,721],[192,775],[240,807],[295,814],[331,791]])tuft(x,y,1.38);
 for(const p of [[105,227,.95],[188,198,.89],[207,163,.69],[478,147,.55],[507,204,.55],[511,159,.5],[557,134,.43],
 [22,345,.34],[25,463,.29],[354,481,.34],[412,478,.52],
 [1060,419,.43],[1114,441,.61],[1178,422,.44],[1114,152,.74],[1211,137,.51],
 [1460,447,.35],[1536,431,.68],[1614,418,.78],
 [668,880,.61],[754,898,.78],[830,883,.52],[911,893,.39]])hill(...p);
 for(const p of [[32,277,23,37,7,.71],[473,185,59,48,9,.71],[551,171,34,29,6,.73],
 [1466,154,164,53,36,1.16],[1580,250,55,89,22,1.23],[1269,175,71,32,11,.81],
 [1203,366,40,12,6,.63],[1115,451,43,16,6,.72],[388,491,70,20,7,.61],
 [74,736,71,60,23,1.03],[144,765,29,50,10,.86],[484,592,47,23,8,.73],[661,840,54,31,8,.79],
 [866,816,31,25,4,.71],[1011,353,29,28,5,.71]])grove(...p.slice(0,6),mapFir);
 waterline('M434 '+(-atlasPadY-32)+' C436 -55 554 -103 572 -37 S638 37 602 112'+atlasStream.slice('M602 112'.length),11);
 path('M1223 802Q1245 803 1261 792L1252 805L1234 810Z',0,'#dae2dc');
 path('M1200 801q25 4 45 -10M1227 807q16 -1 27 -7',1.4,'','#7d9189')
}
function atlasBridge(x,y,i){
 local(x,y,1,()=>{
  // The edges sit outside the traffic lane. Stone parapets at the main ford.
  const stone=i===1;
  path('M-32 -12Q0 -15 32 -12V12Q0 9 -32 12Z',1.8,paper);
  for(let j=-27;j<=27;j+=6)line([j,-10,j,9],1.16,'#a3947b');
  for(const side of [-1,1]){
   const y=side*12;
   path('M-32 '+y+'q32 -5 64 0v-5q-32 -5 -64 0Z',1.7,paper);
   for(let j=-30;j<=30;j+=15)line([j,y-2+j*j/450,j,y-10+j*j/450],stone?3.4:2.3)
  }
  if(stone)path('M-26 13Q-14 14 -12 18Q0 4 12 18Q14 14 26 13',1.7,paper)
 })
}
function settlements(){
 // Follow actual routes for approach tracks. Shared segments are drawn once.
 const used=new Set();
 c.save();c.setLineDash([3,7]);c.strokeStyle='#b7a88e';c.lineWidth=1.4;
 for(const leg of ways)for(let j=1;j<leg.length;j++){
  const a=leg[j-1],b=leg[j],key=[a.join(),b.join()].sort().join('/');
  if(used.has(key))continue;
  used.add(key);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
 }
 c.restore();
 crossings.forEach(([x,y],i)=>atlasBridge(x,y,i));
 for(const [x,y,z] of [[663,575,.72],[709,579,.73],[774,577,.75],[461,776,.71],[516,778,.77]])strip(x,y,z);
 // Exposed mine portal on the western flank, clear of the mill.
 local(114,282,.67,()=>{
  path('M-92 0l16 -17 19 -7 14 -22 12 -6 10 -22 13 -5 18 21 26 9 8 19 16 6 18 23Z',2,paper);
  path('M-16 0V-20Q0 -42 16 -20V0Z',2,ink);
  path('M-23 -1V-27L0 -38L22 -27V0M-9 -5l-13 17M9 -5l14 16M-14 5L18 4',2.4);
 });
 // Only the pier projects beyond Saltwick's shoreline. Salt dries on land.
 path('M1255 682L1364 694V709L1255 696Z',2,paper);
 for(let x=1260;x<1363;x+=8)line([x,683+(x-1260)*.11,x,696+(x-1260)*.11],1.25,'#847661');
 for(let x=1266;x<1366;x+=23)line([x,693+(x-1260)*.11,x,703+(x-1260)*.11],3);
 for(let i=0;i<3;i++)local(1225+i*23,733-i*3,.38,()=>path('M-32 0L-2 -34L31 1Z M-14 -19l7 6 5 -8 13 4',2,paper));
 // The bastion stands on a ledge, the quarry on its own shelf to the east.
 path('M42 585l17 11 15 1 12 12 26 1 22 6M216 613l31 -4 12 -9 22 1 12 -11 14 -3M67 599l5 11 12 6M254 612l18 -8M285 604l10 -10',1.7,'','#86775f');
 local(361,582,.76,()=>{
  path('M-55 -18L-41 -40H-21V-61L12 -66L20 -49H39V-31L56 -22M-21 -40L10 -42V-59M10 -42L28 -31V-20M-44 -22L-7 -26V-39',1.9,'','#796d5a');
  for(const [x,y] of [[-26,0],[11,3],[0,-17],[45,1]])block(x,y,.44)
 })
}

// Distant woods, outcrops and tide marks overlap the old plate edge. Use a
// separate deterministic brush sequence to leave all established terrain intact.
function atlasBeyond(){
 const saved=seed;seed=7459;
 const trees=(x,y,z)=>{if(atlasFree(x,y,z*17,z*58))pine(x,y,z)};
 for(const a of [[-190,204,.89],[-88,202,.61],[-21,218,.65],[-166,380,.59],[-60,357,.51],[-86,488,.61],[-145,668,.46],
 [1684,413,.57],[1760,370,.72],[1858,347,.54],[1955,316,.7],
 [44,104,.54],[357,55,.84],[838,72,.66],[977,106,.54],[1373,45,.82],
 [340,995,.78],[586,945,.62],[1073,980,.76],[1193,1022,.47]])hill(...a);
 for(const a of [[-99,244,125,57,24,.9],[-28,311,56,43,8,.79],[-148,441,74,58,16,.9],[-98,567,88,62,21,.98],[-18,698,63,66,13,.82],[-86,780,92,64,23,1.07],
 [1686,212,94,70,18,.92],[1741,292,76,37,12,.78],[1857,174,102,42,15,.87],[1852,328,54,21,8,.64],
 [247,68,126,35,19,.8],[719,75,66,40,12,.95],[1294,45,107,45,18,.92],
 [132,932,88,55,17,.86],[925,983,90,48,15,.96],[1095,924,59,33,9,.76]])grove(...a,trees);
 for(let d=225;d<atlasPadX+150;d+=160){
  hill(-d,307+fr()*158,.77);grove(-d,646+fr()*60,80,62,19,.9,trees);
  if(d>360)grove(aw+d,176,84,92,18,1,trees)
 }
 for(let d=80;d<atlasPadY+60;d+=144){
  for(const x of [158,800,1180,1630])hill(x+fr()*100,-d,.6+fr()*.45);
  for(const x of [75,610,900])grove(x,ah+d,102,68,20,.9,trees)
 }
 // Continue the shallow sea to the right, without overlaying the port.
 for(let j=0;j<280;j++){
  const x=1661+fr()*660,y=422+fr()*866;
  local(x,y,.58+fr()*.58,()=>path('M-12 1q4 1 8 -2q5 3 13 0',1.45,'','#706e63'))
 }
 for(let i=0;i<52;i++){
  const x=1458+fr()*210,y=916+fr()*332;
  local(x,y,.76,()=>path('M-12 1q4 1 8 -2q5 3 13 0',1.5,'','#706e63'))
 }
 path('M1711 541q10 -11 17 0q5 -12 14 -9M1748 512q6 -6 11 0q5 -6 10 -5',1.65);
 path('M1798 717l16 -6 11 -12 10 4 6 8 28 7Q1834 723 1798 717ZM1820 711l5 -10',1.7,paper);
 for(let i=0;i<340;i++){
  const x=-fr()*720,y=fr()*1350-180;
  if(i%6===0)tuft(x,y,.8);else dot(x,y,fr()+.38,'#786951')
 }
 seed=saved
}
