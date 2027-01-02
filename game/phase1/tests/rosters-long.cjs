const {sources,read}=require('../pack.cjs');
const game=sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n');
new Function(game+'\n;'+String.raw`
createWorld(14);
const names=new Set();
for(let j=0;j<41000;j++){
 worldTick();
 if(j%10)continue;
 const assigned=[];
 const check=(r)=>{if(!r)return;const p=enlisted(r);if(!p)throw Error('stale '+JSON.stringify([clock(),r]));assigned.push(r.uid);names.add(r.kind)};
 for(const v of world.v){
  check(v.parish?.synod?.case?.ref);
  const g=v.marchland,e=g?.exile;
  if(g){
   if(g.posts.length!==g.post)throw Error('size mismatch');
   g.posts.forEach(check);
   if(e){
    e.family.forEach(check);check(e.reception);
    if(['muster','returning','fight'].includes(e.stage))e.army.filter(enlisted).forEach(check);
    else e.escort.forEach(check)
   }
  }
  if(v.returnParade){v.returnParade.guards.forEach(check);v.returnParade.family.forEach(check)}
  if(v.incident&&!v.incident.booked)check(v.incident.actor);
  check(v.theft?.visitor);
  for(const p of v.people)if(deploymentNames[p.mission]&&(!p.station||p.rescue||p.call||p.flight||p.custody))throw Error('duplicate '+JSON.stringify([clock(),p.uid,p.mission,p.rescue,p.flight,p.custody]))
 }
 for(const l of st.lords)if(l.alive)check(l.resident42);
 for(const z of world.politics.agents)check(z.counterpart);
 for(const r of world.roads){
  const z=r.war;if(!z)continue;
  z.assistants?.forEach(check);
  const h=z.appeal;if(h)for(const k of ['messenger','handler','carrier','observer','ambusher'])check(h[k]);
  for(const u of z.line?.units||[])if(u.hp&&!kin(V(u.i),u.uid))throw Error('missing soldier '+u.uid)
 }
 if(new Set(assigned).size!==assigned.length)throw Error('double '+assigned);
 for(const v of world.v)for(const p of v.people)if(deploymentNames[p.mission]&&!assigned.includes(p.uid))throw Error('lost '+[clock(),v.i,p.uid,p.mission,p.route]);
 if(j%8000===0)console.log(clock(),[...names].join(','))
}
console.log('PASS',clock(),world.fights,[...names])
`)()
