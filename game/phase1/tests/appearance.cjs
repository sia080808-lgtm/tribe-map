const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:890,height:409},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 const ev=s=>p.evaluate(s),tap=k=>p.locator('[data-do="'+k+'"]').first().tap(),shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:96})};
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);await p.waitForFunction('ready');
 p.setDefaultTimeout(10000);
 await ev(`paused=true;director.enabled=false;acc=0;createWorld();setView(false,3,false);flashUntil=0;
 window.cit50=servicePool(s,'relief').find(p=>p.job!==8&&p.job!==20);
 window.uid50=cit50.uid;openPane('bio',cit50)`);
 await tap('key50:mark');assert(await ev('world.grace.pinned.includes(uid50)'));
 await tap('tab40-attire');await shot('Civil');
 await ev(`hide();window.road50=world.roads.find(r=>!r.trip);window.march50=servicePool(s,'relief').filter(p=>p!==cit50)[0];
 for(const person of [cit50,march50])send(s,person,'army',road50.id);
 road50.war={a:3,b:4,id:405,at:clock(),field:{wall:0,start:0,advance:3,warhorse:false},plan:{}};
 musterLine(road50);window.sold50=road50.war.line.units.find(u=>u.uid===uid50);
 openPane('bio',cit50);read40('tab40-attire')`);
 await shot('Army');
 assert(await ev('arms49(s,cit50).u===sold50&&$("personal49").getAttribute("aria-label").includes(arms49(s,cit50).name)'));
 await ev(`hide();for(const v of world.v)if(v.i!==3)world.grace.pinned.push(v.people.find(p=>ageOf(p,v.t)>=18).uid);
 openPane('pray',{i:3,uid:uid50,tab:1})`);
 await tap('key50:list:0');await shot('Favorites');
 assert.equal(await p.locator('.fav50').count(),7);
 await tap('key50:list:2');assert(await ev('!!document.querySelector("[data-star="+CSS.escape(uid50)+"]")'));
 await tap('key50:list:0');await tap('soul:'+await ev('uid50'));assert(await ev('leaf45.uid===uid50'));
 await tap('key50:list:0');await tap('key50:drop:'+await ev('uid50'));assert.equal(await p.locator('.fav50').count(),6);
 await p.setViewportSize({width:568,height:266});
 await ev('resize();openPane("pray",{i:3,tab:6,filter:0})');await shot('Short');
 assert(await ev('[$("content"),$("stars50"),...document.querySelectorAll(".fav50")].every(x=>x.scrollWidth<=x.clientWidth+1)'));
 const result=await ev(`(()=>{
  hide();const key=arms49(s,cit50).k;breakLine(road50.war);road50.war=null;
  if(arms49(s,cit50).k!==key)throw Error("equipment changed before arrival");
  const saved=encodeGame(3,0,0,true);
  if(!decodeGame(saved))throw Error("reload");
  const v=V(3),q=kin(v,uid50);
  if(world.grace.pinned.length!==6||arms49(v,q).k!==key)throw Error("persistence");
  for(const t of world.v)t.t=Math.max(...world.returning.map(r=>r.end))+.2;
  aidTick();if(q.rescue||q.mission||deployment50(q))throw Error("not dismissed");
  if(q.job!==8&&q.job!==20&&arms49(v,q))throw Error("still armed");
  createWorld();let cases=0;
  const sample=document.createElement('canvas');sample.width=480;sample.height=400;
  const belt=belt50,soldier=fieldSoldier;
  let recorded=[];
  belt50=n=>{recorded.push('b'+n);belt(n)};
  fieldSoldier=(...args)=>{recorded.push('u'+[args[0],args[7],args[8],args[9]].join());return soldier(...args)};
  for(let i=0;i<7;i++){
   setView(false,i,false);const v=V(i),q=servicePool(v,'relief')[0];q.job=9;delete q.outwork;v.offices={};
   const test=()=>{
    const data=encodeGame(i,0,0,true),clothes=appearance50(v,q);
    recorded=[];sketch(sample,()=>local(100,100,1,()=>villager({...q,x:0,y:0,phase:0})));const map=recorded.join('/');
    recorded=[];personalPlate49(sample,q,true);
    if(map!==recorded.join('/')||(!map&&ageOf(q,v.t)>=18))throw Error("mismatch "+i+' '+map+' / '+recorded);
    if(encodeGame(i,0,0,true)!==data)throw Error("render changed save");
    cases++
   };
   for(let j=0;j<4;j++){v.styles.blade=j;v.styles.cut=j;test()}
   q.call=true;q.job=8;test();delete q.call;q.job=13;q.mission='army';q.route=world.roads[0].id;
   for(const ranged of [true,false]){
    world.roads[0].war={a:i,b:(i+1)%7,line:{units:[{i,uid:q.uid,j:0,hp:12,ranged,attack:true,armour:1}]}};
    test()
   }
   world.roads[0].war=null;q.job=9;q.mission='';test();
   q.birth=v.t-4*96;recorded=[];personalPlate49(sample,q,true);if(recorded.length)throw Error('child weapon')
  }
  belt50=belt;fieldSoldier=soldier;return cases
 })()`);
 assert.equal(result,56);assert.deepEqual(errors,[]);console.log('PASS 56 matching equipment samples, muster, return, resume, children and seven-town favorites')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
