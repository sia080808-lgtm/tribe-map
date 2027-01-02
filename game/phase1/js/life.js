const seasons=['봄','여름','가을','겨울'], jobs=['농사','벌목','채석','사냥','건축','장사','기록','예배','경비','휴식','다툼','놀이','장작 패기','원정','특산물 생산','귀가','칼 만들기','밀 빻기','곡식 정리','장사','망루 경비'];
const techs=[[5,'강철 끌','사냥과 채석 수확이 1 늘어난다.'],[12,'물길 내기','농사 한 번당 씨앗을 1 더 심는다.'],[23,'수차','방앗간을 짓고 물길에 따라 수차나 풍차를 쓴다.'],[36,'석공술','돌 성벽을 쌓을 수 있다.'],[56,'숯가마','벌목과 경비대의 힘이 늘어난다.'],[88,'양피지 필사','서기가 더 빨리 기록한다.']];
const buildings={
 h1:['민가',605,427,0,0,0],h2:['민가',698,546,0,0,0],h3:['민가',871,572,0,0,0],
 h4:['민가',977,472,5,1,2],h5:['민가',583,551,7,1,3],h6:['민가',937,620,8,2,4],h7:['민가',679,323,10,3,5],h8:['민가',620,618,12,3,6],
 h9:['외성 민가',0,0,6,3,3],h10:['외성 민가',0,0,6,3,3],h11:['외성 민가',0,0,7,4,4],h12:['외성 민가',0,0,8,4,4],
 barn:['곳간',537,488,5,2,2],book:['기록관',865,311,7,4,4],market:['장터',1042,541,8,3,4],mill:['방앗간',402,444,10,4,7],fence:['나무 울타리',1093,445,12,3,5],wall:['성벽',1101,570,10,23,10],tower:['망루',1138,468,8,13,9],forge:['대장간',743,657,14,16,12]};
