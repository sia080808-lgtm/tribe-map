const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
  await p.waitForFunction('ready');
  const ev=js=>p.evaluate(js);
  await ev('paused=true;acc=0;createWorld();setView(false,0,false)');
  for(const [key,name] of [['insideHouse','h1'],['roomhall','hall']]){
   await p.locator('#'+key).tap();assert.equal(await ev('activeRoom().dataset.key'),name);
   await p.locator('#close').tap()
  }
  await ev('while(clock()<26)animateTick();setView(false,3,false)');
  await p.locator('#watchRaid').tap();
  assert(await ev("chosen===3&&zoom>2&&currentScene().action&&$('sceneCaption').hidden"));
  const report=await p.evaluate(()=>{
   stopDirector();hide();const actions=new Set();
   for(const kind of ['fire','convoy','cattle','rumor','gate','wreck']){
    createWorld();const i=kind==='convoy'?1:kind==='cattle'?2:3;
    setView(false,i,false);s.b.forge=1;
    beginRaid({a:4,b:i,kind,road:0,key:kind==='wreck'?'forge':'h1',caught:true,link:kind==='fire'});
    zoom=2.5;
    for(let j=0;j<(kind==='fire'?475:165);j++){
     animateTick();if(j%6!==0)continue;
     const part=publicScene(s,clock());if(!part)continue;
     actions.add(part.beat.k);[cx,cy]=part.pt;bound();render();
     if(s.damage?.h1&&j%48===0){command('roomh1');hide()}
     for(const p of s.people)if(p.rescue&&indoors(s,p))throw Error('duplicated resident')
    }
   }
   const history=encodeGame(3,0,0);
   for(const k of 'measure alarm ambush build bribe charge cheer crown dig drive feast fell gateopen gather give graze hide launch loot muster oath parley patrol plough preach quarrel sally scout seize shut sick split starve trial volley yield'.split(' ')){
    const output=[];
    const part={beat:{k,at:'square'},q:.66,from:1},layer=(y,f)=>output.push(f);
    const face=sceneRoster(part,layer);
    inkAction(estate(),part,layer,estate().square,1,1,face);
    if(!output.length)throw Error(k);
    output.forEach(f=>f())
   }
   return [[...actions],history===encodeGame(3,0,0)]
  });
  for(const key of ['sneak','reach','burn','seize','alarm','repair'])assert(report[0].includes(key),key);
  assert(report[1]);assert.deepEqual(errors,[]);console.log('PASS room controls, follow, silent action stages, six raid types and pen animations',report)
 }finally{await b.close()}
})()
