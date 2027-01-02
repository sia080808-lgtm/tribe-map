const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:906,height:416},deviceScaleFactor:1.6,isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  const ev=s=>p.evaluate(s),shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:96})};
  await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);await p.waitForFunction('ready');
  await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
  await ev('paused=true;acc=0;director.enabled=false;createWorld();flashUntil=0;');
  const set=async(i,n,hour)=>ev(`hide();setView(false,${i},false);for(const a of world.v)a.t=${hour};s.parish.stage=${n};[cx,cy]=estate().shrine;cy-=48;zoom=2.8;bound();flashUntil=0;hud();render()`);
  for(const [i,n,t,name] of [[0,1,9,'Wood'],[1,3,9,'Stone'],[2,4,10,'Day'],[2,4,31,'Night']]){
   await set(i,n,t);await shot(name)
  }
  await ev('openPane("pray",{i:2,tab:2})');
  await p.locator('.parish51 summary').tap();await shot('StagesNight');
  await p.locator('[data-do="seeChurch2"]').tap();
  assert.equal(await ev('activeRoom()?.dataset.key'),'chapel');
  await set(3,2,10);await ev('openPane("pray",{i:3,tab:2})');
  await p.locator('.parish51 summary').tap();await shot('Stages');
  assert.equal(await ev('document.querySelectorAll("[data-church]").length'),4);
  const result=await ev(`(()=>{
   hide();let hits=0;const pictures=new Set();
   for(let i=0;i<7;i++){
    setView(false,i,false);const d=estate();
    for(let n=1;n<=4;n++){
     s.parish.stage=n;const {type,towerX,scale,roof}=profile51(i,n);
     const state=encodeGame(chosen,view,atlasMode,paused);
     const plate=document.createElement('canvas');plate.width=224;plate.height=252;
     sketch(plate,()=>local(56,118,1,()=>churchDrawing51(s,n,false)));
     pictures.add(plate.toDataURL());
     if(state!==encodeGame(chosen,view,atlasMode,paused))throw Error('drawing mutated state');
     for(const [x,y] of [[0,18],[towerX,roof-4],...(type===2?[[-towerX,roof-4]]:[])]){
      const X=d.shrine[0]+x*scale,Y=d.shrine[1]-y*scale;
      if(!churchHit51(s,d,[X,Y]))throw Error('spire bounds');
      cx=d.shrine[0];cy=d.shrine[1]-48;zoom=2.65;
      tap(w/2+(X-cx)*sc*zoom,h/2+(Y-cy)*sc*zoom,[]);
      if(activeRoom()?.dataset.key!=='chapel')throw Error('touch '+i+'/'+n+' '+x+' '+y+' '+panelName+' '+activeRoom()?.dataset.key);
      hits++;hide()
     }
     if(churchHit51(s,d,offset(d.shrine,65,-65)))throw Error('overbroad');
    }
   }
   return {hits,pictures:pictures.size}
  })()`);
  assert.deepEqual(result,{hits:57,pictures:28});
  for(const [width,height] of [[568,266],[740,340],[1140,511]]){
   await p.setViewportSize({width,height});
   assert(await ev(`(()=>{resize();openPane('pray',{i:3,tab:2});document.querySelector('.parish51 details').open=true;
   return [...document.querySelectorAll('.right45,.parish51,.visit51,.stages51')].every(e=>e.scrollWidth<=e.clientWidth+1)})()`));
  }
  assert.deepEqual(errors,[]);console.log('PASS churches',result,'and prayer book')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
