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
 const preview=!!process.env.STILLS,folder='out/'+(preview?'sample':'community');
 fs.mkdirSync(folder,{recursive:true});let n=0;
 for(const [shot,len] of [['dock',5],['brew',3],['ale',3],['policy',2],['rescue',5],['mill',3],['gate',2],['medic',7]]){
  if(process.env.MEDIC&&shot!=='medic'){n+=len*15;continue}
  const setup=await p.evaluate(shot=>{
   if(panelName)hide();
   createWorld();setView(false,shot==='gate'||shot==='medic'||shot==='rescue'||shot==='mill'?0:4,false);
   paused=true;acc=0;flashUntil=0;
   const v=s,i=s.i;
   v.b.wall=v.b.fence=1;v.food=210;v.wood=65;
   if(i===4){
    v.b.market=1;v.b.h5=1;atVillage(4,()=>{while(count(v)<15)person()})
   }
   let d=estate();
   window.demo={};
   if(shot==='dock'){
    v.fort={level:4};d=estates[4]=fortPlan(4,4);
    const p=v.people.find(q=>able(q)&&ageOf(q)>=18);
    setFoot(p,[1070,350,1]);sendErrand(v,p,'dock');demo.p=p
   }
   if(shot==='brew'||shot==='ale'||shot==='policy'){
    while(clock()<180&&!(shot==='brew'?s.people.some(p=>p.errand?.kind==='brew'&&atAlehouse(p,s.t)):s.people.filter(p=>atAlehouse(p,s.t)&&p.errand.paid).length>=2))animateTick();
    if(!s.ale||clock()>=180)throw Error('missing ale');
    if(shot==='policy'){openPane('commons');command('poor-alms');if(s.commons.policy!=='alms')throw Error('policy');}
    else openPane('room',s.ale.key)
   }
   if(['rescue','mill','gate'].includes(shot)){
    const q=v.people.filter(p=>able(p));const [parent,child]=q;
    child.birth=-96*9;child.child=96*9;child.parents=[parent.uid];child.ancestors=child.parents.slice();
    for(const p of q){setFoot(p,paths(d).snap(d.square));startFlight(p,0)}
    setFoot(parent,[644,530]);setFoot(child,[351,530]);
    demo.z={id:900,field:{wall:2,start:8,camp:true},line:{units:[1,-1].map(k=>({pt:front(d,140,k*50),attack:true,hp:10,enter:0})),shots:[],camps:[]}};
    beginAlarm(v,demo.z);demo.p=parent;
    if(shot==='mill'||shot==='gate'){
     for(let k=0;k<330;k++){alarmTick(v,demo.z);v.t=Math.round((v.t+.1)*10)/10}
     if(shot==='mill'){
      for(let j=0;j<200&&!v.people.find(p=>p.flight?.duty?.kind==='mill'&&p.flight.duty.until);j++){alarmTick(v,demo.z);v.t=Math.round((v.t+.1)*10)/10}
      demo.p=v.people.find(p=>p.flight?.duty?.kind==='mill');if(!demo.p)throw Error('missing mill')
     }
    }
   }
   if(shot==='medic'){
    const pt=[1010,536],bed=[700,545],path=footway(d,pt,bed);
    demo.a={pt,bed,path,pickup:3.6,t:0,attack:false,home:0,b:0,j:0,arrive:10,leave:10,uid:'sample',name:'후송',age:25,dead:false,family:[]};
    world.aid=[demo.a]
   }
   return {t:clock(),who:demo.p?.rescue,key:s.ale?.key}
  },shot);
  console.log(shot,setup);
  const frames=preview?3:len*15;
  for(let i=0;i<frames;i++){
   const stat=await p.evaluate(({shot,t})=>{
    const d=estate();acc=0;
    while(clock()+.099999<t){
     if(demo.z){alarmTick(s,demo.z);s.t=Math.round((s.t+.1)*10)/10}
     else if(demo.a)s.t=Math.round((s.t+.1)*10)/10;
     else animateTick()
    }
    acc=Math.max(0,t-clock());
    const prior=encodeGame(chosen,view,atlasMode,paused);
    if(activeRoom())refreshRoom(activeRoom(),true);
    else if(shot!=='policy'){
     zoom=shot==='dock'?2.17:shot==='rescue'?2.42:shot==='mill'?4:shot==='gate'?3.1:2.95;
     [cx,cy]=shot==='dock'?[1148,438]:shot==='rescue'?[509,504]:shot==='mill'?d.square:shot==='gate'?d.gate:[929,570];
     cy-=13;bound();hud();render()
    }
    if(prior!==encodeGame(chosen,view,atlasMode,paused))throw Error('render mutated world');
    if(demo.a)return streetPoint(demo.a,...demo.a.pt);
    return null
   },{shot,t:setup.t+(preview?i*len/3:i/15)});
   if(stat){if(process.env.MEDIC)console.log(i,stat);
    if(i&& !preview){
     const travel=Math.hypot(stat[0]-setup.prev[0],stat[1]-setup.prev[1]);
     assert(travel<=(i<=54?.001:7.01),'stretcher wobble '+i+' '+travel)
    }
    setup.prev=stat
   }
   if(errors.length)throw Error(errors.join('\n'));
   await p.screenshot({type:'jpeg',quality:91,path:folder+'/'+String(n++).padStart(4,'0')+'.jpg'})
  }
 }
 console.log('PASS',n)
 }finally{await b.close()}
})()
