const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href);
  await p.waitForFunction('ready');
  const ev=code=>p.evaluate(code);
  await ev('paused=true;acc=0;createWorld();setView(true,0,false)');
  await p.locator('#wars').tap();await p.locator('[data-do=fieldSample]').tap();
  await p.locator('#fieldPause').tap();
  const save=()=>ev('encodeGame(chosen,view,atlasMode,paused)');
  const before=await save();
  for(const size of [[568,320],[380,840]]){
   await p.setViewportSize({width:size[0],height:size[1]});
   await p.waitForFunction(want=>rot===want,size[0]<size[1]);
   for(let j=0;j<7;j++)await p.locator('#fieldStep').tap();
   assert(await ev('fieldWatch.paused&&$("fieldCanvas").width>400'));
  }
  assert.equal((await save())===before,true);
  await p.locator('#fieldExit').tap();
  await ev('while(!world.roads.some(r=>r.war)&&clock()<1800)animateTick();setView(false,world.roads.find(r=>r.war).war.b,false)');
  await p.locator('#battleView').tap();
  const report=await p.evaluate(()=>{
   if(fieldWatch||!mapWatch||view||$('hud').hidden)throw Error('not on map');
   const z=conflict(chosen).war,frames=new Set(),start=encodeGame(chosen,0,0,true);
   while(clock()<z.field.start+8)animateTick();
   panWar(true);render();
   const u=z.line.units.find(q=>q.attack&&q.hp);
   tap(w/2+(u.pt[0]-cx)*sc*zoom,h/2+(u.pt[1]-21-cy)*sc*zoom);
   if(!mapWatch?.uid)throw Error('soldier');
   for(let i=0;i<7;i++){
    while(clock()<z.field.start+8+i*3)animateTick();
    panWar();hud();render();frames.add($('land').toDataURL())
   }
   while(clock()<z.end+5)animateTick();panWar();render();
   const after=encodeGame(z.b,0,0,true); // Following a stretcher can change the selected village.
   if(!decodeGame(start))throw Error('restore');
   while(clock()<z.end+5)animateTick();
   return [frames.size,after===encodeGame(z.b,0,0,true),!fieldWatch]
  });
  assert.deepEqual(report,[7,true,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS battlefield touch, rotation, real campaign and no simulation changes while watching');
 }finally{await b.close()}
})()
