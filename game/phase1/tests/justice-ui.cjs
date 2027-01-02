const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const hit=await p.evaluate(()=>{
   paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();setView(false,4,false);
   while(clock()<96&&!s.people.some(packingSalt))animateTick();
   zoom=2.8;const [x,y]=saltYard(estate());cx=x;cy=y-32;bound();localRender(1);hud();
   const p=s.people.find(packingSalt);
   if(!p||figures().some(f=>f.uid===p.uid))throw Error('worker location');
   return [w/2+(x-cx)*sc*zoom,h/2+(y-34-cy)*sc*zoom]
  });
  await p.touchscreen.tap(...hit);
  await p.locator('#roomPlate[data-key=salt]').waitFor({timeout:2500});
  assert.match(await p.locator('#roomList').innerText(),/포대에 담기/);
  await p.evaluate(()=>{hide();openPane('room','hall')});
  await p.locator('[data-do=roomgaol]').tap();
  await p.locator('#roomPlate[data-key=gaol]').waitFor({timeout:2500});
  const stats=await p.evaluate(()=>{
   hide();let search=0,escort=0,trial=0,release=0;
   for(let i=0;i<4800;i++){
    animateTick();
    if(search&&escort&&trial&&release)break;
    if(i%4)continue;
    const v=world.v.find(a=>a.theft||custody(a).length);if(!v)continue;
    if(chosen!==v.i)setView(false,v.i,false);
    const before=encodeGame(chosen,view,atlasMode,paused);
    const scene=justiceScene(s,clock());
    if(scene){[cx,cy]=scene.pt;zoom=2.6;bound();localRender(1);if(s.theft)search++;else escort++}
    openPane('room','gaol');refreshRoom(activeRoom(),true);
    const text=$('content').innerText;
    if(/undefined|NaN|Infinity/.test(text))throw Error(text);
    if(text.includes('심리 중'))trial++;if(text.includes('성문으로 이동'))release++;
    hide();
    if(encodeGame(chosen,view,atlasMode,paused)!==before)throw Error('map or gaol mutated saved state')
   }
   return {search,escort,trial,release}
  });
  assert(Object.values(stats).every(n=>n>0));assert.deepEqual(errors,[]);
  console.log('PASS mobile tap, single worker, hearing, release and read-only visuals',stats)
 }finally{await b.close()}
})()
