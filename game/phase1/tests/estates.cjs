const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:880,height:412},hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
  await p.waitForFunction('ready');
  const plans=await p.evaluate(()=>{
   paused=true;flashUntil=0;
   return estates.map((d,i)=>{
    setView(false,i,false);
    const nav=paths(d);
    for(const pos of [d.square,d.hunt,d.wood,d.ore,d.work,d.exit,d.gate,d.shrine,...d.fields,...Object.values(d.sites)]){
     const p=nav.snap(pos);
     if(dist(p,pos)>45||!nav.pathFrom(d.square,p).length)throw Error(d.name+' inaccessible '+pos);
    }
    const targets=[[offset(d.hall,0,-52),'home'],[offset(d.shrine,0,-24),'room'],[d.touch,'place'],[d.fields[0],'place']];
    return targets.map(([[x,y],action])=>[w/2+(x-cx)*sc,h/2+(y-cy)*sc,action]);
   })
  });
  for(const [i,plan] of plans.entries()){
   await p.evaluate(i=>{setView(false,i,false);for(const z of s.people)z.x=40;render()},i);
   for(const [x,y,action] of plan){
    await p.touchscreen.tap(x,y);
    assert.equal(await p.evaluate('panelName'),action,'estate '+i+' at '+x+','+y);
    if(action==='room'){
     assert.equal(await p.evaluate('activeRoom().dataset.key'),'chapel');
     await p.locator('[data-do=pray]').tap();
     assert.equal(await p.evaluate('panelName'),'pray');
     await p.locator('[data-do=seeChurch'+i+']').tap();
     assert.equal(await p.evaluate('activeRoom().dataset.key'),'chapel')
    }
    await p.evaluate('hide()');
   }
   await p.evaluate(()=>{
    s.raid={at:s.t-14,size:6,from:0};s.b.fence=s.b.wall=1;render();
    if(!Number.isFinite(defense()))throw Error('invalid defense');
   });
  }
  assert.deepEqual(errors,[]);console.log('PASS 7 estates, all access points, 42 taps, 7 battle entrances');
 }finally{await b.close()}
})()
