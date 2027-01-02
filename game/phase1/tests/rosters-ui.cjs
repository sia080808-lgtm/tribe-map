// Garrison patrol and the same returning guard on the road and in battle.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1000,height:472},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(4000);
  const ev=x=>p.evaluate(x),tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  const cd=await p.context().newCDPSession(p),film=process.env.FILM;
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important}.hint{pointer-events:none;position:fixed;z-index:50000;border:2px solid #a35435;background:#d36f3825;border-radius:50%;width:40px;height:40px;transform:translate(-50%,-50%)}'});
  await ev("paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld();setView(true,4,false);");
  if(film)fs.mkdirSync('out/rosters',{recursive:true});
  let n=0;
  async function shot(count=1){
   if(!film)return;
   const img=await p.screenshot({type:'jpeg',quality:92,scale:'css'});
   for(let j=0;j<count;j++)fs.writeFileSync('out/rosters/'+String(n++).padStart(4,'0')+'.jpg',img)
  }
  async function dots(points){
   if(!film)return;
   await p.evaluate(pts=>{
    for(const q of document.querySelectorAll('.hint'))q.remove();
    for(const [x,y] of pts){
     const q=document.createElement('div');q.className='hint';q.style.left=x+'px';q.style.top=y+'px';document.body.append(q)
    }
   },points)
  }
  async function touch(pt){
   assert(pt);await dots([pt]);await shot(5);await dots([]);await p.touchscreen.tap(...pt)
  }
  await ev("void 0;"+fs.readFileSync('tests/frontier-fixture.js','utf8')+"\nfrontierFixture(1,'victory');setView(false,4,false);trackBorder(4,V(4).marchland.posts[0].uid);render()");
  async function run(n,step=1){
   for(let j=0;j<n;j++){
    await ev('for(let j=0;j<'+step+';j++)worldTick();panWar();render()');await shot()
   }
  }
  async function pick(id,role,detail=true){
   const pt=await ev("mapFaces.filter(a=>resolveFace(a)?.p?.uid==="+JSON.stringify(id)+").map(a=>[a.X,a.Y])[0]");
   if(!pt)console.log('missing',id,await ev('[clock(),view,chosen,mapFaces.map(a=>[resolveFace(a)?.p?.uid,a.role,a.X,a.Y])]'));
   await touch(pt);
   assert.equal(await ev('panelName'),'inspect');
   const index=await ev('inspection.list.findIndex(a=>a.p?.uid==='+JSON.stringify(id)+')');
   assert(index>=0);if(index)await ev('pickCommand("'+index+'")');
   assert.equal(await ev('inspection.list[inspection.index].role'),role);
   assert(await ev("!$('content').innerText.match(/undefined|NaN/)&&$('content').scrollWidth<=$('content').clientWidth+1"));
   await shot(19);
   if(detail){
    await tap('pick-life');assert.equal(await ev('panelName'),'fieldBio');
    await ev("document.querySelector('.roster').scrollTop=10000");await shot(22);
    await tap('pick-card')
   }
   console.log('PASS',id,role,await ev('clock()'),n)
  }
  await run(13);await pick(await ev('V(4).marchland.posts[0].uid'),'주둔군');
  const guard=await ev("V(4).marchland.exile.escort[0].uid");
  await ev("hide();while(clock()<25)worldTick();trackBorder(4);render()");
  await run(10);await pick(guard,'망명 호위병',false);
  await ev("hide();while(clock()<106.4)worldTick();trackBorder(4);render()");
  await run(11);await pick(guard,'탈환군',false);await tap('pick-track');
  await run(32,2);assert.equal(await ev('mapWatch.uid'),guard);
  await pick(guard,'탈환군');await tap('pick-track');await run(22,3);
  await ev("while(clock()<124)worldTick();trackBorder(4);render()");
  await run(13);await pick(guard,'귀환 호위대');
  assert(await ev("inspection.list[inspection.index].p.deeds.wins>=1"));
  await ev("hide();createWorld();for(const p of s.people)if(able(p)){p.job=9;delete p.outwork}assignCivic(s);setView(false,0,false);openPane('room','chapel')");
  const point=await ev(`(()=>{const el=activeRoom(),b=el.getBoundingClientRect(),a=roomFaces.find(a=>a.role==='사제'),m=Math.min(b.width/el.width,b.height/el.height);return a&&[b.left+b.width/2+(a.X-el.width/2)*m,b.top+b.height/2+(a.Y-el.height/2)*m]})()`);
  assert(point);await p.touchscreen.tap(...point);
  assert(await ev("panelName==='inspect'&&inspection.list[0].p===office(s,'priest')"));
  await tap('pick-life');assert.equal(await ev('panelName'),'fieldBio');
  console.log('PASS chapel touch');assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
