// All scores have the same unit. Identity-based draws are independent of the
// economy and of the order in which villages and character sheets are visited.
const attributes=['근력','민첩','체질','지력','지혜','매력','통솔력','정신력'];
const crafts40=['농사','벌목','채석','건축','검술','궁술','기마술','지휘','의술','연구','기록','상술','외교','첩보','암살','대장일','제분','운반'];
const craftAxes=[[2,4],[0,2],[0,7],[0,3],[0,1],[1,7],[1,2],[6,4],[3,4],[3,7],[3,1],[5,4],[5,6],[3,1],[1,7],[0,1],[0,4],[0,2]];
const jobCraft=[0,1,2,5,3,11,10,-1,4,-1,-1,-1,1,4,17,-1,15,16,17,11,13];
const score100=n=>limit(Math.round(n),0,100);
const scoreBand=n=>n<20?'미숙':n<40?'기초':n<60?'보통':n<80?'우수':n<90?'탁월':'비범';
function traitRoll(uid){
 let n=world.abilitySeed>>>0;
 for(const ch of uid)n=Math.imul(n^ch.charCodeAt(0),16777619);
 return ()=>{n=(n+0x6d2b79f5)|0;let a=Math.imul(n^n>>>15,n|1);a^=a+Math.imul(a^a>>>7,a|61);return ((a^a>>>14)>>>0)/4294967296}
}
function makeAbilities(v,p,parents=[],legacy=false){
 const roll=traitRoll(p.uid),draw=()=>Math.round(50*(roll()+roll()));
 const genes=attributes.map((_,k)=>{
  const inherited=parents.length?parents.reduce((n,a)=>n+a.ability.genes[k],0)/parents.length:draw();
  const own=draw(),blend=(inherited*5+own*3)/8;
  // Rare exceptional aptitudes may appear in any household.
  return score100(roll()<.018?Math.max(blend,90+10*roll()):blend)
 });
 genes[5]=score100(genes[5]*.55+p.charm*.45);
 const age=ageOf(p,v.t);
 const a=p.ability={genes,nurture:50,xp:{},energy:100};
 // Do not invent past jobs, victories or titles in older saves.
 if(legacy){
  const d=p.deeds||{};
  for(const [k,n] of [[8,p.practice],[10,p.lessons],[7,d.wins],[13,d.orders],[9,d.works]]){
   if(n>0)a.xp[k]=Math.min(1000,n*8)
  }
 }
 if(age>=18&&!legacy&&p.work===0){
  const best=genes.indexOf(Math.max(...genes)),trade=[1,5,0,10,0,11,7,2][best];
  a.xp[trade]=Math.round(Math.min(55,age-14)*(1+roll()))
 }
 return a
}
function restoreAbilities(){
 world.abilitySeed??=world.seed;
 const people=new Map(world.v.flatMap(v=>v.people.map(p=>[p.uid,[v,p]])));
 const sorted=[...people.values()].sort((a,b)=>a[1].birth-b[1].birth);
 for(const [v,p] of sorted)if(!p.ability)makeAbilities(v,p,p.parents.map(k=>people.get(k)?.[1]).filter(q=>q?.ability),true)
}
function craftScore(p,k){
 const xp=p.ability?.xp[k]||0;
 return score100(100*(1-Math.exp(-xp/116)))
}
function abilityAt(p,k,t){
 const a=p.ability;if(!a)return 50;
 const age=ageOf(p,t),physical=k<3;
 const curve=age<18?.2+.8*age/18:1;
 const experience=k===4||k===6?limit((age-23)*.31,0,14):k===3?Math.min(8,(p.lessons||0)*1.4):0;
 const ageing=physical?Math.max(0,age-39)*(k===1?.7:.56):Math.max(0,age-72)*.34;
 const talent=a.genes[k]*.8+a.nurture*.2;
 let training=0;
 for(const j in a.xp)if(craftAxes[j]?.includes(k))training+=a.xp[j];
 return score100((talent+experience+Math.min(14,Math.sqrt(training)*.85)-ageing)*curve)
}
function abilitiesOf(p,t){return attributes.map((_,k)=>abilityAt(p,k,t))}
function healthScore(v,p){
 const injury=world.aid?.find(e=>!e.dead&&e.uid===p.uid)?.injury;
 return score100(100-(injury?25+22*injury.grade+(injury.infected?12:0):p.convalescent?18:0)-
  (p.disability?.leg?10:0)-(p.disability?.arm?10:0)-(p.disability?.weak?14:0)-(p.headache>v.t?12:0)-
  (p.fedUntil>v.t?0:Math.min(30,10*v.hunger)))
}
function aptitude(p,k,t){
 const a=p.ability;
 if(!a||!craftAxes[k])return 40;const [one,two]=craftAxes[k];
 return score100((abilityAt(p,one,t)*.36+abilityAt(p,two,t)*.24+craftScore(p,k)*.4)*(.8+.002*a.energy))
}
function trainCraft(p,k,amount,t){
 const a=p?.ability;if(!a||!craftAxes[k]||amount<=0)return;
 const before=craftScore(p,k),mind=abilityAt(p,3,t);
 if(blessed45(p,"study",t))amount*=1.6;
 a.xp[k]=Math.min(1000,Math.round(((a.xp[k]||0)+amount*(.75+mind/200))*100)/100);
 if(before<90&&craftScore(p,k)>=90)noteLife(p,crafts40[k]+' 솜씨로 이름을 날렸다.',t)
}
function developPeople(v){
 for(const p of v.people){
  const a=p.ability;if(!a)continue;
  const rest=returned(p)||p.job===9&&able(p),age=ageOf(p,v.t);
  const spent=p.mission||p.call?2:age<18?0:1;
  a.energy=limit(a.energy+(rest?4:-spent)+(blessed45(p,"heal",v.t)?2:0),0,100);
  if(v.t%24||age>=18)continue;
  const hardship=v.hunger||v.food<count(v)&&!(p.fedUntil>v.t);
  a.nurture=limit(a.nurture+(hardship?-3:working(v,'book')?1.5:.75),0,100);
  if(age<7)continue;
  const mentor=p.parents.map(id=>kin(v,id)).find(q=>q?.ability&&able(q)&&Object.keys(q.ability.xp).length);
  if(mentor){
   const best=Object.keys(mentor.ability.xp).sort((x,y)=>mentor.ability.xp[y]-mentor.ability.xp[x])[0];
   trainCraft(p,+best,hardship?.2:.65,v.t)
  }
 }
}
function finishPractice(v,p){
 const k=p.outwork?.kind;
 const craft=k==='train'||k==='catch'?6:jobCraft[p.job];
 if(craft>=0)trainCraft(p,craft,1.6,v.t)
}
function combatBonus(p,t){
 if(!p?.ability)return 0;
 const fitness=abilityAt(p,2,t)*.65+abilityAt(p,7,t)*.35;
 return Math.round((fitness-50)/24)
}
function serviceCraft(kind){
 return ({strike:14,scout:13,fund:12,envoy:12,contact:13,lookout:13,supply:17,assistant:3})[kind]??4
}
// The political engine already passes its five virtues to the successor.
// The projection stays the same when an heir takes the throne.
function courtScores(l,heir=false){
 const real=!heir&&l.resident42&&residentLord42(l);
 if(real)return abilitiesOf(real,clock());
 const a=heir?l.heir:l,v=a?.v;if(!v)return null;
 const {ji,sin,eom,yong}=v;
 return [yong*.6+eom*.4,(ji+yong)/2,(yong+sin)/2,ji,(ji+v.in)/2,(v.in+sin)/2,(eom+sin+yong)/3,yong].map((n,k)=>
  score100(n*10*Math.min(1,.2+.8*(a.age??25)/18)-(k<3?Math.max(0,(a.age??25)-39)*.56:0)))
}
