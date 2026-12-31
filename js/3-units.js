// 유닛 41종 목록, 여섯 나라의 모자와 옷 NA, 유닛별 소품 unit()
// ---------- 유닛 41종 ----------
const N='설계상 추가',CV='왕실 영지령(800년경)의 기술자 조항',SE='영지 관리서(13세기)의 직책 목록',GE='게르마니아(98년)',HK='헤임스크링글라(13세기)의 제사 기록',BA='바이외 태피스트리(11세기)';
const raw=`farmer|농부|L|1|straw|plain|sack2||sow|씨를 뿌리고 밭을 돌본다|식량을 만든다. 모든 인구의 바탕|삼포제 농업
plow|쟁기꾼|L||cap|belt|none||push|소와 함께 밭을 간다|밭 한 칸을 새로 연다. 소가 죽으면 멈춘다|${SE}
reaper|수확꾼|L||straw|patch|sickle||reap|익은 밀을 벤다|가을 며칠만 농부가 이 모습으로 바뀐다|중세 달력 7월 그림
shepherd|양치기|L||hood|cape|crook||guard|노는 밭에서 양을 먹인다|양털과 거름. 쉬는 밭의 회복이 빨라진다|${SE}
swine|돼지치기|L||cone|patch|crook||swing|도토리를 털어 돼지를 살찌운다|겨울 식량. 숲이 없으면 못 기른다|${SE}
fisher|어부|L||straw|diag|rod||fish|강가에 앉아 하염없이 기다린다|흉년을 버티게 하는 예비 식량|${CV}
hunter|사냥꾼|L||hood|belt|bow||shoot|숲에서 짐승을 쫓는다|고기와 가죽. 전쟁 때 궁수로 바뀐다|왕실 영지령의 매사냥꾼에서 변형
lumber|나무꾼|L|1|cap|cross|axe||swing|숲을 베어 나무를 댄다|건축 자재. 벤 자리는 지도에서 비어 보인다|${BA}의 나무 베는 장면
water|물 긷는 이|L||scarf|plain|bucket||carry|강과 마을을 오간다|불이 났을 때 불을 끈다|${N}
miller|방앗간지기|L||cap|apron|sack||carry|곡식을 빻아 가루로 만든다|식량 효율 상승. 사용료가 비싸면 불만도 상승|둠즈데이 북(1086년)의 방앗간 5,624곳
brewer|술 빚는 이|P||scarf|apron|ladle||stir|커다란 통을 젓는다|잔치와 제사에 술을 댄다. 없으면 제사 효과 반감|${CV}
smith|대장장이|P||hair|apron|hammer||swing|쇠를 두드린다. 불꽃이 튄다|농기구 또는 무기. 부족 성향에 따라 고른다|${CV}
carp|목수|P|1|cap|belt|saw||reap|집과 울타리를 짓는다|건물이 선 하나씩 그려지며 올라간다|${CV}
mason|석공|P||hood|apron|hammer||swing|돌을 쪼아 성벽을 쌓는다|나무 성을 돌 성으로 바꾼다|${N}
miner|광부|P||hood|patch|pick||swing|산기슭에서 쇳돌을 캔다|대장장이의 재료. 가끔 유물이 나온다|왕실 영지령의 쇳돌 언급에서 확장
weaver|베 짜는 이|P||veil|diag|none||drum|베틀 앞에서 옷감을 짠다|겨울 사망을 줄이고 교역품이 된다|왕실 영지령의 직조공
trader|떠돌이 장수|P||straw|cape|none||push|수레를 끌고 다른 부족과 오간다|교역, 소문, 역병을 함께 들여온다|${N}
porter|짐꾼|P|1|cone|plain|log||carry|무엇이든 이고 나른다|이동 시간이 곧 속도. 길이 생기면 빨라진다|${N}
healer|약초꾼|P||scarf|robe|herb||talk|아픈 사람을 돌본다|역병과 부상 회복. 의심받으면 쫓겨난다|${N}
child|아이|P||hair|plain|none||dance|뛰어다니고 어른 흉내를 낸다|자라면 가까이서 본 어른의 직업을 따라간다|${N}
militia|민병|W||straw|patch|hoe||fight|농기구를 들고 나온 농부|싸우는 동안 밭이 빈다|태피스트리의 허름한 궁수들에서 착안
spear|창병|W|1|helm|mark|spear||guard|성문을 지키고 줄지어 싸운다|기본 병력. 모일수록 강하다|${BA}
archer|궁수|W|1|hood|belt|bow||shoot|뒤에서 활을 쏜다|망루에 오르면 사거리 증가|${BA}
shield|친위 전사|W||wolf|belt|sword|shield|fight|족장 곁을 떠나지 않는다|족장이 죽으면 물러서지 않는다|${GE}의 종사단
knight|기마 전사|W||great|mark|spear||ride|말을 타고 언덕을 넘는다|돌격과 추격. 말 먹이로 식량을 많이 쓴다|${BA}
banner|깃발잡이|W||helm|mark|flag||walk|맨 앞에서 깃발을 든다|쓰러지면 근처 병사가 흩어진다|${N}
horn|나팔수|W||cone|diag|horn||blow|뿔나팔을 불어 모은다|습격을 미리 알린다. 접속 알림으로 쓴다|${N}
sapper|땅굴꾼|W||cap|patch|shovel||dig|성벽 아래로 땅굴을 판다|며칠 뒤 성벽 한 칸이 무너진다|중세 공성전의 공병
engin|투석기꾼|W||cap|apron|none||treb|투석기를 짓고 쏜다|느리지만 돌 성을 깰 수 있다|중세 공성전의 기술자
rally|외치는 여인|W||scarf|robe|none||raise|무너지는 군대 뒤에서 외친다|도망치던 병사를 한 번 되돌린다|${GE}의 전투 기록
priest|제사장|R|1|antler|robe|staff||raise|제사를 이끌고 뜻을 전한다|플레이어의 신탁이 이 사람을 거쳐 전달된다|${HK}
seer|점치는 이|R||veil|robe|lots||talk|나뭇조각을 던져 앞날을 본다|다음 사건을 흐릿하게 미리 알려준다|${GE}의 제비뽑기
torch|횃불지기|R|1|cone|robe|torch||walk|밤길을 줄지어 걷는다|제사 행렬. 멀리서도 움직임이 보인다|${N}
drum|북잡이|R||wolf|plain|none|drum|drum|북을 두드려 박자를 맞춘다|신앙이 쌓이는 속도 상승|${N}
dancer|춤추는 이|R||scarf|diag|none||dance|불 둘레를 돈다|축제 때 마을 사람이 이 모습으로 바뀐다|${N}
victim|제물지기|R||hood|belt|crook||walk|제물로 쓸 가축을 끌고 온다|바친 만큼 신앙을 얻고 식량을 잃는다|${HK}
grave|무덤지기|R||hood|robe|shovel||dig|죽은 이를 묻고 무덤을 돌본다|영웅의 무덤은 다음 시대까지 지도에 남는다|${N}
chief|족장|G|1|crown|cape|sword||talk|부족의 방향을 정한다|성격이 부족 전체의 우선순위를 바꾼다|${GE}
elder|장로|G||hair|robe|crook||talk|모임에서 큰일을 정한다|신탁을 받아들일지 투표한다|${GE}의 부족 회의
steward|관리인|G||cap|robe|scroll||talk|곡식을 세고 일을 나눈다|노는 사람을 줄인다. 연대기를 적는다|${SE}
herald|전령|G||cone|cape|scroll||walk|다른 부족으로 뛰어간다|동맹, 조공, 선전포고를 전한다|${N}`;
const U={},UL=raw.split('\n').map((l,i)=>{const[id,n,c,f,h,b,it,s2,a,role,rule,src]=l.split('|');return U[id]={id,n,c,f:!!f,h,b,i:it=='sack2'?'none':it,s2,a,role,rule,src,ix:i}});
const NA=[
 {n:'고깔 나라',tag:'우리 부족',h:'cone',c:'c0',d:'밭과 제사로 먹고사는 작은 부족. 성도 고깔을 썼습니다.',r:'신탁을 가장 잘 듣는다. 플레이어가 돌보는 나라'},
 {n:'검은 두건',tag:'약탈자',h:'hood',b:'plain',k:1,c:'c1',d:'옷도 성도 새까맣습니다. 농사를 짓지 않고 빼앗아 삽니다.',r:'겨울이 오기 전 반드시 쳐들어온다'},
 {n:'양동이 기사단',tag:'강국',h:'bucket',b:'plus',c:'c2',d:'머리에 양동이 같은 투구를 쓰고 가장 두꺼운 돌 성에 삽니다.',r:'느리지만 단단하다. 조공을 내면 지켜준다'},
 {n:'늑대 부족',tag:'북쪽 숲',h:'wolf',b:'pelt',c:'c3',d:'늑대 가죽을 뒤집어쓰고 긴 통나무집에 모여 삽니다.',r:'강한 상대만 노린다. 이기면 동맹을 청한다'},
 {n:'초원 부족',tag:'유목민',h:'fur',b:'fringe',c:'c4',d:'털모자를 쓰고 둥근 천막째로 옮겨 다닙니다.',r:'성이 없다. 계절마다 지도에서 자리를 바꾼다'},
 {n:'터번 상인국',tag:'먼 나라',h:'turban',b:'stripe',c:'c5',d:'둥근 지붕 도시에서 향신료와 소문을 실어 나릅니다.',r:'싸우지 않는다. 교역이 끊기면 새 유물도 끊긴다'}];
