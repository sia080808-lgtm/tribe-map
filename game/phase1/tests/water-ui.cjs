const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1000,height:472},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(3500);
  const ev=x=>p.evaluate(x),tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  await ev('paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld();setView(false,0,false);flashUntil=0;');
  const film=process.env.FILM;let frame=0;
  if(film)fs.mkdirSync('out/water',{recursive:true});
  async function shot(n=1,name=''){
   if(!film)return;
   const a=await p.screenshot({type:'jpeg',quality:94,scale:'css'});
   for(let k=0;k<n;k++)fs.writeFileSync('out/water/'+String(frame++).padStart(4,'0')+'.jpg',a);
   if(name)fs.writeFileSync('out/'+name+'.jpg',a)
  }
  await p.locator('#home').tap();await tap('water');await shot(18,'panel');await tap('findWater');
  for(let i=0;i<7;i++){
   await ev('setView(false,'+i+',false);command("findWater");render()');
   const pt=await ev('(()=>{const [x,y]=waterSite(estate());return [w/2+(x-cx)*sc*zoom,h/2+(y-24-cy)*sc*zoom]})()');
   await shot([0,2,4,6].includes(i)?10:0,'water'+i);
   await p.touchscreen.tap(...pt);
   assert.equal(await ev('panelName'),'water','site '+i);
   if(i===2||i===4)await shot(16);
   await tap('findWater');
  }
  const id=await ev(`setView(false,4,false);while(clock()<40&&(!waterHand(s)||waterPose(s.water.run,clock()).act!=='dip'))animateTick();
   if(!waterHand(s))throw Error('no draw');command('findWater');render();waterHand(s).uid`);
  assert(await ev('!figures().some(a=>a.uid===waterHand(s).uid)'));
  const pair=await ev('mapFaces.filter(a=>a.person?.uid===waterHand(s).uid).map(q=>[q.X,q.Y])');
  assert.equal(pair.length,1);await p.touchscreen.tap(...pair[0]);assert.equal(await ev('panelName'),'bio');
  await ev('hide();command("findWater")');
  for(let k=0;k<65;k++){
   if(!(await ev('!!waterHand(s)')))break;
   await ev('{const q=waterHand(s);cx=q.x;cy=q.y-20;bound();hud();render()}');
   await shot(1,k===6?'dip':'');await ev('animateTick()')
  }
  assert(await ev('s.water.trips>0'));
  await ev('while(clock()<26)animateTick();setView(false,1,false);zoom=2.8;');
  const sample=await ev(`(()=>{
   let lamps=0;const draw=handLantern;handLantern=(...args)=>{lamps++;draw(...args)};
   let n=0;
   for(;clock()<35;animateTick()){
    const guard=figures().find(p=>p.job===8&&able(p));
    if(!guard)continue;
    cx=guard.x;cy=guard.y-22;bound();hud();
    const before=JSON.stringify(world);lamps=0;render();
    if(JSON.stringify(world)!==before)throw Error('render mutation');
    if(lamps>0){n++;break}
   }
   handLantern=draw;return [n,clock(),lamps]
  })()`);
  assert(sample[0]);await shot(7,'watch');
  for(let j=0;j<32;j++){
   if(!await ev("figures().some(p=>p.job===8&&able(p))"))break;
   await ev('for(const q of figures())if(q.job===8){cx=q.x;cy=q.y-22;bound();break}hud();render();animateTick()');await shot()
  }
  await ev('while(clock()<29)animateTick();setView(false,0,false);openPane("room","hall")');
  for(let j=0;j<20;j++){
   await ev('hud();render();animateTick()');await shot(1,j===1?'hallwatch':'')
  }
  assert.deepEqual(errors,[]);console.log('PASS touch, real carrier, illuminated patrol, render purity',id,sample,frame)
 }finally{await browser.close()}
})()
