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
 const preview=!!process.env.STILLS,folder='out/'+(preview?'still330':'medicine');
 fs.mkdirSync(folder,{recursive:true});let n=0;
 for(const [shot,len] of [['litter',5],['treat',7],['records',3],['leg',5],['arm',4],['bio',3]]){
  const setup=await p.evaluate(shot=>{
   if(panelName)hide();
   createWorld();setView(false,0,false);paused=true;acc=0;flashUntil=0;
   const v=s,d=estate();for(const side of world.v)side.t=1;v.food=108;v.b.market=v.b.book=v.b.h4=v.b.h5=1;v.lore=52;v.gold=60;v.wood=v.stone=35;change(v,5,3);
   while(count(v)<16)person();
   medicalRoster(v);medicalRoster(v);
   const patient=v.people.find(q=>q.house==='h2'&&able(q)&&!medicalRole(v,q));
   const doc=v.people.find(q=>medicalRole(v,q)==='surgeon'),student=v.people.find(q=>medicalRole(v,q)==='student');
   const bed=wardBerth(d,[708,545],[]),pt=[1010,535];
   const near=v.people.filter(q=>able(q)&&q!==patient&&!medicalRole(v,q));
   for(const [i,q] of near.entries())setFoot(q,[495+i*26,395]);
   setFoot(near[0],[934,439]);setFoot(near[1],[835,531]);
   setFoot(doc,offset(bed,-128,2));setFoot(student,offset(bed,-88,49));
   casualty({id:907,b:0,field:{camp:false},line:{loss:[0,0]},at:0},{uid:patient.uid,i:0,pt,attack:false,armour:12,j:1},v.t);
   const e=world.aid[0];e.bed=bed;
   Object.assign(e.injury,{part:shot==='arm'?'arm':'leg',grade:2,scar:0,fatal:1,infection:1});
   const runTo=t=>{while(v.t+.099<t){animateTick()}acc=Math.max(0,t-v.t)};
   window.demo={e,runTo,patient};
   aidTick();if(e.crew?.length!==2)throw Error('team');
   if(shot==='litter')return {start:1,end:e.arrive};
   runTo(e.arrive+.15);
   if(!e.injury.doctor||!e.injury.student)throw Error('surgeon and pupil expected');
   const m=e.injury.doctor;
   if(shot==='treat')return {start:v.t,end:m.end-.08};
   if(shot==='records'){
    runTo(m.at+1);command('clinic');
    if(!document.body.innerText.includes('치료비 수입'))throw Error('ledger');
    return {start:v.t,end:v.t}
   }
   runTo(e.recovered+.2);
   if(shot==='bio'){openPane('bio',patient);return {start:v.t,end:v.t}}
   if(!patient.disability||!e.walkHome)throw Error('recovery');
   return {start:v.t,end:e.end-.1}
  },shot);
  console.log(shot,setup);
  const frames=preview?3:len*15;
  for(let i=0;i<frames;i++){
   await p.evaluate(({shot,t})=>{
    if(panelName)return;
    const {runTo,e}=demo;
    runTo(t);
    [cx,cy]=aidSite(e,t);
    zoom=shot==='litter'?2.9:shot==='treat'?4.2:4.4;
    cy-=14;bound();hud();render()
   },{shot,t:setup.start+(setup.end-setup.start)*(preview?[.05,.51,.9][i]:i/frames)});
   if(errors.length)throw Error(errors.join('\n'));
   await p.screenshot({type:'jpeg',quality:91,path:folder+'/'+String(n++).padStart(4,'0')+'.jpg'})
  }
 }
 console.log('PASS',n)
 }finally{await b.close()}
})()
