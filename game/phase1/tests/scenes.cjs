const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const page=await b.newPage({viewport:{width:880,height:400},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve('index.html')).href);await page.waitForFunction('ready');
  const result=await page.evaluate(`(()=>{
   paused=true;acc=0;
   const planner=SIM.plan;
   const seen=new Set();
   function run(options){
    createWorld(17);
    for(let j=0;j<80;j++)worldTick();
    SIM.plan=(state,w)=>{
     w.plan={a:'storm',d:'hold',att:0,def:1,when:'day',gate:'main',battle:true,walls:1,delay:0,env:[],text:'',...options};
     return {P:w.plan,fx:[]};
    };
    const w=SIM.declare(st,st.lords[0],st.lords[4],'raid',4,'test');SIM.plan=planner;
    readEvents();dispatchPending();
    const z=conflict(4)?.war,finish=z?.end??clock()+16;
    const phases=[],kinds=[];
    setView(false,0,false);
    for(let j=0;j<1200&&clock()<=finish+9;j++){
     if(chosen===0&&clock()>=Math.min(finish-12,z?.reach??13)-2)setView(false,4,false);
     const part=currentScene();
     if(part&&(part.war===w.id||part.kind==='peace')){
      const k=part.beat.k;
      if(phases.at(-1)!==part.ph)phases.push(part.ph);
      if(kinds.at(-1)!==k)kinds.push(k);
      if(!seen.has(k)&&part.q>.22){
       zoom=2;[cx,cy]=scenePlaces(estate())[part.beat.at];bound();render();seen.add(k)
      }
     }
     animateTick()
    }
    return {phases,kinds,count:world.fights}
   }
   const open=run({a:'ruse',ok:true,gate:'back',walls:0,when:'dawn'});
   const field=run({a:'ravage',battle:false});
   const local=[];
   for(const [kind,sub] of [['works','start'],['settle',''],['sabotage','granary']]){
    createWorld(17);for(let j=0;j<80;j++)worldTick();
    SIM.log(st,kind,'',{sub,prov:3,big:1,lords:[3]});readEvents();
    setView(false,3,false);
    for(let j=0;j<300;j++){
     const part=currentScene();
     if(part?.kind===kind&&part.q>.25&&!seen.has(part.beat.k)){
      zoom=1.85;[cx,cy]=scenePlaces(estate())[part.beat.at];bound();render();
      seen.add(part.beat.k);local.push(part.beat.k)
     }
     animateTick()
    }
   }
   return {open,field,local,seen:[...seen]};
  })()`);
  assert.deepEqual(result.open.phases,['go','plan','fight','end','terms']);
  assert.equal(result.open.count,1);
  assert.deepEqual(result.field.phases,['go','plan','end']);
  assert.equal(result.field.count,0);
  for(const k of ['march','melee','cart','haul','burn','flee','arrive'])assert(result.seen.includes(k),k);
  assert.deepEqual(errors,[]);console.log('PASS',result);
 }finally{await b.close()}
})()
