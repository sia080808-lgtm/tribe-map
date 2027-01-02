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
 const preview=!!process.env.STILLS,folder='out/'+(preview?'still340':'inn');
 fs.mkdirSync(folder,{recursive:true});let n=0;
 for(const [shot,len] of [['house',2],['early',2],['expanded',2],['build',4],['brewery',2],['brew',3],['arrival',4],['tavern',5],['ledger',2]]){
  const setup=await p.evaluate(shot=>{
   if(panelName)hide();
   createWorld();setView(false,4,false);paused=true;acc=0;flashUntil=0;
   const v=s,d=estate();v.food=108;v.b.market=v.b.book=v.b.h4=v.b.h5=1;v.lore=52;v.gold=60;v.wood=v.stone=35;
   while(count(v)<18)person();
   const [owner,x,y,z]=[1,4,7,8].map(i=>v.people[i]);
   const stage=['house','early'].includes(shot)?1:['expanded','build'].includes(shot)?2:['brewery','brew'].includes(shot)?3:4;
   owner.coins=10;const a=v.ale={key:owner.house,owner:owner.uid,mugs:6,served:18,sales:18,tax:4,batches:4,cost:4,stage,plot:stage>=3,customers:{[x.uid]:2},calls:4};
   const door=tapDoor(v);
   window.demo={shot};
   for(const [j,q] of v.people.entries())if(!q.mission)setFoot(q,paths(d).snap(offset(d.hall,-130+j*13,51)));
   if(shot==='build'){
    v.t=2;setFoot(x,[640,464]);beginTapWorks(v);
    const worker=v.people.find(p=>p.errand?.kind==='tapBuild');if(!worker)throw Error('missing worker');
    demo.worker=worker;return {start:2,end:worker.errand.end+1.2}
   }
   if(stage===4){
    v.t=10;
    const r=world.roads[8];arrive(r);const g=a.visitors?.[0];if(!g)throw Error('guest');
    demo.g=g;
    if(shot==='arrival')return {start:g.at-4.8,end:g.at+.25};
    v.t=g.at+.22;lodgingTick(v)
   }else v.t=shot==='brew'?7:16;
   if(['brew','tavern','early'].includes(shot)){
    for(const q of (shot==='brew'?[owner]:[owner,x,y,z])){
     setFoot(q,offset(door,28,21));sendErrand(v,q,shot==='brew'?'brew':q===owner?'host':'ale');
     Object.assign(q.errand,{at:v.t-.2,start:v.t-1,end:v.t+11});setFoot(q,door);
     if(q!==owner){q.coins=3;pourAle(v,q,q.errand,owner)}
    }
    openPane('room',publicRoom(v));
   }else if(shot==='ledger')command('commons');
   return {start:v.t,end:v.t+lenFor(shot)};
   function lenFor(k){return k==='tavern'?5:3}
  },shot);
  console.log(shot,setup);
  const frames=preview?3:len*15;
  for(let i=0;i<frames;i++){
   await p.evaluate(({shot,t})=>{
    for(const v of world.v)v.t=t;
    if(demo.worker?.errand)errandsStep(s,demo.worker);
    if(demo.g)lodgingTick(s);
    if(activeRoom())refreshRoom(activeRoom(),true);
    else if(shot==='ledger'){
     const panel=$('pane');panel.scrollTop=Math.max(0,panel.scrollHeight*.21)
    }else{
     [cx,cy]=['house','expanded'].includes(shot)?estate().sites[s.ale.key]:innLots[chosen];
     zoom=shot==='arrival'?2.85:shot==='build'?3.45:4.05;cy-=27;
     if(shot==='arrival')cx-=56;
     bound();hud();render()
    }
   },{shot,t:setup.start+(setup.end-setup.start)*(preview?[.03,.49,.94][i]:i/frames)});
   if(errors.length)throw Error(errors.join('\n'));
   await p.screenshot({type:'jpeg',quality:92,path:folder+'/'+String(n++).padStart(4,'0')+'.jpg'})
  }
 }
 console.log('PASS',n)
 }finally{await b.close()}
})()
