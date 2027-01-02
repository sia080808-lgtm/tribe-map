const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1000,height:472},deviceScaleFactor:1.5,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');p.setDefaultTimeout(3500);
  const ev=x=>p.evaluate(x),tap=k=>p.locator('[data-do="'+k+'"]').first().tap();
  await ev('paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;createWorld();setView(false,0,false);flashUntil=0;');
  await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
  await ev('document.fonts.ready');
  const shot=async(name,x)=>{if(x)await ev(x);await p.screenshot({path:'out/'+name+'.jpg',quality:92,scale:'css'})};
  await shot('land40','hud();render()');
  await shot('world40','setView(true,0,false);hud();render()');
  await shot('home40','setView(false,0,false);hud();render();openPane("home")');
  await shot('hall40','openPane("room","hall")');
  await shot('list40','command("folks");command("sort40-3")');
  await shot('char40','command("bio0")');
  await shot('cmp40','command("tab40-peer");command("compare40-1")');
  await shot('night40','command("tab40-top");$("main").classList.add("moonlit")');
  await p.setViewportSize({width:568,height:320});
  await shot('small40','resize();$("main").classList.remove("moonlit")');
  await shot('slist40','command("folks");command("sort40-7")');
  console.log(errors);
 }finally{await browser.close()}
})()
