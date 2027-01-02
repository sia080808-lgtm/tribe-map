const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs');
const {execFileSync}=require('node:child_process');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:760,height:360},isMobile:true,hasTouch:true}),errors=[];
  p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message));
  const body=process.argv[2]?execFileSync('unzip',['-p',process.argv[2],'assets/index.html'],{maxBuffer:8<<20}):fs.readFileSync('index.html');
  const url='https://appassets.androidplatform.net/index.html';
  await p.route(url,r=>r.fulfill({body,contentType:'text/html; charset=utf-8'}));
  const boot=async()=>{await p.goto(url);await p.waitForFunction('ready');await p.evaluate('paused=true;director.enabled=false;acc=0;hide()')};
  await boot();
  const id=await p.evaluate(()=>{
   createWorld(17);setView(true,0,false);
   for(const v of world.v){v.t=200;v.food=v.gold=v.wood=100}
   st.t=25;
   const v=V(0),g=guild57(v);v.b.market=1;openFair55(v);
   g.last=v.t;g.fund=2;guildMonth57(v);
   for(const p of guildWatch57(v))cancelTask(v,p);
   const r=world.roads[1];g.relay[3]={from:3,until:240};
   if(!dispatch(r,0,2,3)||!r.trip.escort)throw Error('escort unavailable');
   r.trip.at=193;r.trip.end=207;
   if(!save())throw Error('save failed');return r.trip.escort
  });
  await boot();
  const result=await p.evaluate(uid=>{
   const r=world.roads[1],v=V(0),g=v.guild57;
   if(r.trip.escort!==uid||kin(v,uid).mission!=='escort57')throw Error('lost escort');
   setView(true,0,false);render();
   const hit=mapFaces.find(a=>a.role==='상단 호위병'&&a.person?.uid===uid);
   if(!hit||resolveFace(hit)?.p?.uid!==uid)throw Error('escort not selectable');
   arrive(r);setView(false,0,false);openPane('room','market');
   const label=$('roomList').textContent;
   return [g.traffic,g.tolls,!!kin(v,uid).mission,label.includes('중계 통행세'),label.includes('상단 기금'),label.includes(kin(v,uid).name),document.documentElement.scrollWidth<=innerWidth]
  },id);
  assert.deepEqual(result,[1,1,false,true,true,true,true]);assert.deepEqual(errors,[]);
  console.log('PASS trader escort on atlas, touch, resuming delivery, tolls and market book')
 }finally{await b.close()}
})();
