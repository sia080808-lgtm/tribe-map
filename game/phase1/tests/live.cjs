const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true});
  const problems=[];
  p.on('pageerror',e=>problems.push(e.message));
  const url='https://appassets.androidplatform.net/index.html';
  await p.route(url,r=>r.fulfill({path:require('node:path').resolve('index.html'),contentType:'text/html; charset=utf-8'}));
  await p.goto(url);await p.waitForFunction('ready');
  const ev=js=>p.evaluate(js),tap=q=>p.locator(q).first().tap();
  await ev("createWorld();setView(false,0,false);acc=0;paused=false;command('roomhall');director.last=-1e6;lastSave=-1e6");
  await p.waitForFunction('clock()>=1.2');
  assert(await ev("world.v.every(v=>v.t===clock())&&!director.origin&&!!activeRoom()&&JSON.parse(localStorage.getItem(saveKey)).world.v[0].t>0"));
  await tap('#roomPause');
  const snapshot=()=>ev("[clock(),$('roomPlate').toDataURL(),$('roomLine').textContent]");
  const a=await snapshot();await p.waitForTimeout(350);assert.deepEqual(await snapshot(),a);
  assert(await ev("paused&&JSON.parse(localStorage.getItem(saveKey)).paused"));
  await tap('[data-do=nextRoom]');assert.equal(await ev("activeRoom().dataset.key"),'h1');
  await tap('#roomTempo');assert.equal(await ev('speed'),3);
  await tap('#roomPause');await p.waitForFunction('clock()>'+ (a[0]+1));
  await tap('[data-do=bio0]');assert(await ev("!activeRoom()&&!paused&&!!$('portrait')"));
  const frozen=await ev('clock()');await p.waitForTimeout(320);assert.equal(await ev('clock()'),frozen);
  await tap('[data-do=roomh1]');await p.waitForFunction('clock()>'+frozen);
  await tap('#roomPause');await tap('#close');
  const results=await p.evaluate(()=>{
   const reset=()=>{createWorld();setView(false,0,false);speed=1;acc=0;paused=true};
   reset();for(let i=0;i<400;i++)animateTick();
   const control=encodeGame(0,0,0);
   reset();command('roomhall');
   const stages=new Set(),voices=new Set(),acts=new Set();
   let dialogue=false,verdict=false,meal='',moves=false;
   for(let i=1;i<=400;i++){
    animateTick();
    if(i===205)command('roomh1');
    const el=activeRoom();
    refreshRoom(el);
    const t=clock(),f=roomLife(el.dataset.key,t);
    if(!f.line||/undefined|NaN/.test(f.line)||$('roomLine').textContent!==f.line)throw Error('caption '+t);
    if(f.court){
     const c=f.court;stages.add(c.phase);
     if(c.phase==='debate'&&c.age>=2){
      voices.add(c.speaker);
      if(!c.line.includes(c.ballot.votes[c.speaker]?'찬성':'반대'))throw Error('vote');
     }
     if(c.phase==='seal')verdict=c.line.includes('찬성 '+s.council.ballot.yes+'명');
    }else{
     for(const a of f.people){
      if(a.p.job===8||a.p.mission||a.p.station||figures().some(p=>p.id===a.p.id))throw Error('duplicate actor');
      if($('duty'+a.p.id).textContent!==roomDuty(s,a.p,t))throw Error('duty');
      acts.add(a.act)
     }
     if(f.voice&&f.line.includes(f.voice.p.name))dialogue=true;
     if(i===267)meal=el.toDataURL();
     if(i===272)moves=meal!==el.toDataURL()
    }
   }
   return {stages:[...stages],voices:[...voices],acts:[...acts],dialogue,verdict,moves,same:control===encodeGame(0,0,0)}
  });
  console.log(results);
  assert.deepEqual(results.voices,[0,1,2]);
  for(const phase of ['gather','debate','vote','seal'])assert(results.stages.includes(phase));
  for(const act of ['enter','eat','talk','bed','sleep','rise'])assert(results.acts.includes(act));
  assert(results.dialogue&&results.verdict&&results.moves&&results.same);
  const reading="roomLife('h1',clock()).people.map(a=>[a.p.uid,a.p.homeSince,a.act])";
  const first=await ev("hide();createWorld();setView(false,0,false);while(clock()<29.5)animateTick();command('roomh1');save();"+reading);
  assert(first.length>=2);await p.reload();await p.waitForFunction('ready');
  assert.deepEqual(await ev("command('roomh1');"+reading),first);
  assert.deepEqual(problems,[]);
  console.log('PASS live clock, touch, detail pause, council, supper, unchanged history, dinner save');
 }finally{await b.close()}
})()
