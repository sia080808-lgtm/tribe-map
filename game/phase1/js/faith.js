// Residents own their faith, the church owns political influence, the player
// has one purse for the entire world. Never roll simulation dice in a menu.
const gifts45={
 guard:['수호','전투나 치료 중 죽을 위기를 한 번 넘깁니다. 부상은 남습니다.'],
 heal:['치유','기력을 즉시 35 회복하고 가호 동안 상처의 감염·사망·후유증 위험을 낮춥니다.'],
 study:['깨우침','직업과 훈련에서 얻는 숙련도가 60% 늘어납니다.']
};
const sectNames45=['빈 그릇의 형제회','들녘의 증인들','재의 순례단','새벽의 벗들','강 건너의 등불','낮은 제단','돌문 공동체'];
const policies45={
 bread:['구휼','신성 2 · 주민 한 명당 밀 1을 보태고 불만을 20 낮춥니다.'],
 reform:['교회 개혁','신성 2 · 교세 8을 내려놓고 교회 신뢰를 15 높입니다.'],
 peace:['관용','신성 1 · 지하 모임을 풀고 평온을 9 높입니다. 개종을 강요하지 않습니다.'],
 ban:['집회 금지','신성 1 · 한 계절 공개 전파를 막지만 신도들이 숨고 평온이 8 떨어집니다.']
};
const period45=()=>Math.floor(clock()/24);
const day45=()=>Math.floor(clock()/dayLength);
const creedName45=id=>st.faiths?.[id]?.n||'옛 교파';
const living45=uid=>{
 if(!uid)return null;
 for(const v of world.v){const p=kin(v,uid);if(p)return {v,p}}
 return null
};
const blessed45=(p,k,t)=>p?.soul?.gift?.k===k&&p.soul.gift.end>t;
const activeGift45=(p,t)=>p?.soul?.gift?.end>t?p.soul.gift:null;
const repeat45=(obj,cost)=>obj.day===day45()?cost*2:cost;
const believers45=v=>v.people.filter(p=>p.soul?.sect);
const mean45=(v,key)=>Math.round(v.people.reduce((n,p)=>n+(p.soul?.[key]??50),0)/Math.max(1,count(v)));
function initSoul45(p){
 if(p.soul)return p.soul;
 const roll=traitRoll('soul/'+p.uid);
 p.soul={belief:40+Math.floor(roll()*37),trust:35+Math.floor(roll()*42),sect:null,day:-1,favors:0,seen:0};soul49(p.soul);return p.soul
}
function beginFaith45(){
 const fresh=!world.grace;
 world.grace??={pool:4,earned:0,season:period45(),seq:0,spent:0,points49:0,history:[],pinned:[],miracle:-1};
 for(const v of world.v){
  v.worship??={requests:[],pressure:0,strikes:0,lastHelp:-9,neglect:0,day:-1,policyAt:-1,offered:-1,rites:0,credit:0,policy:'',reason:'평온',voice:0};
  for(const p of v.people)initSoul45(p);
  if(v.pray&&!v.pray.uid){
   const same=v.people.filter(p=>p.name===v.pray.voice);
   if(same.length===1)v.pray.uid=same[0].uid
  }
  if(fresh){
   const pr=st.prov[v.i];
   if(pr.creed&&st.faiths[pr.creed])join45(v,pr.creed,Math.max(1,Math.round(pr.creedShare*count(v))),false);
   if(!ruins.has(v))petition45(v,true)
  }
 }
 begin46();begin47();begin49()
}
function record45(v,kind,line,p=null,delta=0){
 const g=world.grace;
 g.history.unshift({t:clock(),i:v.i,kind,line,uid:p?.uid,delta});
 g.history.length=Math.min(90,g.history.length);
 if(kind!=='예배')atVillage(v.i,()=>add(line,kind))
}
function shift45(p,b,t=0){
 const a=p.soul;a.belief=score100(a.belief+b);a.trust=score100(a.trust+t)
}
function earn45(v,amount,kind,line,p=null){
 const g=world.grace,n=Math.max(0,Math.min(12-g.pool,6-g.earned,amount));
 if(n){g.pool+=n;g.earned+=n;v.worship.credit+=n;record45(v,kind,line,p,n)}
 return n
}
function worship45(v,p){
 if(!world.grace||!p.soul||p.soul.sect||v.parish.service<0||v.t>=v.ritual)return;
 account49(v,p)
}
const offerBlock45=v=>tableBlock49(v,false);
const offer45=v=>thanksgiving49(v);
function spend45(cost){
 const g=world.grace;
 if(g.pool<cost||cost<=0)return false;
 g.pool-=cost;g.spent+=cost;return true
}
function kin45(p,q){
 return p.uid!==q.uid&&(p.spouse===q.uid||p.parents.includes(q.uid)||q.parents.includes(p.uid))
}
function petition45(v,first=false){
 const d=v.worship;
 if(!d||d.requests.length>=2||ruins.has(v))return;
 const list=v.people.filter(p=>!activeGift45(p,v.t)&&!d.requests.some(r=>r.target===p.uid)&&!p.soul.sect);
 if(!list.length)return;
 const rank=p=>p.rescue==='부상'?9:p.mission==='army'||p.call?8:healthScore(v,p)<85?7:p.mission==='cart'?5:p.ability.energy<35?4:p.child>v.t?3:1;
 const off=(v.i*3+Math.floor(v.t/8))%list.length;
 const target=list.slice(off).concat(list.slice(0,off)).sort((a,b)=>rank(b)-rank(a))[0];
 const relative=v.people.find(p=>kin45(target,p)&&p.child<=v.t&&!p.soul.sect&&!p.mission);
 const voice=(target.child>v.t||target.mission||target.rescue||first)&&relative||target;
 const k=target.rescue==='부상'||healthScore(v,target)<85||target.ability.energy<35?'heal':target.mission||target.call||v.raid||v.risk?'guard':'study';
 const reason=target.mission==='cart'?'교역길':target.mission==='army'||target.call?'출정':target.rescue==='부상'?'부상':target.child>v.t?'성장':k==='heal'?'쇠약':k==='guard'?'위험':'생업';
 const r={id:++world.grace.seq,at:v.t,end:v.t+36,by:voice.uid,target:target.uid,k,reason};
 d.requests.push(r);
 if(!first)noteLife(voice,(voice===target?'자신':target.name)+'을 위한 '+gifts45[k][0]+'의 기도를 올렸다.',v.t);
 return r
}
function requestFor45(uid){
 for(const v of world.v){const r=v.worship.requests.find(r=>r.target===uid);if(r)return {v,r}}
 return null
}
function requestCount45(v){return v.worship.requests.length+Number(!!v.pray)+Number(!!current47(v))}
function favorTown45(v){
 const d=v.worship;d.lastHelp=period45();d.voice++;
 d.recent=(d.recent||[]).filter(t=>t>=period45()-2).slice(-2);d.recent.push(period45());d.pressure=score100(d.pressure-6);d.neglect=0
}
function saint45(v,p){
 const a=p.soul;
 if(a.saint||a.sect||a.belief<82||a.favors<2||a.seen<2)return;
 a.saint=true;p.renown+=8;
 shrine46(v,p,false);
 story46(v,p,a.lastGift||'heal',p.name+'의 이웃들이 두 번의 은혜를 증언해 성인으로 추앙했다.');
 noteLife(p,'이웃들이 가호를 증언하여 성인으로 추앙받았다.',v.t);
 record45(v,'성인',p.name+' · 가호를 기억하는 이들이 성인으로 추앙했다.',p);
 minute(v.i,'성인',p.name+'의 예배 기여도가 두 배가 됐다.',-1,true)
}
function witness45(v,p,line,author=null){
 const family=v.people.filter(q=>kin45(p,q));
 const nearby=v.people.filter(q=>q!==p&&!family.includes(q)&&able(q)&&!q.mission&&!q.rescue&&!q.call&&able(p)&&!p.mission&&Math.hypot(p.x-q.x,p.y-q.y)<82).slice(0,2);
 const group=family.concat(nearby);
 for(const q of group){if(q.uid!==author)shift45(q,4);q.soul.witness49++;q.soul.lastWitness49=p.name+' · '+line;noteLife(q,p.name+' · '+line,v.t)}
 if(group.length)p.soul.seen++;
 for(const q of group)if(able(q)&&able(p)&&Math.hypot(p.x-q.x,p.y-q.y)<82&&!q.call&&!p.call)q.soul.aweUntil=v.t+5;
 saint45(v,p)
}
function gift45(uid,k,requestId=null,long=false){
 const t=living45(uid);if(!t||!Object.hasOwn(gifts45,k))return false;
 const {p,v}=t,a=p.soul,hit=requestFor45(uid),cost=repeat45(a,long?2:1);
 if(requestId!=null&&(!hit||hit.r.id!==requestId||hit.r.k!==k||hit.r.end<=clock()))return false;
 if(activeGift45(p,v.t)||!spend45(cost))return false;
 a.gift={k,start:v.t,end:v.t+dayLength*(long?2:1),long};a.day=day45();a.favors++;a.lastGift=k;a.lastAt=v.t;
 shift45(p,14);favorTown45(v);remember46(v,k,1,p);
 if(a.sect&&a.belief>=65){
  const name=creedName45(a.sect);
  noteLife(p,name+'에서 돌아왔다.',v.t);a.sect=null;syncCreed45(v);
  record45(v,'귀의',p.name+' · 가호를 받고 '+name+'에서 돌아왔다.',p)
 }
 if(k==='heal'){p.ability.energy=Math.min(100,p.ability.energy+35);p.headache=0}
 let text=(long?'이틀간 이어지는 ':'')+gifts45[k][0]+'의 가호를 받았다.';
 if(hit&&hit.r.k===k){
  const author=living45(hit.r.by)?.p;
  if(author&&author!==p){text=author.name+'의 기도로 '+text;shift45(author,8)}
  hit.v.worship.requests=hit.v.worship.requests.filter(r=>r!==hit.r)
 }
 noteLife(p,text,v.t);record45(v,'가호',p.name+' · '+text,p,-cost);
 witness45(v,p,text,hit?.r.k===k?hit.r.by:null);
 if(hit&&hit.r.k===k&&hit.r.by!==uid)story46(v,p,k,(living45(hit.r.by)?.p.name||'가족')+'의 기도로 '+p.name+'에게 '+gifts45[k][0]+'의 가호가 내렸다.');
 return true
}
function shelter45(v,p,t){
 if(!blessed45(p,'guard',t))return false;
 delete p.soul.gift;shift45(p,12);
 thank49(v,'수호의 기적');story46(v,p,'guard',p.name+'의 목숨을 한 번 지켜 준 수호의 기적.');
 const line='수호의 가호로 죽을 고비를 한 번 넘겼다.';
 noteLife(p,line,t);record45(v,'수호',p.name+' · '+line,p);witness45(v,p,line);
 return true
}
function villageGrant45(v,k){
 const cost=repeat45(v.worship,3);
 if(townBlock45(v)||!spend45(cost))return false;
 v.worship.day=day45();favorTown45(v);remember46(v,k,3,kin(v,v.pray.uid));
 story46(v,kin(v,v.pray.uid),k,v.pray.voice+'의 기도에 응답이 내렸다. '+favors[k]);
 for(const p of v.people)shift45(p,p.uid===v.pray.uid?12:5,1);
 const p=kin(v,v.pray.uid);
 if(p)noteLife(p,'마을을 위한 기도에 응답을 받았다. '+favors[k],v.t);
 record45(v,'마을',favors[k]+' · '+v.pray.voice+'의 기도',p,-cost);return true
}
function miracle45(){
 const g=world.grace;
 if(!world.v.some(v=>!ruins.has(v)&&count(v))||g.miracle===period45()||!spend45(6))return false;
 g.miracle=period45();let total=0,n=0;
 for(const v of world.v)if(!ruins.has(v)&&count(v)){
  const grain=Math.max(0,Math.min(count(v),foodCapacity(v)-v.food));
  v.food+=grain;total+=grain;n++;if(grain)thank49(v,'나눔의 기적');calm(v,6);remember46(v,'food',1);
  for(const p of v.people)shift45(p,4);
  if(v.pray?.ask==='food'&&grain)v.pray=null;
  v.worship.pressure=score100(v.worship.pressure-12);
  atVillage(v.i,()=>add('나눔의 기적 · 밀 '+grain+'과 평온 6을 얻었다.','기적'))
 }
 story46(V(chosen),null,'food','나눔의 기적으로 '+n+'개 영지가 밀 '+total+'을 받았다.');
 record45(V(chosen),'기적',n+'개 영지에 밀 '+total+'을 나누었다.',null,-6);return true
}
function townBlock45(v){
 if(!v.pray||ruins.has(v))return '기도가 끝났습니다.';
 if(v.pray.ask==='food'&&v.food>=foodCapacity(v))return '곳간이 가득 찼습니다.';
 if(v.pray.ask==='shield'&&(v.wardUntil>v.t||v.bless==='shield'&&v.until>v.t))return '수비 가호가 남아 있습니다.';
 return ''
}
function churchEffect45(v){
 if(!v.worship||!count(v))return 0;
 return Math.round((mean45(v,'trust')-50)*.24-20*believers45(v).length/count(v)-v.worship.pressure*.08)
}
function join45(v,id,n,announce=true){
 const members=v.people.filter(p=>p.soul.sect===id);
 const pool=v.people.filter(p=>!p.soul.sect&&!p.soul.saint).sort((p,q)=>(p.child>v.t)-(q.child>v.t)||p.soul.trust+p.soul.belief-q.soul.trust-q.soul.belief);
 const added=pool.slice(0,Math.max(0,n-members.length));
 for(const p of added){
  p.soul.sect=id;shift45(p,-12,-6);
  noteLife(p,creedName45(id)+'에 들어갔다.',v.t)
 }
 if(announce&&added.length)record45(v,'이단',added[0].name+(added.length>1?' 외 '+(added.length-1)+'명':'')+' · '+creedName45(id)+'에 합류했다.',added[0]);
 return added[0]
}
// Each province reports the largest congregation to the political simulation.
// Smaller groups stay on the individual records even when residents migrate.
function syncCreed45(v){
 const pr=st.prov[v.i],groups={};
 for(const p of believers45(v)){
  const id=p.soul.sect;
  if(!st.faiths[id]){p.soul.sect=null;continue}
  delete st.faiths[id].dead;groups[id]=(groups[id]||0)+1
 }
 const id=Object.keys(groups).sort((a,b)=>groups[b]-groups[a])[0]||null;
 pr.creed=id;pr.creedShare=id?groups[id]/count(v):0;
 v.worship.report=[id,pr.creedShare]
}
const barred45=v=>v.worship.banUntil>clock();
function importCreed45(v){
 const pr=st.prov[v.i],id=pr.creed,[old,share]=v.worship.report||[null,0];
 if(id===old&&pr.creedShare===share)return;
 if(id&&st.faiths[id]&&!barred45(v))join45(v,id,Math.max(1,Math.round(pr.creedShare*count(v))));
 if(old&&(!id||old===id&&pr.creedShare<share)){
  const group=believers45(v).filter(p=>p.soul.sect===old).sort((a,b)=>a.soul.trust-b.soul.trust);
  for(const p of group.slice(id?Math.round(pr.creedShare*count(v)):0)){
   p.soul.sect=null;noteLife(p,creedName45(old)+'에서 떠났다.',v.t)
  }
 }
}
const policyCost45=k=>k==='bread'||k==='reform'?2:1;
function policyBlock45(v,k){
 if(ruins.has(v)||!count(v))return '주민이 없습니다.';
 if(v.worship.policyAt===period45())return '다음 계절에 다시 선택할 수 있습니다.';
 if(k==='ban'&&!believers45(v).length)return '금지할 집회가 없습니다.';
 if(k==='reform'&&v.parish.power<8)return '교세 8이 필요합니다.';
 if(k==='bread'&&v.food>=foodCapacity(v))return '곳간이 가득 찼습니다.';
 return ''
}
function policy45(v,k){
 const d=v.worship,cost=policyCost45(k);
 if(!Object.hasOwn(policies45,k)||policyBlock45(v,k)||!spend45(cost))return false;
 d.policyAt=period45();d.policy=k;
 const before=believers45(v).length;
 if(k==='ban'){d.banUntil=clock()+24;calm(v,-8);if(groupBacklash49(v))scandal49(v,5,8,'집회 금지에 반발이 일었다')}
 if(k==='peace'){d.banUntil=0;calm(v,9)}
 if(k==='reform')v.parish.power-=8;
 if(k==='bread'||k==='peace')remember46(v,k==='bread'?'food':'peace',1);
 if(k==='bread')v.food+=Math.min(count(v),foodCapacity(v)-v.food);
 d.pressure=score100(d.pressure+({bread:-20,reform:-14,peace:-10,ban:9})[k]);
 for(const p of v.people){
  const a=p.soul;
  shift45(p,{bread:6,reform:3,peace:2,ban:-2}[k],{bread:6,reform:15,peace:4,ban:-7}[k]);
  if(a.sect&&(k==='reform'||k==='bread')&&a.belief+a.trust>=89){
   noteLife(p,policies45[k][0]+'을 보고 '+creedName45(a.sect)+'에서 돌아왔다.',v.t);a.sect=null
  }
 }
 syncCreed45(v);
 record45(v,'교회',policies45[k][0]+' 시행'+(before>believers45(v).length?' · 신도 '+(before-believers45(v).length)+'명이 돌아왔다.':''),null,-cost);
 return true
}
function seasonFaith45(v){
 const d=v.worship,causes=[],g=world.grace;
 let n=-8;
 function addCause(label,amount){causes.push(label);n+=amount}
 if(v.hunger||v.food<count(v))addCause('굶주림',17);
 if(v.order<50||v.raid||v.rising)addCause('분쟁',13);
 if(activeLaw(v,'tax'))addCause('징세',6);
 if(d.neglect>=2)addCause('거듭된 침묵',7);
 if(mean45(v,'trust')<36)addCause('교회 불신',7);
 const own=d.lore.acts;
 const dispute=Math.max(...own)>=4&&world.roads.some(r=>{
  if(!involved(r,v.i)||blocked(r))return false;
  const neighbor=partner(r,v.i),other=V(neighbor).worship.lore.acts;
  return Math.max(...other)>=4&&highest46(own)!==highest46(other)&&world.grace.book.tales.some(e=>e.places.includes(v.i)&&e.places.includes(neighbor))
 });
 if(dispute&&d.neglect>=2)addCause('교리 갈등',5);
 const favored=world.v.some(w=>w.i!==v.i&&!ruins.has(w)&&favored49(w));
 if(d.neglect>=2&&favored&&d.lastHelp<g.season-3)addCause('다른 영지 편애',10);
 const schism=divide49(split49(v));if(schism>=2)addCause('종교 갈등',schism+1);
 if(d.lastHelp===g.season-1||activeLaw(v,'bread'))n-=6;
 d.pressure=score100(d.pressure+n);season49(v,causes);d.reason=causes.join(' · ')||'평온';
 d.strikes=n>0?d.strikes+1:0;
 for(const p of v.people){
  if(n>0&&!d.ledger49.burden)shift45(p,-2,-2);
  else if(!causes.length&&p.soul.trust<60)shift45(p,0,1)
 }
 if(d.pressure<45||d.strikes<2||barred45(v)||count(v)<2)return;
 const live=Object.keys(st.faiths).filter(id=>!st.faiths[id].dead);
 let id=st.prov[v.i].creed||world.roads.filter(r=>involved(r,v.i)).map(r=>V(partner(r,v.i))).find(w=>!barred45(w)&&st.prov[w.i].creed)?.i;
 if(typeof id==='number')id=st.prov[id].creed;
 if(id&&dispute&&!st.prov[v.i].creed&&st.faiths[id]?.vow!==highest46(own)&&live.length<2)id=null;
 if(!id&&live.length>=2)return;
 const found=!id;
 if(found){
  id='f'+st.nextFaith++;
  st.faiths[id]={n:sectNames45[v.i],at:v.i,t:st.t}
 }
 const p=join45(v,id,believers45(v).filter(q=>q.soul.sect===id).length+1);
 if(found){
  if(!p){delete st.faiths[id];return}
  Object.assign(st.faiths[id],{who:p.name,uid:p.uid});
  minute(v.i,'이단',p.name+'의 설교로 '+creedName45(id)+'이(가) 생겼다.',-1,true)
 }
}
function faithTick45(){
 const g=world.grace,t=clock(),seasonChange=g.season!==period45();
 if(seasonChange){
  g.season=period45();g.earned=0;
  if(!g.pool)earn45(V(0),1,'은총','새 계절을 맞아 신성 한 점이 돌아왔다.')
 }
 for(const v of world.v){
  const d=v.worship;
  if(ruins.has(v)||!count(v)){d.requests=[];v.pray=null;if(!count(v)&&st.prov[v.i].creed)syncCreed45(v);continue}
  if(v.pray?.uid&&(!kin(v,v.pray.uid)||kin(v,v.pray.uid).soul.sect))v.pray=null;
  for(const p of v.people)if(p.soul.gift?.end<=t)delete p.soul.gift;
  d.requests=d.requests.filter(r=>{
   const p=kin(v,r.by);
   if(!p||!kin(v,r.target)||p.soul.sect||kin(v,r.target).soul.sect)return false;
   if(t<r.end)return true;
   d.neglect=Math.min(5,d.neglect+1);
   if(d.neglect>=2){shift45(p,-3);noteLife(p,'기도가 거듭 응답받지 못했다. 신앙 −3',v.t)}
   return false
  });
  if(t%8===0){importCreed45(v);syncCreed45(v)}
  if(seasonChange){seasonFaith45(v);syncCreed45(v)}
  if(t>=18&&(t+v.i*3)%24===0)petition45(v)
 }
 for(const w of world.v)inquestTick47(w,seasonChange);
 traditionsTick46(seasonChange);
 if(seasonChange)g.pinned=g.pinned.filter(uid=>living45(uid))
}
