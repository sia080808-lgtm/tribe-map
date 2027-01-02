const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({reducedMotion:'reduce',viewport:{width:804,height:385},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  const url='https://appassets.androidplatform.net/index.html';
  await p.route(url,r=>r.fulfill({path:path.resolve(process.argv[2]||'index.html'),contentType:'text/html; charset=utf-8'}));
  const boot=async()=>{await p.goto(url);await p.waitForFunction('ready');await p.evaluate('paused=true;director.enabled=false;acc=0;window.requestAnimationFrame=()=>0;hide()')};
  await boot();
  const uid=await p.evaluate(()=>{
   createWorld();setView(false,4,false,true);
   const v=s,r=world.roads[8],u=V(r.a);v.b.market=1;v.food=100;v.wood=25;v.order=90;
   const m=openFair55(v);m.days=164;m.trades=10;
   v.wards54.stage.market=2;arrive(r);const h=m.guest;
   kin(u,h.uid).coins=23;
   while(clock()<h.at)worldTick();
   if(!merchant55(v))throw Error('arrival '+clock());
   save();return h.uid
  });
  await boot();
  const match=await p.evaluate(uid=>{
   const h=s.fair55.guest;
   if(h.uid!==uid||merchant55(s)?.uid!==uid)throw Error('lost visitor');
   zoom=2;[cx,cy]=s.i===4?estate().market:[0,0];bound();render();localRender(1);atlasDistricts();openPane('room','market');
   const hit=roomFaces.find(q=>q.person?.uid===uid);
   if(!hit||resolveFace(hit).i!==h.from)throw Error('wrong visitor face');
   if(!$('roomList').textContent.includes('줄무늬 차양'))throw Error('missing merchant cloth');
   return [h.from,merchant55(s).id,merchant55(s).name]
  },uid);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/fair-test55.png'});
  await p.locator('#liveStocks [data-do="relative'+match[0]+'-'+match[1]+'"]').tap({timeout:3500});
  assert(await p.evaluate(name=>chosen===3&&$('content').textContent.includes(name),match[2]));
  assert.deepEqual(errors,[]);console.log('PASS cross-estate stall, live save, visitor identity, clothing, selection')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