const limit=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1]);
let s;
// A field supports people, but it isn't a house. Keep physical sites separate.
const landLimits=new WeakMap();
const houseCount=v=>Object.keys(v.b).filter(k=>k[0]==='h'&&v.b[k]).length;
const landLimit=v=>landLimits.get(v)??Infinity;
const capacity=v=>Math.min(housing(v),landLimit(v));
const season=()=>Math.floor(s.t/24)%4,year=()=>Math.floor(s.t/96)+1,pop=()=>s.people.length,cap=()=>capacity(s),know=n=>s.lore>=techs[n][0],num=j=>s.people.filter(p=>p.job===j).length;
function random(){s.seed=(1664525*s.seed+1013904223)>>>0;return s.seed/4294967296}
function add(text,kind='생활'){s.log.unshift({text,kind,t:s.t});s.log.length=Math.min(180,s.log.length)}
function person(child=false,migrant=null){
 const base=estate().square;let id=s.id++,p={id,home:s.i,name:givenName(s.i,id),x:base[0]-36+random()*72,y:base[1]-24+random()*48,job:9,phase:0,until:s.t+.2,child:child?s.t+96:0,born:s.t,work:0,aim:base,path:[base],task:'',action:''};[p.x,p.y]=paths(estate()).snap([p.x,p.y]);s.people.push(p);if(s.families)receiveResident(s,p,child,migrant);return p
}
function start(seed,i,room){
 s={seed,i,stores:Array(8).fill(0),t:0,id:0,people:[],b:{h1:1,h2:1,h3:1},gold:16,food:48,wood:7,stone:2,order:81,lore:0,faith:0,crops:0,log:[],build:null,pray:null,bless:'',until:0,ritual:0,raid:null,feud:0,risk:0,miss:0,records:[],years:[],harvest:0,sold:0,hides:0,def:0,weather:'온화한 봄',factor:1,raidAt:250,history:[],hunger:0};
 landLimits.set(s,room);
 add('열 사람이 강가에 정착했다. 첫 겨울을 준비한다.','개척');
 const d=estate();
 const starts=[...d.fields.slice(0,2),...d.homes.slice(0,3),d.wood,d.shrine,d.square,d.hall,d.ore];
 for(const pos of starts){const p=person();[p.x,p.y]=paths(d).snap(offset(pos,0,20))}
 initFamilies(s);plan();for(let p of s.people)assign(p)
}
// Keep the current goal visible to trading partners. A lack of material
// must not keep a needed project out of the queue.
function chooseWorks56(v,home,split){
 const n=count(v),t=v.t,b=v.b,beds=housing(v),danger=v.risk||v.raid,poor=v.hunger||v.food<n;
 const full=n>=beds,scarce=full||split||n>=beds-1;
 const trade=(v.imported||0)+(v.exported||0),picks=[];
 function want(k,priority,when){
  if(k&&when&&(!b[k]||v.abandoned[k]))picks.push([k,priority])
 }
 // Defence, basic shelter and repairs stay possible during a crisis.
 want('fence',125,danger);
 want(home,120,full||split);
 if(v.raid||v.occupation||v.rising||v.gap||Object.keys(v.damage||{}).length)return picks[0]?.[0];
 const packed=v.food>=foodCapacity(v)*.85;
 if(t>=24)want('barn',packed?115:84,packed||poor||t>=Math.max(48,v.worksAfter56||0));
 if(t>=(v.worksAfter56||0)&&t>=24){
  want(home,scarce?105:52,true);
  // Trade and records can support recovery. Do not require a surplus
  // beyond the next ration to start them, or one poor year can lock a town out.
  if(!v.hunger&&b.barn){
   const port=v.i===4,route=trade>=12;
   want('book',v.i===5||v.parish?.power>=60?87:79,n>=11&&t>=(port?384:240));
   want('market',port||route?90:76,n>=12&&t>=(port?336:432));
  }
  want('mill',poor?100:66+(v.i===0?12:0),b.barn&&v.lore>=23&&t>=96*(poor?6:8));
  if(!poor&&t>=96){
   const border=v.raids||v.def||v.order<60;
   want('fence',border?75:60,t>=(border?3:6)*96);
   want('wall',border?74:59,b.fence&&v.lore>=36&&n>=14&&t>=(border?12:15)*96);
   want('tower',border?91:71,n>=16&&b.wall);
   want('forge',v.i===1||border?74:57,v.lore>=56&&n>=18&&t>=96*12);
  }
 }
 return picks.sort((a,b)=>b[1]-a[1])[0]?.[0]
}
function restWorks56(v){
 // Allow a village to replenish materials between non-urgent projects.
 const rich=v.food>=count(v)*2&&v.gold>=14&&v.order>=65;
 v.worksAfter56=v.t+(rich?16:v.hunger||v.gold<5?56:32)
}
function plan(){
 if(s.build||s.alarm||ruins.has(s))return;
 let n=pop(),b=s.b;
 const h=houseCount(s);
 const branch=b.market&&branchFamily(s),vacant=Object.keys(s.abandoned).find(k=>!branch||capacities[k]>=branch.length);
 const next='h'+(h+1),split=branch&&!homeKeys(s).some(k=>freeBeds(s,k)>=branch.length&&!sleepersAt(s,k).length)&&
  (vacant||h<estate().homes.length&&capacities[next]>=branch.length);
 const more=split||(n>=housing(s)-(h===3||!b.market?1:2)&&housing(s)<landLimit(s))||(fortLevel(s)>=4&&h<Math.min(12,8+Math.floor((n-21)/3))&&s.gold>10&&s.food>n);
 const house=more&&(vacant||h<estate().homes.length)?vacant||'h'+(h+1):null;
 const key=chooseWorks56(s,house,split);s.goal=key||'';
 const optional=s.t>=(s.worksAfter56||0)&&!s.hunger&&!s.risk&&!s.raid&&!s.occupation&&!s.rising&&s.food>=n;
 // Build up before spending the last inner plots. A failed offer must
 // not block a public build or a needed extension of the walls.
 if(optional&&key&&key===house&&more&&b.barn&&h>=6&&!vacant&&s.t>=(s.nextHouse||0)){
  improveHouse(s,true);if(s.build)return
 }
 if(optional&&(!key||key==='forge')&&planFort(s))return;
 if(!key)return optional&&improveHouse(s);
 // A good year can fund domestic work between civic projects. Housing
 // shortages and the opening of a public store still take precedence.
 if(optional&&key!=='book'&&key!=='market'&&(!more||h>=estate().homes.length)&&b.barn&&s.t>=144&&s.t>=(s.nextHouse||0)&&s.food>=n*1.3){
  improveHouse(s);if(s.build)return
 }
 let [name,,,w,r,g]=buildings[key],[x,y]=site(key);
 const [wood,stone,coins]=constructionNeed(s);
 if(s.wood<w+wood||s.stone<r+stone||s.gold<g+coins)return;
 recordBuild(s,key,'신축',[w,r,g]);
 s.wood-=w;s.stone-=r;s.gold-=g;s.build={key,x,y,timber:w,boards:0,done:0,need:key==='wall'?10:key==='fence'?6:key[0]==='h'?4:5};
 if(split&&dwellingKey(key))s.build.settler=branch[0].uid;
 if(dwellingKey(key))Object.assign(s.build,{steps:[0,1,2,3],bill:[w,r,g]});
 add(name+' 터에 자재를 모아 공사를 시작했다.','건축')
}
function walkTo(p,pt){
 const d=estates[p.home],nav=p.outwork?.cargo||p.outwork&&mountFor(V(p.home)||s,p)?.role==='load'?freightRoad(d):paths(d);
 p.aim=nav.snap(pt);p.path=nav.pathFrom([p.x,p.y],p.aim);
}
function around(pt,w,h){return offset(pt,(random()-.5)*w,(random()-.5)*h)}
function assign(p){
 if(p.rescue||p.mission)return;
 cancelTask(s,p);
 if(sealed(s)){startFlight(p,s.t);return}
 if(nightShift(p))return;
 const d=estate(),fields=d.fields;let j=9,i=p.id,pt=around(d.square,84,39),f=season(),b=s.b,n=pop(),risk=s.food<n*1.6;
 p.phase=0;p.task='';p.job=-1;
 if(p.child>s.t){j=11;pt=ageOf(p)<5?doorOf(s,p):around(d.square,127,52)}
 else if(limitedWork(p)){
  const siteKey=['book','market'].find(k=>dayTime(s.t)<20&&canWork(s,k)&&!s.people.some(q=>postOf(q)===k));
  if(siteKey){
   j=trades[siteKey].job;pt=offset(shopSite(s,siteKey),0,24);delete p.benchAt
  }else{
   j=9;pt=around(d.square,60,26)
  }
 }
 else if(canEnlist(s,p)&&s.raid&&num(8)<Math.min(8,Math.ceil(n*.35))){j=8;pt=front(d,-9-Math.floor(num(8)/3)*30,(num(8)%3-1)*26)}
 else if(canEnlist(s,p)&&s.council&&num(8)<s.council.guards&&!risk){j=8;pt=front(d,-25,num(8)*25-24)}
 else if(s.ritual>s.t&&!p.soul?.sect&&num(7)<Math.min(6,Math.floor(n*.45))){j=7;pt=offset(d.shrine,-53+num(7)*23,27+num(7)%2*18)}
 else if(s.feud>s.t&&num(10)<2){j=10;pt=offset(d.square,-18+num(10)*36,20)}
 else if((s.damage||s.gap)&&constructionNeed(s)[0]>s.wood&&!num(1)){j=1;pt=around(d.wood,93,49)}
 else if((s.damage||s.gap)&&constructionNeed(s)[1]>s.stone&&!num(2)){j=2;pt=around(d.ore,88,43)}
 else if(horseOpening(s)){j=14;pt=d.work.slice()}
 else if(p.trait===5&&wayOfLife(p)==='한량'&&!risk&&p.coins>0&&Math.floor(s.t/16)%4!==3){j=9;pt=around(d.square,68,34)}
 else if(f<2&&num(0)<Math.ceil(n*(risk?.42:.29))&&s.crops<Math.min(n*5,200)){j=0}
 else if(f===2&&s.crops>0&&num(0)<Math.ceil(n*.38)){j=0}
 else if(num(3)<(risk||f===3?Math.ceil(n*.28):Math.max(1,Math.floor(n*.12)))){j=3;pt=around(d.hunt,117,48)}
 else if(s.build?.yard&&masonryOpen(s)&&yardLot(s)>=0&&!curfew(s.t))return startMason(s,p,yardLot(s));
 else if(s.build?.steps&&houseOpen(s)&&!curfew(s.t)&&!houseHand(s))return startHouseHand(s,p);
 else if(s.build&&!s.build.steps&&s.build.key!=='wall'&&num(4)<Math.min(3,Math.ceil(n/6))){j=4;p.task=s.build.key;pt=[s.build.x+random()*60-30,s.build.y+15]}
 else if([1,4,5].includes(s.i)&&num(14)<1&&stock(s,s.i)<18){j=14;pt=s.i===4?offset(saltYard(d),0,30):d.work.slice()}
 else if(num(1)<Math.ceil(n*.13)&&(s.wood<35||s.wood<s.stone)){j=1;pt=around(d.wood,93,49)}
 else if(num(2)<Math.ceil(n*.11)&&s.stone<40){j=2;pt=around(d.ore,88,43)}
 else if(canEnlist(s,p)&&b.fence&&num(8)<1){j=8;pt=front(d,-30,random()*64-32)}
 else if(f===3&&num(12)<2){j=12;pt=offset(d.barn,random()*42-21,24)}
 else if(f<2&&s.crops<n*6){j=0}
 else if(risk&&num(3)<6){j=3;pt=around(d.hunt,117,48)}
 else{let z=s.damage?.[p.house]?doorOf(s,p):p.house==="hall"?d.hall:site(p.house);pt=offset(z,random()*60-30,14+random()*12)}
 if(j===0){let o=num(0),a=fields[(o+Math.floor(i/4))%4];for(let k=0;k<9;k++){pt=[a[0]+random()*80-40,a[1]+random()*45-10];if(s.people.every(q=>q.job!==0||dist(q.aim,pt)>30))break;a=fields[(o+k)%4]}}
 if(j===9&&dayTime(s.t)<18&&drawForHome(s,p))return;
 p.job=j;walkTo(p,outdoors(s,p,j,pt))
}
function complete(p){
 let j=p.job,b=s.b,f=season(),boost=s.until>s.t?s.bless:'';
 if(j===9)p.idleDays=(p.idleDays||0)+1;
 p.work++;
 finishPractice(s,p);
 if(finishOutside(p))j=-1;
 if(j===0){
 if(f<2)s.crops+=(s.t>=192?1:0)+(s.i===0?5:3)+Number(know(1))+(boost==='rain'?2:0);
 if(f===2){let w=Math.min(s.crops,s.t>=192?12:9);s.crops-=w;let amount=Math.ceil(w*s.factor*(working(s,'mill')?1.28:1));s.harvest+=amount;s.food+=amount;s.stud.grain=Math.min(working(s,"barn")?155:62,(s.stud.grain||0)+amount)}
 }
 if((s.i===3&&j===1)||(s.i===6&&j===2)||(s.i===1&&j===14))s.loads56=(s.loads56||0)+1;
 if(j===1)s.wood+=(s.t>=192?2:0)+(know(4)?4:3)+(s.i===3?2:0);
 if(j===2)s.stone+=(s.t>=192?1:0)+(know(0)?3:2)+(s.i===6?2:0);
 if(j===3&&s.t>=192&&s.food<pop()*2)s.food++;
 if(j===3&&s.hunger&&s.food<pop()*2)s.food+=s.i===3?2:1;
 if(j===3&&random()<(f===3?.6:.75)){s.food+=know(0)?5:4;s.hides=Math.min(60,s.hides+1);if(!s.firstHunt){s.firstHunt=true;add(p.name+' · 첫 사냥에서 고기와 가죽을 가져왔다.','사냥')}}
 if(j===4&&s.build&&!s.build.steps&&s.build.key!=='wall'&&p.task===s.build.key&&(!s.build.upgrade||peaceForWorks(s))){
 let z=s.build;
 if(z.timber>0){const cut=Math.ceil(z.timber/(z.need-z.done));z.timber-=cut;z.boards+=cut;s.stud.boards=(s.stud.boards||0)+cut}
 z.done++;
 if(z.done>=z.need&&dwellingKey(z.key))finishHouse(s,z);
 else if(z.done>=z.need){b[z.key]=1;restWorks56(s);openSite56(s,z.key);if(z.key==='market')rebuildFair55(s);delete s.abandoned[z.key];delete s.emptySince[z.key];s.build=null;s.order=Math.min(100,s.order+4);let title=buildings[z.key][0];add(title+' 완공 · '+effects[z.key],'건축')}
 }
 if(j===14&&s.i!==2)change(s,s.i,2);
 if(j===12)s.wood++;
 s.food=Math.min(s.food,foodCapacity(s));s.wood=Math.min(s.wood,70);s.stone=Math.min(s.stone,65);s.order=limit(s.order,0,100);
 assign(p)
}
const effects={barn:'곡식을 155까지 보관한다.',book:'서기가 경험을 글로 남긴다.',market:'상인이 이웃 마을에 가죽과 곡식을 판다.',mill:'가을 수확량이 늘어난다.',fence:'마을 입구에 경비가 선다.',wall:'돌벽이 침입을 막는다.',tower:'망루에서 적을 일찍 발견한다.',forge:'수비대가 철로 만든 무기를 든다.'};
function learn(n){
 let old=s.lore;s.lore+=n;
 for(let [v,name,info] of techs)if(old<v&&s.lore>=v){add(name+' 발견 · '+info,'기술');s.history.push([s.t,name])}
}
function rite(){
 const faithful=s.people.filter(p=>!p.soul?.sect);
 if(!faithful.length){s.pray=null;return}
 s.faith=Math.min(9,s.faith+1);
 let poor=s.food<pop()*1.6,ask=s.order<57||s.feud>s.t?'peace':poor?'food':s.raidAt-s.t<50||s.risk?'shield':season()===3?'food':'rain';
 const speaker=faithful[Math.floor(random()*faithful.length)],voice=speaker.name;
 s.pray={ask,voice,uid:speaker.uid,at:s.t};add(voice+'의 기도 · “'+prayers[ask]+'”','예배');
 // A petition can be made at night. The congregation travels in daylight.
 const h=dayTime(s.t);
 if(h>=14&&h<38){
  s.serviceAt=s.t+38-h;s.ritual=0
 }else gatherForService();
 s.order=Math.min(100,s.order+4)
}
function gatherForService(){
 delete s.serviceAt;
 if(sealed(s)||s.raid||ruins.has(s)){s.ritual=0;return}
 if(s.parish){s.parish.service=s.t;s.parish.visits=[];s.parish.attendance=0}
 const shrine=estate().shrine;
 s.ritual=s.t+Math.min(14,dayTime(s.t)<20?21-dayTime(s.t):14);
 for(let p of s.people.filter(p=>!p.mission&&!p.rescue&&p.child<=s.t&&p.job!==5&&p.job!==8).sort((a,b)=>dist([a.x,a.y],shrine)-dist([b.x,b.y],shrine)).slice(0,Math.min(5,Math.floor(pop()*.45))))assign(p);
}
const prayers={rain:'신이시여, 메마른 밭에 물을 보낼 수 있게 하소서.',peace:'이웃들이 다툼을 멈추고 화해하게 하소서.',food:'아이들이 이번 겨울을 무사히 나게 해 주소서.',shield:'적군의 창끝에서 저희를 지켜 주소서.'};
const favors={rain:'관개 수로 정비',peace:'마을 중재',food:'구휼 곡물 배급',shield:'경비대 증원'};
function answer(k){
 if(!s.pray||s.pray.ask!==k||!villageGrant45(s,k))return false;
 s.pray=null;if(k==="rain"){s.factor=Math.max(1,s.factor);s.weather="관개 수로 가동";s.crops+=pop()}
 if(k==='food')s.food=Math.min(foodCapacity(s),s.food+pop()*2);
 if(k==='peace'){s.order=Math.min(100,s.order+27);s.feud=0}
 if(k==='rain'){s.bless=k;s.until=s.t+48-s.t%96}if(k==='shield')s.wardUntil=s.t+115
 add('기도에 응답했다. '+favors[k],'응답');return true
}
function defense(raid=s.raid){
 const b=s.b,plan=raid?.plan;
 const walls=plan?.walls===0||s.gap?0:(b.fence?2:0)+(b.wall?5:0)+(b.tower?2:0)+masonryCover(s);
 const guards=s.people.filter(p=>p.job===8&&dist([p.x,p.y],estate().gate)<108).length;
 return Math.max(0,drillBonus(s)+(raid?.extra||0)+guards+walls+(plan?.def||0)+(working(s,'forge')?3:0)+(s.wardUntil>s.t||s.until>s.t&&s.bless==='shield'?9:0));
}
function foodCapacity(v){return Math.max(count(v)*3,working(v,'barn')?155:62)}
function rationCost(n,spring,salt){return Math.max(1,Math.ceil(n*(spring?1.45:1))-(salt?3:0))}
function turn(){
 let f=season(),n=pop(),b=s.b;s.gold+=Math.floor(n/5);if(b.wall&&f===0)s.gold=Math.max(0,s.gold-(s.t>=192?3+fortLevel(s):8));learn(1);
 if(stock(s,5)>0&&s.order<95){change(s,5,-1);s.order=Math.min(100,s.order+8)}
 let salt=stock(s,4)>0;if(salt)change(s,4,-1);
 if(working(s,'market')&&s.hides>=4){s.hides-=4;s.sold+=2;s.gold+=2}
 farmReserve(s,f);
 let cost=rationCost(n,f===0,salt),missing=settleRations(s,cost);
 if(f===1&&s.food>n*2)s.food-=Math.ceil((s.food-2*n)*.25);s.order+=missing?-19:2;
 if(missing){s.hunger++;add(sealed(s)?'포위로 식량 '+missing+'이 모자랐다. 평온이 떨어졌다.':'끼니가 모자라 사냥꾼을 더 보낸다.',sealed(s)?'식량 부족':'흉년');if(s.hunger>=2&&pop()>6&&s.people.some(q=>!q.mission&&!q.rescue)){let p=s.people.findLast(q=>!q.mission&&!q.rescue);leaveResident(s,p,"이주");add(p.name+' 주민이 먹을 것을 찾아 떠났다.','이주')}}
 else s.hunger=0;
 if(f===0){
 let lack=Math.max(0,Math.ceil(n/3)-s.wood);s.wood=Math.max(0,s.wood-Math.ceil(n/3));s.order-=lack*(s.t>=192?2:3);
 let text=(year()+firstYear-2)+'년 · 수확 '+s.harvest+' · 장터 수입 '+s.sold+' · 주민 '+n+'명';
 s.years.unshift(text);s.years.length=Math.min(36,s.years.length);s.harvest=0;s.sold=0;s.crops=0;
 add(sealed(s)?'새해가 왔지만 포위로 밭을 갈지 못한다.':'겨울을 났다. 다시 밭을 갈기 시작한다.','새해')
 }else if(f===1){add(sealed(s)?'피난이 이어져 여름 농사가 멈췄다.':'밭을 돌보며 사냥꾼이 겨울 가죽을 모은다.','여름')}
 else if(f===2){add(sealed(s)?'가을이 왔지만 추수를 나갈 수 없다.':'황금빛 이삭이 고개를 숙인다. 추수가 시작됐다.','가을')}
 else {if(n&&s.harvest>=n*3)thank49(s,'풍년');add('첫눈이 내렸다. 가을에 거둔 곡식은 '+s.harvest+'이다.','겨울');s.crops=0}
 horseTurn(s);recover(s,f);
 seasonsOfLife(s,f);resettle(s,f);civicSeason(s,f);cultureSeason(s);honourSeason(s);
 if((f===0||f===2)&&!ruins.has(s)&&n>cap())s.order-=6;
 if(courtSafe(s)&&!s.festival&&!s.inauguration&&!s.hunger&&f===3&&s.food>n*2&&s.order<75){s.food-=n;s.order+=10;startFestival(s,'마을 겨울 잔치','supper',n)}
 if(f===3)for(let p of s.people)if(p.job===0&&p.phase!==2&&!p.mission)assign(p);
 if((year()>=2&&random()<.26||s.order<45)&&s.feud<=s.t&&s.t-s.miss>78){
 s.feud=s.t+18;s.miss=s.t;s.order-=14;add(s.food<n?'남은 곡식을 두고 두 집안이 다툰다.':b.market?'장터 수익을 나누다가 두 집안이 다툰다.':'밭의 경계를 두고 두 집안이 다툰다.','갈등');
 for(let p of s.people.slice(-6))if(p.child<=s.t&&num(10)<2)assign(p);
 }
 if((f===1||f===3)&&!s.raid&&!sealed(s))rite();
 if(working(s,'book')){let rec=s.log.find(o=>o.t>s.t-24&&['인구','기술','습격','방어','건축','갈등','흉년','응답','추모','야간'].includes(o.kind))||s.log[0];s.records.unshift([s.t,rec.text]);s.records.length=Math.min(100,s.records.length)}
 s.order=limit(s.order,0,100);
}
function tick(){
 let prev=Math.floor(s.t/24);s.t=Math.round((s.t+.1)*10)/10;
 if(Math.floor(s.t/24)!==prev)turn();else issueRations(s);


 if(Number.isInteger(s.t)){healthTick(s);developPeople(s);churchTick(s);developSites54(s)}
 stableTick(s);commonsTick(s);waterTick(s);
 if(s.feud&&s.t>=s.feud){detainBrawler(s);s.feud=0;s.gold=Math.max(0,s.gold-3);s.order=Math.min(100,s.order+6);add('마을 어른들이 중재해 두 집안이 화해했다.','갈등')}
 if(s.pray&&(s.t-s.pray.at>38||s.pray.ask==='rain'&&season()!==1||s.pray.ask==='peace'&&!s.feud&&s.order>57))s.pray=null;
 if(s.serviceAt&&s.serviceAt<=s.t)gatherForService();
 const daytime=dayTime(s.t);
 if(Number.isInteger(s.t))assignShifts(daytime);
 if(!curfew(s.t)&&Math.floor(s.t*10)%10===0){plan();yardReady(s)}
 for(let p of s.people){
 if(sealed(s)&&able(p))startFlight(p,s.t);
 if(p.outwork&&(p.job!==p.outwork.job||p.mission||p.rescue))cancelTask(s,p);
 if(p.outwork?.kind==='mason'&&!masonryOpen(s)){assign(p);continue}
 if(p.rescue||p.station||shiftTick(p,daytime)||watchTick(p,daytime))continue;
 if(p.outwork?.kind==='house'){houseWork(p);continue}
 if(p.phase===3){if(s.t>=p.until)complete(p);continue}
 if(p.phase===1){
 if(s.t<p.until&&!(p.job===10&&!s.feud)&&!(p.job===8&&!s.raid&&p.until>s.t+7))continue;
 if(outsideReturn(p))continue;
 if([0,1,2,3,5].includes(p.job)){p.phase=2;walkTo(p,p.job===5?offset(estate().market,0,20):offset(s.b.barn?estate().barn:estate().square,random()*46-23,s.b.barn?20:0))}
 else{complete(p);continue}
 }
 let [x,y]=p.path[0]||p.aim;
 let d=Math.hypot(x-p.x,y-p.y),v=(p.job===15?10.4:p.job===8||p.job===7?9.4:p.job===5?7:8.1)+(p.id%5)*.4;
 v*=paceOf(p);
 if(s.commons?.mended>s.t)v*=1.05;
 if(p.outwork&&p.job===p.outwork.job){
  const h=mountFor(s,p);
  if(p.outwork.cargo)v*=h?1.06:.77;else if(h)v*=1.16;
  else if(p.phase===2)v*=p.outwork.kind==='catch'?.55:p.job===2?.79:.91
 }
 if(d<=v){p.x=x;p.y=y;p.path.shift();if(p.path.length)continue;if(p.mission){p.station=true;continue}
 if(p.phase===2){if(!unload(p))complete(p)}
 else{p.phase=1;if(postOf(p)){clockIn(p);continue}if(p.job===15)p.homeSince=s.t;if(p.job===7){p.pewSince=s.t;serviceVisit(s,p)}p.until=p.job===7?s.ritual:p.job===10?s.feud:p.job===8&&s.raid?(s.raid.end??s.raid.at+21):s.t+(p.job===6?6:p.job===8?2.4:1.85)+random()*1.25;if(p.job===4)p.sawAt=s.t;startOutside(p);
 if(p.job<=3)p.until=s.t+(p.until-s.t)*(p.trait===3?.78:p.trait===5?1.45:1)*(p.soldTool?1.22:1)*(p.headache>s.t?1.55:1)*limit(1+(36-aptitude(p,jobCraft[p.job],s.t))*.003,.84,1.1)}}
 else{if(!p.outwork?.cargo||Math.abs(x-p.x)>.1)p.dir=x<p.x?-1:1;p.x+=(x-p.x)*v/d;p.y+=(y-p.y)*v/d}
 }
}
