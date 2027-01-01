const assert=require('node:assert/strict');
let seen=new Set(),exportsFrom=new Set(),wins=new Set(),fought=new Set(),n=0;
function go(seed,target,seconds){
 createWorld(seed);chosen=target;s=V(chosen);
 for(let t=0;t<seconds*10;t++){
 let before=world.roads.filter(r=>r.trip&&r.trip.end<=clock()+.1).map(r=>r.trip);
 worldTick();
 for(let x of before)exportsFrom.add(x.a);
 if(t%20)continue;
 assert.equal(s,V(chosen))
 for(let v of world.v){
 assert(v.t===clock())
 assert(v.gold>=0&&v.food>=0&&v.stone>=0&&v.wood>=0&&v.stores.every(z=>z>=0)&&v.order>=0&&v.order<=100)
 assert(v.people.length<=32&&v.people.length>=6)
 assert(allies(v.i).length<=2)
 if(v.b.market)seen.add(v.i)
 if(v.def)wins.add(v.i)
 if(v.raids)fought.add(v.i)
 for(let p of v.people){
 assert(Number.isFinite(p.x+p.y))
 if(p.mission)assert(world.roads[p.route][p.mission==='army'?'war':'trip'])
 }
 }
 for(let r of world.roads)assert(!(r.war&&(r.trip||r.ally)))
 if(t%653===0){world=JSON.parse(JSON.stringify(world));s=V(chosen)}
 }
 n++;return [world.trades,world.fights,world.pacts,world.v.map(v=>v.people.length).join(','),JSON.stringify(world).length]
}
console.log(go(9243,0,1152))
let event=JSON.stringify(world.news);go(9243,6,1152);assert.equal(JSON.stringify(world.news),event)
let out=[];for(let z=1;z<=14;z++)out.push(go(z*8881,z%7,1152));console.table(out)
console.log({n,seen,exportsFrom,wins,fought});
start(745);for(let j=0;j<47;j++)tick();let saved=s;saved.gold=117;createWorld(9243,saved);assert.equal(world.v[0].gold,117);assert(world.v.every(v=>v.t===4.7))
