const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await browser.newPage({viewport:{width:568,height:320},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(process.cwd()+'/index.html').href);
  await p.waitForFunction('ready');
  await p.evaluate('paused=true;acc=0;createWorld();setView(false,0,false)');
  await p.locator('#roomchapel').tap();
  assert.equal(await p.evaluate('activeRoom().dataset.key'),'chapel');
  const result=await p.evaluate(()=>{
   const frames=new Set(),seen=new Set(),positions=new Set(),roll=new Set();
   const saveState=()=>encodeGame(chosen,view,atlasMode,paused);
   const original=diningTable;
   let tracking=false;
   diningTable=(x,y,span)=>{
    if(tracking)positions.add([x,y,span].join('/'));
    original(x,y,span)
   };
   try{
    const el=activeRoom();
    for(let j=0;j<=460;j++){
     if(j)animateTick();
     const t=clock(),life=roomLife('chapel',t);
     if(j%10===0){
      const before=saveState();
      refreshRoom(el,true);
      if($('priestState').textContent!==(office(s,'priest')?life.priest:'근무자 없음')||$('wardenState').textContent!==(office(s,'warden')?life.warden:'근무자 없음'))throw Error('staff');
      if(before!==saveState())throw Error('observation changed state');
     }
     if(t===26&&!(s.serviceAt===38&&s.ritual===0))throw Error('night petition');
     if(t===31&&(life.phase!=='sleep'||life.group.length))throw Error('sleep');
     if(t===44){
      if(!life.group.length)throw Error('empty chapel');
      for(const q of life.group){
       if(q.pewSince>t||figures().some(a=>a.id===q.id)||duty(q)!=='예배 중')throw Error('duplicate');
       roll.add(q.uid)
      }
     }
     frames.add(life.phase);
     if(t<=40){
      tracking=true;
      sketch(el,()=>housePlate('h1',t,roomLife('h1',t)));
      tracking=false;
      seen.add(councilScene(t).phase)
     }
    }
    const b=s.council.ballot;
    s.council.ballot={...b,t:30,key:'bread',votes:[true,false,true]};
    if(councilScene(31).phase!=='sleep'||councilScene(38.5).phase!=='debate')throw Error('night vote');
    const prior=s.raid;s.raid={from:1};
    if(councilScene(31).phase!=='alarm'||chapelLife(31).phase!=='warning')throw Error('alarm');
    s.raid=prior;s.council.ballot=b;
    return {positions:[...positions],phases:[...frames],court:[...seen],visitors:roll.size}
   }finally{diningTable=original}
  });
  assert.equal(result.positions.length,1);
  assert.match(result.positions[0],/^218\/206\//);
  for(const phase of ['bell','clean','scribe','prepare','meal','vespers','retire','sleep','wake','service'])assert(result.phases.includes(phase),phase);
  for(const phase of ['retire','sleep','wake'])assert(result.court.includes(phase),phase);
  assert(result.visitors>0);
  for(const width of [568,844]){
   await p.setViewportSize({width,height:width===568?320:390});
   await p.evaluate(()=>{
    hide();resize();hud();$('watchRaid').hidden=false;
    for(const battle of [false,true]){
     $('battleView').hidden=!battle;
     for(const control of $('doors').children){
      if(control.id==='battleView'&&!battle)continue;
      const rect=control.getBoundingClientRect();
      if(!rect.width&&battle&&['roomchapel','insideHouse'].includes(control.id))continue;
      if(!rect.width||document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.closest('button')!==control)throw Error(control.id);
     }
    }
   })
  }
  assert.deepEqual(errors,[]);
  console.log('PASS fixed table, night recess, alarms, chapel, toolbar',result)
 }finally{await browser.close()}
})()
