const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file://'+require('node:path').resolve(process.argv[2]||'index.html'));await p.waitForFunction('ready');
  const counts=await p.evaluate(()=>{
   paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();
   const outer=new Set(),inner=new Set(),el=document.createElement('canvas');
   el.width=880;el.height=448;
   for(let i=0;i<7;i++){
    setView(false,i,false);
    for(const p of occupants(s,'h1'))p.coins=11;
    for(let level=0;level<4;level++){
     homeRecord(s,'h1').level=level;
     const h=homeProfile(s,'h1');
     sketch(el,()=>homePrint(h,220,193,1.8));outer.add(el.toDataURL());
     sketch(el,()=>housePlate('h1',0,roomLife('h1',0)));inner.add(el.toDataURL())
    }
    if(atlasLotsFor(s).find(a=>a.key==='h1').h.level!==3)throw Error('mismatched loft')
   }
   const stamp=()=>settlementPlate(s,atlasLotsFor(s),0).canvas;
   const built=stamp();if(built!==stamp())throw Error('cache miss');
   s.damage={h1:{out:false,key:'h1'}};
   if(atlasLotsFor(s)[0].status!=='fire'||stamp()===built)throw Error('missing fire');
   s.damage.h1.out=true;
   if(atlasLotsFor(s)[0].status!=='burnt'||stamp().toDataURL()===built.toDataURL())throw Error('ruins');
   s.damage={};if(stamp().toDataURL()!==built.toDataURL())throw Error('restored roof');
   createWorld();setView(false,4,false);
   while(clock()<1250&&!atlasLotsFor(s).some(a=>a.key==='h5'&&a.status==='frame'))animateTick();
   const saved=encodeGame(chosen,view,atlasMode,paused);
   for(let j=0;j<4;j++){atlasRender();localRender(1)}
   if(saved!==encodeGame(chosen,view,atlasMode,paused))throw Error('draw changed save');
   if(!atlasLotsFor(s).some(a=>a.key==='h5'&&a.status==='frame'))throw Error('new frame missing');
   command('roomhousing');
   return [outer.size,inner.size]
  });
  assert.deepEqual(counts,[28,28]);
  await p.locator('[data-do="homeWork"]').first().tap({timeout:4000});
  assert(await p.evaluate(()=>!panelName&&zoom>2&&Math.abs(cx-s.build.x)<2));
  await p.evaluate(()=>{const work=()=>s.build?.change==="증축"&&houseStep(s.build)===1;
   while(clock()<3000&&!work())animateTick();
   if(!work())throw Error("extension beam stage missing");
   command('room'+s.build.key)});
  const text=await p.locator('#roomList').innerText();
  assert(text.includes('가구 재산')&&text.includes('증축')&&text.includes('들보'));
  assert.deepEqual(errors,[]);console.log('PASS 28 facades and rooms, fire and rebuilding, passive atlas, mobile site focus',counts)
 }finally{await b.close()}
})()
