// Natural growth under identical seeds. Each sample is ten simulated years.
const {sources,read}=require('../pack.cjs');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('seed0','years',code+'\n;'+`
createWorld(seed0);
let above=0,low=0,changes=0,prev=world.v.map(v=>SIM.top(st,leader(v.i)).house),independent=7,recoveries=0,conquests=0;
for(let k=1;k<=960*years;k++){
 worldTick();
 if(k%40===0&&process.env.WAR_LOG)for(const r of world.roads)if(r.war){
  const z=r.war,h=z.appeal,x=world.wrongs?.find(q=>q.id===z.reprisal);
  if(z.reprisal||h?.kind)console.error(clock(),z.id,z.a,z.b,h?.host,h?.kind,h?.stage,x&&[x.id,x.home,x.started-x.last,x.window,z.line?.units.some(u=>u.hp<u.max),z.end].join(':'));
 }
 if(k%80!==0)continue;
 const who=world.v.map(v=>SIM.top(st,leader(v.i)).house);
 const now=new Set(who).size;
 if(now<independent)conquests+=independent-now;
 if(now>independent)recoveries+=now-independent;
 independent=now;
 changes+=who.filter((h,i)=>h!==prev[i]).length;prev=who;
 if(k%9600===0)console.log(seed0,k/960,world.v.map(count).join('/'),world.v.reduce((a,v)=>a+count(v),0),world.v.map(fortLevel).join(''),world.v.map(houseCount).join(''),world.fights,independent,changes,conquests,recoveries,world.v.filter(v=>v.hunger).length)
}
`)(Number(process.argv[2]||9243),Number(process.argv[3]||60))
