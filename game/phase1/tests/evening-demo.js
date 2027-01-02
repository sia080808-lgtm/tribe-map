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
 const preview=!!process.env.STILLS,folder='out/'+(preview?'still320':'evening');
 fs.mkdirSync(folder,{recursive:true});let n=0;
 for(const [shot,len] of [['drink',3],['fight',4],['walk',5],['escort',4],['aid',10]]){
  const setup=await p.evaluate(shot=>{
   if(panelName)hide();
   createWorld();setView(false,0,false);paused=true;acc=0;flashUntil=0;
   const v=s,d=estate();v.food=100;v.b.market=1;
   const [owner,x,y,friend,g]=[1,4,7,8,5].map(i=>v.people[i]);window.demo={};
   if(shot==='aid'){
    const pt=[1010,535];
    setFoot(y,[825,575]);setFoot(friend,[917,417]);
    casualty({id:900,b:0,field:{camp:false},line:{loss:[0,0]},at:0},{uid:x.uid,i:0,pt,attack:false,armour:12,j:1},0);
    const e=world.aid[0];e.bed=wardBerth(d,[750,570],[]);
    aidTick();if(e.crew?.length!==2)throw Error('missing hands');
    demo.e=e;return {start:v.t,end:e.arrive+2.5,lift:e.lift,pickup:e.pickup}
   }
   v.t=17;v.ale={key:owner.house,owner:owner.uid,mugs:9,served:0,sales:0,tax:0,batches:2,cost:2};
   for(const q of [owner,x,y,friend]){
    if(!sendErrand(v,q,q===owner?'host':'ale'))throw Error('errand '+q.uid);
    q.errand.at=16;q.errand.start=14;q.errand.end=30;
    setFoot(q,doorOf(v,owner));q.trait=2;q.coins=4
   }
   for(const q of [x,y,friend])pourAle(v,q,q.errand,owner);
   if(shot==='drink'||shot==='fight'){
    if(shot==='fight'){g.job=8;aleFight(v,x,y)}
    openPane('room',owner.house);return {start:17,end:shot==='fight'?21.75:20}
   }
   x.errand.cups=4;if(shot==='escort')friend.trait=0;
   aleWalkHome(v,x,x.errand);demo.x=x;demo.helper=kin(v,x.errand.guide);
   return {start:17,end:x.errand.at+(x.errand.rest||0)-.01}
  },shot);
  console.log(shot,setup);
  const frames=preview?3:len*15;
  for(let i=0;i<frames;i++){
   const stat=await p.evaluate(({shot,t})=>{
    s.t=t;acc=0;
    if(activeRoom())refreshRoom(activeRoom(),true);
    else{
     if(demo.e){
      aidTick();[cx,cy]=aidSite(demo.e,t);zoom=2.6
     }else{
      errandsStep(s,demo.x);if(demo.helper)errandsStep(s,demo.helper);
      cx=demo.x.x;cy=demo.x.y;zoom=3.2
     }
     cy-=16;bound();hud();render()
    }
    if(demo.e)return streetPoint(demo.e,...aidSite(demo.e,t))
   },{shot,t:setup.start+(setup.end-setup.start)*(preview?[.06,.49,.92][i]:i/frames)});
   if(stat&&!preview){
    if(i)assert(Math.hypot(stat[0]-setup.prev[0],stat[1]-setup.prev[1])<8,'litter jump');
    setup.prev=stat
   }
   if(errors.length)throw Error(errors.join('\n'));
   await p.screenshot({type:'jpeg',quality:91,path:folder+'/'+String(n++).padStart(4,'0')+'.jpg'})
  }
 }
 console.log('PASS',n)
 }finally{await b.close()}
})()
