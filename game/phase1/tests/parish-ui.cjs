const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({viewport:{width:890,height:409},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 const ev=x=>p.evaluate(x),tap=k=>p.locator('[data-do="'+k+'"]').first().tap(),shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:94})};
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
 await p.waitForFunction('ready');p.setDefaultTimeout(12000);
 await p.addStyleTag({content:'*{transition:none!important;animation:none!important}'});
 await ev(`paused=true;acc=0;director.enabled=false;createWorld();setView(false,3,false);flashUntil=0;
 window.test49=s.people.find(p=>ageOf(p,s.t)>=18&&!p.mission&&p.job!==8);
 s.parish.stage=2;s.parish.power=57;s.food=58;s.gold=9;s.parish.attendance=2;s.parish.service=0;
 world.grace.points49=43;world.grace.pool=6;thank49(s,'풍년');openPane('pray',{i:3,tab:3})`);
 await shot('Ledger');await tap('f45:offer');assert.equal(await ev('s.food'),55);
 await tap('f45:feast');assert.equal(await ev('world.grace.pool'),9);
 await ev("openPane('pray',{i:3,tab:1,uid:test49.uid})");await shot('Soul');await tap('f45:duration:2');await tap('f45:gift:study');
 assert.equal(await ev('test49.soul.gift.end'),80);
 await tap('f45:tab:2');await shot('Church');
 await ev("openPane('bio',test49)");await shot('Overview');
 await tap('tab40-attire');await shot('Attire');
 await tap('tab40-peer');await tap('tab40-attire');await tap('tab40-top');
 assert(await ev("!!$('mini49')&&!!document.querySelector('.rose40')"));
 let checks=0;
 for(const [width,height] of [[568,266],[640,310],[740,340],[896,406],[1140,510]]){
  await p.setViewportSize({width,height});
  await ev("resize();hide();setView(false,3,false)");
  for(const night of [false,true]){
   await ev(`for(const w of world.v)w.t=${night?31:10};hud();render();`);
   const r=await ev(`(()=>{
    let count=0;
    const check=q=>{const n=[...document.querySelectorAll(q)];if(!n.length)throw Error(q);for(const el of n)if(el.scrollWidth>el.clientWidth+1)throw Error(innerWidth+' '+el.className+' '+el.scrollWidth+'/'+el.clientWidth+' '+[...el.querySelectorAll('*')].filter(d=>d.getBoundingClientRect().right>el.getBoundingClientRect().right+1).map(d=>d.outerHTML.slice(0,75)).slice(0,3));count++};
    for(let tab=0;tab<6;tab++){
     openPane('pray',{i:3,tab,uid:test49.uid});check('.tabs45,.left45,.right45,#content');
    }
    openPane("bio",test49);
    const save=encodeGame(chosen,view,atlasMode,paused);
    for(const key of ['top','attire','peer','kin']){
     read40('tab40-'+key);check('#info40,.tabs40,#plot40');
     if(key==='attire'&&!$('personal49'))throw Error('blank');
    }
    if(encodeGame(chosen,view,atlasMode,paused)!==save)throw Error('mutated');
    return count
   })()`);checks+=r;
   if(night&&width===568){await ev("read40('tab40-attire')");await shot('Small');await ev("openPane('pray',{i:3,tab:3})");await shot('Book')}
  }
 }
 assert.equal(checks,100);assert.deepEqual(errors,[]);console.log('PASS 100 layouts, resident plates, feast, offering and extended gift')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
