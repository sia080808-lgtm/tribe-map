// 뼈대: 난수, 세계 만들기, 한 달 진행, 연대기. 같은 씨앗(seed)이면 언제나 같은 역사가 나온다.
{
const D = SIM.D;

// 저장할 수 있는 난수. 상태는 st.rs 숫자 하나
SIM.rnd = st => { st.rs = st.rs + 0x6D2B79F5 | 0; let t = Math.imul(st.rs ^ st.rs >>> 15, 1 | st.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 세 숫자로 정해지는 고정 잡음 (같은 해에 같은 상대를 볼 때 판단이 흔들리지 않게)
SIM.h3 = (a, b, c) => { let h = Math.imul(a + 1, 73856093) ^ Math.imul(b + 1, 19349663) ^ Math.imul(c + 1, 83492791); h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
SIM.clamp = (x, a, b) => x < a ? a : x > b ? b : x;
SIM.key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
SIM.tr = (st, a, b) => st.tr[SIM.key(a, b)] || (st.tr[SIM.key(a, b)] = {});   // 두 영주 사이의 약속
SIM.pop = p => p.pe + p.bu + p.cl;
SIM.own = (st, l) => st.prov.filter(p => p.owner == l.id);
SIM.vassals = (st, l) => st.lords.filter(o => o.alive && o.liege == l.id);
SIM.top = (st, l) => { for (let i = 0; i < 6 && l.liege != null; i++) l = st.lords[l.liege]; return l; };   // 맨 위 주군
SIM.sameRealm = (st, a, b) => SIM.top(st, a).id == SIM.top(st, b).id;
SIM.nm = l => `${D.CULTURE[l.cul].n} ${D.CULTURE[l.cul].title} ${l.nm}`;
SIM.date = st => `${st.year}년 ${st.m + 1}월`;
// 조사 고르기: 앞 글자에 받침이 있는지 보고 이/가, 을/를, 은/는, 과/와, 으로/로를 고른다
const JOSA = { '이(가)': ['이', '가'], '을(를)': ['을', '를'], '은(는)': ['은', '는'], '과(와)': ['과', '와'], '(으)로': ['으로', '로'] };
SIM.josa = text => text.replace(/([가-힣])(\)?)(이\(가\)|을\(를\)|은\(는\)|과\(와\)|\(으\)로)/g, (m, ch, par, j) => { const jong = (ch.charCodeAt(0) - 0xAC00) % 28; return ch + par + JOSA[j][j == '(으)로' ? (jong && jong != 8 ? 0 : 1) : jong ? 0 : 1]; });
SIM.log = (st, kind, text, o = {}) => { text = SIM.josa(text); st.log.push({ id: st.nextEv++, t: st.t, y: st.year, m: st.m, kind, text, ...o }); if (st.log.length > 900) st.log.splice(0, 200); st.stat[kind] = (st.stat[kind] || 0) + 1; if (o.terms) st.stat['끝:' + o.terms] = (st.stat['끝:' + o.terms] || 0) + 1; };

const virt = (st, base, spread = 2) => { const o = {}; for (const k of ['ji', 'sin', 'in', 'yong', 'eom']) o[k] = SIM.clamp(Math.round((base ? base[k] * .5 + 2.7 : 5.4) + (SIM.rnd(st) + SIM.rnd(st) - 1) * spread * 1.6), 1, 10); return o; };
SIM.virt = virt;
// 손자 구변편의 다섯 위험: 덕이 한쪽으로 치우치면 약점이 된다
SIM.faults = v => { const f = []; if (v.yong >= 8 && v.ji <= 5) f.push('reckless'); if (v.yong <= 2) f.push('coward'); if (v.yong >= 7 && v.eom <= 4) f.push('hot'); if (v.sin >= 9) f.push('proud'); if (v.in >= 9) f.push('soft'); return f; };
SIM.FAULT = { reckless: '죽기를 각오함 (꾀어내면 죽는다)', coward: '살기만 바람 (사로잡힌다)', hot: '성미가 급함 (모욕에 넘어간다)', proud: '명예에 민감함 (망신을 못 참는다)', soft: '백성을 너무 아낌 (약탈하면 끌려 나온다)' };

SIM.newName = (st, cul) => { const pool = D.CULTURE[cul].names, used = new Set(st.lords.filter(l => l.alive).map(l => l.nm)); const free = pool.filter(n => !used.has(n)); const n = (free.length ? free : pool)[Math.floor(SIM.rnd(st) * (free.length || pool.length))]; return free.length ? n : '작은 ' + n; };

const makeLord = (st, d) => {
  const C = D.CULTURE[d.cul], v = d.v;
  return { id: d.id, cul: d.cul, nm: d.nm, seat: d.seat, liege: d.liege, alive: true, v, age: d.age, house: d.id, gen: 1,
    heir: d.heirAge ? { age: d.heirAge, v: virt(st, v) } : null, spouse: null,
    tre: d.tre, debt: 0, kn: d.kn, maa: d.maa, merc: d.merc, ha: d.ha,
    pol: { lab: SIM.clamp(Math.round(1 + (10 - v.in) / 4.5), 0, 3), tax: +(0.05 + (10 - v.in) * 0.011).toFixed(3), mill: 1, just: v.eom >= 7 ? 2 : 1, toll: d.cul == 'hood' ? .12 : .05, seize: false },
    legit: 62, piety: C.faith == 'church' ? 55 : 40, pres: 20, vig: C.vig, loy: 62, wex: 0,
    op: {}, intel: {}, grudge: {}, claims: {}, cd: {}, tech: Object.fromEntries(C.tech.map(t => [t, 1])),
    amb: SIM.clamp((st.even ? .45 : C.ambition) * .25 + .2 + SIM.rnd(st) * .5, .05, .95), raidy: SIM.clamp((st.even ? .3 : C.raid) * .4 + SIM.rnd(st) * .45 - .05, 0, .95),     // 나라의 기질보다 그 대의 사람이 더 크게 작용한다 faith: null, forced: null,
    army: null, excom: 0, regent: 0, oracle: null, capt: null, exLiege: null, inc: 0, upk: 0 };
};
SIM.makeLord = makeLord;

const makeProv = (st, d) => {
  const T = D.TERRAIN[d.ter], l = st.lords[d.owner], nomad = D.CULTURE[l.cul].nomad, rot = l.tech.threeField ? 2 / 3 : 1 / 2;
  const side = d.sheep * .3 + (nomad ? d.horses * .25 : 0) + T.fish * Math.min(d.cleared * 4, 120 + d.cleared) * .22 + d.wood * .15;
  const yearFood = d.cleared * rot * (SIM.YIELD * T.fert * .95 - SIM.seedPer(T)) * .9 + side * 12 + d.pigs * 4.5;
  const pe = Math.max(40, Math.round(Math.min(nomad ? 1e9 : d.cleared * 4.1, yearFood / 12 * .86 - d.bu - d.cl)));
  const p = { id: d.id, n: d.n, x: d.x, y: d.y, ter: d.ter, owner: d.owner, fort: d.fort, cleared: d.cleared, arable: d.arable, wood: d.wood, woodMax: d.wood * 1.15 + 2, past: d.past,
    sheep: d.sheep, pigs: d.pigs, horses: d.horses, pe, bu: d.bu, cl: d.cl, food: 0, store: 0, seedStock: 0, sown: 0, harv: 1,
    bld: { granary: d.granary, mill: d.mill, market: d.market, shrine: d.shrine }, res: { iron: d.iron, salt: d.salt, vine: d.vine, spice: d.spice, herb: d.herb, stone: d.stone }, charter: !!d.charter,
    stock: {}, price: {}, sat: {}, dev: 0, unrest: 18, hunger: 0, plague: 0, immune: 0, levyOut: 0, tradeVol: 0, wxf: 1, fertMod: 1, occ: null, cul: l.cul, inc: 0, feast: 0, siege: null };
  const P = SIM.pop(p);
  p.food = P * 6.5; p.seedStock = d.cleared * rot * SIM.seedPer(T) * 1.05; p.store = 150 + (l.seat == p.id ? (l.kn * 3 + l.maa + l.merc + l.ha * .5) * 9 : 0);
  for (const g in D.GOODS) { p.stock[g] = 0; p.price[g] = D.GOODS[g].base; p.sat[g] = 1; }
  return p;
};

SIM.create = (seed = 1, world = 'feudal') => {
  const Wd = D.WORLDS[world] || D.WORLDS.feudal;
  const st = { seed, world, even: !!Wd.even, rs: seed | 0, t: 0, year: 1, m: 2, wx: { type: 'normal', mast: 1 }, prov: [], lords: [], edges: [], wars: [], tr: {}, log: [], stat: {}, nextWar: 1, houses: Wd.lords.length, faith: 20, prayers: [], nextPray: 1, nextEv: 1, ext: false, scale: 20, exiles: [], loans: [], faiths: {}, nextFaith: 1, hegemon: null, leagueAt: 0, leagueWar: 0 };
  st.edges = Wd.edges.map(([a, b, type], id) => ({ id, a, b, type, flow: 0 }));
  // 씨앗마다 형편이 다르다: 어느 판에서는 풍년이 이어진 뒤에, 어느 판에서는 돌림병이 지나간 뒤에 시작한다
  const luck = Wd.prov.map(() => .6 + SIM.rnd(st) * .8), arms = Wd.lords.map(() => .6 + SIM.rnd(st) * .8);
  st.lords = Wd.lords.map((l, i) => makeLord(st, { ...l, kn: Math.round(l.kn * arms[i]), maa: Math.round(l.maa * arms[i]), ha: Math.round((l.ha || 0) * arms[i]), tre: Math.round(l.tre * (1.6 - arms[i] * .6)) }));
  st.prov = Wd.prov.map((p, i) => makeProv(st, { ...p, cleared: Math.round(p.cleared * luck[i]), sheep: Math.round(p.sheep * luck[i]), pigs: Math.round(p.pigs * luck[i]), horses: Math.round(p.horses * luck[i]) }));
  st.adj = st.prov.map(() => []); for (const e of st.edges) { st.adj[e.a].push({ to: e.b, e }); st.adj[e.b].push({ to: e.a, e }); }
  for (const a of st.lords) for (const b of st.lords) if (a != b) { a.op[b.id] = SIM.baseOp(st, a, b); a.intel[b.id] = .3; a.grudge[b.id] = 0; }
  for (const l of st.lords) l.cd.war = 18 + Math.floor(SIM.rnd(st) * 60);       // 처음 몇 해는 서로 살핀다
  Wd.setup(st);
  for (const p of st.prov) SIM.ecoGoods(st, p, true);
  SIM.rollWeather(st);
  SIM.log(st, 'start', Wd.intro, { big: 1 });
  return st;
};

// 그림 쪽이 읽어 갈 사건 목록. '일곱 마을' 세계에서는 마을 번호와 길 번호가 game/js/realm.js와 같다
// 바깥 싸움 모드(st.ext)에서 엔진의 살림 계산은 우두머리들의 판단을 위한 어림일 뿐이다. 거기서 나온 사건은 shadow로 표시하니 화면에 내지 않는다
SIM.SHADOW = new Set(['famine', 'relief', 'build', 'trade', 'plague', 'revolt', 'charter', 'merc', 'tech', 'pray', 'answer', 'culture', 'church', 'desert']);
//   SIM.feed(st, 달)            그 달 뒤에 생긴 사건
//   SIM.feed(st, 0, 사건 id)    그 사건 뒤에 생긴 사건. id는 다시 쓰이지 않고 저장해도 남으므로, 불러온 뒤 같은 사건을 두 번 처리하지 않는다
// 장부 사건: 화면에 굳이 띄우지 않아도 되지만 fx는 꼭 적용해야 하는 것들
SIM.QUIET = new Set(['court', 'levy', 'garrison', 'due', 'move']);
SIM.feed = (st, since = 0, afterId = 0) => st.log.filter(e => e.t > since && e.id > afterId).map(e => {
  const seats = (e.lords || []).map(i => st.lords[i].seat), r = seats.length == 2 ? st.edges.find(x => (x.a == seats[0] && x.b == seats[1]) || (x.a == seats[1] && x.b == seats[0])) : null;
  return { id: e.id, t: e.t, year: e.y, month: e.m + 1, kind: e.kind, shadow: !!st.ext && SIM.SHADOW.has(e.kind), quiet: SIM.QUIET.has(e.kind), ...(e.route ? { goal: e.goal, target: e.target, route: e.route, roads: e.route.slice(1).map((b, i) => st.adj[e.route[i]].find(x => x.to == b).e.id) } : {}), text: e.text, big: !!e.big, lords: e.lords || [], villages: seats, road: r ? r.id : -1, place: e.prov ?? -1, hub: e.prov != null ? SIM.hub(st, st.prov[e.prov]) : -1, war: e.war ?? 0, ...(e.terms ? { terms: e.terms } : {}), ...(e.work ? { work: e.work, done: !!e.done } : {}), ...(e.creed ? { creed: e.creed } : {}), ...(e.improve ? { improve: e.improve } : {}), ...(e.help ? { help: e.help } : {}), ...(e.plan ? { plan: e.plan } : {}), ...(e.sub ? { sub: e.sub } : {}), ...(e.by != null ? { by: e.by, caught: !!e.caught } : {}), ...(e.field ? { field: true } : {}), fx: e.fx || [] };
});

SIM.step = st => {
  st.t++; st.m = (st.m + 1) % 12; if (st.m == 0) st.year++;
  if (st.m == 2) SIM.rollWeather(st);
  if (st.m == 0) SIM.newYear(st);
  for (const p of st.prov) SIM.ecoProv(st, p);
  SIM.trade(st);
  for (const l of st.lords) if (l.alive) SIM.finance(st, l);
  for (const l of st.lords) if (l.alive) SIM.think(st, l);
  SIM.warStep(st);
  SIM.polStep(st);
  SIM.faithStep(st);
  SIM.fateStep(st);
};
}
