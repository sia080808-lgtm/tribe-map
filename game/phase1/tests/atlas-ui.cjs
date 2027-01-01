const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:900,height:420},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const report=await p.evaluate(()=>{
   paused=true;window.requestAnimationFrame=()=>0;director.enabled=false;acc=0;createWorld();setView(true,0,false);
   const ctx=document.createElement('canvas').getContext('2d');
   const river=new Path2D(atlasStream),sea=new Path2D(atlasShore+'H1700Z'),pond=new Path2D(atlasPond);
   ctx.lineWidth=15;
   let samples=0,legs=0;const crossed=new Set();
   function check(x,y,id,deck=true){
    if(!Number.isFinite(x+y))throw Error('missing point '+id);
    samples++;
    if(ctx.isPointInStroke(river,x,y)){
     const k=crossings.findIndex(([a,b])=>Math.abs(x-a)<30&&Math.abs(y-b)<9);
     if(deck&&k>=0){crossed.add(k);return}
     throw Error('river '+id+' '+[x,y])
    }
    if(ctx.isPointInPath(sea,x,y)||ctx.isPointInPath(pond,x,y))throw Error('water '+id+' '+[x,y])
   }
   const save=()=>encodeGame(chosen,view,atlasMode,paused),before=save();
   for(const [i,[x,y,u,v]] of towns.entries()){
    if(townAt(u,v,true)!==i)throw Error('name tap '+i);
    for(let n=2;n<=5;n++){
     const plan=wardPlan(i,n);
     for(const run of [plan.front,plan.rear])for(let j=1;j<run.length;j++)
      for(let k=0;k<=40;k++)check(x+1.07*tween(run[j-1][0],run[j][0],k/40),y+1.07*tween(run[j-1][1],run[j][1],k/40),'wall '+i,false)
    }
    for(const [a,b] of [...Object.values(atlasTrades),...atlasLots])check(x+a,y+b,'lot '+i,false)
   }
   for(let a=0;a<7;a++)for(let b=0;b<7;b++)if(a!==b){
    const trip=envoyRoad(a,b,-1,0,1),path=itinerary({trip});legs++;
    for(let d=0;d<path.total;d+=2)check(...path.at(d),'route '+a+'/'+b);
   }
   for(const {a,b,id} of world.roads)for(const [from,to] of [[a,b],[b,a]]){
    const z={a:from,b:to,road:id,at:0,arrive:1,end:1,plan:{gate:'both'}};
    for(let j=0;j<240;j++){
     acc=j/240;
     check(...agentPoint(z).slice(0,2),'rider '+id);
     const units=travelers({id,war:z});
     for(const {x,y} of units)check(x,y,'army '+id);
     const cart=travelers({id,trip:z})[0];check(cart.x,cart.y,'wagon '+id);
     for(const dx of [-53,-35,33,53])check(cart.x+cart.dir*dx,cart.y,'team '+id);
    }
   }
   acc=0;atlasRender();
   if(before!==save())throw Error('visuals changed state');
   return {samples,legs,bridges:crossed.size}
  });
  assert.equal(report.bridges,3);assert.equal(report.legs,42);
  assert.deepEqual(errors,[]);console.log('PASS atlas',report)
 }finally{await b.close()}
})()
