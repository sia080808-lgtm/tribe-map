// Residents keep their own address, relatives and history. A house number is
// never recomputed from the population. Kinship keys survive a change of town.
const capacities={h1:4,h2:4,h3:4,h4:2,h5:6,h6:4,h7:8,h8:4,h9:4,h10:4,h11:4,h12:4,hall:8};
const homeName=k=>k==='hall'?'성 안 숙소':({2:'오두막',4:'민가',6:'큰 민가',8:'상인 저택'})[capacities[k]]+' '+k.slice(1)+'호';
const homeKeys=v=>Object.keys(v.b).filter(k=>/^h([1-9]|1[0-2])$/.test(k)&&v.b[k]);
const occupants=(v,k)=>v.people.filter(p=>p.house===k);
// Lot dimensions and names never change. Only a completed loft or upper
// floor creates new places. A damaged house keeps its deed during relief.
const fittedBeds=(k,level)=>capacities[k]+[0,0,2,4][level];
const beds=(v,k)=>v.abandoned?.[k]?0:fittedBeds(k,dwelling(v,k).level);
const spareRooms=v=>homeKeys(v).reduce((n,k)=>n+Math.max(0,freeBeds(v,k)),0);
const freeBeds=(v,k)=>v.damage?.[k]?0:beds(v,k)-sleepersAt(v,k).length;
const housing=v=>homeKeys(v).reduce((n,k)=>n+beds(v,k),v.lodging?8:0);
const ageOf=(p,t=s.t)=>Math.max(0,Math.floor((t-p.birth)/96));
const traits=['다정함','용감함','사교적','꼼꼼함','야심가','느긋함'];
const kin=(v,uid)=>v.people.find(p=>p.uid===uid);
const villageYear=v=>firstYear+Math.floor(v.t/96);
function rollLife(v){
 v.lifeSeed=(Math.imul(v.lifeSeed,1664525)+1013904223)>>>0;
 return v.lifeSeed/4294967296
}
function noteLife(p,line,t=s.t){
 p.memories.unshift([firstYear+Math.floor(t/96),line]);p.memories.length=Math.min(8,p.memories.length)
}
function setAddress(v,p,key){
 p.house=key;
 if(p.job===15){
  const door=paths(estates[v.i]).snap(doorOf(v,p));
  if(returned(p)){[p.x,p.y]=door;p.aim=door;p.path=[]}
  else walkTo(p,door)
 }
}
function freeHome(v,size=1){
 return homeKeys(v).filter(k=>freeBeds(v,k)>=size).sort((a,b)=>freeBeds(v,b)-freeBeds(v,a))[0]||
  (v.lodging&&freeBeds(v,'hall')>=size?'hall':null)
}
function giveIdentity(v,p,age){
 const female=(p.id+v.i*7)%2===0;
 const n=()=>Math.floor(rollLife(v)*100);
 const birth=v.t-age*96;
 Object.assign(p,{uid:v.i+'-'+p.id,sex:female?'여':'남',birth,child:age<18?birth+18*96:0,
  lifespan:62+n()%24,trait:n()%6,charm:n(),taste:n()%7,coins:1+n()%8,renown:0,
  parents:[],ancestors:[],generation:1,spouse:null,friend:null,crush:null,rival:null,memories:[]});
 makeAbilities(v,p);initSoul45(p);
 if(!age){p.coins=0;p.born=v.t}
}
function initFamilies(v){
 if(v.families)return;
 v.families=1;v.lifeSeed=(v.seed^0x761aa77)>>>0;
 v.past=[];v.emptySince={};v.abandoned={};v.trends=[];v.styles={};v.lodging=false;
 v.births=0;v.weddings=0;v.deaths=0;
 const founding=v.t===0&&v.people.length===10;
 // Pre-family saves had four places on every lot. Honour all existing residents.
 if(housing(v)<v.people.length)v.lodging=true;
 const group=[1,1,1,1,2,2,2,3,3,3];
 const ages=[45,47,21,24,28,30,20,19,22,25];
 for(const [j,p] of v.people.entries()){
  giveIdentity(v,p,founding?ages[j]:p.child>v.t?15:20+Math.floor(rollLife(v)*31));
  setAddress(v,p,founding?'h'+group[j]:freeHome(v));
  noteLife(p,founding?'마을에 자리 잡았다.':'마을 장부에 이름을 올렸다.',v.t)
 }
 if(founding){
  for(const j of [0,4]){
   const a=v.people[j],b=v.people[j+1];
   a.spouse=b.uid;b.spouse=a.uid
  }
  for(const p of v.people.slice(2,4))inheritKin(p,v.people[0],v.people[1]);
 }
 seasonalStyle(v)
}
function inheritKin(p,a,b){
 p.parents=[a.uid,b.uid];
 if(a.ability&&b.ability)makeAbilities({t:p.born},p,[a,b]);
 p.ancestors=[...new Set([...p.parents,...a.parents,...b.parents,...a.ancestors.slice(0,6),...b.ancestors.slice(0,6)])];
 p.generation=Math.max(a.generation,b.generation)+1;
 if(rankOf(a)===2||rankOf(b)===2)p.noble=true;
 p.taste=p.id%2?a.taste:b.taste
}
function related(a,b){
 return a===b||a.ancestors.includes(b.uid)||b.ancestors.includes(a.uid)||a.ancestors.some(id=>b.ancestors.includes(id))
}
function receiveResident(v,p,infant,migrant){
 if(migrant){
  for(const k of ['uid','soul','ability','deeds','lessons','noble','sex','name','birth','child','lifespan','trait','charm','taste','coins','renown','parents','ancestors','generation','memories','debt','custom55','shopOrigin55','purchase55','tack55','stall','soldTool','fedUntil','idleDays','tab','barred','sleepIn','headache','wounds','practice','disability','convalescent'])
   if(migrant[k]!==undefined)p[k]=migrant[k];
  p.spouse=p.crush=p.rival=p.friend=null;v.past=v.past.filter(q=>q.uid!==p.uid)
 }else giveIdentity(v,p,infant?0:19+Math.floor(rollLife(v)*17));
 if(!migrant&&v.people.some(q=>q!==p&&q.name===p.name))p.name+=' '+['밀러','우드','스톤','힐','브룩','웨스트','포드'][v.i];
 const key=freeHome(v);
 if(!key)throw Error('Missing address '+v.i+'/'+p.id);
 setAddress(v,p,key);
 [p.x,p.y]=paths(estates[v.i]).snap(infant?doorOf(v,p):estates[v.i].exit);
 p.path=[];p.aim=[p.x,p.y];
 if(migrant?.soul?.saint&&v.worship?.lore)shrine46(v,p,false);
 if(!infant)noteLife(p,villages[v.i]+'에 정착했다.',v.t)
}
function leaveResident(v,p,reason){
 if(!p||p.mission)return;
 cancelTask(v,p);
 const spouse=kin(v,p.spouse);
 if(v.clinic)delete v.clinic.team[p.uid];
 const loss=reason==='별세'||reason==='전사';
 if(spouse){
  spouse.spouse=null;spouse.aloneUntil=v.t+96;
  noteLife(spouse,SIM.josa(p.name+(loss?'에게 마지막 인사를 했다.':'과(와) 헤어졌다.')),v.t);
  if(loss)spouse.coins+=Math.floor(p.coins/2)
 }
 const kids=v.people.filter(q=>q.parents.includes(p.uid));
 for(const q of kids){
  if(loss)q.coins+=Math.floor(p.coins/(spouse?2:1)/kids.length);
  noteLife(q,p.name+(loss?'의 유품을 물려받았다.':'의 빈자리가 남았다.'),v.t)
 }
 for(const q of v.people)for(const k of ['crush','friend','rival'])if(q[k]===p.uid)q[k]=null;
 const {uid,name,parents,sex,generation}=p;
 if(v.worship){
  v.worship.requests=v.worship.requests.filter(r=>r.by!==uid&&r.target!==uid);
  if(v.pray?.uid===uid)v.pray=null;
  if(p.soul.saint&&v.worship.lore){
   if(loss){shrine46(v,p,true);record45(v,'성지',p.name+'의 묘소가 순례지가 됐다.',p)}
   else v.worship.lore.saints=v.worship.lore.saints.filter(h=>h.uid!==uid)
  }
  if(loss&&p.soul.favors)record45(v,reason,name+' · 가호를 '+p.soul.favors+'번 받은 생애를 마쳤다.',p)
 }
 const entry={uid,name,parents,sex,generation,saint:p.soul?.saint,reason,age:ageOf(p,v.t),year:villageYear(v)};
 if(p.deeds&&(loss||reason==='재판관 인계')){
  entry.deeds=p.deeds;entry.renown=p.renown
 }
 v.past.unshift(entry);
 v.past=v.past.filter((x,i)=>i<64||v.people.some(q=>q.ancestors.includes(x.uid)||x.parents.includes(q.uid)));
 v.people.splice(v.people.indexOf(p),1);
 return p
}
function standing(p){
 return Math.round((p.ability?abilityAt(p,5,s.t):p.charm)*.19+Math.min(14,p.coins)+Math.min(30,p.renown)+Math.min(14,p.work/80)+[12,7,15,6,5,4][p.trait])
}
function beloved(v,sex){
 return v.people.filter(p=>p.sex===sex&&ageOf(p,v.t)>=18)
  .sort((a,b)=>standing(b)-standing(a))[0]
}
function storyBeat(v,kind,a,b,text,at){
 const entry={kind,at,t:v.t,a:a.uid,b:b?.uid,text:SIM.josa(text)};
 v.familyScene=entry;
 add(entry.text,'마을 이야기');
 noteLife(a,entry.text);if(b)noteLife(b,entry.text);
 if(kind==='wedding'||kind==='birth'||kind==='farewell'){
  world.news.unshift({t:v.t,text:entry.text,kind:'마을 이야기',a:v.i,major:true});
  world.news.length=Math.min(140,world.news.length);
 }
}
function coupleHome(v,a,b){
 if(v.damage?.[a.house]||v.damage?.[b.house])return null;
 if(a.house===b.house)return a.house;
 // A new couple can stay in either extended parental home with space
 // for their spouse and a baby. Keep one place free when possible.
 const shared=[a,b].find(p=>dwelling(v,p.house).level>=2&&freeBeds(v,p.house)>=2&&
  p.parents.some(id=>kin(v,id)?.house===p.house));
 if(shared)return shared.house;
 const vacant=homeKeys(v).find(k=>freeBeds(v,k)>=2&&!sleepersAt(v,k).length);
 if(vacant)return vacant;
 return [a.house,b.house].find(k=>freeBeds(v,k)>0)||freeHome(v,2)
}
function pairUp(v,a,b){
 const home=coupleHome(v,a,b);
 if(!home)return false;
 for(const [p,q] of [[a,b],[b,a]]){
  setAddress(v,p,home);p.spouse=q.uid;p.crush=p.rival=null;delete p.moveAfter;
  p.lastBirth=v.t-96;
 }
 for(const p of v.people)if(p.crush===a.uid||p.crush===b.uid){
  noteLife(p,'마음에 둔 사람이 다른 이와 결혼했다.');
  p.crush=null;p.rival=null;
  if((p.id+v.i)%3===0)p.moveAfter=v.t+48
 }
 for(const q of v.people)if([a.uid,b.uid].includes(q.rival))q.rival=null;
 v.weddings++;v.order=Math.min(100,v.order+2);
 storyBeat(v,'wedding',a,b,a.name+'과(와) '+b.name+'이(가) 결혼해 '+homeName(home)+'에 살게 됐다.','church');
 return true
}
function neighbours(v){
 const adults=v.people.filter(p=>ageOf(p,v.t)>=18&&!p.mission&&!p.rescue);
 const a=adults[Math.floor(rollLife(v)*adults.length)];
 if(a&&adults.length>1){
  const friends=adults.filter(p=>p!==a&&p.uid!==a.spouse);
  const b=friends.find(p=>p.job===a.job)||friends[Math.floor(rollLife(v)*friends.length)];
  if(b&&!a.friend&&!b.friend){
   a.friend=b.uid;b.friend=a.uid;
   if(a.coins>b.coins+3){a.coins--;b.coins++;a.renown+=2}
   noteLife(a,SIM.josa(b.name+'과(와) 가까워졌다.'));noteLife(b,SIM.josa(a.name+'과(와) 가까워졌다.'))
  }
 }
 if(v.raid)return;
 const singles=adults.filter(p=>!p.spouse&&v.t>=(p.aloneUntil||0));
 const eligible=(p,q)=>!q.moveAfter&&q.sex!==p.sex&&!related(p,q)&&Math.abs(ageOf(p,v.t)-ageOf(q,v.t))<=17;
 for(const p of singles){
  const q=singles.find(q=>q.uid===p.crush);
  if(q&&q.crush===p.uid&&eligible(p,q)&&v.t-Math.max(p.since,q.since)>=48&&v.order>=35&&v.food>=v.people.length){
   if(pairUp(v,p,q))return
  }
 }
 for(const p of singles){
  if(p.moveAfter||p.crush&&v.t-p.since<192)continue;
  const score=q=>standing(q)+(p.taste===q.taste?15:0)+(p.friend===q.uid?13:0)+(p.uid===q.crush?24:0);
  const q=singles.filter(q=>eligible(p,q)).sort((x,y)=>score(y)-score(x))[0];
  if(!q)continue;
  const r=singles.find(r=>r!==p&&r.crush===q.uid);
  p.crush=q.uid;p.since=v.t;p.rival=r?.uid||null;
  if(r){r.rival=p.uid;noteLife(r,SIM.josa(p.name+'과(와) 같은 사람에게 마음을 뒀다.'))}
  if(q.crush===p.uid){
   storyBeat(v,'walk',p,q,p.name+'과(와) '+q.name+'이(가) 산책을 나섰다.','square');
   return
  }
 }
 if(a&&a.friend&&v.order<55&&a.trait===0&&a.coins>1){
  a.coins--;v.order+=2;noteLife(a,'이웃에게 음식을 나눠 주었다.')
 }
}
// Look for a second generation sharing a full address. Never separate
// spouses or reassign dependent children while someone is away.
function branchFamily(v,who){
 if(v.relief||v.raid||v.alarm||v.occupation||v.rising||ruins.has(v))return;
 for(const p of v.people){
  if(who&&who!==p.uid||!dwellingKey(p.house)||ageOf(p,v.t)<18||!p.parents.some(id=>kin(v,id)?.house===p.house))continue;
  if(v.damage?.[p.house]||freeBeds(v,p.house)>0)continue;
  const mate=kin(v,p.spouse);
  if(!mate&&(ageOf(p,v.t)<23||p.coins<4||p.crush))continue;
  const group=[p];if(mate)group.push(mate);
  for(const q of v.people)if(ageOf(q,v.t)<18&&(q.parents.includes(p.uid)||mate&&q.parents.includes(mate.uid)))group.push(q);
  if(group.some(q=>q.mission||q.rescue||q.house!==p.house))continue;
  return group
 }
}
function moveBranch(v,key,group){
 if(!group||!working(v,key)||v.abandoned[key]||sleepersAt(v,key).length||beds(v,key)<group.length)return false;
 const old=group[0].house;
 for(const p of group){
  setAddress(v,p,key);
  noteLife(p,homeName(old)+'에서 '+homeName(key)+'로 분가했다.',v.t)
 }
 const text=group[0].name+' 가족 · '+group.length+'명이 '+homeName(key)+'로 분가했다.';
 add(text,'분가');v.branches=(v.branches||0)+1;
 return true
}
function settleBranch(v){
 if(!v.b.market)return;
 const group=branchFamily(v);
 if(!group)return;
 const empty=homeKeys(v).filter(k=>k!==v.build?.key&&freeBeds(v,k)>=group.length&&!sleepersAt(v,k).length);
 const key=empty.sort((a,b)=>beds(v,a)-beds(v,b))[0];
 if(key)moveBranch(v,key,group)
}
function cradle(v,extra=false){
 const moms=v.people.filter(p=>p.sex==='여'&&ageOf(p,v.t)>=18&&ageOf(p,v.t)<=43&&!p.mission&&!p.rescue&&p.spouse&&v.t-(p.lastBirth??-500)>=192);
 for(const mother of moms.sort((a,b)=>ageOf(a,v.t)-ageOf(b,v.t))){
  const father=kin(v,mother.spouse);
  if(!father||father.mission||father.rescue||father.house!==mother.house)continue;
  if(extra&&(dwelling(v,mother.house).level<2||freeBeds(v,mother.house)<2))continue;
  if(freeBeds(v,mother.house)<1){
   const family=[mother,father,...v.people.filter(p=>p.parents.includes(mother.uid)&&ageOf(p,v.t)<18)];
   const next=freeHome(v,family.length+1);
   if(!next)continue;
   for(const p of family)setAddress(v,p,next)
  }
  const child=person(true);inheritKin(child,mother,father);heritage46(v,child,mother,father);
  child.house=mother.house;[child.x,child.y]=paths(estate()).snap(doorOf(v,child));
  child.aim=[child.x,child.y];mother.lastBirth=father.lastBirth=v.t;
  v.births++;thank49(v,'아이의 탄생');
  storyBeat(v,'birth',mother,father,mother.name+'과(와) '+father.name+'의 집에 '+child.name+'이(가) 태어났다.',mother.house);
  noteLife(child,homeName(child.house)+'에서 태어났다.');
  return true
 }
 return false
}
function maintainHouses(v){
 for(const key of homeKeys(v)){
  if(v.build?.key===key||v.damage?.[key]||sleepersAt(v,key).length){delete v.emptySince[key];continue}
  v.emptySince[key]??=v.t;
  if(v.t-v.emptySince[key]>=96*5&&!v.abandoned[key]&&housing(v)-beds(v,key)>=count(v)+3){
   v.abandoned[key]=true;add(homeName(key)+'에 오래도록 사람이 없어 지붕이 내려앉았다.','건축')
  }
 }
 if(!v.relief&&v.b.tower&&!v.lodging&&count(v)>=16&&housing(v)<landLimit(v)){
  v.lodging=true;
  const staff=v.people.filter(p=>!p.spouse&&ageOf(p,v.t)>=18&&!p.mission&&!p.rescue).sort((a,b)=>b.renown-a.renown);
  for(const p of staff.slice(0,2)){setAddress(v,p,'hall');noteLife(p,'성 안 숙소로 옮겼다.')}
  add('망루 옆에 성 안 숙소를 열었다.','건축')
 }
}
function seasonsOfLife(v,f){
 if(f===0){
  for(const p of v.people){
   if(ageOf(p,v.t)===18){
    noteLife(p,'성인이 되어 일손을 보탰다.');add(p.name+' · 어른이 됐다.','성장')
   }
   if(ageOf(p,v.t)>=18){
    const jobsDone=Math.max(0,p.work-(p.lastWork||0)-(p.idleDays||0));
    const wages=Math.floor(jobsDone/7)+(p.trait===3?1:0)+Math.min(3,Math.floor((p.shopDays||0)/5));
    p.coins=limit(p.coins+wages-(p.fedUntil>v.t?0:Math.max(v.alarm?.price||1,v.hunger?5:1))-(v.occupation?2:0),0,80);
    p.idleDays=0;
    if(p.soldTool&&p.coins>=4&&!p.debt){p.coins-=2;v.gold+=2;delete p.soldTool;noteLife(p,'새 연장을 샀다.')}
    p.shopDays=0;
    p.lastWork=p.work;
    if(v.order>=65)p.renown=Math.min(35,p.renown+1)
   }
  }
 }
 // Old age is judged in spring. Other seasons only settle deaths that were
 // held over while the person was tied up (js/hardship.js: timeToRest).
 {
  for(const p of [...v.people]){
   if(!timeToRest(v,p,f))continue;
   leaveResident(v,p,'별세');v.deaths++;
   if(count(v)<6&&!freeHome(v)&&!v.lodging&&freeBeds(v,'hall')>0)v.lodging=true;
   if(freeHome(v)&&(count(v)<6||workingHands(v)<4)){
    const helper=person();add(helper.name+' · 빈 일자리를 찾아 이사 왔다.','이주')
   }
   storyBeat(v,'farewell',p,null,p.name+'이(가) '+ageOf(p,v.t)+'세로 세상을 떠났다.','church')
  }
  if(f===0)seasonalStyle(v)
 }
 if(ruins.has(v))return;
 refillVillage(v);
 settleBranch(v);
 maintainHouses(v);
 if(f===0)dwellingYear(v);
 if(f===2)villageVoice(v);
 if(f===1||f===3)neighbours(v);
 if(v.raid||count(v)>=capacity(v)||!freeHome(v))return;
 const fed=v.food>=count(v)*(v.t>=192?1.03:1.15)&&v.order>=38;
 const adults=v.people.filter(p=>ageOf(p,v.t)>=18).length;
 if(fed&&adults>=Math.max(6,count(v)*(v.t>=192?.62:.70))){
  if(f===0)cradle(v);
  // A second opportunity over summer. The same two-year spacing,
  // land limit, food check and parents' address still apply.
  else if(f===1&&!v.relief&&!v.alarm&&!v.hunger&&v.food>=count(v)*1.5)cradle(v,true)
 }
 // 일손이 다섯 아래면 넉넉하지 않은 해에도 새 이웃이 온다. 몸이 불편한 어른은 일손으로 세지 않는다.
 if(f===2&&(fed||workingHands(v)<5)){
  const newcomer=person();add(newcomer.name+' · 새 이웃이 이사 왔다.','인구')
 }
}
// Local cuts survive the fashion cycle. Imported accessories spread after trade.
const clothNames=['짧은 어깨 망토','두 줄 허리띠','자수 깃','접어 올린 소매'];
const jewelNames=['밀 이삭 핀','쇠 고리','편자 장식','참나무 잎 브로치','닻 펜던트','갈대 핀','성탑 버클'];
const bladeNames=['곧은 양날검','넓은 외날검','가느다란 장검','짧은 단검'];
const veils=['리넨 너울','땋은 머리','접은 머릿수건','둥근 머리망'];
const doublets=['매듭 망토','높은 옷깃','짧은 겉옷','끈을 맨 웃옷'];
function seasonalStyle(v){
 const years=Math.floor(v.t/96),era=Math.floor(years/15),wave=Math.floor(years/5);
 if(v.styles.wave===wave)return;
 const star=beloved(v,'여')||beloved(v,'남');
 const imported=v.source!=null&&wave%3===1?v.source:null;
 const style={wave,year:villageYear(v),cut:(wave+v.i)%4,blade:(era+v.i)%4,
   women:(wave+v.i*3)%4,men:(wave+v.i+era)%4,source:imported,
   jewel:imported??(wave%3===2&&star?star.taste:v.i)};
 v.styles=style;v.trends.unshift(style);v.trends.length=Math.min(8,v.trends.length)
}
function worn(v,p){
 const z=v.styles;
 return {...z,jewel:p.taste===v.i||p.coins>=4?z.jewel:p.taste,
   blade:(z.blade+(p.taste===v.i?1:0))%4}
}

