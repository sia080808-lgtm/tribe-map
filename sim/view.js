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
      };
    }),
    roads: st.edges.map(e => {
      const A = SIM.top(st, st.lords[st.prov[e.a].owner]), B = SIM.top(st, st.lords[st.prov[e.b].owner]), same = A == B, T = same ? {} : st.tr[SIM.key(A.id, B.id)] || {};      // 읽기만 한다: SIM.tr은 없는 칸을 새로 만든다
      const w = same ? null : st.wars.find(w => !w.over && SIM.hostile(st, A.id, B.id) && [w.a, w.d, ...w.al, ...w.dl].includes(A.id) && [w.a, w.d, ...w.al, ...w.dl].includes(B.id));
      return { id: e.id, a: e.a, b: e.b, type: e.type, closed: winter && !!D.ROUTE[e.type].winterClosed, flow: r1(e.flow), same,
        trust: same ? 100 : Math.round((A.op[B.id] + B.op[A.id]) / 2), pact: !!T.pact, ally: !!T.ally, marriage: !!T.marriage, truce: T.truce > st.t, embargo: !!T.embargo,
        tribute: T.tribute ? { from: T.tribute.from, to: T.tribute.to } : null, war: w ? w.id : 0 };
    }),
    lords: lords.map(l => ({ id: l.id, name: l.nm, title: D.CULTURE[l.cul].title, culture: l.cul, look: D.CULTURE[l.cul].look, seat: l.seat, liege: l.liege, age: Math.floor(l.age), regent: l.regent > 0, generation: l.gen,
      virtues: { ...l.v }, faults: SIM.faults(l.v), silver: Math.round(l.tre), troops: { kn: l.kn, maa: l.maa, merc: l.merc, ha: l.ha }, lands: SIM.own(st, l).map(p => p.id) })),
    armies: lords.filter(l => l.army).map(l => { const a = l.army; return { lord: l.id, look: D.CULTURE[l.cul].look, at: a.at, next: a.path[0] ?? null, to: a.path.length ? a.path[a.path.length - 1] : a.at,
      mode: a.mode, men: SIM.men(a), kinds: { kn: a.kn, maa: a.maa, merc: a.merc, ha: a.ha, lev: a.lev }, morale: r1(a.mor), months: a.months, war: a.war }; }),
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

// 4. 저장과 불러오기 ─────────────────────────────────────────
SIM.save = st => JSON.stringify(st, (k, v) => k == 'adj' ? undefined : v);
SIM.load = json => { const st = JSON.parse(json); st.adj = st.prov.map(() => []); for (const e of st.edges) { st.adj[e.a].push({ to: e.b, e }); st.adj[e.b].push({ to: e.a, e }); } return st; };
}
