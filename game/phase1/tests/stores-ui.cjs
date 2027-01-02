const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:1000,height:472},hasTouch:true,isMobile:true,deviceScaleFactor:1.5});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(5000);
  const ev=a=>p.evaluate(a),tap=a=>p.locator('[data-do="'+a+'"]').first().tap();
  const shot=async name=>{if(process.env.FILM)await p.screenshot({path:'out/'+name+'.jpg',quality:94,scale:'css'})};
  await ev(`paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld();
    while(clock()<310&&!world.v.some(v=>working(v,'barn')&&unmilled(v)>12&&v.people.some(p=>atPost(p)==='barn')))worldTick();
    setView(false,world.v.find(v=>working(v,'barn')&&unmilled(v)>12&&v.people.some(p=>atPost(p)==='barn'))?.i||0,false);hud();render()`);
  await p.locator('#workplaces').tap();await shot('index39');await tap('roombarn');await shot('barn39');
  console.log(await p.locator('#liveStocks').innerText());
  const state=await ev(`(()=>{
   const saved=encodeGame(chosen,view,atlasMode,paused);
   for(const k of shops){
    openPane('room',k);
    const el=activeRoom();
    for(let j=0;j<3;j++)refreshRoom(el,true);
    if(/undefined|NaN/.test($('roomList').textContent)||!$('liveStocks').textContent.length)throw Error('report '+k)
   }
   if(encodeGame(chosen,view,atlasMode,paused)!==saved)throw Error('changed data');
   hide();s.b.barn=1;s.food=135;s.stud.grain=98;command('food');
   const el=activeRoom(),before=el.toDataURL(),a=$('liveStocks').innerText;
   s.food=1;s.stud.grain=0;s.stores[4]=0;s.paidGrain=0;s.t+=.1;refreshRoom(el,true);
   const b=$('liveStocks').innerText;
   if(!a.includes('135 / 155')||!a.includes('98')||!b.includes('1 / 155')||!b.includes('부족')||before===el.toDataURL())throw Error('stock refresh '+a+' '+b);
   s.t=80;s.paidGrain=2;s.stores[4]=1;
   if(nextRation(s)!==Math.max(0,Math.max(1,Math.ceil(count(s)*1.45)-3)-2))throw Error('bad forecast');
   return true
  })()`);
  assert(state);assert.deepEqual(errors,[]);console.log('PASS all reports, dynamic storage, shortage, salt, siege advance, stock image and purity');
 }finally{await b.close()}
})()
