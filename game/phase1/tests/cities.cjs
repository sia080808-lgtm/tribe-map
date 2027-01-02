const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href);
  await p.waitForFunction('ready');
  const result=await p.evaluate(()=>{
   paused=true;director.enabled=false;window.requestAnimationFrame=()=>0;acc=0;
   createWorld(9243);
   const check=(a,label)=>{if(!a)throw Error(label)};
   const sum=()=>world.v.reduce((a,v)=>a+count(v),0);
   const pane=k=>{openPane(k);const t=$('content').innerText;hide();check(!/undefined|NaN|Infinity|\[object Object\]/.test(t),t);return t};
   check(sum()===70,'initial population');
   let lost=false,regained=false,last=7;
   // Keep the 28-year political check, then follow the town to its actual expansion.
   while(clock()<2688){
    worldTick();
    if(clock()%8===0){
     const now=realmGroups().length;
     if(now<last)lost=true;
     if(lost&&now>last)regained=true;
     last=now
    }
   }
   check(lost&&regained,'realm turnover');
   setView(false,4,false,true);
   console.log('Saltwick at year 28',houseCount(s),townRank(s));
   // Match forts.cjs: allow up to a century for interrupted construction.
   while(clock()<100*96&&(houseCount(s)<=8||townRank(s)!==4))worldTick();
   console.log('Saltwick growth check',clock(),houseCount(s),townRank(s));
   check(houseCount(s)>8&&townRank(s)===4,'natural home extension');
   for(let i=0;i<7;i++){
    setView(false,i,false,true);
    const t=pane('home');
    check(t.includes('5년 전보다')&&t.includes('전쟁 피로')&&t.includes(townRanks[townRank(s)])&&t.includes('부양 가능 인구'),t);
    check(s.people.every(p=>p.house==='hall'||p.house in estate().sites),'address');
    for(const k of homeKeys(s))check(estate().sites[k],'missing site '+k);
    for(const z of [1,2.4,4]){zoom=z;bound();localRender(1)}
   }
   setView(true,4,false,true);const text=pane('atlasList');
   check(text.includes('세력 판도')&&text.includes(realmGroups().length+'개 세력'),text);
   check(realmGroups().reduce((n,g)=>n+g.size,0)===sum(),'population mismatch');
   const a=encodeGame(chosen,view,atlasMode,paused);check(decodeGame(a),'save');
   check(encodeGame(chosen,view,atlasMode,paused)===a,'restore');
   return {total:sum(),realms:realmGroups().length,homes:world.v.map(houseCount)}
  });
  assert.deepEqual(errors,[]);console.log('PASS mobile growth, districts, realms, households, history and reload',result)
 }finally{await b.close()}
})()
