// The store counts sound trained adults only. All other horses have one explicit home.
const ponyRole={field:'농경마',load:'짐수레',trade:'교역마',post:'역마',dam:'씨암말',sire:'종마',war:'군마'};
function ranch(v){
 return v.stud??={serial:0,adults:[],young:[],sick:[],born:0,trained:0,lost:0,casts:0,marks:[],runs:0,game:0,miss:0,freight:0,plough:0}
}
function newPony(v,age=3){
 const b=ranch(v),n=++b.serial;
 return {id:v.i+'-'+n,birth:v.t-age*96,mare:n%2===1,weak:0}
}
function readyHerd(v){
 const b=ranch(v),n=Math.max(0,stock(v,2));
 while(b.adults.length<n)b.adults.push(newPony(v,3+b.serial%5));
 while(b.adults.length>n){
  const i=b.adults.findLastIndex(h=>!h.role);
  b.adults.splice(i<0?b.adults.length-1:i,1)
 }
 return b
}
function freeHerd(v){return readyHerd(v).adults.filter(h=>!h.role)}
function mountFor(v,p){return v.stud?.adults.find(h=>h.hand===p.id&&h.job===p.job&&!p.mission&&!p.rescue)}
function unbridle(h){delete h.role;delete h.hand;delete h.job;delete h.rest}
function cancelTask(v,p){
 leaveStone(v,p);
 const h=v.stud?.adults.find(h=>h.hand===p.id);
 if(h)unbridle(h);
 delete p.outwork
}
function takeHorse(v,h){
 const b=readyHerd(v),i=b.adults.indexOf(h);
 if(i<0)return;
 b.adults.splice(i,1);v.stores[2]--;unbridle(h);return h
}
function stableHorse(v,h){
 readyHerd(v).adults.push(h);v.stores[2]++;unbridle(h)
}
function reserveHorse(v,role,until){
 const h=freeHerd(v)[0];if(!h)return;
 h.role=role;if(Number.isFinite(until))h.rest=until;return h.id
}
function horseTurn(v){
 const b=readyHerd(v);
 if(!b.adults.length&&!b.young.length&&!b.sick.length)return;
 const at=v.t;
 // Pasture feeds the herd except in winter and during a siege.
 const cost=sealed(v)||season()===3?Math.ceil((b.adults.length+b.young.length+b.sick.length)/4):0;
 const hungry=v.hunger||v.food<cost+v.people.length;
 if(!hungry)v.food-=cost;
 for(const h of b.adults.slice()){
  if(h.role)continue;
  h.weak=hungry?h.weak+1:0;
  if(at-h.birth>=21*96||h.weak>=2){
   takeHorse(v,h);h.heal=at+24;
   if(at-h.birth>=21*96){b.lost++;add('늙은 말 한 마리가 생을 마쳤다.','목장')}
   else{b.sick.push(h);add('먹이가 모자라 말 한 마리가 일을 쉬게 됐다.','목장')}
  }
 }
 if(!hungry)for(const h of b.sick.slice())if(at>=h.heal){
  b.sick.splice(b.sick.indexOf(h),1);delete h.heal;h.weak=0;stableHorse(v,h);add('기력을 회복한 말이 목장에 돌아왔다.','목장')
 }
 if(!hungry&&!sealed(v)&&!b.pair&&b.young.length<3&&b.adults.length+b.young.length<18){
  const free=freeHerd(v).filter(h=>at-h.birth>=192&&at-h.birth<16*96);
  const dam=free.find(h=>h.mare),sire=free.find(h=>!h.mare);
  if(dam&&sire&&(season()===1||season()===0)){
   dam.role='dam';sire.role='sire';sire.rest=at+5;
   b.pair={dam:dam.id,sire:sire.id,at,due:at+88}
  }
 }
}
function stableTick(v){
 const b=readyHerd(v);
 if(b.grain>v.food)b.grain=v.food;
 for(const h of b.adults){
  if(h.role==='trade'&&!world.roads.some(r=>r.trip?.horse===h.id))unbridle(h);
  if(h.hand!=null&&!v.people.some(p=>p.id===h.hand&&p.job===h.job&&!p.mission&&!p.rescue&&p.outwork))unbridle(h);
  if(h.rest<=v.t)unbridle(h)
 }
 if(b.pair){
  const m=b.adults.find(h=>h.id===b.pair.dam);
  if(!m)delete b.pair;
  else if(v.t>=b.pair.due){
   if(!v.hunger){const f=newPony(v,0);f.mother=m.id;b.young.push(f);b.born++;add('망아지가 태어났다. 어미 곁에서 한 해를 보낸 뒤 조련한다.','목장')}
   else add('먹이가 부족해 이번에는 망아지를 얻지 못했다.','목장');
   unbridle(m);delete b.pair
  }
 }
 if(b.marks.length&&b.marks[0].end<=v.t)b.marks=b.marks.filter(o=>o.end>v.t)
}
function returnCharger(z){
 if(!z.charger)return;
 const v=V(z.a),h=z.charger;delete z.charger;
 if(z.resolved&&(z.held||z.id%3===0)){
  h.heal=v.t+48;ranch(v).sick.push(h);atVillage(v.i,()=>add('전장에서 다친 군마가 치료를 받는다.','목장'))
 }else stableHorse(v,h)
}
function youngReady(v){return v.stud?.young.find(h=>v.t-h.birth>=96)}
function wildPoint(d){return westPaddock(d)?[150,640]:[190,577]}
function herdPoint(d,i,t){
 return offset(d.hunt,(i-1)*43+Math.sin(t*.32+i)*8,i%2*30)
}
function stalkPoint(d,slot){
 return offset(d.hunt,[-50,50,-40,40,-50,50][slot]??-50,Math.floor(slot/2)*20)
}
// A returning hunter keeps the catch. Only outbound or displaced workers
// approach the new clearing, without rerolling a shot already taken.
function retargetWildlife(d,p){
 const a=p.outwork;
 if(!a||p.mission||p.rescue||p.station||p.phase>1||!['hunt','catch','train'].includes(a.kind))return false;
 const site=a.kind==='hunt'?stalkPoint(d,a.slot):a.kind==='catch'?wildPoint(d):pasture(d);
 if(p.aim&&dist(p.aim,paths(d).snap(site))<1)return false;
 p.phase=0;walkTo(p,site);return true
}
function horseOpening(v){
 if(!v.stud||v.raid||v.raidAt-v.t<10||v.hunger||num(14)||v.food<pop()||curfew(v.t))return false;
 return youngReady(v)||v.i===2&&stock(v,2)<12&&v.t>=(v.stud.next??0)
}
function outdoors(v,p,j,pt){
 let kind=['sow','timber','stone','hunt'][j];
 if(j===0&&season()===2)kind='wheat';
 const young=j===14&&youngReady(v);
 if(j===14)kind=young?'train':v.i===2?'catch':v.i===4?'salt':'';
 if(!kind)return pt;
 const a=p.outwork={job:j,kind};
 if(kind==='train'){a.foal=young.id;return pasture(estate())}
 if(kind==='catch'){ranch(v).next=v.t+32;return wildPoint(estate())}
 if(kind==='hunt'){
  const taken=v.people.map(q=>q.outwork?.slot);
  a.slot=[0,1,2,3,4,5].find(n=>!taken.includes(n))??0;
  return stalkPoint(estate(),a.slot)
 }
 if(v.stud&&['sow','timber','stone'].includes(kind)){
  const role=kind==='sow'?'field':'load';
  const h=freeHerd(v)[0];
  if(h&&!v.stud.adults.some(o=>o.role===role)&&!v.hunger){
   h.hand=p.id;h.job=j;h.role=role
  }
 }
 return pt
}
function startOutside(p){
 if(p.outwork?.kind==="mason")return atMasonry(p);
 const a=p.outwork;if(!a||a.job!==p.job)return;
 a.at=s.t;a.dir=p.dir||1;
 if(a.kind==='hunt'){
  a.dir=a.slot%2?-1:1;
  if(a.hit==null){a.hit=random()<(season()===3?.60:.75);if(!a.hit)ranch(s).miss++}
 }
 if(a.kind==='catch'&&a.hit==null)a.hit=++ranch(s).casts%5!==0;
 const time={catch:3.7,train:5.6,hunt:3.8,sow:2.85,timber:3.3,stone:3.05,salt:3.1,wheat:3.1}[a.kind];
 p.until=a.at+time;a.span=time
}
function outsideReturn(p){
 if(p.outwork?.kind==="mason"){masonDone(p);return true}
 const a=p.outwork;if(!a||a.job!==p.job)return false;
 const k=a.kind,b=ranch(s),d=estate();
 if(k==='train'){complete(p);return true}
 if(k==='catch'&&!a.hit){add(p.name+'의 올가미를 피해 야생마가 달아났다.','목장');assign(p);return true}
 if(k==='hunt'&&!a.hit){assign(p);return true}
 if(k==='sow'&&season()>=2||k==='wheat'&&season()!==2){assign(p);return true}
 if(['timber','stone','sow','wheat'].includes(k)){
  b.marks.push({x:p.x,y:p.y,d:a.dir,k,end:s.t+17});if(b.marks.length>26)b.marks.shift()
 }
 a.back=s.t;p.phase=2;
 walkTo(p,k==='salt'?offset(saltYard(d),-18,15):k==='catch'?offset(pasture(d),-29,24):offset(s.b.barn?d.barn:d.square,(p.id%5-2)*14,21));
 return true
}
function unload(p){
 const a=p.outwork;
 if(!a||a.job!==p.job)return false;
 p.phase=3;a.unload=s.t;p.until=s.t+(a.kind==='salt'?2.45:a.kind==='catch'?5.6:a.kind==='hunt'?1.85:.85);return true
}
function finishOutside(p){
 const a=p.outwork,b=ranch(s),h=mountFor(s,p);
 if(!a||a.job!==p.job)return false;
 const k=a.kind;
 if(k==='train'||k==='catch'){
  const f=k==='train'?b.young.find(o=>o.id===a.foal):newPony(s);
  if(f&& (k==='train'||a.hit&&a.unload!=null)){
   if(k==='train')b.young.splice(b.young.indexOf(f),1);
   stableHorse(s,f);b.trained++;add(p.name+' · '+(k==='train'?'자란 망아지':'야생마')+' 조련을 마쳤다.','목장')
  }
  return true
 }
 if(k==='hunt'){
  if(a.hit){
   s.food+=know(0)?5:4;s.hides=Math.min(60,s.hides+1);b.game++;
   if(!s.firstHunt){s.firstHunt=true;add(p.name+' · 첫 사냥에서 고기와 가죽을 가져왔다.','사냥')}
  }
  return true
 }
 if(k==='sow'&&h&&season()<2){s.crops+=2;b.plough++}
 if(h&&h.role==='load'){if(k==='timber')s.wood++;else s.stone++;b.freight++}
 if(k!=='sow'){b.runs++;b.lastDrop={k,at:s.t}}
 return k==='sow'&&season()>=2||k==='wheat'&&season()!==2
}
