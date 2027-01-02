// 화면 쪽과 맞닿는 곳: 한 달의 상태를 읽어 가는 SIM.view, 플레이어의 명령 SIM.command, 저장과 불러오기
// 규칙은 sim/만 계산한다. 화면은 여기서 읽기만 하고, 바꾸고 싶으면 SIM.command로 부탁한다.
{
const D = SIM.D, { clamp, log, pop } = SIM;

// 1. 이름 맞추기 ─────────────────────────────────────────────
// game/js/realm.js의 품목 번호 0~7 → 규칙 엔진의 재화. 가죽(7)은 모피와 한 칸으로 센다
D.ITEMS = ['grain', 'iron', 'horse', 'timber', 'salt', 'herb', 'stone', 'furs'];
// 문화마다 입는 모자와 옷(도감의 나라). 일곱 마을은 GPT가 제안한 대로 옛 여섯 나라와 자유 도시의 옷을 빌려 입는다
const LOOK = { yeoul: 'cone', soeul: 'bucket', baram: 'steppe', sol: 'wolf', sogeum: 'turban', mulan: 'hood', dol: 'town' };
for (const k in D.CULTURE) D.CULTURE[k].look = LOOK[k] || k;
// 축소 지도에서 어느 거점에 묶어 보일까. 일곱 마을 세계는 지방 = 거점, 큰 세계는 처음 주인의 나라를 따른다
const HUB = { cone: 0, bucket: 1, steppe: 2, wolf: 3, turban: 4, hood: 5, town: 6 };
SIM.hub = (st, p) => { if (st.world == 'seven') return p.id; const W = D.WORLDS[st.world]; return HUB[W.lords[W.prov[p.id].owner].cul]; };
// 놀이 화면의 철: 0 봄(3~5월) 1 여름 2 가을 3 겨울
SIM.season = st => Math.floor(((st.m + 10) % 12) / 3);

// 2. 한 달의 상태 ─────────────────────────────────────────────
const r1 = x => Math.round(x * 10) / 10;
SIM.view = st => {
  const lords = st.lords.filter(l => l.alive), winter = st.m == 11 || st.m < 2;
  return {
    t: st.t, year: st.year, month: st.m + 1, season: SIM.season(st), weather: st.wx.type, weatherName: SIM.WX[st.wx.type].n, faith: r1(st.faith),
    villages: st.prov.map(p => {
      const l = st.lords[p.owner], top = SIM.top(st, l), P = pop(p), a = lords.filter(o => o.army && o.army.at == p.id);
      return {
        id: p.id, hub: SIM.hub(st, p), name: p.n, terrain: p.ter, look: D.CULTURE[p.cul].look,
        owner: l.id, top: top.id, occupiedBy: p.occ,
        pop: Math.round(P), farmers: Math.round(p.pe), townsfolk: Math.round(p.bu), clergy: Math.round(p.cl),
        away: Math.round(p.levyOut),                                 // 군대에 나가 있는 일손. 인구에서는 빼지 않는다
        food: Math.round(p.food), foodMonths: r1(p.food / (P + 1)), store: Math.round(p.store),
        sown: Math.round(p.sown), harvest: r1(p.harv ?? 1), weatherFactor: r1(p.wxf), hunger: r1(p.hunger * 100),
        order: Math.round(100 - p.unrest), ruin: r1(p.dev), plague: p.plague > 0,
        fort: p.fort, buildings: { ...p.bld }, charter: !!p.charter, wood: Math.round(p.wood), sheep: Math.round(p.sheep), pigs: Math.round(p.pigs), horses: Math.round(p.horses),
        items: D.ITEMS.map(k => k == 'grain' ? Math.round(p.food) : r1(p.stock[k] || 0)), goods: Object.fromEntries(Object.keys(D.GOODS).map(k => [k, r1(p.stock[k] || 0)])),
        siege: p.siege ? { by: p.siege.by, months: st.t - p.siege.start } : null,
        armies: a.map(o => o.id), bless: p.bless && p.bless.until > st.t ? p.bless.k : null,
        pray: (st.prayers.find(q => q.prov == p.id) || {}).k || null,
        living: SIM.living(st, p),                                                                    // 이 땅이 먹여 살릴 수 있는 사람 수와 그 내역
        waste: !!p.waste, wasteYears: p.waste ? Math.floor((st.t - p.waste) / 12) : 0,               // 불타 버려진 땅
        held: !!p.held && !p.waste,                                                                   // 빼앗은 지 얼마 안 돼 수비대가 지키는 땅
        work: p.work ? { kind: p.work.kind, pct: Math.round(p.work.paid / p.work.cost * 100) } : null, great: [...(p.great || [])],   // 짓고 있는 대역사와 다 지은 것
        creed: p.creed ? { id: p.creed, name: st.faiths[p.creed].n, share: Math.round(p.creedShare * 100) } : null,   // 퍼지고 있는 새 가르침
      };
    }),
    roads: st.edges.map(e => {
      const A = SIM.top(st, st.lords[st.prov[e.a].owner]), B = SIM.top(st, st.lords[st.prov[e.b].owner]), same = A == B, T = same ? {} : st.tr[SIM.key(A.id, B.id)] || {};      // 읽기만 한다: SIM.tr은 없는 칸을 새로 만든다
      const w = same ? null : st.wars.find(w => !w.over && SIM.hostile(st, A.id, B.id) && [w.a, w.d, ...w.al, ...w.dl].includes(A.id) && [w.a, w.d, ...w.al, ...w.dl].includes(B.id));
      return { id: e.id, a: e.a, b: e.b, type: e.type, closed: winter && !!D.ROUTE[e.type].winterClosed, flow: r1(e.flow), same,
        trust: same ? 100 : Math.round((A.op[B.id] + B.op[A.id]) / 2), pact: !!T.pact, ally: (T.ally || 0) > st.t || !!T.marriage, allyUntil: (T.ally || 0) > st.t ? T.ally : 0, marriage: !!T.marriage, truce: T.truce > st.t, embargo: !!T.embargo,
        tribute: T.tribute ? { from: T.tribute.from, to: T.tribute.to } : null, war: w ? w.id : 0 };
    }),
    lords: lords.map(l => ({ id: l.id, name: l.nm, title: D.CULTURE[l.cul].title, culture: l.cul, look: D.CULTURE[l.cul].look, seat: l.seat, liege: l.liege, age: Math.floor(l.age), regent: l.regent > 0, generation: l.gen,
      virtues: { ...l.v }, faults: SIM.faults(l.v), ambition: r1(l.amb), faith: SIM.faithOf(l), faithName: l.faith ? st.faiths[l.faith].n : null, forcedBy: l.forced ?? null, house: l.house, silver: Math.round(l.tre), troops: { kn: l.kn, maa: l.maa, merc: l.merc, ha: l.ha }, lands: SIM.own(st, l).map(p => p.id) })),
    armies: lords.filter(l => l.army).map(l => { const a = l.army; return { lord: l.id, look: D.CULTURE[l.cul].look, at: a.at, next: a.path[0] ?? null, to: a.path.length ? a.path[a.path.length - 1] : a.at,
      mode: a.mode, men: SIM.men(a), kinds: { kn: a.kn, maa: a.maa, merc: a.merc, ha: a.ha, lev: a.lev }, morale: r1(a.mor), months: a.months, war: a.war }; }),
    relations: lords.filter(l => l.liege == null).flatMap(a => lords.filter(b => b.liege == null && b.id > a.id).map(b => { const T = st.tr[SIM.key(a.id, b.id)] || {}, ab = Math.round(a.op[b.id] || 0), ba = Math.round(b.op[a.id] || 0), lo = Math.min(ab, ba);
      return { a: a.id, b: b.id, ab, ba, tag: SIM.hostile(st, a.id, b.id) ? 'war' : T.marriage ? 'kin' : (T.ally || 0) > st.t ? 'ally' : lo <= -35 ? 'foe' : lo >= 35 ? 'friend' : 'neutral' }; })),   // 우두머리끼리의 사이
    brewing: SIM.brewing(st), spots: SIM.spots(st),                                                   // 곧 터질 일과 지금 볼 만한 곳
    hegemon: st.hegemon,                                                                              // 땅의 넷에 하나 넘게 쥔 나라의 우두머리 (없으면 null)
    exiles: st.exiles.map(e => ({ name: e.nm, home: e.home, years: Math.floor((st.t - e.t) / 12) })),   // 쫓겨나 떠도는 옛 주인들
    loans: st.loans.filter(x => !x.over).map(x => ({ from: x.from, to: x.to, left: Math.round(x.left), due: x.due })),
    faiths: Object.entries(st.faiths).filter(([, f]) => !f.dead).map(([id, f]) => ({ id, name: f.n, born: f.at, villages: st.prov.filter(p => p.creed == id).map(p => p.id), rulers: st.lords.filter(l => l.alive && l.faith == id).map(l => l.id) })),
    wars: st.wars.filter(w => !w.over).map(w => ({ id: w.id, attacker: w.a, defender: w.d, attackers: [w.a, ...w.al], defenders: [w.d, ...w.dl], goal: w.goal, target: w.target, score: Math.round(w.score), months: st.t - w.start })),
    prayers: st.prayers.map(q => ({ ...q, cost: SIM.ANSWER[q.k].cost, can: st.faith >= SIM.ANSWER[q.k].cost })),
  };
};

// 3. 기도와 응답 ─────────────────────────────────────────────
// 플레이어가 쓰는 신앙(st.faith)은 영주의 믿음(l.piety)과 따로 센다. 사당이 많고 마을이 평안하면 천천히 찬다.
SIM.ANSWER = {
  rain:   { n: '비',     cost: 14, ask: '비를 빈다',         done: '에 단비가 내렸다. 마른 밭이 살아났다.' },
  food:   { n: '먹을 것', cost: 10, ask: '먹을 것을 빈다',   done: '에 물고기 떼와 사슴 무리가 몰려왔다. 두 달은 버틴다.' },
  peace:  { n: '평안',   cost: 8,  ask: '마을의 평안을 빈다', done: ' 사람들의 성난 마음이 가라앉았다.' },
  shield: { n: '가호',   cost: 16, ask: '성벽을 지켜 달라고 빈다', done: '의 성벽에 가호가 내렸다. 지키는 이들이 힘을 낸다.' },
};
const wants = (st, p) => p.siege ? 'shield' : p.hunger > .03 ? 'food' : st.wx.type == 'dry' && st.m >= 3 && st.m <= 6 && p.wxf < .85 && p.sown > 0 ? 'rain' : p.unrest > 55 ? 'peace' : null;
SIM.faithStep = st => {
  st.faith = clamp(st.faith + .2 + st.prov.reduce((s, p) => s + p.bld.shrine * .03, 0) * 7 / st.prov.length, 0, 100);   // 마을 수가 달라도 같은 빠르기
  st.prayers = st.prayers.filter(q => q.until > st.t && wants(st, st.prov[q.prov]) == q.k);          // 때가 지났거나 걱정이 사라진 기도는 거둔다
  for (const p of st.prov) {
    const k = wants(st, p); if (!k || st.prayers.some(q => q.prov == p.id) || (p.prayCd?.[k] || 0) > st.t) continue;
    (p.prayCd ??= {})[k] = st.t + 12;
    st.prayers.push({ id: st.nextPray++, prov: p.id, hub: SIM.hub(st, p), k, at: st.t, until: st.t + 4 });
    log(st, 'pray', `${p.n} 사람들이 사당에 모여 ${SIM.ANSWER[k].ask}.`, { prov: p.id });
  }
};
// 화면이 규칙에 부탁하는 길은 이것 하나. 같은 명령을 같은 달에 넣으면 언제나 같은 결과가 나온다
//   SIM.command(st, { type: 'answer', prayer: 기도 id })            → { ok, cost, faith } 또는 { ok: false, why }
SIM.command = (st, c) => {
  if (c.type != 'answer') return { ok: false, why: 'unknown' };
  const q = st.prayers.find(q => q.id == c.prayer); if (!q) return { ok: false, why: 'gone' };
  const A = SIM.ANSWER[q.k], p = st.prov[q.prov], l = st.lords[p.owner]; if (st.faith < A.cost) return { ok: false, why: 'faith', need: A.cost, faith: r1(st.faith) };
  st.faith -= A.cost; st.prayers = st.prayers.filter(x => x != q);
  if (q.k == 'rain') p.wxf = Math.max(p.wxf, 1.05);
  else if (q.k == 'food') { p.food += pop(p) * 2; p.hunger = 0; }
  else if (q.k == 'peace') p.unrest = clamp(p.unrest - 25, 0, 100);
  p.bless = { k: q.k, until: st.t + 6 }; p.unrest = clamp(p.unrest - 3, 0, 100); l.piety = clamp(l.piety + 3, 0, 100);
  log(st, 'answer', `${p.n}${A.done}`, { prov: p.id, big: 1 });
  return { ok: true, k: q.k, village: p.id, cost: A.cost, faith: r1(st.faith) };
};

// 4. 1단계 연결: 마을 살림과 싸움은 화면 쪽이 맡고, 규칙 엔진은 우두머리들의 결정만 맡는다 ─────────────
//   st.ext = true;                       이때부터 엔진은 군대를 움직이지 않고 싸움의 결과를 기다린다
//   SIM.sync(st, 마을 번호, { … })       달마다, SIM.step 앞에. 화면 쪽 마을의 형편을 엔진에 알린다. 준 칸만 덮어쓴다
//     people     주민 수 (화면의 6~32명). 엔진 인구 = people x st.scale
//     foodMonths 먹을 것이 몇 달 치 남았나
//     order      질서 0~100
//     fort       성벽 0~4 (울타리 1, 돌 성벽 2, 망루나 대장간이 있으면 +1씩)
//     silver     우두머리의 은 (엔진 단위. 화면의 금화에 곱할 값은 화면 쪽이 정한다)
//     market, shrine, granary, mill      건물 단계 0~3
//     hungry     이번 달 굶었는가
SIM.sync = (st, i, o) => {
  const p = st.prov[i], l = st.lords[p.owner]; if (!p) return false;
  if (o.people != null) { p.pe = Math.max(20, o.people * st.scale - p.bu - p.cl); p.xPeople = o.people; }
  if (o.foodMonths != null) p.food = o.foodMonths * pop(p);
  if (o.hungry != null) p.hunger = o.hungry ? .1 : 0;
  if (o.order != null) p.unrest = clamp(100 - o.order, 0, 100);
  if (o.fort != null) p.fort = clamp(Math.round(o.fort), 0, 4);
  if (o.silver != null) { p.xSilver = Math.max(0, o.silver); if (l.seat == p.id) l.tre = p.xSilver; }
  if (o.attack != null) p.xAtk = Math.max(0, o.attack); if (o.defense != null) p.xDef = Math.max(0, o.defense);
  for (const k of ['market', 'shrine', 'granary', 'mill']) if (o[k] != null) p.bld[k] = clamp(Math.round(o[k]), 0, 3);
  return true;
};
// 화면 쪽에서 치른 싸움의 결과를 한 번만 받는다. 같은 전쟁에 두 번 부르면 두 번째는 { ok: false, why: 'over' }
//   SIM.resolve(st, 전쟁 id, { win: 'attacker' | 'defender' | 'draw' })  → { ok, over, goal, text }
//   이기면 전쟁의 목적대로 엔진이 매듭짓는다: 약탈은 돌아가고, 굴복은 봉신이나 조공으로, 정복은 땅의 주인이 바뀐다
SIM.resolve = (st, id, r) => {
  const w = st.wars.find(w => w.id == id); if (!w) return { ok: false, why: 'unknown' }; if (w.over) return { ok: false, why: 'over' };
  const A = st.lords[w.a], Dn = st.lords[w.d], n0 = st.log.length;
  const ransom = (cap, win) => { const pay = Math.round(clamp(cap.tre * .3, 50, 3000)); if (cap.tre < pay) return; cap.tre -= pay; win.tre += pay; cap.pres = clamp(cap.pres - 8, 0, 100);
    SIM.log(st, 'ransom', `${SIM.nm(cap)}이(가) 싸움터에서 사로잡혔다. 은 ${pay}닢의 몸값을 치르고서야 풀려났다.`, { lords: [cap.id, win.id], big: 1, fx: [{ k: 'gold', n: Math.max(1, Math.round(pay / 10)), from: cap.seat, to: win.seat }] }); };
  if (st.ext && r.win == 'defender' && SIM.rnd(st) < .14 + A.v.yong * .015) ransom(A, Dn); else if (st.ext && r.win == 'attacker' && w.goal == 'raid' && SIM.rnd(st) < .1) ransom(Dn, A);
  if (r.win == 'attacker' && w.plan && ['night', 'feint', 'ruse'].includes(w.plan.a)) Dn.wary = st.t + 180;   // 한 번 속은 쪽은 열다섯 해 동안 밤낮으로 망을 본다
  if (r.win == 'attacker') { w.score = 60; A.wex += 4; Dn.wex += 8; SIM.grudge(st, Dn, A.id, 15, `${A.nm}에게 싸움에서 졌다`);
    if (w.goal == 'raid') { A.pres = clamp(A.pres + 4, 0, 100); SIM.endWar(st, w, 'att', `${SIM.nm(A)}의 무리가 ${st.prov[w.target].n}을(를) 털고 돌아갔다.`); } else SIM.settle(st, w); }
  else if (r.win == 'defender') { w.score = -60; A.wex += 8; Dn.wex += 4; SIM.repel(st, w); }
  else SIM.endWar(st, w, 'none', `${SIM.nm(A)}와(과) ${SIM.nm(Dn)}은(는) 승부를 내지 못하고 싸움을 그만두었다.`);
  return { ok: true, over: w.over, goal: w.goal, attacker: w.a, defender: w.d, text: st.log.length > n0 ? st.log[st.log.length - 1].text : '' };
};

// 5. 저장과 불러오기 ─────────────────────────────────────────
SIM.save = st => JSON.stringify(st, (k, v) => k == 'adj' ? undefined : v);
SIM.load = json => { const st = JSON.parse(json); st.adj = st.prov.map(() => []); for (const e of st.edges) { st.adj[e.a].push({ to: e.b, e }); st.adj[e.b].push({ to: e.a, e }); }
  st.exiles ||= []; st.loans ||= []; st.faiths ||= {}; st.nextFaith ||= 1; st.leagueAt ||= 0; st.leagueWar ||= 0; if (st.hegemon === undefined) st.hegemon = null;     // 옛 저장본에는 없던 것들
  for (const l of st.lords) { const C = D.CULTURE[l.cul]; l.amb ??= C.ambition; l.raidy ??= C.raid; }
  return st; };

// 6. 보여 주기 위한 것: 전조, 볼거리, 장면 대본 ──────────────────
// 셋 다 읽기만 한다. 주사위(st.rs)를 건드리지 않으므로 보든 안 보든 역사는 같다.
const pct = x => Math.round(clamp(x, 0, 1) * 100);
// 곧 터질 수 있는 일. 화면은 이것으로 조짐을 그린다: 밤에 모여 수군대는 사람들, 창을 가는 병사, 늙은 영주의 침상
const WHY = { tax: '세금과 부역이 무겁다', hunger: '배가 고프다', foreign: '남의 깃발 아래 있다', creed: '새 가르침을 영주가 막는다' };
const BREW = {
  revolt: (st, x, p) => `${p.n}에 불만이 쌓인다. ${WHY[x.why]}.`, hunger: (st, x, p) => `${p.n}의 곳간이 비어 간다.`,
  creed: (st, x, p) => `${p.n}에 ${st.faiths[x.creed].n}이(가) 퍼지고 있다.`, war: (st, x, p, l) => `${l.nm}이(가) ${p.n}을(를) 노려본다.`,
  succession: (st, x, p, l) => x.why == 'regent' ? `어린 ${l.nm} 대신 섭정이 다스린다.` : x.why == 'noheir' ? `${l.nm}은(는) 늙었고 뒤를 이을 자식이 없다.` : `${l.nm}이(가) 늙었다. 다음 주인을 두고 말이 돈다.`,
  default: (st, x, p, l) => `${l.nm}이(가) ${st.lords[x.to].nm}에게 진 빚을 밀렸다.`, return: (st, x, p) => `쫓겨난 ${x.name} 집안이 옛 땅 ${p.n}을(를) 잊지 않았다.`,
  league: (st, x, p, l) => `${l.nm}이(가) 너무 커졌다. 이웃들이 서로 사신을 보낸다.`,
};
SIM.brewing = st => { const out = [];
  for (const p of st.prov) { if (p.waste) continue; const l = st.lords[p.owner];
    if (p.unrest > 55) out.push({ k: 'revolt', at: p.id, pct: pct((p.unrest - 55) / 40), why: p.held ? 'foreign' : p.hunger > .04 ? 'hunger' : p.creed && p.creedShare > .3 && SIM.faithOf(l) != p.creed ? 'creed' : 'tax' });
    if (p.hunger > .04) out.push({ k: 'hunger', at: p.id, pct: pct(.4 + p.hunger * 3) });
    if (p.creed && p.creedShare > .2 && p.creedShare < .6 && SIM.faithOf(l) != p.creed) out.push({ k: 'creed', at: p.id, pct: pct(p.creedShare / .6), creed: p.creed }); }
  for (const l of st.lords) { if (!l.alive || l.liege != null) continue;
    if (l.eye && st.t - l.eye.t <= 12 && l.eye.u >= .6 && st.lords[l.eye.n].alive && !SIM.hostile(st, l.id, l.eye.n) && (l.cd.war || 0) <= st.t + 6) out.push({ k: 'war', at: l.eye.p, by: l.id, from: l.seat, pct: pct(l.eye.u), goal: l.eye.goal });
    if (l.regent > 0) out.push({ k: 'succession', at: l.seat, by: l.id, pct: 60, why: 'regent' }); else if (l.age >= 58) out.push({ k: 'succession', at: l.seat, by: l.id, pct: pct((l.age - 55) / 20), why: l.heir ? 'old' : 'noheir' }); }
  for (const x of st.loans) if (x.miss > 0 && !x.over && st.lords[x.to].alive) out.push({ k: 'default', at: st.lords[x.to].seat, by: x.to, to: x.from, pct: 80 });
  for (const e of st.exiles) if (st.t - e.t > 36) out.push({ k: 'return', at: e.home, pct: pct((st.t - e.t) / 240), name: e.nm });
  if (st.hegemon != null && st.lords[st.hegemon]) out.push({ k: 'league', at: st.lords[st.hegemon].seat, by: st.hegemon, pct: 70 });
  for (const x of out) x.say = SIM.josa(BREW[x.k](st, x, st.prov[x.at], x.by != null ? st.lords[x.by] : null));   // 한 줄 설명
  return out.sort((a, b) => b.pct - a.pct); };
// 지금 볼 만한 곳. 자리를 비운 화면이 스스로 찾아가 보여 줄 차례표로 쓴다
const PRI = { war: 100, peace: 90, fall: 88, rise: 84, revolt: 82, sabotage: 80, succ: 76, rebel: 74, faith: 66, plague: 64, famine: 62, charter: 60, demand: 48, relief: 44, works: 58, settle: 56, ransom: 54, default: 52, league: 50, marriage: 46, loan: 40, improve: 30, alms: 30, waste: 30, rebuild: 28 };
SIM.spots = st => { const out = [];
  for (const w of st.wars) if (!w.over) { const e = st.log.find(e => e.kind == 'war' && e.war == w.id); out.push({ k: 'war', at: w.target, from: st.lords[w.a].seat, war: w.id, pri: 100, plan: w.plan ? w.plan.a : null, ...(e ? { event: e.id } : {}), say: SIM.josa(`${st.lords[w.a].nm}의 군대가 ${st.prov[w.target].n}(으)로 간다.`) }); }
  for (let i = st.log.length - 1; i >= 0 && st.t - st.log[i].t <= 2; i--) { const e = st.log[i]; if (PRI[e.kind] && e.kind != 'war') out.push({ k: e.kind, at: e.prov ?? (e.lords && e.lords.length ? st.lords[e.lords[0]].seat : 0), pri: PRI[e.kind] - (st.t - e.t) * 8 + (e.big ? 6 : 0), event: e.id, ...(e.sub ? { sub: e.sub } : {}), say: e.text }); }
  for (const p of st.prov) { if (p.work) out.push({ k: 'works', at: p.id, pri: 34, say: SIM.josa(`${p.n}에 큰 공사가 한창이다.`) }); if (p.waste) out.push({ k: 'ruin', at: p.id, pri: 26, say: SIM.josa(`${p.n}은(는) 불타 버려진 땅이다.`) }); if (p.held && !p.waste && st.t - p.held <= 24) out.push({ k: 'garrison', at: p.id, pri: 24, say: SIM.josa(`${p.n}을(를) 남의 수비대가 지킨다.`) }); }
  for (const b of SIM.brewing(st)) if (b.pct >= 60 && !['return', 'league'].includes(b.k) && !(b.k == 'succession' && b.pct < 80)) out.push({ k: 'brewing', what: b.k, at: b.at, pri: 20 + b.pct / 4, say: b.say });   // 몇 해씩 이어지는 조짐(망명자, 동맹, 늙어 가는 영주)은 차례표에 올리지 않는다
  return out.sort((a, b) => b.pri - a.pri).slice(0, 10); };

// 장면 대본. 한 사건을 몇 개의 박자로 푼다. 박자 = { k 동작, who 누가(a 치는 쪽, d 막는 쪽, folk 마을 사람, lord 영주), at 어디서, say 한 줄 }
const B = (k, who, at, say) => ({ k, who, at, say });   // 전쟁의 박자에는 ph가 더 붙는다: go 가는 길, plan 계책, fight 맞붙기, end 끝
const SCENES = {
  'revolt:won': [B('murmur', 'folk', 'square', '밤마다 우물가에 사람이 모인다'), B('gather', 'folk', 'square', '쇠스랑과 도리깨를 든 사람들이 광장을 메운다'), B('march', 'folk', 'hall', '영주의 집으로 몰려간다'), B('yield', 'lord', 'hall', '영주가 나와 세금과 부역을 줄이겠다고 한다'), B('cheer', 'folk', 'square', '사람들이 흩어져 집으로 돌아간다')],
  'revolt:crushed': [B('murmur', 'folk', 'square', '밤마다 우물가에 사람이 모인다'), B('gather', 'folk', 'square', '쇠스랑과 도리깨를 든 사람들이 광장을 메운다'), B('charge', 'd', 'square', '영주의 병사들이 창을 세우고 밀고 들어온다'), B('flee', 'folk', 'field', '사람들이 밭과 숲으로 흩어진다'), B('mourn', 'folk', 'church', '다음 날 종이 울린다')],
  'rebel': [B('parley', 'lord', 'hall', '주군의 사신이 빈손으로 돌아간다'), B('banner', 'lord', 'hall', '주군의 깃발을 내리고 제 깃발만 남긴다'), B('muster', 'd', 'gate', '병사들이 문을 닫아건다')],
  'succ': [B('mourn', 'folk', 'church', '종이 울리고 관이 교회로 간다'), B('crown', 'lord', 'hall', '새 주인이 자리에 앉는다'), B('oath', 'folk', 'hall', '마을 어른들이 차례로 맹세한다')],
  'succ:dispute': [B('mourn', 'folk', 'church', '종이 울리고 관이 교회로 간다'), B('quarrel', 'lord', 'hall', '두 무리가 자리 앞에서 맞선다'), B('melee', 'd', 'hall', '칼이 뽑히고 한쪽이 쫓겨난다'), B('crown', 'lord', 'hall', '이긴 쪽이 자리에 앉는다')],
  'sabotage:granary': [B('sneak', 'a', 'back', '달 없는 밤, 낯선 그림자가 울타리를 넘는다'), B('burn', 'a', 'barn', '곳간 지붕에서 불길이 오른다'), B('alarm', 'folk', 'square', '종이 울리고 사람들이 물동이를 들고 뛴다')],
  'sabotage:cattle': [B('sneak', 'a', 'field', '밤 풀밭에 낯선 사람 둘'), B('drive', 'a', 'road', '소 떼가 소리 없이 길로 몰려 나간다'), B('alarm', 'folk', 'field', '아침에 빈 울타리를 본다')],
  'sabotage:rumor': [B('murmur', 'a', 'market', '장터에서 떠돌이 장수가 귓속말을 한다'), B('murmur', 'folk', 'square', '우물가마다 같은 이야기가 돈다'), B('quarrel', 'folk', 'hall', '영주의 집 앞에서 언성이 높아진다')],
  'sabotage:gate': [B('sneak', 'a', 'gate', '해 진 뒤 문지기에게 다가가는 사람'), B('bribe', 'a', 'gate', '작은 주머니가 손에서 손으로 건너간다')],
  'caught': [B('seize', 'd', 'gate', '병사들이 달아나는 자를 붙잡는다'), B('trial', 'lord', 'hall', '누가 보냈는지 캐묻는다')],
  'plague': [B('sick', 'folk', 'house', '집집마다 문에 표시가 그어진다'), B('shut', 'folk', 'house', '골목이 텅 빈다'), B('cart', 'folk', 'road', '덮개 씌운 수레가 마을 밖으로 나간다'), B('mourn', 'folk', 'church', '종이 온종일 울린다')],
  'faith:preach': [B('arrive', 'folk', 'road', '맨발의 떠돌이가 길을 걸어온다'), B('preach', 'folk', 'square', '상자 위에 올라 말하고 사람들이 둘러선다'), B('murmur', 'folk', 'square', '밤에 헛간에 등불이 켜진다')],
  'faith:spread': [B('arrive', 'folk', 'road', '장사꾼의 수레에 설교자가 함께 타고 온다'), B('preach', 'folk', 'market', '장터 한쪽에 사람들이 둘러선다')],
  'faith:crush': [B('preach', 'folk', 'square', '모임이 한창이다'), B('charge', 'd', 'square', '병사들이 등불을 차고 사람들을 흩는다'), B('flee', 'folk', 'wood', '몇은 숲으로 달아난다')],
  'faith:uprising': [B('gather', 'folk', 'square', '등불을 든 사람들이 광장을 메운다'), B('march', 'folk', 'hall', '영주의 집으로 몰려간다'), B('banner', 'folk', 'hall', '옛 깃발이 내려가고 새 깃발이 오른다')],
  'faith:convert': [B('preach', 'folk', 'hall', '설교자가 영주의 집에 불려 간다'), B('kneel', 'lord', 'hall', '영주가 무릎을 꿇는다'), B('cheer', 'folk', 'square', '광장에 등불이 늘어선다')],
  'works:start': [B('measure', 'folk', 'site', '말뚝을 박고 줄을 친다'), B('haul', 'folk', 'road', '돌 실은 수레가 줄지어 들어온다')],
  'works:pay': [B('haul', 'folk', 'road', '돌과 나무가 들어온다'), B('build', 'folk', 'site', '비계 위에서 석공들이 일한다')],
  'works:done': [B('build', 'folk', 'site', '마지막 돌이 올라간다'), B('cheer', 'folk', 'site', '종이 울리고 온 마을이 모인다'), B('feast', 'folk', 'square', '긴 식탁이 차려진다')],
  'improve:assart': [B('fell', 'folk', 'wood', '도끼질 소리가 숲에 울린다'), B('burn', 'folk', 'wood', '그루터기를 태운다'), B('plough', 'folk', 'field', '새 땅에 첫 쟁기가 들어간다')],
  'improve:drain': [B('dig', 'folk', 'field', '젖은 땅에 긴 도랑을 판다'), B('plough', 'folk', 'field', '물이 빠진 땅을 간다')],
  'improve:boats': [B('build', 'folk', 'shore', '물가에서 배의 뼈대를 세운다'), B('launch', 'folk', 'shore', '새 배를 물에 민다')],
  'improve:flock': [B('drive', 'folk', 'road', '양 떼가 길을 따라 들어온다'), B('graze', 'folk', 'field', '풀밭에 흰 점이 늘었다')],
  'peace:tribute': [B('parley', 'lord', 'hall', '사신이 문서를 들고 온다'), B('cart', 'd', 'road', '돈궤를 실은 수레가 떠난다')],
  'peace:vassal': [B('parley', 'lord', 'gate', '이긴 쪽 영주가 말에서 내리지 않고 기다린다'), B('kneel', 'lord', 'gate', '진 쪽 영주가 무릎을 꿇고 손을 내민다'), B('banner', 'lord', 'hall', '큰 깃발 아래 작은 깃발이 걸린다')],
  'peace:puppet': [B('march', 'a', 'hall', '병사들이 영주의 집에 들어간다'), B('exile', 'lord', 'road', '옛 영주가 보따리를 메고 나간다'), B('crown', 'lord', 'hall', '낯선 사람이 자리에 앉는다')],
  'peace:annex': [B('banner', 'a', 'hall', '옛 깃발이 내려가 땅에 눕는다'), B('march', 'a', 'gate', '수비대가 줄지어 들어온다'), B('exile', 'lord', 'road', '옛 영주의 식구가 길을 떠난다')],
  'peace:raze': [B('loot', 'a', 'house', '집집마다 짐을 끌어낸다'), B('burn', 'a', 'house', '지붕에 불을 놓는다'), B('flee', 'folk', 'road', '사람들이 보따리를 메고 길로 나선다'), B('home', 'a', 'road', '군대가 떠나고 연기만 남는다')],
  'peace:free': [B('banner', 'd', 'hall', '큰 나라의 깃발이 내려간다'), B('cheer', 'folk', 'square', '조공을 바치던 마을마다 종이 울린다')],
  'peace:none': [B('parley', 'lord', 'gate', '두 쪽 사신이 경계의 돌 앞에서 만난다'), B('home', 'a', 'road', '군대가 깃발을 말고 돌아간다')],
  'loan:pay': [B('cart', 'd', 'road', '빚 갚을 은을 실은 수레가 떠난다')], 'loan:paid': [B('cart', 'd', 'road', '마지막 돈궤가 떠난다'), B('cheer', 'lord', 'hall', '빚 문서를 불에 넣는다')],
  'faith:fade': [B('murmur', 'folk', 'square', '헛간의 등불이 하나둘 꺼진다')],
  'fall': [B('exile', 'lord', 'road', '영주의 식구가 보따리를 메고 떠난다'), B('banner', 'a', 'hall', '문 위의 문장이 떼어진다')],
  'rise': [B('arrive', 'folk', 'road', '사람들이 폐허로 모여든다'), B('build', 'folk', 'site', '탄 자리에 천막과 첫 집이 선다'), B('banner', 'lord', 'site', '새 깃발이 오른다')],
  'settle': [B('arrive', 'folk', 'road', '짐수레와 식구들이 줄지어 온다'), B('build', 'folk', 'site', '새 집의 뼈대가 선다')],
  'release': [B('banner', 'a', 'hall', '수비대가 깃발을 거둔다'), B('arrive', 'lord', 'road', '옛 주인이 돌아온다'), B('cheer', 'folk', 'square', '사람들이 문까지 마중 나온다')],
  'ransom': [B('seize', 'a', 'field', '말에서 떨어진 영주가 붙잡힌다'), B('cart', 'd', 'road', '돈궤를 든 사신이 달려온다'), B('home', 'lord', 'road', '풀려난 영주가 말없이 돌아간다')],
  'loan:lend': [B('parley', 'lord', 'hall', '두 영주가 마주 앉는다'), B('cart', 'a', 'road', '돈궤가 이웃 마을로 간다')],
  'default': [B('arrive', 'a', 'gate', '빚 받으러 온 사신이 문 앞에 선다'), B('shut', 'd', 'gate', '문이 열리지 않는다'), B('home', 'a', 'road', '사신이 빈손으로 돌아간다')],
  'alms': [B('gather', 'folk', 'barn', '곳간 앞에 줄이 선다'), B('give', 'lord', 'barn', '자루마다 곡식을 퍼 준다')],
  'waste': [B('feast', 'lord', 'hall', '영주의 집에 밤새 불이 켜져 있다'), B('cart', 'folk', 'road', '비단과 포도주 실은 수레가 들어온다')],
  'rebuild': [B('haul', 'folk', 'road', '나무를 실어 온다'), B('build', 'folk', 'house', '무너진 지붕을 다시 얹는다')],
  'marriage': [B('arrive', 'lord', 'road', '신부의 행렬이 꽃을 꽂고 온다'), B('oath', 'lord', 'church', '교회 문 앞에서 손을 맞잡는다'), B('feast', 'folk', 'square', '두 마을 사람이 한 식탁에 앉는다')],
  'ally': [B('parley', 'lord', 'gate', '두 영주가 경계의 돌 앞에서 만난다'), B('oath', 'lord', 'gate', '칼자루에 손을 얹고 맹세한다')],
  'betray': [B('parley', 'lord', 'hall', '사신이 찢어진 문서를 내던진다')],
  'league': [B('parley', 'lord', 'gate', '세 마을의 사신이 밤에 만난다'), B('oath', 'lord', 'gate', '깃발 셋을 한 끈으로 묶는다')],
  'plague:end': [B('arrive', 'folk', 'house', '덧문이 하나둘 열린다'), B('gather', 'folk', 'square', '살아남은 사람들이 광장에서 서로를 센다')],
  'famine': [B('gather', 'folk', 'barn', '빈 곳간 앞에 사람들이 서 있다'), B('graze', 'folk', 'wood', '숲에서 도토리와 풀뿌리를 줍는다'), B('cart', 'folk', 'road', '몇 집은 짐을 싸서 길을 나선다')],
  'relief': [B('cart', 'lord', 'road', '곡식 수레가 줄지어 들어온다'), B('give', 'lord', 'barn', '자루마다 곡식을 퍼 준다')],
  'charter': [B('gather', 'folk', 'market', '장사꾼들이 장터에 모인다'), B('parley', 'lord', 'hall', '돈궤와 문서가 오간다'), B('banner', 'folk', 'market', '장터에 장사꾼들의 깃발이 오른다')],
  'demand': [B('arrive', 'a', 'gate', '이웃의 사신이 문 앞에 선다'), B('parley', 'lord', 'hall', '무릎 꿇으라는 말을 전한다'), B('home', 'a', 'road', '사신이 돌아간다')],
  'vassal': [B('parley', 'lord', 'gate', '큰 이웃의 사신을 맞는다'), B('kneel', 'lord', 'hall', '싸우지 않고 무릎을 꿇는다'), B('banner', 'lord', 'hall', '큰 깃발 아래 작은 깃발이 걸린다')],
  'tribute': [B('parley', 'lord', 'gate', '담 밖에 늘어선 군대를 본다'), B('cart', 'd', 'road', '돈궤 수레가 문을 나선다')],
  'omen': [B('gather', 'a', 'square', '병사들이 둘러선 가운데 제비를 뽑는다'), B('home', 'a', 'house', '칼을 도로 꽂고 흩어진다')],
  'merc': [B('arrive', 'a', 'road', '낯선 깃발의 무리가 들어온다'), B('give', 'lord', 'hall', '은을 세어 건넨다')],
  'desert': [B('quarrel', 'a', 'hall', '삯을 달라는 용병들이 영주의 집 앞에 선다'), B('loot', 'a', 'barn', '곳간을 털어'), B('home', 'a', 'road', '떠난다')],
  'spy': [B('sneak', 'a', 'back', '밤에 낯선 사람이 작은 주머니를 들고 온다'), B('bribe', 'a', 'hall', '은이 손에서 손으로 건너간다')],
  'church': [B('arrive', 'lord', 'church', '주교의 글이 교회 문에 붙는다'), B('murmur', 'folk', 'square', '사람들이 영주의 집을 피해 다닌다')],
  'trade': [B('parley', 'lord', 'gate', '두 마을의 장사꾼이 길 위에서 만난다'), B('cart', 'folk', 'road', '수레가 오간다')],
  'pray': [B('gather', 'folk', 'church', '사람들이 사당에 모인다'), B('kneel', 'folk', 'church', '무릎을 꿇고 빈다')],
  'answer': [B('cheer', 'folk', 'church', '사당 앞에서 사람들이 고개를 든다')],
  'build': [B('haul', 'folk', 'road', '돌과 나무가 들어온다'), B('build', 'folk', 'wall', '담과 망루가 올라간다')],
  'move': [B('cart', 'folk', 'road', '짐을 실은 식구가 이웃 마을로 떠난다')],
  'due': [B('cart', 'd', 'road', '조공 수레가 길을 떠난다')], 'levy': [B('cart', 'a', 'road', '세금 수레가 본거지로 간다')], 'garrison': [B('patrol', 'a', 'gate', '수비대가 골목을 돈다')],
};
SIM.SCENES = SCENES;
// 전쟁의 대본: 여는 박자는 계책에서, 닫는 박자는 승패에서 나온다. result: 'attacker' | 'defender' | 'draw' | 없음(아직 모름)
const warScript = (st, w, result) => { const P = w.plan || { a: 'storm', d: 'hold', env: [], walls: 1, battle: true }, A = st.lords[w.a], Dn = st.lords[w.d], p = st.prov[w.target], an = A.nm, dn = Dn.nm, out = [];
  const rough = ['forest', 'hill', 'mountain', 'marsh'].includes(p.ter), night = P.when == 'night';
  out.push(B('muster', 'a', 'home', `${an}의 마당에 병사들이 모인다`), B('march', 'a', 'road', P.env.includes('frost') ? '언 물길 위로 줄지어 건넌다' : P.env.includes('mud') ? '진창에 수레가 빠진다' : '깃발을 앞세우고 길을 간다'));
  if (P.env.includes('flood')) out.push(B('wait', 'a', 'road', '불어난 물 앞에서 며칠을 기다린다'));
  const iPlan = out.length; let iFight, iEnd; const ph = () => { out.forEach((x, i) => x.ph = i < iPlan ? 'go' : i < iFight ? 'plan' : i < iEnd ? 'fight' : 'end'); return out; };
  if (P.d == 'watch') out.push(B('scout', 'd', 'wall', '망루에 불을 밝히고 길을 내려다본다'));
  if (P.d == 'scorch') out.push(B('hide', 'd', 'field', '제 밭에 불을 놓고 곡식을 담 안으로 나른다'));
  if (P.d == 'ambush' && rough && P.a != 'night') out.push(B('ambush', 'd', 'wood', '숲에서 화살이 쏟아진다'), B('melee', 'a', 'road', '좁은 길에서 줄이 끊긴다'));
  if (P.d == 'hold') out.push(B('shut', 'd', 'gate', '문을 닫아걸고 담 위에 선다'));
  if (P.a == 'storm') out.push(B('volley', 'd', 'wall', '담 위에서 활을 쏜다'), B('ram', 'a', 'gate', '통나무로 문을 친다'));
  if (P.a == 'night') out.push(B('sneak', 'a', 'field', '횃불 없이 밭고랑을 따라 다가간다'), P.d == 'watch' ? B('alarm', 'd', 'wall', '기다리던 종이 울리고 담 위에 횃불이 늘어선다') : B('ladder', 'a', 'back', '뒷담에 사다리가 걸린다'), B('alarm', 'd', 'square', '뒤늦게 종이 울린다'));
  if (P.a == 'feint') out.push(B('split', 'a', 'road', '무리가 둘로 갈라진다'), B('ram', 'a', 'gate', '앞문에서 북을 치고 소리를 지른다'), P.d == 'watch' ? B('scout', 'd', 'back', '뒷담에도 이미 병사가 서 있다') : B('ladder', 'a', 'back', '그사이 다른 무리가 뒷담을 넘는다'));
  if (P.a == 'ruse') out.push(B('cart', 'a', 'gate', '건초 수레 한 대가 새벽에 문 앞에 선다'), P.ok ? B('gateopen', 'a', 'gate', '수레가 문턱에 멈추고 건초 속에서 사람들이 뛰어나온다') : B('seize', 'd', 'gate', '문지기가 건초를 찔러 보고 종을 울린다'));
  if (P.a == 'starve') out.push(B('camp', 'a', 'road', '길목마다 천막을 치고 수레를 돌려보낸다'), P.d == 'scorch' ? B('starve', 'a', 'road', '들에 먹을 것이 없어 진영이 먼저 야윈다') : B('starve', 'd', 'square', '곳간 앞의 줄이 날마다 길어진다'));
  if (P.a == 'ravage') out.push(B('burn', 'a', 'field', '밭과 헛간에 불을 놓는다'), B('drive', 'a', 'field', '소와 양을 몰아간다'), B('flee', 'folk', 'gate', '사람들이 담 안으로 달려 들어온다'));
  if (P.battle === false) { iFight = iEnd = out.length; out.push(B('shut', 'd', 'wall', `${dn}은(는) 담 위에서 지켜보기만 한다`), B('home', 'a', 'road', '짐승 떼와 수레를 끌고 돌아간다')); return ph(); }
  iFight = out.length;
  if (P.d == 'sally') out.push(B('sally', 'd', 'gate', '문이 열리고 수비대가 달려 나온다'), B('melee', 'a', 'field', '들판에서 맞붙는다'));
  else if (!['sally'].includes(P.d)) out.push(B('melee', 'a', P.walls ? (P.gate == 'back' ? 'back' : 'gate') : 'square', P.walls ? '문과 담에서 맞붙는다' : '담 안에서 맞붙는다'));
  iEnd = out.length;
  if (result == 'attacker') out.push(B('rout', 'd', 'square', '수비대가 무너진다'), ...(w.goal == 'raid' ? [B('loot', 'a', 'barn', '곳간을 털어 수레에 싣는다'), B('home', 'a', 'road', '짐을 끌고 돌아간다')] : [B('yield', 'lord', 'hall', `${dn}이(가) 칼을 내려놓는다`)]));
  else if (result == 'defender') out.push(B('rout', 'a', 'road', '치던 쪽이 등을 보인다'), B('cheer', 'folk', 'wall', '담 위에서 함성이 오른다'), B('home', 'a', 'road', '다친 사람을 부축해 돌아간다'));
  else if (result == 'draw') out.push(B('parley', 'lord', 'gate', '두 쪽이 창을 세우고 말을 나눈다'), B('home', 'a', 'road', '승부 없이 돌아간다'));
  return ph(); };
// 사건 하나의 대본. e는 SIM.feed가 준 사건이나 그 id. 전쟁은 war 사건(여는 박자)과 peace 사건(조건에 따른 박자)에 나뉘어 있다
SIM.script = (st, e, result) => { if (typeof e == 'number') e = st.log.find(x => x.id == e); if (!e) return null;
  const at = e.place >= 0 ? e.place : e.prov ?? e.target ?? (e.lords && e.lords.length ? st.lords[e.lords[0]].seat : 0), night = ['sabotage'].includes(e.kind) || (e.plan && e.plan.when == 'night');
  if (e.kind == 'war') { const w = st.wars.find(x => x.id == e.war); return w ? { at: w.target, from: st.lords[w.a].seat, when: w.plan ? w.plan.when : 'day', beats: warScript(st, w, result).map(x => ({ ...x, say: SIM.josa(x.say) })) } : null; }
  const key = e.kind == 'peace' ? (e.terms && SCENES['peace:' + e.terms] ? 'peace:' + e.terms : 'peace:none') : e.kind == 'succ' ? (/다투었다/.test(e.text) ? 'succ:dispute' : /죽었다/.test(e.text) ? 'succ' : null) : e.kind == 'plague' ? (/물러갔다/.test(e.text) ? 'plague:end' : 'plague') : e.kind == 'build' && /밭을 일궜다/.test(e.text) ? 'improve:assart' : SCENES[e.kind + ':' + e.sub] ? e.kind + ':' + e.sub : e.kind;
  const beats = key && SCENES[key] ? [...SCENES[key]] : null; if (!beats) return null;
  if (e.kind == 'sabotage' && e.caught) beats.push(...SCENES.caught);
  return { at, when: night ? 'night' : 'day', beats }; };

}
