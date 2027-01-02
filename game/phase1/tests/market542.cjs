const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:850,height:390},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
 await p.waitForFunction('ready');
 const data=await p.evaluate(async()=>{
  paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;hide();createWorld(9243);
  await document.fonts.ready;
  const W=1550,H=1770,board=document.createElement('canvas');
  board.width=W*1.5;board.height=H*1.5;
  const g=board.getContext('2d');g.scale(1.5,1.5);g.lineJoin=g.lineCap='round';g.fillStyle='#fcf7e9';g.fillRect(0,0,W,H);g.strokeStyle='#a58450';g.lineWidth=2;g.strokeRect(16,16,W-32,H-32);g.lineWidth=1;g.strokeRect(22,22,W-44,H-44);
  const text=(str,x,y,sz,color='#742f21',align='left')=>{g.font='700 '+sz+'px Book,serif';g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y)};
  const rule=y=>{g.fillStyle='#b89963';g.fillRect(46,y,W-92,1.6)};
  text('밀밭과 왕관',59,86,45);text('일곱 영지의 장터',1490,82,35,'#564436','right');rule(116);
  for(const [tx,x] of [['영지',142],['나무 좌판',355],['정기 장터',595],['상설 시장',844],['상설 시장 내부',1250]])text(tx,x,176,30,'#445442','center');
  rule(203);
  const check=(x,m)=>{if(!x)throw Error(m)};
  const pictures=new Set(),rooms=new Set();
  for(let i=0;i<7;i++){
   hide();setView(false,i,false,true);s.t=10;s.b.market=1;developSites54(s);
   const [a,b]=s.people.filter(p=>ageOf(p,s.t)>=18);
   s.shifts={market:{uid:a.uid,count:1,day:0}};
   Object.assign(a,{coins:13,job:19,phase:1,benchAt:9,station:false,rescue:'',mission:''});
   Object.assign(b,{coins:50,stall:true,errand:{kind:'shop',at:11,end:15}});
   s.gold=500;
   const mask=(v,msg)=>check(tradeCloth542(s,3)===v,msg);
   mask(1,'one owner');check(!tradeCloth542(s,1),'undyed stage');
   a.coins=12;mask(0,'estate money');a.coins=14;a.debt={sum:1};a.tab={sum:1};mask(0,'net wealth');
   delete a.tab;delete a.debt;a.phase=0;mask(0,'not at stall');
   b.errand.at=9;mask(2,'other owner');a.phase=1;mask(3,'both');
   s.damage={market:{out:true}};mask(0,'damaged');delete s.damage.market;
   delete b.errand;a.coins=5;mask(0,'left');
   const y=207+i*207;
   if(i)rule(y);
   text(villages[i],61,y+89,30);text(marketNames542[i],61,y+132,24,'#564436');
   for(const n of [1,2,3]){
    s.wards54.stage.market=n;
    a.coins=n===3&&[2,4].includes(i)?19:5;
    const pre=encodeGame(chosen,view,atlasMode,paused);
    const old=c;c=g;
    try{local(117+n*243,y+169,2.05,()=>yardFront54(s,'market',n,s.t))}finally{c=old}
    const z=document.createElement('canvas');z.width=880;z.height=448;
    function front(){sketch(z,()=>local(220,202,2,()=>yardFront54(s,'market',n,s.t,true)));return z.toDataURL()}
    function inside(){sketch(z,()=>workshopPlate(s.t,workshopLife('market',s.t)));return z.toDataURL()}
    const cash=a.coins;a.coins=5;const basic=front(),plain=inside();pictures.add(basic);rooms.add(plain);
    a.coins=19;check((basic!==front())===(n>1),'front');check((plain!==inside())===(n>1),'room');
    a.coins=cash;inside();check(pre===encodeGame(chosen,view,atlasMode,paused),'mutation');
    if(n===3)g.drawImage(z,1020,y+1,412,208)
   }
   if(i===4){
    openPane('room','market');
    check(document.querySelector('#roomList').innerText.includes('줄무늬 차양'),'ledger');
    check(marketRows542(s).includes('bio'+a.id),'merchant link');hide()
   }
  }
  rule(1665);text('브린웰과 솔트위크의 상설 시장에서는 부유한 상인이 왼쪽 좌판을 열었습니다.',61,1721,25,'#564436');
  return {jpg:board.toDataURL('image/jpeg',.966),exteriors:pictures.size,interiors:rooms.size}
 });
 if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,'Markets542.jpg'),Buffer.from(data.jpg.split(',')[1],'base64'));
 delete data.jpg;console.log(data,errors);assert.deepEqual(errors,[]);assert.equal(data.exteriors,21);assert.equal(data.interiors,21);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
