// Short, staged examples running on the same simulation and drawing functions.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
 const p=await b.newPage({viewport:{width:1120,height:518},isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
 await p.waitForFunction('ready');
 await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;paused=true;acc=0;director.enabled=false});
 const preview=!!process.env.STILLS,folder='out/'+(preview?'still341':'curtain');
 fs.mkdirSync(folder,{recursive:true});let n=0;
 const shots=[['works',3],['west',2],['east',2],['gate',3],['store',2],['deer',3],['fit',3],
  ['oath',4],['banquet',4],['knight',4],['class',3],['art',3],['harp',3],['contest',3],['research',3]];
 for(const [shot,len] of shots){
  await p.evaluate(shot=>{
   if(panelName)hide();
   createWorld();const i=['works','west','east'].includes(shot)?2:4;
   setView(false,i,false);paused=true;acc=0;flashUntil=0;
   const v=s;v.b.fence=v.b.tower=v.b.wall=v.b.mill=v.b.h4=v.b.h5=v.b.market=v.b.barn=v.b.book=1;
   v.food=124;v.wood=82;v.gold=112;v.stone=65;v.order=95;v.lore=58;
   for(const w of world.v)w.t=14;
   const level=i===2?4:5;
   v.fort={level:level-1,at:0};estates[i]=fortPlan(i,level-1);
   if(i===2||shot==='gate'){
    v.build={key:'wall',upgrade:level,timber:7,boards:0,x:1,y:1,done:0,need:10};
    yardReady(v);const y=v.build.yard,m=wallLayout(i,level);
    for(const j of i===2?[0,2]:[0,1,2]){y.lots[j].n=m.steps.length;y.lots[j].graded=true}
    y.delivered=4;y.reused=2;v.build.done=(i===2?2:3)*m.steps.length;refreshYard(v)
   }else{v.fort.level=level;estates[i]=fortPlan(i,level)}
   if(shot==='gate'){
    const worker=v.people[0];cancelTask(v,worker);
    setFoot(worker,blockSite(v,3,'gate'));startMason(v,worker,3);worker.phase=1;atMasonry(worker)
   }
   const k=['class','art','harp','contest','research'].indexOf(shot);
   if(k>=0||shot==='banquet'){
    v.b.h6=v.b.h7=1;while(count(v)<24)person();
    for(let j=0;j<12;j++){v.t=192+j*24;v.food=125;cultureSeason(v)}
    if(k>=0){openPane('room','culture');const el=activeRoom();el.folio=v.arts.history.find(h=>h.k===k).t;refreshRoom(el,true)}
   }
   if(shot==='knight'){startFestival(v,'이오안 기사 서임식','knight',0,6);openPane('room','hall')}
   if(shot==='oath'||shot==='banquet'){
    v.t=11;callCourt(v,'영주 취임식');v.t=14;courtTurn(v);
    if(shot==='banquet'){v.t=23;courtTurn(v)}
    openPane('room','hall')
   }
  },shot);
  const frames=preview?1:15*len;
  for(let i=0;i<frames;i++){
   await p.evaluate(({shot,u})=>{
    const detail=shot==='west'||shot==='east';
    const t=shot==='knight'?14+12.9*u:shot==='oath'?14+8.95*u:shot==='banquet'?23+12.95*u:panelName?456+3*u:14+u*(shot==='gate'?2.4:3);
    for(const v of world.v)v.t=t;
    if(panelName){refreshRoom(activeRoom(),true);return}
    const focus={west:[340,370,2.05],east:[1220,370,2.05],gate:[407,431,3.2],store:[557,550,3.55],deer:[192,275,3.4]};
    [cx,cy,zoom]=focus[shot]||[800,450,shot==='fit'?tween(1.48,townFit(),smooth(0,.72,u)):townFit()];
    if(detail)cy+=80*(u-.5);bound();hud();render()
   },{shot,u:preview?.57:i/frames});
   if(errors.length)throw Error(errors.join('\n'));
   await p.screenshot({type:'jpeg',quality:92,path:folder+'/'+String(n++).padStart(4,'0')+'.jpg'})
  }
 }
 console.log('PASS',n)
 }finally{await b.close()}
})()