const JOB=['straw','cap','hood','helm','wolf','cone'],memo={};
UL.forEach(u=>{if(JOB.includes(u.h)||u.id=='smith')u.h='cone',u.hat=1});
const dress=(u,n)=>{if(!n)return u;const a=NA[n];return memo[u.id+n]??={...u,h:u.hat||u.id=='knight'||u.id=='shield'?a.h:u.h,b:['robe','cape'].includes(u.b)?u.b:a.b}};
// 유닛 + 딸린 것들
function unit(u,t,o={}){sd=u.ix*611+(o.id||0)*37;if(o.n){u=dress(u,o.n);o={...o,k:NA[o.n].k}}if(o.a&&o.a!=u.a&&u.id!='shepherd')o={...o,solo:1};const a=o.a||u.a,go=o.mv||a=='walk'||a=='push';
 if(u.id=='child')return at(0,0,.62,()=>fig(u,t*1.3,o));
 if(u.id=='knight'&&a!='fall'){at(-4,0,1.25,()=>{beast('horse',t,o.mv||1,o.k);P([-13,-20,-14,-7,-7,-9,0,-6,8,-9,12,-20],{c:1,f:o.k?INK:'#fff'});P([-13,-11,-6,-13,0,-10,8,-13,12,-12],{w:1,s:o.k?'#fff':INK})});return at(-6,-17+(-abs(cos(t*7))*1.3),1,()=>fig(u,t,{...o,ride:1,a:'guard'}))}
 if(u.id=='plow'){fig(u,t,o);P([12,-15,22,-3,15,-1],{w:2.2});P([20,-4,32,-8],{w:1.4});return at(48,0,1,()=>beast('ox',t,1))}
 if(u.id=='trader'){fig(u,t,o);P([13,-15,20,-13],{w:2});P([19,-9,50,-9,53,-20,17,-20],{c:1});O(27,-23,5,4);O(38,-24,6,5);return wheel(35,8,t*3)}
 if(u.id=='engin'){at(-36,0,1,()=>fig(u,t,{a:'raise',k:o.k}));return treb(t)}
 fig(u,t,o);
 if(u.id=='shepherd'&&!o.solo){at(26,1,1,()=>beast('sheep',t));at(-24,2,-1,()=>beast('sheep',t+1))}
 if(u.id=='swine'&&!o.solo)at(27,1,1,()=>beast('pig',t));
 if(u.id=='victim'&&!o.solo){P([9,-13,17,-10],{w:1});at(35,0,1,()=>beast('ox',t,go))}
 if(u.id=='smith'&&!o.solo){P([15,-10,30,-10,26,-6,27,0,17,0,19,-6],{c:1,f:INK});const q=(t*.85)%1;if(q>.74&&q<.95)for(let i=0;i<5;i++){const r=(q-.74)*60;P([21+cos(-i*.7)*r*.6,-11+sin(-i*.7)*r*.6,21+cos(-i*.7)*r,-11+sin(-i*.7)*r],{s:RED})}}
 if(u.id=='brewer'&&!o.solo){P([7,-12,8,0,25,0,26,-12],{c:1});P([7,-7,26,-7],{w:1});P([14,-16-(t*3%5),16,-20-(t*3%5)],{w:1})}
 if(u.id=='mason'&&!o.solo)P([14,-8,13,0,27,0,27,-9],{c:1});
 if(u.id=='miner'&&!o.solo)P([13,0,14,-7,21,-12,28,-6,30,0],{c:1});
 if(u.id=='lumber'&&!o.solo){P([18,0,18,-34,24,-34,25,0],{c:1});P([25,-12,20,-10,25,-9]);O(21,-42,12,11)}
 if(u.id=='carp'&&!o.solo){P([13,-10,31,-10],{w:3});P([16,-9,14,0]);P([28,-9,30,0])}
 if(u.id=='weaver'&&!o.solo){P([9,0,10,-31,27,-31,28,0]);for(let x=13;x<26;x+=3)P([x,-31,x,-8],{w:.8});P([11,-20+sin(t*9)*2,26,-20+sin(t*9)*2],{w:2})}
 if(u.id=='grave'&&!o.solo){P([13,0,17,-6,25,-7,30,0],{c:1});P([26,-5,26,-17,33,-17,33,0])}
 if(u.id=='swine'&&!o.solo){at(12,0,1,()=>0)}}
