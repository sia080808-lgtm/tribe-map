const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const code=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function('assert',code+'\n;\n'+String.raw`
assert.deepEqual([0,20,26,36,40].map(hourName),['낮','해질녘','밤','새벽','낮']);
createWorld();
let carried=0,away=0;
const wrong={},thru=[],events=[];
for(let t=1;t<=9500;t++){
 worldTick();
 const boxes=estates.map(foundations);
 const team=new Map();
 for(const e of world.aid||[])if(!e.delivered&&e.crew)for(const m of e.crew)team.set(m.uid,{e,m});
 for(const v of world.v){
  for(const p of v.people){
   let i=v.i;
   if(p.station)continue;
   const {x,y}=p;
   // Rescue teams can be across a border. While attached to a litter,
   // the team navigates as a unit. The renderer turns the grips at gates.
   const hand=team.get(p.uid);
   if(hand){
    const {e,m}=hand,site=handSite(e,m,clock());
    if(!site)continue; // on the road between estates
    i=site.i;
    if(i!==v.i)away++;
    if(clock()>=e.lift)carried++;
    assert(dist([x,y],site.pt)<1)
   }
   assert(Number.isFinite(x+y));
   if(boxes[i].some(([u,w,r,b])=>x>=u+7&&x<=r-7&&y>=w+7&&y<=b-7))wrong[i]=(wrong[i]||0)+1;
   if(waterAt(i,x,y)&&thru.length<6)thru.push([i,x,y,p.job])
  }
 }
 if(t%400===350)events.push(world.v.reduce((n,v)=>n+v.people.filter(sleeping).length,0)+'/'+world.v.reduce((n,v)=>n+v.people.length,0));
}

console.log({carried,away,wrong,thru});
assert.deepEqual(wrong,{});
assert.deepEqual(thru,[]);
assert(events.length>=20);
assert(events.every(x=>parseInt(x)>0));
assert(world.dusk.records.length>0&&world.dusk.records.length<=36);
console.log('PASS 9500 ticks, seven estates, bedtime, night records and paths');
`)(assert);
