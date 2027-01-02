const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:568,height:320},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href);
  await p.waitForFunction('ready');
  await p.evaluate('paused=true;acc=0;createWorld();setView(false,0,false)');
  await p.locator('#workplaces').tap();
  await p.locator('[data-do=roomforge]').tap();
  assert(await p.evaluate("activeRoom().dataset.key==='forge'&&$('roomList').textContent.includes('미리 보기')"));
  const taps=await p.evaluate(()=>{
   const misses=[];
   for(let i=0;i<7;i++){
    setView(false,i,false);
    for(const k of [...homeKeys(s),...shops,'wall'])s.b[k]=1;
    for(const k of shops){
     const [x,y]=shopSite(s,k);
     tap(w/2+(x-cx)*sc,h/2+(y-cy-(['mill','tower'].includes(k)?46:27))*sc);
     if(activeRoom()?.dataset.key!==k)misses.push([i,k,panelName,activeRoom()?.dataset.key]);
     hide()
    }
   }
   return misses
  });
  assert.deepEqual(taps,[]);
  // Exercise a real theft separately from the long-running growth scenario.
  // A fixed roll avoids both fraud and immediate arrest. Do not force the
  // hiding flag, loss, or display state that this test is checking.
  await p.evaluate(()=>{
   createWorld(17);setView(false,0,false);
   // Drive just the theft clock from closing time to the sleep check.
   s.t=20;
   s.b.tower=1;s.gold=10;
   const tower=s.people.find(q=>!q.mission&&!q.rescue&&ageOf(q)>=18&&q.trait!==4);
   if(!tower)throw Error('Missing watchman fixture');
   cancelTask(s,tower);
   Object.assign(tower,{job:trades.tower.job,phase:1,path:[]});
   clockIn(tower);
   const before=roomLife('tower',clock());
   if(!before.active||before.worker!==tower)throw Error('Watchman did not start on duty');
   const roll=theftRoll;
   try{
    theftRoll=()=>.99;
    const z=startTheft(s,tower);
    if(!z||z.uid!==tower.uid||z.fraud)throw Error('Watchman theft did not start');
    s.t=z.hit;theftStep(s,z,clock());
    if(!z.loss||z.red||tower.rescue!=='장물을 숨기러 달아남')throw Error('Missing escape');
    s.t=z.gone;theftStep(s,z,clock());
    s.t=34;theftStep(s,z,clock());
    if(s.theft!==z||tower.rescue!=='집에 숨음'||sleeping(tower)||
       roomLife('tower',clock()).active||
       roomLife(tower.house,clock()).people.some(a=>a.p===tower&&a.act==='sleep'))
     throw Error('The hiding watchman must not also be asleep or on duty')
   }finally{theftRoll=roll}
  });
  console.log('PASS forced watchman theft, escape and hiding');
  const day=await p.evaluate(()=>{
   createWorld(9243);setView(false,0,false);acc=0;
   // Observe consecutive staffed days in an unmodified world. The second
   // checks completed batches, closing time and the return home.
   const full=()=>clock()>4200&&clock()%24+21-dayTime(clock())<24&&dayTime(clock())<11&&world.v.find(v=>shops.every(k=>v.people.some(p=>atPost(p)===k)));
   while(clock()<5400&&!full())worldTick();
   if(!full())throw Error('No full workshop day');
   while(dayTime(clock())<34)worldTick();
   while(clock()<5400&&!full())worldTick();
   if(!full())throw Error('No second full workshop day');
   setView(false,full().i,false);
   const workers=shops.map(k=>staffOf(s,k)),ids=workers.map(p=>p.uid);
   if(new Set(ids).size!==6)throw Error('Double booking');
   const snap=()=>encodeGame(chosen,view,atlasMode,paused);
   const before=snap(),t=clock();
   for(const k of shops){
    command('room'+k);
    const canvas=activeRoom(),f=roomLife(k,t);
    if(!f.active||f.demo||figures().some(p=>p.uid===f.worker.uid))throw Error('duplicate '+k);
    const frames=new Set();
    for(let n=0;n<9;n++){
     acc=n*.01;refreshRoom(canvas,true);
     frames.add(canvas.toDataURL())
    }
    acc=0;
    if(frames.size<2||/undefined|NaN/.test($('roomList').textContent))throw Error('still frame '+k);
    hide()
   }
   if(before!==snap())throw Error('view changed the village');
   // Late arrivals settle by 34.92. The first wake-up is at 35.05.
   const settle=()=>{while(dayTime(clock())<35)worldTick()};
   settle();const end=snap();
   if(!decodeGame(before))throw Error('restore failed');
   settle();
   if(snap()!==end)throw Error('inconsistent shift after restore');
   for(const k of shops){
    const p=staffOf(s,k);
    if(p?.uid!==ids[shops.indexOf(k)]||!sleeping(p)||!roomLife(p.house,clock()).people.some(a=>a.p===p&&a.act==='sleep')||roomLife(k,clock()).active)throw Error('missing at home '+k)
   }
   const counts=shops.map(k=>s.shifts[k].count);
   if(counts.some(n=>n<1))throw Error('incomplete batch '+counts);
   command('roomforge');
   return {t,counts,home:staffOf(s,'forge').house}
  });
  await p.locator('[data-do="room'+day.home+'"]').tap();
  assert.equal(await p.evaluate('activeRoom().dataset.key'),day.home);
  assert.deepEqual(errors,[]);
  console.log('PASS preview, 42 doors, work, home, sleeping and deterministic restore',day)
 }finally{await b.close()}
})()
