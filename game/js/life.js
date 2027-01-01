const names='여울 다래 산들 온유 가람 누리 하늬 새봄 도담 아라 윤슬 마루 보리 소담 노을 겨울 나루 다온 이솔 해담 초롱 이랑 한결 고운 나래 라온 두리 소리 초아 별하 가온 미르 반디 연우 서리 다솜 이든 서우 모래 하제 이음 새별 은결 바다 해나 잎새'.split(' ');
const seasons=['봄','여름','가을','겨울'], jobs=['농사','벌목','채석','사냥','건축','장사','기록','제사','경비','휴식','다툼','놀이','장작 패기','원정','특산물 생산'];
const techs=[[5,'돌날','사냥과 채석 수확이 1 늘어난다.'],[12,'물길 내기','농사 한 번당 씨앗을 1 더 심는다.'],[23,'수차','방앗간을 지을 수 있다.'],[36,'석공술','돌 성벽을 쌓을 수 있다.'],[56,'철기','벌목과 경비대의 힘이 늘어난다.'],[88,'활판','서기가 더 빨리 기록한다.']];
const buildings={
 h1:['민가',605,427,0,0,0],h2:['민가',698,546,0,0,0],h3:['민가',871,572,0,0,0],
 h4:['민가',977,472,5,1,2],h5:['민가',583,551,7,1,3],h6:['민가',937,620,8,2,4],h7:['민가',679,323,10,3,5],h8:['민가',620,618,12,3,6],
 barn:['곳간',537,488,5,2,2],book:['기록관',865,311,7,4,4],market:['장터',1042,541,8,3,4],mill:['방앗간',402,444,10,4,7],fence:['나무 울타리',1093,445,12,3,5],wall:['성벽',1101,570,10,23,10],tower:['망루',1138,468,8,13,9],forge:['대장간',743,657,14,16,12]};
