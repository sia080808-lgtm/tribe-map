// 세계 데이터: 지형, 길, 재화, 문화, 지방, 영주. 숫자를 바꾸면 세계가 바뀐다. 계산 규칙은 다른 파일에 있다.
globalThis.SIM = {};
{
const D = SIM.D = {};

// 중세 달력의 달별 농사일 (Labours of the Months). m은 0=1월
D.LABOUR = ['잔치', '불가에서 몸 녹이기', '가지치기와 밭갈이', '씨 뿌리기', '양 떼 풀어놓기', '풀 베기와 양털 깎기',
  '김매기', '밀 베기', '타작과 포도 따기', '가을갈이', '도토리 털기와 돼지 잡기', '장작 패기'];
D.season = m => m < 2 || m == 11 ? '겨울' : m < 5 ? '봄' : m < 8 ? '여름' : '가을';

// 지형. fert 땅심, def 지키는 쪽 유리함, cav 기병 효율, forage 군대가 현지에서 구하는 식량, sick 진영 병
D.TERRAIN = {
  plain:    { n: '평야',      fert: 1.00, def: 0.00, cav: 1.20, forage: 1.0, fish: 0.0, sick: 0.00, veg: '밀밭과 보리밭, 드문드문 느릅나무' },
  river:    { n: '강가 들판', fert: 1.15, def: 0.10, cav: 1.00, forage: 1.1, fish: 0.6, sick: 0.01, veg: '버드나무와 오리나무, 물가 풀밭' },
  forest:   { n: '숲',        fert: 0.70, def: 0.25, cav: 0.60, forage: 0.6, fish: 0.0, sick: 0.00, veg: '참나무와 너도밤나무, 개암나무 덤불' },
  hill:     { n: '구릉',      fert: 0.80, def: 0.30, cav: 0.85, forage: 0.7, fish: 0.0, sick: 0.00, veg: '히스와 풀밭, 남쪽 비탈 포도밭' },
  mountain: { n: '산',        fert: 0.50, def: 0.60, cav: 0.50, forage: 0.3, fish: 0.0, sick: 0.00, veg: '소나무와 전나무, 높은 풀밭' },
  marsh:    { n: '습지',      fert: 0.55, def: 0.35, cav: 0.50, forage: 0.4, fish: 0.8, sick: 0.03, veg: '갈대와 골풀, 오리나무' },
  steppe:   { n: '초원',      fert: 0.40, def: 0.00, cav: 1.30, forage: 0.5, fish: 0.0, sick: 0.00, veg: '끝없는 풀밭, 강가에만 나무' },
  coast:    { n: '해안',      fert: 0.85, def: 0.05, cav: 1.00, forage: 0.9, fish: 1.0, sick: 0.00, veg: '소금기 있는 풀밭과 모래 언덕' },
};

// 길. cap 한 달에 오갈 수 있는 짐의 양, move 군대가 지나는 데 걸리는 달 수
D.ROUTE = {
  road:   { n: '길',     cap: 1.0, move: 1 },
  path:   { n: '숲길',   cap: 0.5, move: 1 },
  pass:   { n: '고개',   cap: 0.4, move: 2, winterClosed: true },
  river:  { n: '강',     cap: 2.5, move: 1 },
  sea:    { n: '바닷길', cap: 3.0, move: 1, winterCap: 0.3 },
  steppe: { n: '초원길', cap: 0.8, move: 1 },
};

// 재화. base 기준 값(은), k 한 번에 움직이는 양의 크기
D.GOODS = {
  grain:  { n: '곡물',   base: 1,  k: 300 },
  salt:   { n: '소금',   base: 4,  k: 4 },
  wool:   { n: '양털',   base: 3,  k: 5 },
  iron:   { n: '쇠',     base: 6,  k: 3 },
  timber: { n: '목재',   base: 2,  k: 5 },
  wine:   { n: '술',     base: 4,  k: 4 },
  furs:   { n: '모피',   base: 8,  k: 1.5 },
  spice:  { n: '향신료', base: 20, k: 0.6 },
  horse:  { n: '말',     base: 15, k: 1 },
};

// 새 지식. 교역과 성직자를 따라 이웃으로 퍼진다
D.TECH = {
  threeField:  { n: '삼포제',     d: '밭의 1/3만 쉬게 한다 (예전에는 1/2)' },
  heavyPlough: { n: '무거운 쟁기', d: '평야와 강가의 질은 땅에서 수확 +10%' },
  horseCollar: { n: '말 목걸이',   d: '밭 하나에 필요한 일손 4명에서 3.4명으로' },
  lance:       { n: '등자와 긴 창', d: '기사의 돌격 +10%' },
  crossbow:    { n: '석궁',       d: '성을 지키는 무장병 +15%' },
  trebuchet:   { n: '큰 투석기',   d: '돌 성 포위 속도 +' },
};

// 문화. succ 계승법, ambition 야심, raid 약탈 성향, trade 장사 수완, levy 농민 소집 비율, vig 처음 결속력
D.CULTURE = {
  cone:   { n: '고깔 나라',     title: '족장',   succ: 'primo',     ambition: 0.35, raid: 0.10, trade: 0.5, levy: 0.10, fortMax: 4, vig: 60, faith: 'church', tech: ['threeField'],
            names: ['도토리', '밤톨', '솔방울', '이삭', '보리', '버들', '개암', '머루', '느티', '싸리'] },
  hood:   { n: '검은 두건',     title: '두목',   succ: 'elect',     ambition: 0.80, raid: 0.90, trade: 0.2, levy: 0.14, fortMax: 3, vig: 72, faith: 'none', tech: [],
            names: ['까마귀', '그을음', '숯', '먹구름', '재', '칠흑', '검댕', '어스름', '밤안개', '쇠갈퀴'] },
  bucket: { n: '양동이 기사단', title: '단장',   succ: 'order',     ambition: 0.60, raid: 0.15, trade: 0.4, levy: 0.06, fortMax: 4, vig: 65, faith: 'church', tech: ['threeField', 'lance', 'crossbow', 'heavyPlough'],
            names: ['무쇠', '모루', '놋쇠', '쇠못', '강철', '납덩이', '망치', '철갑', '쇠사슬', '청동'] },
  wolf:   { n: '늑대 부족',     title: '족장',   succ: 'partition', ambition: 0.60, raid: 0.50, trade: 0.3, levy: 0.16, fortMax: 2, vig: 76, faith: 'pagan', tech: [],
            names: ['달울음', '서리발', '긴이빨', '잿빛털', '눈발', '밤눈', '큰앞발', '얼음코', '숲그늘', '붉은귀'] },
  steppe: { n: '초원 부족',     title: '칸',     succ: 'tanistry',  ambition: 0.70, raid: 0.70, trade: 0.4, levy: 0.20, fortMax: 0, vig: 85, faith: 'pagan', nomad: true, tech: [],
            names: ['회오리', '말굽', '먼지', '들풀', '센바람', '마른번개', '갈기', '노을', '모래', '매'] },
  turban: { n: '터번 상인국',   title: '태수',   succ: 'council',   ambition: 0.30, raid: 0.05, trade: 1.0, levy: 0.05, fortMax: 4, vig: 45, faith: 'other', tech: ['threeField', 'trebuchet', 'horseCollar'],
            names: ['사프란', '계피', '대추', '올리브', '비단', '석류', '호박', '정향', '유향', '무화과'] },
  town:   { n: '자유 도시',     title: '시장',   succ: 'council',   ambition: 0.10, raid: 0.00, trade: 1.0, levy: 0.12, fortMax: 4, vig: 55, faith: 'church', tech: ['threeField', 'crossbow'],
            names: ['저울', '되', '말뚝', '수레', '열쇠', '도장', '주판', '바늘'] },
};

// 지방 18곳. x,y는 관전 화면 좌표(1000x640). cleared 일군 밭, arable 일굴 수 있는 한계, past 풀밭이 먹이는 짐승 수
const P = (id, n, x, y, ter, owner, o = {}) => ({ id, n, x, y, ter, owner, fort: 0, cleared: 40, arable: 80, wood: 20, past: 120, sheep: 30, pigs: 30, horses: 4, bu: 0, cl: 2,
  granary: 0, mill: 0, market: 0, shrine: 0, iron: 0, salt: 0, vine: 0, spice: 0, ...o });
D.PROV = [
  P(0,  '고깔 마을',        480, 330, 'river',    0,  { fort: 1, cleared: 105, arable: 160, wood: 30, sheep: 60, pigs: 80, horses: 6, bu: 30, cl: 8, granary: 1, mill: 1, market: 1, shrine: 1 }),
  P(1,  '참나무 언덕',      300, 360, 'forest',   0,  { cleared: 36, arable: 90, wood: 80, sheep: 20, pigs: 140, cl: 6, shrine: 2 }),
  P(2,  '돌성',             760, 120, 'hill',     1,  { fort: 4, cleared: 100, arable: 130, wood: 30, past: 300, sheep: 200, horses: 40, bu: 40, cl: 20, granary: 2, market: 1, shrine: 2, vine: 1 }),
  P(3,  '북쪽 고개',        560,  90, 'mountain', 2,  { fort: 2, cleared: 34, arable: 50, wood: 50, past: 200, sheep: 120, bu: 12, cl: 4, iron: 1 }),
  P(4,  '수도원 들판',      880, 220, 'plain',    3,  { fort: 1, cleared: 118, arable: 170, wood: 10, sheep: 40, pigs: 40, horses: 20, bu: 25, cl: 40, mill: 1, shrine: 2, granary: 1 }),
  P(5,  '검은 성',          860, 380, 'hill',     4,  { fort: 3, cleared: 50, arable: 90, wood: 25, past: 220, sheep: 80, horses: 25, bu: 10 }),
  P(6,  '잿빛 늪',          930, 520, 'marsh',    5,  { fort: 1, cleared: 30, arable: 60, wood: 20, bu: 5, salt: 1 }),
  P(7,  '긴 집',            110, 300, 'forest',   6,  { fort: 1, cleared: 62, arable: 110, wood: 85, pigs: 200, horses: 8, bu: 8, cl: 4, shrine: 1 }),
  P(8,  '안개 숲',          200, 150, 'forest',   7,  { fort: 1, cleared: 44, arable: 90, wood: 95, pigs: 160, bu: 3 }),
  P(9,  '곰 골짜기',        360, 110, 'mountain', 8,  { fort: 1, cleared: 28, arable: 45, wood: 60, past: 200, sheep: 110, iron: 1 }),
  P(10, '큰 천막',          700, 560, 'steppe',   9,  { cleared: 20, arable: 60, wood: 2, past: 1100, sheep: 520, pigs: 0, horses: 230, bu: 5 }),
  P(11, '말 풀밭',          560, 590, 'steppe',   9,  { cleared: 12, arable: 50, wood: 2, past: 850, sheep: 400, pigs: 0, horses: 170 }),
  P(12, '마른 강',          820, 600, 'steppe',   10, { cleared: 16, arable: 60, wood: 3, past: 800, sheep: 360, pigs: 0, horses: 150, salt: 1 }),
  P(13, '둥근 지붕 도시',   180, 560, 'coast',    11, { fort: 4, cleared: 110, arable: 140, wood: 6, sheep: 60, pigs: 10, bu: 300, cl: 25, granary: 2, market: 3, shrine: 2, salt: 1, vine: 1, spice: 1 }),
  P(14, '대추야자 나루',    330, 520, 'river',    11, { fort: 1, cleared: 86, arable: 140, wood: 10, pigs: 10, bu: 40, mill: 1, market: 1, vine: 1 }),
  P(15, '소금 포구',         60, 470, 'coast',    12, { fort: 2, cleared: 44, arable: 70, wood: 12, pigs: 10, bu: 60, market: 2, salt: 1 }),
  P(16, '갈림길 장터',      640, 330, 'plain',    13, { fort: 2, cleared: 70, arable: 110, wood: 8, bu: 160, cl: 10, granary: 1, market: 3, mill: 1, charter: true }),
  P(17, '아랫들',           470, 470, 'plain',    0,  { cleared: 78, arable: 150, wood: 12, sheep: 50, bu: 5, mill: 1 }),
];

// 길 목록: [지방, 지방, 종류]
D.EDGES = [
  [0, 1, 'road'], [0, 17, 'road'], [0, 16, 'road'], [0, 3, 'road'], [0, 14, 'river'], [0, 9, 'river'],
  [1, 7, 'path'], [1, 8, 'path'], [1, 14, 'road'],
  [17, 11, 'road'], [17, 14, 'road'], [17, 10, 'road'], [17, 16, 'road'],
  [16, 5, 'road'], [16, 2, 'road'], [16, 4, 'road'], [16, 10, 'road'],
  [2, 3, 'pass'], [2, 4, 'road'], [4, 5, 'road'], [5, 6, 'road'], [5, 12, 'road'], [6, 12, 'road'],
  [10, 12, 'steppe'], [10, 11, 'steppe'], [3, 9, 'pass'], [8, 9, 'path'], [7, 8, 'path'], [7, 15, 'road'],
  [15, 13, 'sea'], [13, 14, 'river'], [13, 11, 'road'], [13, 6, 'sea'],
];

// 영주 14명. v는 손자가 말한 장수의 다섯 덕: ji 지혜, sin 믿음, in 어짊, yong 용기, eom 엄격함 (1~10)
const L = (id, cul, nm, seat, v, o = {}) => ({ id, cul, nm, seat, v: { ji: v[0], sin: v[1], in: v[2], yong: v[3], eom: v[4] }, liege: null, age: 40, tre: 150, kn: 0, maa: 0, merc: 0, ha: 0, ...o });
D.LORDS = [
  L(0,  'cone',   '도토리', 0,  [5, 7, 7, 4, 5], { age: 38, tre: 150, kn: 4, maa: 14, heirAge: 12 }),
  L(1,  'bucket', '무쇠',   2,  [6, 7, 4, 7, 9], { age: 50, tre: 500, kn: 26, maa: 40 }),
  L(2,  'bucket', '모루',   3,  [5, 6, 4, 6, 7], { age: 44, tre: 120, kn: 8, maa: 16, liege: 1 }),
  L(3,  'bucket', '놋쇠',   4,  [4, 6, 6, 5, 6], { age: 47, tre: 160, kn: 10, maa: 18, liege: 1 }),
  L(4,  'hood',   '까마귀', 5,  [7, 2, 2, 8, 7], { age: 34, tre: 220, kn: 6, maa: 45 }),
  L(5,  'hood',   '그을음', 6,  [5, 3, 3, 7, 4], { age: 29, tre: 60, maa: 22, liege: 4 }),
  L(6,  'wolf',   '달울음', 7,  [5, 6, 5, 8, 5], { age: 45, tre: 120, kn: 5, maa: 30, heirAge: 20 }),
  L(7,  'wolf',   '서리발', 8,  [4, 5, 5, 7, 4], { age: 36, tre: 60, maa: 20, liege: 6, heirAge: 9 }),
  L(8,  'wolf',   '긴이빨', 9,  [6, 4, 3, 8, 5], { age: 31, tre: 80, maa: 16, liege: 6 }),
  L(9,  'steppe', '회오리', 10, [7, 5, 3, 9, 7], { age: 30, tre: 100, kn: 6, ha: 90, heirAge: 6 }),
  L(10, 'steppe', '말굽',   12, [5, 5, 4, 7, 5], { age: 41, tre: 50, ha: 45, liege: 9, heirAge: 17 }),
  L(11, 'turban', '사프란', 13, [8, 6, 5, 3, 6], { age: 52, tre: 900, kn: 6, maa: 30, merc: 30 }),
  L(12, 'turban', '계피',   15, [6, 5, 5, 4, 5], { age: 39, tre: 200, maa: 15, liege: 11 }),
  L(13, 'town',   '저울',   16, [7, 7, 6, 3, 6], { age: 55, tre: 350, maa: 25 }),
];

// 문화 사이의 기본 호감. 적히지 않은 쌍은 0
D.AFFINITY = { 'cone-bucket': 20, 'cone-town': 25, 'bucket-town': 10, 'turban-town': 20, 'cone-turban': 10,
  'bucket-wolf': -30, 'bucket-steppe': -25, 'bucket-hood': -35, 'cone-hood': -30, 'town-hood': -30, 'turban-hood': -20, 'wolf-hood': -10, 'steppe-turban': -5, 'wolf-steppe': -5 };
}
