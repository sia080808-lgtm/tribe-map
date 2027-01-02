const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1000,height:472},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(3500);
  const ev=x=>p.evaluate(x),tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  await ev('paused=true;acc=0;director.enabled=false;createWorld();setView(false,0,false);flashUntil=0;');
  await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
  await ev('document.fonts.ready');
  const failures=[];let total=0;
  for(const [width,height] of [[568,320],[740,360],[844,390],[1000,472],[380,840],[1024,768]]){
   await p.setViewportSize({width,height});
   const report=await p.evaluate(()=>{
    resize();const problems=[];let seen=0;
    for(const night of [false,true]){
     createWorld(9243);if(night)while(clock()<28)worldTick();
     for(let i=0;i<7;i++){
      setView(false,i,false);hud();render();
      const code=()=>JSON.stringify(world),start=code();
      function check(key){
       seen++;
       const pane=$('pane'),doc=$('content'),info=$('info40'),head=doc.querySelector('h2');
       const why=[];
       if(!head?.innerText.trim())why.push('title');
       if(/undefined|NaN|\[object Object\]/.test(doc.innerText))why.push('data');
       if(doc.scrollWidth>doc.clientWidth+1||pane.scrollWidth>pane.clientWidth+1)why.push('width '+(doc.scrollWidth-doc.clientWidth));
       if(info){
        const scores=[...doc.querySelectorAll('.sc')].map(n=>+n.textContent);
        if(scores.join()!=abilitiesOf(leaf40.p,s.t).join())why.push('scores');
        if(info.clientWidth<info.scrollWidth-1||info.clientHeight<140||pane.scrollHeight>pane.clientHeight+2)why.push('height '+(pane.scrollHeight-pane.clientHeight));
        const svg=doc.querySelector('.rose40'),r=svg.getBoundingClientRect();
        for(const text of svg.querySelectorAll('text')){
         const t=text.getBoundingClientRect();
         if(t.left<r.left-1||t.right>r.right+1||t.top<r.top-1||t.bottom>r.bottom+1)why.push('text '+text.textContent)
        }
       }
       if(why.length)problems.push([i,night,key,...new Set(why)])
      }
      for(const key of ['home','clinic','water','commons','archive','affairs','log','fashion','folks']){
       openPane(key);check(key)
      }
      for(const k of ['hall','h1','gaol','chapel',...shops]){
       openPane('room',k);check('room'+k)
      }
      openPane('folks');command('sort40-4');check('sorted');
      for(const q of s.people){
       openPane('bio',q);check('id'+q.id)
      }
      for(const id of ['skills','kin','life','peer']){command('tab40-'+id);check(id)}
      command('compare40-'+s.people[0].id);check('other');
      command('tab40-top');check('back');
      if(code()!==start)problems.push([i,night,'mutation']);
      hide()
     }
    }
    return {problems,seen}
   });
   total+=report.seen;
   console.log(width,height,report.seen,report.problems.length,JSON.stringify(report.problems.slice(0,4)));
   failures.push(...report.problems.map(x=>[width,...x]))
  }
  await p.setViewportSize({width:844,height:390});await ev('resize();createWorld();setView(false,0,false);command("folks")');
  await tap('sort40-1');
  const read=()=>ev('[...document.querySelectorAll(".num40.sel")].map(b=>+b.innerText)');
  let arr=await read();assert.deepEqual(arr,arr.slice().sort((x,y)=>y-x));
  await tap('sort40-1');assert.deepEqual(await read(),arr.reverse());
  await tap('bio0');await tap('tab40-peer');await tap('compare40-1');
  assert(await ev('document.querySelectorAll("polygon.peer").length===1'));
  for(const key of ['life','kin','skills','top'])await tap('tab40-'+key);
  assert(await ev('!!$("portrait")&&$("info40").scrollTop===0'));
  await tap('detail40-0');assert(await ev('$("explain40").innerText.includes("벌목")'));
  console.log('total',total,'issues',failures.length,'errors',errors);
  fs.writeFileSync('out/folio-check.json',JSON.stringify(failures));
  assert.deepEqual(errors,[]);assert.equal(failures.length,0);
 }finally{await browser.close()}
})()
