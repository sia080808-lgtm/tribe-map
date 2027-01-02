// Record the actual touch controls and inspect one resident before and after arrival.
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
  if(film)fs.mkdirSync('out/service',{recursive:true});
  let n=0;
  async function shot(count=1){
   if(!film)return;
   const img=await p.screenshot({type:'jpeg',quality:92,scale:'css'});
   for(let j=0;j<count;j++)fs.writeFileSync('out/service/'+String(n++).padStart(4,'0')+'.jpg',img)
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
  async function transition(){
   for(let j=0;j<=10;j++){await ev('if(trans){trans.at=performance.now()-'+j*58+';render()}');await shot()}
  }
  async function gesture(a,b){
   for(let i=0;i<=14;i++){
    const f=i*i*(42-2*i)/(14**3),pts=a.map(([x,y],j)=>[x+(b[j][0]-x)*f,y+(b[j][1]-y)*f]);
    await cd.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:pts.map(([x,y],j)=>({x,y,id:j+1}))});
    await dots(pts);await ev('if(!trans)render()');if(!await ev('!!trans'))await shot()
   }
   await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await dots([]);await transition()
  }
  await ev(`{const v=V(4);Object.assign(v.b,{fence:1,tower:1,wall:1,mill:1,h4:1,h5:1,market:1,barn:1,book:1});
   v.fort={level:5,at:0};estates[4]=fortPlan(4,5);setView(true,4,false)}`);
  await shot(9);
  await touch(await ev('[w/2+(towns[4][0]-aw/2)*sc*W/aw,h/2+(towns[4][1]-ah/2)*sc*H/ah]'));
  await transition();assert(await ev('!view&&chosen===4&&zoom===1'));await shot(9);
  await gesture([[540,258]],[[488,179]]);
  assert(await ev('cx>800&&cy>450&&zoom===1'));await shot(5);
  await gesture([[452,148]],[[559,325]]);
  assert(await ev('cx<800&&cy<450&&zoom===1'));await shot(6);
  await gesture([[392,230],[608,230]],[[468,230],[532,230]]);
  assert(await ev('view===1'));await shot(9);
  console.log('PASS expanded level 5 pan and one pinch to atlas',n);
  const fixtures=['frontier-fixture','intervention-fixture'].map(f=>fs.readFileSync('tests/'+f+'.js','utf8')).join('\n');
  await ev("void 0;"+fixtures+"\nsupportFixture('large');while(clock()<22.5)worldTick();setView(true,4,false);trackBorder(4);render()");
  for(let i=0;i<16;i++){await ev('worldTick();panWar();render()');await shot()}
  const pt=await ev('mapFaces.filter(a=>a.relief===4).map(a=>[a.X,a.Y])[0]');
  await touch(pt);assert.equal(await ev('panelName'),'inspect');
  const id=await ev('inspection.list[0].p?.uid');
  assert(id&&await ev("inspection.list[0].i===3&&inspection.list[0].role==='원군'"));
  assert(await ev("inspection.list.filter(a=>a.relief===4).length===4"));
  await shot(21);await tap('pick-life');assert.equal(await ev('panelName'),'fieldBio');await shot(19);
  await tap('pick-card');await tap('pick-track');
  for(let i=0;i<32;i++){await ev('worldTick();panWar();render()');await shot()}
  assert.equal(await ev('mapWatch?.uid'),id);
  await touch(await ev('mapFaces.filter(a=>a.u?.uid==='+JSON.stringify(id)+').map(a=>[a.X,a.Y])[0]'));
  assert.equal(await ev('panelName'),'inspect');
  const index=await ev('inspection.list.findIndex(a=>a.p?.uid==='+JSON.stringify(id)+')');
  assert(index>=0);if(index)await ev('pickCommand("'+index+'")');
  assert(await ev("inspection.list[inspection.index].u.special==='relief'"));
  await shot(24);await tap('pick-life');
  await ev("document.querySelector('.roster').scrollTop=10000");
  assert(await ev("document.querySelector('.roster').innerText.includes('합류했다')"));
  await shot(24);
  console.log('PASS one identity, four-person roster, road, tracking and field',id,n);
  await ev(`hide();createWorld();const road37=world.roads[0];launchAgent({a:0,b:1,kind:'strike',road:0,cause:'영주 간 원한',relation:'적대',party:0});for(const v of world.v)v.t=world.politics.agents[0].arrive*.54;setView(true,0,false);command('relay'+world.politics.agents[0].id);render()`);
  await shot(11);
  await touch(await ev("mapFaces.filter(a=>a.agent).map(a=>[a.X,a.Y])[0]"));
  assert(await ev('inspection.list[0].agent.uid===inspection.list[0].p.uid'));
  await shot(21);await tap('pick-life');await ev("document.querySelector('.roster').scrollTop=10000");
  assert(await ev("document.querySelector('.roster').innerText.includes('암살자')"));
  await shot(26);
  assert.deepEqual(errors,[]);console.log('PASS assassin and family',n)
 }finally{await browser.close()}
})()
