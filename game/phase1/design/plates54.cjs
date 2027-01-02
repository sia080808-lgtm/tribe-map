const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:1000,height:472},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
 await p.waitForFunction("ready");
 const data=await p.evaluate(async()=>{
  paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;hide();createWorld();flashUntil=0;
  while(clock()<44)worldTick();
  setView(false,0,false,true);await document.fonts.ready;
  const images=[];
  let W,H,plate,g;
  const ink54='#463727',red='#782e22',pine='#435849';
  function txt(str,x,y,sz,col=ink54,align='left'){g.font='700 '+sz+'px Book,"Noto Serif CJK KR",serif';g.textAlign=align;g.fillStyle=col;g.fillText(str,x,y)}
  function rule(y){g.fillStyle='#bd9e69';g.fillRect(46,y,W-92,1.5)}
  function print(w,h,heading){
   W=w;H=h;plate=document.createElement('canvas');plate.width=1.5*W;plate.height=1.5*H;
   g=plate.getContext('2d');g.scale(1.5,1.5);g.lineJoin=g.lineCap='round';g.fillStyle='#fcf7e9';g.fillRect(0,0,W,H);g.strokeStyle='#967344';g.lineWidth=2;g.strokeRect(15,15,W-30,H-30);g.lineWidth=1;g.strokeRect(21,21,W-42,H-42);
   txt('밀밭과 왕관',56,84,44,red);txt(heading,W-55,82,35,ink54,'right');rule(115);
  }
  const put=(x,y,scale,fn)=>{const old=c;c=g;try{local(x,y,scale,fn)}finally{c=old}};
  const save=()=>images.push(plate.toDataURL('image/jpeg',.972));
  print(1820,2184,'일곱 영지  ·  영주성과 교회 완성 단계');
  for(const [x,l] of [[130,'영지'],[324,'영주성'],[744,'대청과 지하 감옥'],[1160,'교회'],[1527,'본당과 종루']])txt(l,x,174,31,pine,'center');
  rule(203);
  for(let i=0;i<7;i++){
   hide();setView(false,i,false,true);s.b.fence=s.b.wall=1;s.fort={level:5,at:1};s.parish.stage=4;resetFortPlans(world.v);
   const Y=202+i*277;
   if(i)rule(Y);
   txt(villages[i],130,Y+143,31,red,'center');
   put(324,Y+227,1.28,()=>hallElevation53(i,5,3));put(1160,Y+215,1.59,()=>churchDrawing51(s,4));
   for(const [k,x] of [['hall',744],['chapel',1527]]){
    hide();openPane('room',k);const a=activeRoom(),z=Math.min(514/a.width,251/a.height);
    g.drawImage(a,x-z*a.width/2,Y+138-z*a.height/2,a.width*z,a.height*z)
   }
  }
  save();hide();setView(false,0,false,true);
  print(1420,1740,'민가와 일터  ·  성장 시안');
  const wheat='#b28a4b',tile='#9a4c32',slate='#57565a',fern='#4a6655',wash='#eee2c8';
  const p=(d,f=paper,l=1.9)=>path(d,l,f),l=(a,w=1.5,col=ink)=>line(a,w,col);
  const rect=(x,y,w,h,f=paper)=>p('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',f,1.65);
  const ground=w=>{l([-w,0,w,0],1.8);l([-w*.75,3,-w*.45,3],1.15);l([w*.3,4,w*.61,4],1)};
  function shed(x,y,z,color,storey=false){
   local(x,y,z,()=>{
    const h=storey?47:26;
    rect(-35,-h,70,h,wash);
    local(0,-h,1,()=>{
     p('M-42 1L-21 -24L20 -24L42 1Z',color);
     for(let j=-19;j<20;j+=5)l([j,-22,j*1.92,-1],.88,paper);
     if(storey){
      l([-34,20,35,20],2);
      for(const X of [-25,0,25]){rect(X-5,6,10,10,ink);l([X,7,X,15],1,paper)}
      l([-19,1,-7,19,-19,19,-7,2],1.5);l([19,1,7,19,19,19,7,2],1.5)
     }
    });
    rect(-8,-18,16,18,ink);l([0,-16,0,-2],1,paper);
    for(const X of [-23,23])rect(X-4,-16,8,8,ink);
   })
  }
  function sack(x,y,z){local(x,y,z,()=>{p('M-8 -1Q-12 -7 -2 -18L-5 -22H5L2 -18Q12 -7 8 -1Z',wash);l([-4,-17,4,-17]);l([-2,-10,1,-6,4,-10])})}
  function stall(x,y,z,color){
   local(x,y,z,()=>{
    l([-23,0,-23,-34,23,-34,23,0],2.5);
    p('M-28 -25L-20 -37H20L28 -25Z',color);
    for(const X of [-16,-5,5,16])l([X,-36,X*1.29,-25],2,paper);
    rect(-26,-12,52,12,wash);
    for(let j=-20;j<21;j+=8)dot(j,-16,3.5,j%3?tile:fern);
    l([-22,-7,22,-7],1.25)
   })
  }
  function wind(x,z){
   local(x,0,z,()=>{
    p('M-21 0L-13 -60H13L21 0Z',wash);p('M-19 -59L0 -78L19 -59Z',slate);rect(-5,-15,10,15,ink);
    local(0,-49,1,()=>{c.rotate(.73);for(let j=0;j<4;j++){c.rotate(Math.PI/2);p('M0 0V-42H-9V-15L0 -10Z');for(let j=0;j<4;j++)l([-8,-19-6*j,0,-19-6*j],1)}dot(0,0,4)})
   })
  }
  const arched=(x,y,z)=>local(x,y,z,()=>{p('M-14 0V-17Q0 -36 14 -17V0Z',ink);p('M-8 -2Q-13 -8 -6 -12L-4 -9L1 -20Q10 -11 8 -2Z',tile,1);p('M-3 -2L0 -11L5 -2Z',wheat,1)});
  function forge(x,z,upper){
   local(x,0,z,()=>{shed(0,0,1,slate,upper);const y=upper?-90:-71;
    rect(11,y,13,37,wash);rect(8,y-3,19,5,wash);
    l([15,y-7,11,y-11,15,y-15],1.3,slate);arched(0,0,.95)
   })
  }
  const columns=[392,773,1160],data=[
  ['민가','엘름포드','현재의 기본집','제안하는 첫 민가','1단계 영주성'],
  ['장터','상인과 거래','천막 좌판','정기 장시','상설 시장과 점포'],
  ['방앗간','입지에 따른 분화','공동 맷돌','물길이 닿으면 수차','바람이 트이면 풍차'],
  ['곳간','저장 공간','작은 곡물 창고','높인 마루와 창고','분리된 곡물 창고'],
  ['대장간','작업 공간','야외 화덕','지붕을 올린 작업장','대장간과 무기 작업장'],
  ['기록관','교육과 기록','필사실','기록관과 글방','학사관과 서고']];
  const shapes=[
   [()=>homePrint(homeProfile(s,'h1'),0,0),()=>{shed(0,0,.68,wheat);l([-23,0,-21,-17,-11,0]);l([11,0,21,-17,24,0]);ground(31)},()=>hallElevation53(0,1,2)],
   [()=>{stall(0,0,.95,wheat);ground(32)},()=>{stall(-29,0,1,tile);stall(29,0,1,fern);sack(2,0,.77);ground(63)},()=>{shed(0,-4,1.04,tile,true);stall(-46,0,.85,wheat);stall(46,0,.85,fern);stall(0,0,.76,tile);ground(76)}],
   [()=>{rect(-24,-13,42,13,wash);p('M-27 -13L-24 -22H17L22 -13Z');l([-5,-23,-5,-34,7,-34],2.8);sack(24,0,.98);ground(37)},
    ()=>{shed(9,-6,1.03,fern);rect(-31,-6,80,6);local(-35,-22,1,()=>{dot(0,0,26);dot(0,0,23,paper);for(let j=0;j<12;j++){c.rotate(Math.PI/6);l([0,0,0,-26],1.6);l([-4,-25,4,-25],3)}dot(0,0,5)});for(let x=-66;x<31;x+=24)l([x,5,x+16,5],1.65,'#52777d');l([-47,9,-12,9],1.5,'#52777d')},
    ()=>{wind(-4,1);sack(23,0,1.2);sack(36,0,.88);ground(53)}],
   [()=>{shed(0,0,.76,wheat);sack(-21,0,.72);ground(37)},()=>{shed(0,-10,1.07,fern);for(let x=-32;x<=32;x+=16)rect(x-2,-10,4,10);l([10,-10,23,0],2);sack(-35,0,.99);ground(52)},()=>{shed(-28,-3,.99,fern,true);shed(31,0,1,fern);sack(-16,0,1.21);sack(1,0,.96);ground(74)}],
   [()=>{rect(-24,-25,31,25,wash);rect(-19,-40,14,16,wash);arched(-9,0,.81);p('M10 -16H33L26 -11H24L26 0H15L17 -11Z',ink);ground(38)},
    ()=>{forge(0,.91,false);ground(46)},()=>{forge(-17,1,true);shed(35,0,.9,slate);for(let i=0;i<3;i++){l([30+i*8,0,35+i*8,-26],2);l([31+i*8,-19,38+i*8,-18],2)}ground(74)}],
   [()=>{shed(0,0,.8,fern);ground(41)},()=>{shed(22,0,.85,wheat);shed(-14,0,.93,tile,true);ground(61)},()=>{shed(-38,0,.82,tile,true);shed(38,0,.82,tile,true);shed(0,0,1.16,tile,true);p('M-18 -51L0 -73L18 -51Z');dot(0,-59,4);ground(79)}]];
  for(let j=0;j<data.length;j++){
   const y=118+j*252;
   if(j)rule(y);
   txt(data[j][0],59,y+118,38,red);txt(data[j][1],59,y+163,24,pine);
   for(let q=0;q<3;q++){put(columns[q],y+171,j===4?1.49:1.67,shapes[j][q]);txt(data[j][2+q],columns[q],y+222,28,ink54,'center')}
  }
  rule(1635);txt('방앗간은 터에 따라 두 방식 중 하나로 발전합니다.',710,1694,27,pine,'center');save();

  return images
 });
 assert.deepEqual(errors,[]);
 data.forEach((jpg,j)=>fs.writeFileSync('/tmp/Review'+j+'.jpg',Buffer.from(jpg.split(',')[1],'base64')))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
