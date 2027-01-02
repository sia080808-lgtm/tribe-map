const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1.5});
 p.setDefaultTimeout(5000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,420))});
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);await p.waitForFunction('ready');
 const ev=code=>p.evaluate(code),button=k=>p.locator('[data-do="'+k+'"]').first().tap();
 const close=()=>p.locator('#close').tap();
 const film=!!process.env.FILM;let frame=0;
 const capture=async(n=1)=>{
  if(!film)return;
  const data=await p.screenshot({type:'jpeg',quality:93,scale:'css'});
  for(let j=0;j<n;j++)require('fs').writeFileSync('out/inspect/'+String(frame++).padStart(4,'0')+'.jpg',data)
 };
 const halo=async (point)=>{
  if(!film)return;
  await p.evaluate(([x,y])=>{
   const e=document.createElement('div');e.id='touchHint';e.style.cssText='position:absolute;pointer-events:none;width:42px;height:42px;border:2px solid #bf5e34;border-radius:50%;background:#d8843012;box-shadow:0 0 0 2px #fbf7eca0;z-index:99999;left:'+(x-22)+'px;top:'+(y-22)+'px';document.body.append(e)
  },point);
  await capture(5);await ev("$('touchHint').remove()")
 };
 const snap=async k=>{if(process.env.STILLS)await p.screenshot({path:'../../../f36'+k+'.jpg',quality:89,type:'jpeg',scale:'css'})};
 const pick=async (what,k)=>{
  if(film){
   if(k==='visitor'||k==='soldier'||k==='march')for(let f=0;f<15;f++){
    await ev(k==='visitor'?'for(const v of world.v)v.t+=.1;trackVisitor();render()':'worldTick();render()');
    await capture()
   }else await capture(9)
  }
  const point=await ev('(()=>{const a=mapFaces.find(q=>('+what+')&&q.X>30&&q.Y>52&&q.X<w-30&&q.Y<h-52);return a&&[a.X,a.Y]})()');
  assert(point,k+' missing');await halo(point);await p.touchscreen.tap(...point);
  assert.equal(await ev('panelName'),'inspect',k);await snap(k);await capture(25);
  assert(await ev("!$('content').innerText.match(/undefined|NaN/)&&$('content').scrollWidth<=$('content').clientWidth+1"),k+' overflow')
 };
 await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
 await ev(`paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld();
 {const r=world.roads[0];launchAgent({a:r.a,b:r.b,road:r.id,kind:'strike',cause:'영주 간 원한',relation:'적대',party:0})}
 for(const v of world.v)v.t=world.politics.agents[0].arrive*.54;
 setView(true,0,false)`);
 await snap('road');await pick('q.agent','agent');assert(await ev("inspection.list[0].agent.kind==='strike'"));
 await button('pick-track');assert(await ev("view&&mountWatch.startsWith('relay')"));
 await pick('q.agent','rider');await close();
 await ev(`{const z=world.politics.agents[0];for(const v of world.v)v.t=z.arrive+3;setView(false,z.b,false);covertWatch=z;trackVisitor();render()}`);
 await snap('inside');await pick('q.agent','visitor');assert(await ev('inspection.list[0].agent===world.politics.agents[0]'));
 await button('pick-track');assert(await ev('covertWatch===world.politics.agents[0]'));await ev('covertWatch=null');
 await ev(`createWorld();acc=0;setView(true,0,false);while(!world.roads.some(r=>r.war&&!r.war.line)&&clock()<2000)worldTick();render()`);
 await snap('column');await pick('q.march!=null','march');assert(await ev("!!inspection.list[0].p"));
 await button('pick-track');assert(await ev("mountWatch.startsWith('march')"));
 await ev(`mountWatch='';while(!world.roads.some(r=>r.war?.line?.units.some(u=>u.attack&&u.hp&&u.enter<clock()-2))&&clock()<2600)worldTick();render()`);
 await snap('map');
 await pick('q.u?.attack','army');
 assert(await ev("inspection.list.some(a=>a.u?.attack)"));
 if(await ev('inspection.list.length>1')){
  await button('pick-next');await capture(15);assert.equal(await ev('inspection.index'),1);await button('pick-prev')
 }
 const aim=await ev('inspection.list[inspection.index].u.uid');
 await button('pick-track');assert.equal(await ev('!view&&mapWatch?.uid'),aim);
 await ev("zoom=1.95;bound();render()");
 await snap('local');
 await pick('q.u','soldier');assert(await ev('inspection.list[0].u.hp>0'));
 const origin=await ev('[view,chosen,cx,cy,zoom]');
 await button('pick-life');assert.equal(await ev('panelName'),'fieldBio');await snap('story');await capture(23);
 await button('pick-card');assert.deepEqual(await ev('[view,chosen,cx,cy,zoom]'),origin);await close();
 await ev(`createWorld();setView(false,0,false);openPane('room','hall')`);
 await snap('hall');
 const coords=await ev(`(()=>{const el=activeRoom(),b=el.getBoundingClientRect(),a=roomFaces.find(a=>a.role==='영주')||roomFaces[0],m=Math.min(b.width/el.width,b.height/el.height);return a&&[b.left+b.width/2+(a.X-el.width/2)*m,b.top+b.height/2+(a.Y-el.height/2)*m]})()`);
 assert(coords);await capture(12);await halo(coords);await p.touchscreen.tap(...coords);assert.equal(await ev('panelName'),'inspect');await snap('lord');await capture(24);
 await button('pick-back');assert.equal(await ev('activeRoom().dataset.key'),'hall');
 assert.deepEqual(errors,[]);console.log('PASS agent, road tracking, infiltration, march, battle, stacked selection, biography and hall')
 }finally{await b.close()}
})()
