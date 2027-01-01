// Run against the packed local game. Check graphics without advancing history.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await browser.newPage({viewport:{width:960,height:540},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(resolve('index.html')).href);await p.waitForFunction('ready');
  const result=await p.evaluate(()=>{
   paused=true;acc=0;director.enabled=false;window.requestAnimationFrame=()=>0;
   createWorld();let gates=0,animals=0,beds=0,steps=0;
   const check=(ok,why)=>{if(!ok)throw Error(estate().i+' '+why)};
   for(const d of estates){
    setView(false,d.i,false);s.b.wall=1;
    const before=JSON.stringify(world);
    for(const g of rampartShape(d).gates){
     gates++;let last;
     for(let i=-130;i<=130;i++){
      const [x,y,turn]=portalPose(d,g.x+i*g.ay,g.y-i*g.ax,51,51,40,8,true);
      const a=turn*Math.PI/2,w=15+36*Math.cos(a);
      check(!touchesCurtain(d,x,y,w,w,40+26*Math.sin(a),8+23*Math.sin(a),6),'occupied wall '+g.x+' '+i);
      if(last)check(dist(last,[x,y])<7,'jump at '+g.x+' '+i);last=[x,y];steps++
     }
    }
    for(let i=0;i<6;i++){
     animals++;
     for(let t=0;t<=18;t+=.1){
      const {x,y}=grazing(d,i,t);
      check(!touchesCurtain(d,x,y,39,39,49,6,9),'grazing '+i);
      check(!waterAt(d.i,x,y),'water');
      for(let j=0;j<i;j++){
       const o=grazing(d,j,t);check(Math.abs(x-o.x)>=78||Math.abs(y-o.y)>=60,'herd '+i)
      }
     }
    }
    const taken=[];
    for(const run of d.walls){
     const pt=wardBerth(d,run[0],taken);beds++;
     check(bedFits(d,pt),'patient');
     check(taken.every(q=>Math.abs(pt[0]-q[0])>=106||Math.abs(pt[1]-q[1])>=54),'overlapping beds');
     taken.push(pt)
    }
    const legacy={home:d.i,pt:d.exit,bed:d.walls[0][0],attack:false};
    const fixed=aidLayout(legacy);check(bedFits(d,fixed.bed),'legacy bed');
    check(dist(tread(fixed.path,1),fixed.bed)<.01,'end of path');
    check(JSON.stringify(world)===before,'rendering changed history');
    const ids=()=>figures().map(p=>[p.uid,p.x,p.y]);
    zoom=1;const visible=JSON.stringify(ids());
    for(const z of [1.41,1.6,1.72,1.81,2.45,4.6]){
     zoom=z;check(visible===JSON.stringify(ids()),'zoom changed actors')
    }
   }
   setView(false,0,false);currentScene=()=>null;
   const d=estate(),book=sceneBooks.get(world);
   for(const k of ['return','revolt','war','hunger','league','default','creed','succession']){
    [cx,cy]=scenePlaces(d)[warningSite(k)];
    for(const z of [1.59,1.7,2,4]){
     zoom=z;bound();book.brewing=[];localRender(1);const a=canvas.toDataURL();
     book.brewing=[{at:0,k,pct:91,from:2}];localRender(1);
     check(a===canvas.toDataURL(),k+' changed map at zoom '+z)
    }
   }
   return {gates,animals,beds,steps}
  });
  assert.deepEqual(errors,[]);console.log('PASS',result)
 }finally{await browser.close()}
})()