const fields=[[357,536],[463,579],[323,636],[424,680]],shrine=[967,355],base=[774,462];
const limit=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1]);
let s;
const season=()=>Math.floor(s.t/24)%4,year=()=>Math.floor(s.t/96)+1,pop=()=>s.people.length,cap=()=>Object.keys(s.b).filter(k=>k[0]==='h').length*4,know=n=>s.lore>=techs[n][0],num=j=>s.people.filter(p=>p.job===j).length;
function random(){s.seed=(1664525*s.seed+1013904223)>>>0;return s.seed/4294967296}
function add(text,kind='생활'){s.log.unshift({text,kind,t:s.t});s.log.length=Math.min(180,s.log.length)}
function person(child=false){
 let id=s.id++,p={id,name:names[id%names.length],x:752+random()*72,y:433+random()*48,job:9,phase:0,until:s.t+.2,child:child?s.t+96:0,born:s.t,work:0,aim:base,path:[base],task:'',action:''};s.people.push(p);return p
}
function start(seed=5811){
 s={seed,t:0,id:0,people:[],b:{h1:1,h2:1,h3:1},gold:16,food:48,wood:7,stone:2,order:81,lore:0,faith:0,crops:0,log:[],build:null,pray:null,bless:'',until:0,ritual:0,raid:null,feud:0,risk:0,miss:0,records:[],years:[],harvest:0,sold:0,hides:0,def:0,weather:'온화한 봄',factor:1,raidAt:250,history:[],hunger:0};
 add('열 사람이 강가에 정착했다. 첫 겨울을 준비한다.','개척');
 for(let i=0;i<10;i++){let p=person();p.x=[336,429,598,769,565,951,989,672,777,440][i];p.y=[548,626,345,462,494,245,403,553,412,290][i]}
 plan();for(let p of s.people)assign(p)
}
function plan(){
 if(s.build)return;
 let n=pop(),b=s.b;
 let opts=[[n>=cap()-2&&cap()<32,'h'+(cap()/4+1)],[1,'barn'],[n>=11,'book'],[n>=12,'market'],[year()>=2||s.risk,'fence'],[know(2),'mill'],[know(3)&&n>=14,'wall'],[n>=16&&b.wall,'tower'],[know(4)&&n>=18,'forge']];
 let key=opts.find(([ok,k])=>ok&&!b[k])?.[1];s.goal=key||'';
 if(!key)return;
 let [name,x,y,w,r,g]=buildings[key];
 if(s.wood<w||s.stone<r||s.gold<g)return;
 s.wood-=w;s.stone-=r;s.gold-=g;s.build={key,x,y,done:0,need:key==='wall'?10:key==='fence'?6:key[0]==='h'?3:5};
 add(name+' 터에 자재를 모아 공사를 시작했다.','건축')
}
function walkTo(p,pt){
 p.aim=pt;p.path=[];
 let a=[p.x,p.y],b=pt;
 const zone=([x,y])=>x>=1150?4:y<265&&x>839?3:y<345&&x<557?2:x<490?1:0;
 let gates=[null,[501,531],[560,335],[965,268],[1120,520]];
 let m=zone(a),n=zone(b);
 if(m!==n){
 if(m===4&&a[0]>1310)p.path.push([1310,520]);
 if(m)p.path.push(gates[m])
 if(n)p.path.push(gates[n])
 if(n===4)p.path.push([1310,520])
 }
 let via=[];
 for(let z of [...p.path,pt]){
 let hits=false;for(let i=1;i<15;i++){let x=a[0]+(z[0]-a[0])*i/15,y=a[1]+(z[1]-a[1])*i/15;if(x>694&&x<861&&y>253&&y<418)hits=true}
 if(hits){if(a[0]<692||a[1]<413&&a[0]<780)via.push([685,432]);else if(a[1]<413)via.push([889,433]);if(z[1]<420)via.push([z[0]<780?684:889,432])}
 via.push(z);a=z
 }
 p.path=via;
}
function assign(p){
 if(p.mission)return;
 let j=9,i=p.id,pt=[744+random()*100,451+random()*65],f=season(),b=s.b,n=pop(),risk=s.food<n*1.6;
 p.phase=0;p.task='';p.job=-1;
 if(p.child>s.t){j=11;pt=[713+random()*165,475+random()*55]}
 else if(s.raid&&num(8)<Math.min(8,Math.ceil(n*.35))){j=8;pt=[1120-Math.floor(num(8)/3)*32,493+num(8)%3*28]}
 else if(s.ritual>s.t&&num(7)<Math.min(6,Math.floor(n*.45))){j=7;pt=[899+num(7)*27,384+num(7)%2*19]}
 else if(s.feud>s.t&&num(10)<2){j=10;pt=[781+num(10)*36,523]}
 else if(f<2&&num(0)<Math.ceil(n*(risk?.42:.29))&&s.crops<Math.min(n*5,144)){j=0}
 else if(f===2&&s.crops>0&&num(0)<Math.ceil(n*.38)){j=0}
 else if(num(3)<(risk||f===3?Math.ceil(n*.28):Math.max(1,Math.floor(n*.12)))){j=3;pt=[949+random()*142,187+random()*66]}
 else if(s.build&&num(4)<Math.min(3,Math.ceil(n/6))){j=4;p.task=s.build.key;pt=[s.build.x+random()*60-30,s.build.y+15]}
 else if(b.book&&num(6)<1){j=6;pt=[874,335]}
 else if([1,2,4,5].includes(s.i)&&num(14)<1&&stock(s,s.i)<18){j=14;pt=sources[s.i].slice()}
 else if(num(1)<Math.ceil(n*.13)&&(s.wood<35||s.wood<s.stone)){j=1;pt=[438+random()*108,249+random()*64]}
 else if(num(2)<Math.ceil(n*.11)&&s.stone<40){j=2;pt=[248+random()*115,286+random()*41]}
 else if(b.fence&&num(8)<2){j=8;pt=[1082,453+random()*134]}
 else if(f===3&&num(12)<2){j=12;pt=[590+random()*42,478]}
 else if(f<2&&s.crops<n*6){j=0}
 else if(risk&&num(3)<6){j=3;pt=[949+random()*142,187+random()*66]}
 else{let a=Object.values(buildings).filter((z,ix)=>s.b[Object.keys(buildings)[ix]]&&z[0]==='민가');let z=a[Math.floor(random()*a.length)];pt=[z[1]+random()*60-30,z[2]+14+random()*12]}
 if(j===0){let o=num(0),a=fields[(o+Math.floor(i/4))%4];for(let k=0;k<9;k++){pt=[a[0]+random()*80-40,a[1]+random()*45-10];if(s.people.every(q=>q.job!==0||dist(q.aim,pt)>30))break;a=fields[(o+k)%4]}}
 p.job=j;walkTo(p,pt)
}
function complete(p){
 let j=p.job,b=s.b,f=season(),boost=s.until>s.t?s.bless:'';
 p.work++;
 if(j===0){
 if(f<2)s.crops+=(s.i===0?5:3)+Number(know(1))+(boost==='rain'?2:0);
 if(f===2){let w=Math.min(s.crops,6);s.crops-=w;let amount=Math.ceil(w*s.factor*(b.mill?1.28:1));s.harvest+=amount;s.food+=amount}
 }
 if(j===1)s.wood+=(know(4)?4:3)+(s.i===3?2:0);
 if(j===2)s.stone+=(know(0)?3:2)+(s.i===6?2:0);
 if(j===3&&random()<(f===3?.6:.75)){s.food+=know(0)?4:3;s.hides=Math.min(60,s.hides+1);if(!s.firstHunt){s.firstHunt=true;add(p.name+' · 첫 사냥에서 고기와 가죽을 가져왔다.','사냥')}}
 if(j===4&&s.build&&p.task===s.build.key){
 let z=s.build;z.done++;
 if(z.done>=z.need){b[z.key]=1;s.build=null;s.order+=4;let title=buildings[z.key][0];add(title+' 완공'+(z.key[0]==='h'?' · 이제 '+cap()+'명까지 살 수 있다.':' · '+effects[z.key]),'건축')}
 }
 if(j===14)change(s,s.i,2);
 if(j===6){learn(know(5)?2:1);p.notes=(p.notes||0)+1}
 if(j===12)s.wood++;
 s.food=Math.min(s.food,Math.max(pop()*3,b.barn?155:62));s.wood=Math.min(s.wood,70);s.stone=Math.min(s.stone,65);s.order=limit(s.order,0,100);
 assign(p)
}
const effects={barn:'곡식을 155까지 보관한다.',book:'서기가 경험을 글로 남긴다.',market:'상인이 다리 너머로 가죽과 곡식을 판다.',mill:'가을 수확량이 늘어난다.',fence:'동쪽 길목에 경비가 선다.',wall:'돌벽이 침입을 막는다.',tower:'망루에서 적을 일찍 발견한다.',forge:'수비대가 철로 만든 무기를 든다.'};
function learn(n){
 let old=s.lore;s.lore+=n;
 for(let [v,name,info] of techs)if(old<v&&s.lore>=v){add(name+' 발견 · '+info,'기술');s.history.push([s.t,name])}
}
function rite(){
 s.ritual=s.t+14;s.faith=Math.min(9,s.faith+1);
 let poor=s.food<pop()*1.6,ask=s.order<57||s.feud>s.t?'peace':poor?'food':s.raidAt-s.t<50||s.risk?'shield':season()===3?'food':'rain';
 let voice=s.people[Math.floor(random()*pop())].name;
 s.pray={ask,voice,at:s.t};add(voice+'의 기도 · “'+prayers[ask]+'”','제사');
 for(let p of s.people.filter(p=>!p.mission&&p.child<=s.t&&p.job!==5&&p.job!==8).sort((a,b)=>dist([a.x,a.y],shrine)-dist([b.x,b.y],shrine)).slice(0,Math.min(5,Math.floor(pop()*.45))))assign(p);
 s.order+=4
}
const prayers={rain:'신이시여, 메마른 밭에 비를 내려 주소서.',peace:'우리 이웃이 다시 한솥밥을 먹게 해 주소서.',food:'아이들이 이번 겨울을 무사히 나게 해 주소서.',shield:'다리 건너의 창끝에서 저희를 지켜 주소서.'};
const favors={rain:'단비',peace:'화해',food:'양식',shield:'가호'};
function answer(k){
 if(!s.faith||!s.pray)return;
 s.faith--;s.pray=null;if(k==="rain"){s.factor=1;s.weather="비 내리는 여름";s.crops+=pop()}
 if(k==='food')s.food=Math.min(155,s.food+pop()*2);
 if(k==='peace'){s.order=Math.min(100,s.order+27);s.feud=0}
 if(k==='rain'||k==='shield'){s.bless=k;s.until=s.t+(k==='rain'?Math.max(6,48-s.t%96):115)}
 add('신의 응답 · '+favors[k]+'의 축복이 내렸다.','응답')
}
function defense(){let b=s.b;return (s.raid?.extra||0)+s.people.filter(p=>p.job===8&&p.x>=1040).length+(b.fence?2:0)+(b.wall?5:0)+(b.tower?2:0)+(b.forge?3:0)+(s.until>s.t&&s.bless==='shield'?9:0)}
function turn(){
 let f=season(),n=pop(),b=s.b;s.gold+=Math.floor(n/5);if(b.wall&&f===0)s.gold=Math.max(0,s.gold-8);learn(1);
 if(stock(s,5)>0&&s.order<95){change(s,5,-1);s.order=Math.min(100,s.order+8)}
 let salt=stock(s,4)>0;if(salt)change(s,4,-1);
 if(s.b.market&&s.hides>=4){s.hides-=4;s.sold+=2;s.gold+=2}
 let cost=Math.max(1,Math.ceil(n*(f===0?1.45:1))-(salt?3:0)),missing=Math.max(0,cost-s.food);
 s.food=Math.max(0,s.food-cost);if(f===1&&s.food>n*2)s.food-=Math.ceil((s.food-2*n)*.25);s.order+=missing?-19:2;
 if(missing){s.hunger++;add('끼니가 모자라 사냥꾼을 더 보낸다.','흉년');if(s.hunger>=2&&pop()>6){let p=s.people.splice(s.people.findLastIndex(q=>!q.mission),1)[0];add(p.name+' 일가가 먹을 것을 찾아 떠났다.','이주')}}
 else s.hunger=0;
 if(f===0){
 let lack=Math.max(0,Math.ceil(n/3)-s.wood);s.wood=Math.max(0,s.wood-Math.ceil(n/3));s.order-=lack*3;
 let text=(year()-1)+'년 · 수확 '+s.harvest+' · 장터 수입 '+s.sold+' · 주민 '+n+'명';
 s.years.unshift(text);s.years.length=Math.min(36,s.years.length);s.harvest=0;s.sold=0;s.crops=0;
 s.weather=random()<.36?'가문 봄':'온화한 봄';s.factor=s.weather==="가문 봄"?.52:1;
 add('겨울을 났다. '+s.weather+'이 찾아왔다.','새해')
 }else if(f===1){s.weather=s.factor<1?'가뭄':'긴 여름';add('밭을 돌보며 사냥꾼이 겨울 가죽을 모은다.','여름')}
 else if(f===2){s.weather='추수철';add('황금빛 이삭이 고개를 숙인다. 추수가 시작됐다.','가을')}
 else {s.weather='첫눈';add('첫눈이 내렸다. 가을에 거둔 곡식은 '+s.harvest+'이다.','겨울');s.crops=0}
 if(f===0||f===2){
 if(f===0&&year()>17&&pop()>=28){let old=s.people.splice(s.people.findIndex(q=>!q.mission),1)[0];add(old.name+'의 삶을 기록관에 남겼다.','추모');s.order=Math.max(0,s.order-6)}
 if(pop()<cap()&&s.food>=n*1.15&&s.order>=38){let p=person(f===0);add(p.name+(f===0?' · 새 생명이 태어났다.':' · 새 주민이 마을에 정착했다.'),'인구')}
 else if(n>=cap()&&cap()<32)s.order-=6;
 }
 if(f===3&&s.food>n*2&&s.order<75){s.food-=n;s.order+=10;add('긴 식탁을 차리고 이웃과 겨울 음식을 나눴다.','잔치')}
 if(f===3)for(let p of s.people)if(p.job===0&&p.phase!==2&&!p.mission)assign(p);
 if((year()>=2&&random()<.26||s.order<45)&&s.feud<=s.t&&s.t-s.miss>78){
 s.feud=s.t+18;s.miss=s.t;s.order-=14;add(s.food<n?'남은 곡식을 두고 두 집안이 다툰다.':b.market?'장터 수익을 나누다가 두 집안이 다툰다.':'밭의 경계를 두고 두 집안이 다툰다.','갈등');
 for(let p of s.people.slice(-6))if(p.child<=s.t&&num(10)<2)assign(p);
 }
 if((f===1||f===3)&&!s.raid)rite();
 if(b.book){let rec=s.log.find(o=>o.t>s.t-24&&['인구','기술','습격','방어','건축','갈등','흉년','응답','추모'].includes(o.kind))||s.log[0];s.records.unshift([s.t,rec.text]);s.records.length=Math.min(100,s.records.length)}
 s.order=limit(s.order,0,100);
}
function tick(){
 let prev=Math.floor(s.t/24);s.t=Math.round((s.t+.1)*10)/10;
 if(Math.floor(s.t/24)!==prev)turn();


 if(s.feud&&s.t>=s.feud){s.feud=0;s.gold=Math.max(0,s.gold-3);s.order=Math.min(100,s.order+6);add('마을 어른들이 중재해 두 집안이 화해했다.','갈등')}
 if(s.pray&&(s.t-s.pray.at>38||s.pray.ask==='rain'&&season()!==1||s.pray.ask==='peace'&&!s.feud&&s.order>57))s.pray=null;
 if(Math.floor(s.t*10)%10===0)plan();
 for(let p of s.people){
 if(p.station)continue;
 if(p.phase===1){
 if(s.t<p.until&&!(p.job===10&&!s.feud)&&!(p.job===8&&!s.raid&&p.until>s.t+7))continue;
 if([0,1,2,3,5].includes(p.job)){p.phase=2;walkTo(p,[p.job===5?1033:(s.b.barn?540:719)+random()*46,p.job===5?547:s.b.barn?503:447])}
 else{complete(p);continue}
 }
 let [x,y]=p.path[0]||p.aim;
 let d=Math.hypot(x-p.x,y-p.y),v=(p.job===8||p.job===7?9.4:p.job===5?7:6.4)+(p.id%5)*.4;
 if(d<=v){p.x=x;p.y=y;p.path.shift();if(p.path.length)continue;if(p.mission){p.station=true;continue}
 if(p.phase===2)complete(p);
 else{p.phase=1;p.until=p.job===7?s.ritual:p.job===10?s.feud:p.job===8&&s.raid?s.raid.at+21:s.t+(p.job===6?9:3)+random()*2}}
 else{p.dir=x<p.x?-1:1;p.x+=(x-p.x)*v/d;p.y+=(y-p.y)*v/d}
 }
}
