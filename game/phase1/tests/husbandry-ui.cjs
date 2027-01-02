const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
 await p.waitForFunction('ready');
 // Use active assignments. Production and travel dates vary with the economy.
 const catcher=await p.evaluate(()=>{
  paused=true;acc=0;director.enabled=false;createWorld();
  const find=()=>V(2).people.find(q=>q.outwork?.kind==='catch'&&q.phase===1&&!q.mission&&!q.rescue);
  while(clock()<400&&!find())animateTick();
  if(!find())throw Error('no active horse catcher');
  setView(false,2,false);return find().id
 });
 const go=async key=>p.locator('[data-do="'+key+'"]:visible').first().tap({timeout:3000});
 await p.locator('#home').first().tap();await go('husbandry');
 assert((await p.locator('#pane').innerText()).includes('올가미'));
 await go('trail'+catcher);assert(await p.evaluate(id=>focus===id&&zoom>2,catcher));
 await p.evaluate(()=>{for(let i=0;i<3;i++)animateTick();follow();hud();render()});
 const status=await p.evaluate(()=>{
  const before=encodeGame(chosen,view,atlasMode,true),set=new Set();
  for(let i=0;i<5;i++){acc=i*.02;render();set.add(canvas.toDataURL())}
  return [set.size,before===encodeGame(chosen,view,atlasMode,true)]
 });
 assert(status[0]>2&&status[1]);await p.setViewportSize({width:390,height:844});await p.waitForFunction('rot');
 for(const kind of ['relay','wagon']){
  const watch=await p.evaluate(kind=>{
   acc=0;
   const active=()=>kind==='relay'?world.politics.agents.find(z=>z.horse&&z.arrive>clock()):world.roads.find(r=>r.trip?.horse);
   const until=clock()+700;
   while(clock()<until&&!active())animateTick();
   const q=active();if(!q)throw Error('no '+kind);
   setView(false,kind==='relay'?q.a:q.trip.a,false);openPane('husbandry');return kind+q.id
  },kind);
  await go(watch);assert(await p.evaluate(id=>view&&mountWatch===id,watch))
 }
 await p.evaluate(()=>{setView(false,2,false);openPane('husbandry')});
 await go('pasture');assert(await p.evaluate(()=>!view&&!panelName&&zoom>2));
 assert.deepEqual(errors,[]);console.log('PASS mobile follow, motion, stable, relay and wagon controls')
 }finally{await b.close()}
})()
