const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
  await p.waitForFunction('ready');
  const ev=js=>p.evaluate(js);
  const tap=async key=>{
   await p.locator('[data-do="room'+key+'"]:visible').first().tap({timeout:3000});
   assert.equal(await ev('activeRoom().dataset.key'),key)
  };
  await ev("paused=true;acc=0;createWorld();while(clock()<31)animateTick();setView(false,3,false);command('roomh1')");
  assert.equal(await ev("roomLife('h1',clock()).people.length"),0);
  assert.equal(await ev("roomLife('hall',clock()).people.length"),1);
  await tap('hall');await tap('housing');
  assert((await p.locator('body').innerText()).includes('찬성 2표 · 반대 7표'));
  await tap('h2');
  await ev("ignite(s,'h2');ignite(s,'h3');command('roomhousing')");
  await tap('camp1');
  await ev("while(clock()<190)animateTick();refreshRoom(activeRoom(),true)");
  await p.waitForTimeout(100);
  assert.deepEqual(errors,[]);
  console.log('PASS mobile home, castle, vote ledger, guest house and tent');
 }finally{await b.close()}
})()
