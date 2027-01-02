// Export one 1600x1000 launch layout for Android and the offline WebView.
// The print and the lettering use independent viewports of the approved second plate.
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:1600,height:1000}});
  const data=f=>fs.readFileSync(f).toString('base64');
  await p.setContent(`<style>
  @font-face{font-family:Book;src:url(data:font/woff;base64,${data('fonts/bold.woff')})}
  body{margin:0;overflow:hidden;background:#69050a}
  main{width:1254px;height:627px;position:absolute;bottom:0;right:0;--plate:url(data:image/webp;base64,${data('brand/harvest.webp')});background:var(--plate) center/100% 100%;mask-image:linear-gradient(transparent,#000 10%),linear-gradient(to right,transparent,#000 5%);mask-composite:intersect}
  .sky{position:absolute;left:26px;top:177px;width:700px;height:202px;background:var(--plate) -26px -8px /1254px 627px;mask-image:linear-gradient(to right,transparent,#000 6%,#000 94%,transparent),linear-gradient(transparent,#000 16%,#000 84%,transparent);mask-composite:intersect}
  h1{position:absolute;left:118px;top:232px;width:481px;height:116px;margin:0;background:var(--plate) -32px -144px /903px 451px;mask-image:linear-gradient(to right,transparent,#000 5%,#000 95%,transparent),linear-gradient(transparent,#000 8%,#000 92%,transparent);mask-composite:intersect}
  p{margin:0;position:absolute;left:118px;top:366px;width:481px;color:#ffda8c;display:flex;gap:16px;align-items:center;justify-content:center;font:22px Book;letter-spacing:5px}
  p:before,p:after{content:'';width:44px;height:1px;background:#eeb457}
  </style><main><div class=sky></div><h1 aria-label="밀밭과 왕관"></h1><p>WHEAT &amp; CROWN</p></main>`);
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:process.argv[2]||'out/launch.png'});
 }finally{await b.close()}
})();
