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
}