// A delegation is local. The feudal engine still decides whether a revolt starts.
function villageVoice(v){
 const adults=v.people.filter(p=>!p.mission&&!p.rescue&&ageOf(p,v.t)>=18);
 const voice=adults.sort((a,b)=>standing(b)-standing(a))[0];
 if(!voice)return;
 if(v.order<39&&standing(voice)>=34&&v.t>=(v.petitionAfter||0)){
  v.petitionAfter=v.t+192;
  if(v.food>=count(v)*2){
   v.food-=count(v);v.order=Math.min(100,v.order+9);
   storyBeat(v,'petition',voice,null,voice.name+'의 부탁으로 곳간을 열어 곡식을 나눴다.','barn')
  }else{
   v.feud=Math.max(v.feud,v.t+13);
   if(v.council)v.council.anger[0]=Math.min(100,v.council.anger[0]+5);
   storyBeat(v,'petition',voice,null,voice.name+'이(가) 이웃들과 세금을 낮춰 달라고 나섰다.','hall')
  }
 }
 if(voice.renown>=24&&voice.uid!==v.elder&&(!kin(v,v.elder)||standing(voice)>standing(kin(v,v.elder))+7)){
  v.elder=voice.uid;noteLife(voice,'이웃의 추천으로 마을 대표가 됐다.');
  add(SIM.josa(voice.name+'이(가) 마을 대표가 됐다.'),'마을 이야기')
 }
}
// A rejected suitor may settle with a trading partner if it really has room.
// Called after all seven ticks to avoid giving a migrant two work shifts.
function settlementScore(v){
 const open=homeKeys(v).filter(k=>freeBeds(v,k)>0&&!sleepersAt(v,k).length).length;
 const room=Math.min(spareRooms(v),Math.max(0,capacity(v)-count(v)));
 return v.order+Math.min(room,8)*3+Math.min(open,3)*5
}
function moveOn(v){
 const p=v.people.find(p=>p.moveAfter&&p.moveAfter<=v.t&&!p.spouse&&!p.mission&&!p.rescue);
 if(!p||v.raid)return;
 delete p.moveAfter;
 if(count(v)<=8||v.people.some(q=>q.parents.includes(p.uid)&&ageOf(q,v.t)<18))return;
 const dest=world.roads.filter(r=>involved(r,v.i)&&!blocked(r)).map(r=>V(partner(r,v.i)))
  .filter(q=>!q.raid&&!sealed(q)&&!ruins.has(q)&&q.food>count(q)*1.6&&q.order>=50&&count(q)<capacity(q)&&freeHome(q))
  .sort((a,b)=>settlementScore(b)-settlementScore(a))[0];
 if(!dest)return;
 leaveResident(v,p,'이주');atVillage(dest.i,()=>person(false,p));
 broadcast(SIM.josa(p.name+'이(가) 지난 사랑을 잊으려 '+villages[dest.i]+'(으)로 이사했다.'),'이주',v.i,dest.i)
}
