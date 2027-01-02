const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:896,height:406},deviceScaleFactor:1.2,isMobile:true,hasTouch:true});
 const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.message)});p.setDefaultTimeout(9500);
 const ev=x=>p.evaluate(x),shot=async n=>{
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,n+'.jpg'),quality:96});
  assert(!/undefined|NaN|object Object/.test(await p.locator('#content').innerText()),n)
 };
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);await p.waitForFunction('ready');
 await ev(`paused=true;director.enabled=false;createWorld();setView(false,3,false);flashUntil=0;
 const b=book47(s);b.m=[92,81,74,78,16,95];b.next=0;gift45(s.people[1].uid,"heal");s.people[5].rival=s.people[1].uid;
 window.subject=openCharge47(s,true);subject.stage=2;subject.next=1;subject.suspicion=98;
 subject.heard.push({uid:s.people[6].uid,name:s.people[6].name,side:1,place:"시장"});investigate47(s,subject,kin(s,subject.uid));
 while(clock()<11)worldTick();setView(false,3,false);openPane('room','hall')`);
 const check=async(name,role)=>{
  const result=await ev(`(()=>{
   const el=activeRoom(),save=encodeGame(chosen,view,atlasMode,paused);
   refreshRoom(el,true);const raw=el.toDataURL();refreshRoom(el,true);
   return [raw===el.toDataURL(),encodeGame(chosen,view,atlasMode,paused)===save,
    roomFaces.map(a=>a.role||a.act),roomFaces.every(a=>Number.isFinite(a.X+a.Y)&&a.X>=0&&a.X<=el.width&&a.Y>=0&&a.Y<=el.height)]
  })()`);
  console.log(name,JSON.stringify(result));assert(result[0]&&result[1]&&result[3],name);if(role)assert(result[2].includes(role),role);await shot(name)
 };
 await check('Hearing','고발인 출석');
 await ev("openPane('room','gaol')");await check('Embrace','가족 면회');
 await ev("hide();while(clock()<30)worldTick();setView(false,3,false);[cx,cy]=gaolDoor(s);cy-=12;zoom=2.85;bound();hud();render()");
 await shot('Crowd');assert(await ev('subject.actors.some(a=>a.role==="성문 탄원"&&mapFaces.some(f=>f.person?.uid===a.uid))'));
 await ev("while(clock()<subject.next-1)worldTick();openPane('room','gaol')");await check('Kneel');
 await ev("openPane('room','hall')");await check('Sentence');
 await ev('hide();subject.mercy=true;subject.suspicion=4;while(clock()<subject.next+3)worldTick();render()');await shot('After');
 await ev(`createWorld();setView(false,0,false);const traveler=servicePool(V(3),'scout')[0],saint=s.people.find(w=>!w.mission);
 traveler.coins=4;saint.soul.saint=true;shrine46(s,saint,false);leaveResident(s,saint,"별세");pilgrim46(V(3),traveler);
 while(clock()<14)worldTick();openPane('room','chapel')`);await check('Prayer','순례자');
 await ev(`hide();createWorld();setView(false,3,false);
 window.seer=servicePool(s,"scout")[0];seer.soul.belief=100;sendDream46(s,seer,"learn");
 while(clock()<75&&!seer.soul.dream?.heard)worldTick();if(!seer.soul.dream?.heard)throw Error('no vision');openPane('room',staying(s,seer))`);
 await check('Night');assert(await ev('roomFaces.some(a=>a.person===seer&&a.act==="취침 중")'));
 await ev(`hide();createWorld();setView(false,3,false);const g=book47(s);g.next=0;g.m[5]=98;
 for(const v of world.v)v.t=9;window.x48=openCharge47(s,true);x48.stage=2;x48.next=40;
 const a=s.people.find(w=>able(w)&&ageOf(w,s.t)>=18&&!medicalRole(s,w)&&w.uid!==x48.uid&&!w.custody&&!w.call&&!w.flight&&!w.errand);
 cancelTask(s,a);a.job=9;if(!civicFree(s,a))throw Error('priest unavailable');a.phase=0;s.offices={priest:a.uid};openPane("room","chapel")`);
 assert.equal(await ev('chapelLife(clock()).phase'),'sermon');await check('Sermon','사제');
 await ev(`x48.stage=3;s.offices.scribe=s.offices.priest;delete s.offices.priest;openPane('room','hall')`);await check('Clerk','재판 서기');
 let count=0;
 for(const [width,height] of [[568,266],[640,310],[740,340],[896,406],[1140,510]]){
  await p.setViewportSize({width,height});await ev('hide();setView(false,3,false);hud();render()');
  const r=await ev(`(()=>{
   let n=0;
   for(const night of [false,true]){
    const t=night?31:9;for(const v of world.v)v.t=t;
    for(const key of ['chapel','hall','gaol','h1','h2']){
     openPane('room',key);const el=activeRoom(),data=encodeGame(chosen,view,atlasMode,paused);
     refreshRoom(el,true);
     if(data!==encodeGame(chosen,view,atlasMode,paused)||!el.width||!el.height)throw Error(key+' state');n++;
    }
    for(const tab of [0,1,2,4,5]){
     openPane('pray',{i:3,tab,chapter:'prayer'});
     if(document.querySelectorAll('.tabs45,.left45,.right45').length!==3||![...document.querySelectorAll('.tabs45,.left45,.right45')].every(el=>el.scrollWidth<=el.clientWidth+1))throw Error('width '+innerWidth+' tab '+tab);n++
    }
   }
   return n
  })()`);count+=r
 }
 assert.equal(count,100);assert.deepEqual(errs,[]);console.log('PASS',count,'render checks')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
