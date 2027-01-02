const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:810,height:375},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(process.argv[2]||process.cwd()+'/index.html').href);
  await p.waitForFunction('ready');
  const prep=['frontier-fixture','intervention-fixture'].map(k=>fs.readFileSync('tests/'+k+'.js','utf8')).join('\n');
  async function sheet(){
   await p.locator('#affairs').tap();await p.locator('[data-do=intervention]').tap();
   const contents=await p.locator('#pane').innerText();assert(!/undefined|NaN/.test(contents));
   return contents
  }
  async function state(t,map,caption){
   const out=await p.evaluate(t=>{
    while(clock()<t)animateTick();
    panWar(true);hud();render();
    const before=encodeGame(chosen,view,atlasMode,paused),frames=new Set();
    for(let i=0;i<6;i++){acc=i*.016;panWar();render();frames.add(canvas.toDataURL())}
    acc=0;
    return [view,$('sceneCaption').textContent,frames.size,before===encodeGame(chosen,view,atlasMode,paused)]
   },t);
   assert.equal(out[0],map);assert.match(out[1],caption);assert(out[2]>1);assert(out[3]);
  }
  for(const mode of ['food','gold','large']){
   await p.evaluate(({prep,mode})=>{paused=true;acc=0;eval(prep+';supportFixture("'+mode+'");');while(clock()<23)animateTick();setView(true,4,false)},{prep,mode});
   const text=await sheet();
   assert(text.includes(mode==='food'?'식량':mode==='gold'?'군자금':'공식 참전'));
   await p.locator('[data-do=border4]').tap();
   await state(23.4,1,/식량|군자금|정규군/);
   if(mode==='large')await state(26,0,/구원군/);
   else{
    if(mode==='gold')await state(25.6,1,/항의/);
    await state(28.8,0,/밧줄/);await state(31.4,0,/인수/)
   }
  }
  // Reproduce the grievance instead of relying on the 26th random war.
  const war=await p.evaluate(prep=>{
   mapWatch=null;createWorld(14);while(clock()<8)worldTick();
   eval(prep+';inviteReprisal()');V(3).food=80;
   recordIntervention({a:0,id:998},{host:3,home:4,kind:'army'},85);
   const x=world.wrongs[0];x.last=st.t-10;x.ready=st.t;sovereign(0).cd.war=0;
   reckonWrongs();readEvents();dispatchPending();setView(true,0,false);
   const z=reprisalAt(x.war);
   return {id:z.id,start:z.field.start,at:z.at}
  },prep);
  assert((await sheet()).includes('보복 원정 · 내정 불안'));
  await p.locator('[data-do=revenge'+war.id+']').tap();
  await state(war.at+1,1,/10개월/);await state(war.start+1,0,/보복전/);
  const contact=await p.evaluate(id=>{
   const z=reprisalAt(id);
   while(clock()<z.end&&!z.line?.units.some(u=>u.swing>0))animateTick();
   return clock()
  },war.id);
  await state(contact,0,/교전/);
  assert.deepEqual(errors,[]);
  console.log('PASS touch controls and moving frames on map, wall, expedition and battle')
 }finally{await b.close()}
})()
