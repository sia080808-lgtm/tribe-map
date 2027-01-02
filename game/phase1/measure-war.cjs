// Run one century, for example node measure-war.cjs 17. Draws are reported separately.
const {sources,read}=require('./pack.cjs'),assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert','seed',code+'\n;'+String.raw`
(()=>{createWorld(seed);
const bins=n=>Array.from({length:n},()=>[0,0]),out={seed,drawsByTown:Array(7).fill(0),drawsByFort:Array(6).fill(0),fort:bins(6),town:bins(7),draw:0,low:0,small:0,hungry:0,ruin:0,over:0,traffic:0,hire:0,convoys:0,aid:0,flights:0};
const record=(pair,win)=>{pair[0]++;pair[1]+=Number(win==='attacker')};
const resolve=SIM.resolve;
SIM.resolve=(state,id,r)=>{
 const w=state.wars.find(x=>x.id===id),b=w?.target,k=b!=null?fortLevel(V(b)):0;
 const result=resolve(state,id,r);
 if(result.ok){if(r.win==='draw'){out.draw++;out.drawsByTown[b]++;out.drawsByFort[k]++;}else{record(out.town[b],r.win);record(out.fort[k],r.win)}}
 return result
};
for(let m=1;m<=1200;m++){
 for(let j=0;j<80;j++)worldTick();
 assert.equal(st.t,m);assert.equal(clock(),m*8);assert.equal(world.lastId,st.nextEv-1);
 for(const v of world.v){
  const n=count(v);assert.equal(v.t,clock());
  assert(n>0&&v.gold>=0&&v.food>=0&&v.order>=0&&v.order<=100,'invalid at '+m+' '+v.i+' '+[n,v.gold,v.food,v.order]);
  if(n<6)out.low++;
  if(m%12===0){
   if(n<=6)out.small++;if(v.hunger)out.hungry++;if(st.prov[v.i].waste)out.ruin++;
   out.over+=v.people.filter(p=>ageOf(p,v.t)>p.lifespan+3).length;
  }
  if(v.guild57)assert(v.guild57.fund>=0);
  for(const unit of (conflict(v.i)?.war?.line?.units||[]))assert(Number.isFinite(unit.hp));
 }
 if(m%300===0)console.log(seed,m/12)
}
for(const v of world.v)if(v.guild57)for(const key of ['traffic','hire','convoys','aid','flights'])out[key]+=v.guild57[key]||0;
const pop=world.v.map(count);assert(decodeGame(encodeGame(0,1,0,true))?.paused);assert.deepEqual(world.v.map(count),pop);worldTick();assert.equal(clock(),9600.1);
console.log(JSON.stringify(out))})()
`)(assert,Number(process.argv[2]||9243))
