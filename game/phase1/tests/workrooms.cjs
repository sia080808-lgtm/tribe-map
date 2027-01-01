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
  const day=await p.evaluate(()=>{
   createWorld();setView(false,0,false);acc=0;
   // Reach a staffed village by normal play, without placing buildings by hand.
   while(clock()<2400&&!(dayTime(clock())<11&&shops.every(k=>s.people.some(p=>atPost(p)===k))))worldTick();
   if(clock()>=2400)throw Error('No full workshop day');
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
   const settle=()=>{while(dayTime(clock())<34)worldTick()};
   settle();const end=snap();
   if(!decodeGame(before))throw Error('restore failed');
   settle();
   if(snap()!==end)throw Error('inconsistent shift after restore');
   for(const k of shops){
    const p=staffOf(s,k);
    if(!sleeping(p)||!roomLife(p.house,clock()).people.some(a=>a.p===p&&a.act==='sleep')||roomLife(k,clock()).active)throw Error('missing at home '+k)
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
