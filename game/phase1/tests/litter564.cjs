// Use the installed HTML and the previous app's Android origin and storage key.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const bundled=path=>execFileSync('unzip',['-p',path,'assets/index.html'],{maxBuffer:8<<20});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:804,height:385},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  const url='https://appassets.androidplatform.net/index.html';
  let html=bundled(process.argv[2]||'../../downloads/TribeMap-0.56.3.apk');
  await p.route(url,r=>r.fulfill({body:html,contentType:'text/html; charset=utf-8'}));
  const open=async()=>{await p.goto(url);await p.waitForFunction('ready');await p.evaluate('paused=true;director.enabled=false;acc=0;window.requestAnimationFrame=()=>0;hide()')};
  await open();
  const uid=await p.evaluate(()=>{
   createWorld(17);setView(false,0,false,true);
   while(clock()<5)worldTick();
   const p=s.people.find(q=>able(q)&&ageOf(q,s.t)>=18&&!medicalRole(s,q));
   casualty({id:987,b:0,field:{camp:false},line:{loss:[0,0]},at:s.t},{uid:p.uid,i:0,pt:[1000,532],attack:false,armour:12,j:1},s.t);
   const e=world.aid.at(-1);
   // Model a long-blocked save. No healthy porters are available in this village.
   for(const q of s.people)if(q!==p)q.rescue='부상';
   e.t=s.t-384;aidTick();
   if(!e.waiting||e.dead)throw Error('old save setup');
   save();return p.uid
  });
  html=process.argv[3]?bundled(process.argv[3]):require('node:fs').readFileSync('index.html');
  await open();
  const before=await p.evaluate(uid=>{
   const get=()=>world.aid.find(q=>q.uid===uid);
   if(!get())throw Error('previous save not restored');
   for(let i=0;i<15&&get().waiting;i++)worldTick();
   const e=get();if(!e.borrowed||e.waiting||e.crew)throw Error('no soldiers');
   while(clock()<e.pickup+.1)worldTick();
   const raw=encodeGame(chosen,view,atlasMode,true);
   render();bearers(e,clock(),1,true);
   if(raw!==encodeGame(chosen,view,atlasMode,true))throw Error('drawing mutated state');
   if(!careText(e,clock()).includes('병사'))throw Error('wrong carrier label');
   save();return [e.borrowed,e.arrive]
  },uid);
  await open();
  const result=await p.evaluate(uid=>{
   const e=world.aid.find(q=>q.uid===uid),kept=[e.borrowed,e.arrive];
   while(clock()<e.arrive+.2)worldTick();
   if(e.waiting||!e.start||!kin(s,uid))throw Error('treatment did not start');
   createWorld();setView(false,0,false,true);
   const v=s,d=estate(),q={home:0,b:0,j:1,bed:d.shrine,dead:true,name:'A',family:[],arrive:0,pt:d.square,t:0,waiting:true};
   for(const p of v.people)p.rescue='부상';
   handleTransport(q,v,19);if(!q.waiting)throw Error('early transport');
   handleTransport(q,v,20);if(q.borrowed!==20||q.waiting)throw Error('missing fallback');
   serviceFor(v,q,q.arrive+39);if(q.quiet||q.start)throw Error('early burial');
   serviceFor(v,q,q.arrive+40);if(!q.quiet||q.pall.length)throw Error('no quiet funeral');
   world.aid=[q];bearers(q,q.gather+1,1,true,true);
   if(!decodeGame(encodeGame(chosen,0,0,true))||!world.aid[0].quiet)throw Error('lost quiet flag');
   return kept
  },uid);
  assert.deepEqual(result,before);assert.deepEqual(errors,[]);
  console.log('PASS old stalled save, transport after 20, in-transit restart, treatment, quiet funeral after 40 and both flags');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
