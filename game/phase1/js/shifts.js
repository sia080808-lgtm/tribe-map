// Only the village clock can assign work or finish a batch. An open room
// reads the same resident and work start time as a village off screen.
const trades={
 forge:{job:16,title:'대장장이',cycle:9,unit:'자루',item:'칼'},
 mill:{job:17,title:'방앗간지기',cycle:6,unit:'포대',item:'밀가루'},
 book:{job:6,title:'서기',cycle:5,unit:'장',item:'기록'},
 barn:{job:18,title:'곳간지기',cycle:6,unit:'포대',item:'옮긴 곡식'},
 market:{job:19,title:'상인',cycle:5,unit:'꾸러미',item:'포장한 상품'},
 tower:{job:20,title:'파수꾼',cycle:7,unit:'회',item:'주변 살피기'}
};
const shops=Object.keys(trades),workKeys=Object.fromEntries(shops.map(k=>[trades[k].job,k]));
function postOf(p){return !p.mission&&!p.rescue&&!p.station&&workKeys[p.job]}
function atPost(p){return p.phase===1&&postOf(p)}
function staffOf(v,k){return kin(v,v.shifts?.[k]?.uid)}
function watchPost(d){
 let pos=d.tower;
 let distance=Infinity;
 for(const run of d.walls)for(const pt of [run[0],run.at(-1)]){
  const a=dist(pt,d.tower);
  if(a<distance){distance=a;pos=pt}
 }
 return pos
}
function shopSite(v,k){
 const d=estates[v.i];
 return k==='tower'&&v.b.wall?watchPost(d):d.sites[k]
}
function canWork(v,k){return working(v,k)&&!ruins.has(v)&&!sealed(v)&&!v.raid&&v.raidAt-v.t>=6}
function assignShifts(h){
 if(h>13||sealed(s)||s.raid||ruins.has(s)||s.raidAt-s.t<6)return;
 const sites=shops.filter(k=>working(s,k));
 if(!sites.length)return;
 const day=Math.floor(s.t/dayLength),map=s.shifts??={};
 // Leave enough people to feed the village even after a famine.
 const scarce=s.hunger||s.food<pop()*1.35;
 const quota=Math.max(0,Math.min(pop()-7,Math.floor(pop()*(scarce ? .12 : .29))));
 // When labour is scarce, rotate the available staff across sites.
 if(sites.length>quota)sites.push(...sites.splice(0,day%sites.length));
 let staffed=0;
 for(const k of sites){
  const current=s.people.find(p=>postOf(p)===k);
  if(current){
   staffed++;
   if(map[k]?.uid!==current.uid)map[k]={uid:current.uid,day,count:0};
   continue
  }
  if(staffed>=quota||s.people.filter(p=>postOf(p)).length>=quota)continue;
  const door=offset(shopSite(s,k),0,k==='mill'?36:24);
  const score=p=>-aptitude(p,jobCraft[trades[k].job],s.t)*2.2+(limitedWork(p)?-3000:0)+(map[k]?.uid===p.uid?-2000:0)+(p.job===9?-300:0)+(p.job===4?500:0)+dist([p.x,p.y],door);
  const p=s.people.filter(p=>p.uid!==s.ale?.owner&&(!limitedWork(p)||k==='market'||k==='book')&&!(p.sleepIn>s.t)&&!postOf(p)&&!p.rescue&&!p.mission&&!p.station&&ageOf(p)>=18&&p.child<=s.t&&
   ![7,8,10,15,3,0,14].includes(p.job)&&p.phase<2&&!(p.outwork&&p.phase===1)).sort((a,b)=>score(a)-score(b))[0];
  if(!p)continue;
  map[k]={uid:p.uid,day,count:0};
  cancelTask(s,p);p.job=trades[k].job;p.phase=0;p.task='';delete p.benchAt;
  walkTo(p,door);staffed++
 }
}
function clockIn(p){
 const k=postOf(p),map=s.shifts??={};
 if(map[k]?.uid!==p.uid)map[k]={uid:p.uid,day:Math.floor(s.t/dayLength),count:0};
 p.benchAt=s.t;
 p.until=s.t+trades[k].cycle*(limitedWork(p)?1.45:1)
}
function shiftTick(p,h){
 const k=postOf(p);
 if(!k)return false;
 if(!canWork(s,k)){
  assign(p);return true
 }
 if(h>=21){
  // A worker leaves through the same door they entered. Night patrol
  // remains with the gate guard, not the person finishing this shift.
  p.job=15;p.phase=0;p.task='';walkTo(p,doorOf(s,p));return true
 }
 if(p.phase!==1)return false;
 if(p.benchAt==null||s.shifts?.[k]?.uid!==p.uid)clockIn(p);
 if(p.until<=s.t){
  if(!['mill','barn'].includes(k)||s.stud?.grain>0)trainCraft(p,jobCraft[p.job],2,s.t);
  if(s.wards54&&(!['barn','mill'].includes(k)||unmilled(s)>0)){
   const runs=s.wards54.batches;runs[k]=(runs[k]||0)+1
  }
  s.shifts[k].count++;p.work++;p.shopDays=(p.shopDays||0)+1;
  // A page replaces the old generic scribe task. Other building bonuses
  // are still applied once at harvest, trade, storage or mobilisation.
  if(k==='mill'){
   // Milling changes the form of stored food, never its value a second time.
   const b=ranch(s),lot=Math.min(s.food,b.grain||0,3);
   if(lot){b.grain-=lot;b.flour=(b.flour||0)+lot}
  }
  if(k==='book'){learn(know(5)?2:1);p.notes=(p.notes||0)+1}
  p.until+=trades[k].cycle*(limitedWork(p)?1.45:1)
 }
 return true
}
