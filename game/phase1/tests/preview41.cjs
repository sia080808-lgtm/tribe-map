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
  for(let j=1;j<=5;j++){
   await shot('hall41-'+j,'hide();createWorld();setView(false,0,false);s.b.fence='+Number(j>=2)+';s.b.wall='+Number(j>=3)+';s.fort={level:'+j+',at:1};openPane("room","hall")');
   await shot('prison41-'+j,'command("downGaol")');
   if(j===5)await shot('wing41','move41(-2000,-1000)')
  }
  for(let j=1;j<=4;j++){
   await shot('chapel41-'+j,'hide();createWorld();setView(false,0,false);s.parish.stage='+j+';openPane("room","chapel")');
   await shot('chapelR41-'+j,'move41(2000,0)')
  }
  await shot('update41','hide();window.TribeUpdates={check(){window.tribeUpdateResult("current","0.41.0")}};command("updates")');
  await p.setViewportSize({width:568,height:320});
  await shot('small41','resize();openPane("room","hall")');
  await shot('smallC41','openPane("room","chapel")');
  console.log(errors);
 }finally{await browser.close()}
})()
