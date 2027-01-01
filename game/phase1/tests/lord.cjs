const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const result=await p.evaluate(()=>{
   paused=true;acc=0;createWorld();
   const original=lordFigure,real=currentScene;
   let count=0,checks=0;
   lordFigure=(...args)=>{count++;original(...args)};
   const verify=(expected,label)=>{
    if(count!==expected)throw Error(label+' town '+chosen+' at '+clock()+': expected '+expected+', drew '+count);
    checks++
   };
   const outside=(pt,k,expected)=>{
    zoom=k;[cx,cy]=pt;count=0;localRender(1);verify(expected,'outdoors')
   };
   const hall=expected=>{
    openPane('room','hall');count=0;refreshRoom(activeRoom(),true);verify(expected,'inside');
    const text=$('hostDuty').textContent;hide();return text
   };
   try{
    for(let i=0;i<7;i++){
     setView(false,i,false);
     const d=estate();
     for(const k of [1,1.7,2.5])outside(d.hall,k,0);
     hall(leader(i).seat===i&&!leader(i).regent?1:0);
     const path=footway(d,offset(d.hall,0,34),d.exit);
     for(const fate of ['escape','captive']){
      s.occupation={squad:[{i:(i+1)%7,j:0,at:8,end:11,exit:path,legs:[{task:'hall',route:path,start:0,arrive:7,until:8}]}],leave:8,lord:{arm:i,fate,route:path,contact:0,start:0,arrival:7}};
      outside(d.hall,2,1);hall(0);
      delete s.occupation
     }
    }
    setView(false,0,false);
    const d=estate(),sites=scenePlaces(d);
    const start=encodeGame(chosen,view,atlasMode,paused);
    let event=null;
    currentScene=()=>event;
    const play=(kind,k,at,who='lord')=>{event={kind,q:.5,ph:'local',beat:{who,k,at,say:'검사'}}};
    for(const k of [1,1.7,2.5]){
     play('trade','parley','gate');outside(sites.gate,k,0);hall(1);
     play('ally','parley','gate');outside(sites.gate,k,0);
     hall(1);if(roomLife('hall',clock()).court.phase!=='ceremony')throw Error('missing location');
     play('ally','oath','gate');outside(sites.gate,k,0);
     play('succ','crown','hall');outside(sites.hall,k,0);hall(1);
     play('succ','oath','hall','folk');outside(sites.hall,k,0);hall(1);
     play('ransom','home','road');outside(sites.road,k,0);hall(1);
     event=null;outside(d.hall,k,0);hall(1)
    }
    if(encodeGame(chosen,view,atlasMode,paused)!==start)throw Error('view changed world');
    const chief=leader(0),path=footway(d,d.square,offset(d.hall,0,26));
    play('succ','crown','hall');
    s.returnParade={rulerId:chief.id,t:-1,end:5,path,arm:0,kin:2};
    s.lordReturn={id:chief.id,t:-1,end:5,path,arm:0};
    for(const k of [1,1.7,2.5]){outside(d.hall,k,1);hall(0)}
    delete s.lordReturn;
    for(const k of [1,1.7,2.5]){outside(d.hall,k,1);hall(0)}
    event=null;s.returnParade.end=-.1;
    outside(d.hall,2,0);hall(1);delete s.returnParade;
    const foreign=V(1);
    foreign.marchland={exile:{id:leader(1).id,house:leader(1).house,home:1,here:0,road:path,arm:0,stage:'shelter',start:-10,until:12,kin:2,guards:2}};
    for(const k of [1,1.7,2.5]){outside(d.hall,k,0);hall(1)}
    delete foreign.marchland;
    currentScene=real;
    const phases=new Set();
    for(let j=0;j<=400;j++){
     if(j)animateTick();
     if(j%10)continue;
     const life=roomLife('hall',clock());
     phases.add(life.court.phase);
     if(life.court.phase!=='away')outside(d.hall,2,0)
    }
    return {checks,phases:[...phases]}
   }finally{lordFigure=original;currentScene=real}
  });
  assert.deepEqual(errors,[]);
  console.log('PASS lord location, room visits, outdoor events, zoom and unchanged save',result)
 }finally{await b.close()}
})()
