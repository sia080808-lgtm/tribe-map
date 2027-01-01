// 규칙 엔진 검사:  node sim/test.js
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
for (const f of ['data', 'core', 'economy', 'politics', 'war', 'ai', 'view']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8'), { filename: f + '.js' });
const run = (st, years) => { for (let i = 0; i < years * 12; i++) SIM.step(st); return st; };
const sane = st => {
  for (const p of st.prov) for (const k of ['pe', 'bu', 'cl', 'food', 'store', 'unrest', 'wood', 'sheep', 'horses']) assert(isFinite(p[k]) && p[k] >= -1e-6, `${p.n}.${k} = ${p[k]}`);
  for (const l of st.lords) if (l.alive) for (const k of ['tre', 'kn', 'maa', 'ha', 'merc', 'legit', 'vig']) assert(isFinite(l[k]) && l[k] >= -1e-6, `${l.nm}.${k} = ${l[k]}`);
  assert(st.faith >= 0 && st.faith <= 100);
};
let n = 0; const ok = name => console.log('통과', ++n, name);
const same = (a, b, msg) => { const x = SIM.save(a), y = SIM.save(b); if (x != y) { let i = 0; while (x[i] == y[i]) i++; assert.fail(`${msg}: 달라진 곳 …${x.slice(Math.max(0, i - 60), i + 40)}… / …${y.slice(Math.max(0, i - 60), i + 40)}…`); } };

for (const world of ['seven', 'feudal']) {
  // 1. 같은 씨앗이면 언제나 같은 역사
  const a = run(SIM.create(11, world), 60), b = run(SIM.create(11, world), 60);
  same(a, b, '같은 씨앗'); sane(a); ok(world + ': 같은 씨앗은 같은 역사');
  // 2. 화면이 읽어 가도(어느 마을을 보든, 몇 번을 읽든) 역사는 바뀌지 않는다
  const c = SIM.create(11, world); for (let i = 0; i < 720; i++) { SIM.step(c); const v = SIM.view(c); SIM.feed(c, c.t - 1); assert.equal(v.villages.length, c.prov.length); }
  same(c, a, '읽기'); ok(world + ': 읽기만 해서는 바뀌지 않는다');
  // 3. 도중에 저장했다가 불러와도 이어지는 역사가 같다
  let d = run(SIM.create(11, world), 25); d = SIM.load(SIM.save(d)); run(d, 35);
  same(d, a, '저장'); ok(world + ': 저장하고 불러와도 같다');
  // 4. 여러 씨앗으로 오래 돌려도 숫자가 망가지지 않는다
  for (let s = 1; s <= 6; s++) sane(run(SIM.create(s, world), 150)); ok(world + ': 씨앗 6개 x 150년');
}

// 5. 일곱 마을은 game/js/realm.js와 번호가 같다
{
  const st = SIM.create(1, 'seven'), v = SIM.view(st);
  assert.deepEqual(v.villages.map(x => x.name), ['여울목', '쇠울', '바람벌', '솔고개', '소금포', '물안개', '돌재']);
  assert.deepEqual(v.roads.map(r => [r.a, r.b]), [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]]);
  assert.deepEqual(v.villages.map(x => x.look), ['cone', 'bucket', 'steppe', 'wolf', 'turban', 'hood', 'town']);
  assert.equal(v.month, 3); assert.equal(v.season, 0); assert.equal(v.villages[0].items.length, 8);
  ok('일곱 마을의 이름, 길, 옷');
}

// 6. 기도와 응답: 신앙이 모자라면 거절, 넉넉하면 한 번만 듣고 값을 치른다
{
  const st = SIM.create(3, 'seven'); let q = null, seen = {};
  for (let i = 0; i < 12 * 80; i++) { SIM.step(st); for (const p of st.prayers) seen[p.k] = 1; q ??= st.prayers[0]; if (q && !st.prayers.includes(q)) q = st.prayers[0] || null; if (q && st.faith >= SIM.ANSWER[q.k].cost + 1) break; }
  assert(q, '80년 동안 기도가 한 번도 없었다');
  const before = st.faith, r = SIM.command(st, { type: 'answer', prayer: q.id });
  assert(r.ok); assert.equal(Math.round((before - st.faith) * 10), SIM.ANSWER[q.k].cost * 10);
  assert.equal(SIM.command(st, { type: 'answer', prayer: q.id }).ok, false);
  assert.equal(SIM.view(st).villages[q.prov].bless, q.k);
  st.faith = 0; SIM.faithStep(st); const p2 = st.prayers[0]; if (p2) assert.equal(SIM.command(st, { type: 'answer', prayer: p2.id }).why, 'faith');
  run(st, 20); sane(st); ok('기도와 응답 (' + Object.keys(seen).join(', ') + ')');
}
// 7. 사건 번호는 겹치지 않고, 저장했다 불러와도 이어진다
{
  let st = run(SIM.create(5, 'seven'), 30); const ev = SIM.feed(st), last = ev[ev.length - 1].id;
  assert.equal(new Set(ev.map(e => e.id)).size, ev.length); assert.equal(SIM.feed(st, 0, last).length, 0);
  st = SIM.load(SIM.save(st)); run(st, 5); const more = SIM.feed(st, 0, last);
  assert(more.length > 0 && more.every(e => e.id > last)); assert.equal(more[0].id, last + 1);
  const w = SIM.feed(run(SIM.create(5, 'seven'), 60)).find(e => e.kind == 'war'); assert(w && w.route.length >= 2 && w.roads.length == w.route.length - 1 && w.route[w.route.length - 1] == w.target);
  ok('사건 번호와 전쟁의 길');
}

// 8. 1단계 연결: 싸움은 밖에서 치르고 결과만 한 번 받는다. 마을 형편은 밖에서 알려 준다
{
  const st = SIM.create(9, 'seven'); st.ext = true; const seen = {}, res = { attacker: 0, defender: 0, draw: 0 }; let lastId = 0, n = 0;
  for (let i = 0; i < 12 * 150; i++) {
    for (let v = 0; v < 7; v++) SIM.sync(st, v, { people: 10 + (i + v * 5) % 20, foodMonths: 6 + (v + i) % 9, order: 40 + (i * 7 + v * 11) % 55, fort: v % 3 });
    SIM.step(st); assert(st.lords.every(l => !l.army), '바깥 싸움 모드에서는 군대를 모으지 않는다');
    for (const e of SIM.feed(st, 0, lastId)) { lastId = e.id; seen[e.kind] = 1; assert(!['battle', 'siege', 'raid'].includes(e.kind), e.kind + ' 사건이 나왔다');
      if (e.kind == 'war' && st.wars.some(w => w.id == e.war && !w.over)) { const win = ['attacker', 'defender', 'draw'][n++ % 3], r = SIM.resolve(st, e.war, { win }); assert(r.ok, r.why); res[win]++; assert.equal(SIM.resolve(st, e.war, { win }).why, 'over'); assert(!SIM.view(st).wars.some(w => w.id == e.war)); } }
  }
  sane(st); assert(res.attacker > 3 && res.defender > 3, JSON.stringify(res));
  SIM.sync(st, 0, { people: 12, foodMonths: 5, order: 70, fort: 2 }); const v0 = SIM.view(st).villages[0]; assert.equal(v0.pop, 240); assert.equal(v0.foodMonths, 5); assert.equal(v0.order, 70); assert.equal(v0.fort, 2);
  for (const k of ['war', 'peace', 'succ']) assert(seen[k], k + ' 사건이 없다');
  ok('바깥 싸움 모드 (전쟁 ' + n + '번: ' + JSON.stringify(res) + ')');
}
// 9. 동맹은 기한이 지나면 끝났다고 알리고, 0번 우두머리의 금수도 참으로 읽힌다
{
  const st = SIM.create(2, 'seven'); SIM.tr(st, 0, 1).ally = st.t + 2; assert.equal(SIM.view(st).roads[0].ally, true);
  SIM.step(st); assert.equal(SIM.view(st).roads[0].ally, true); SIM.step(st); SIM.step(st);
  assert.equal(SIM.view(st).roads[0].ally, false); assert(SIM.feed(st).some(e => e.kind == 'expire' && e.road == 0));
  const T = SIM.tr(st, 0, 4); T.embargo = true; T.embargoBy = 0; assert.equal(SIM.view(st).roads[3].embargo, true);
  ok('동맹 만료와 금수');
}
// 10. 전쟁의 끝: 이긴 쪽이 다섯 길 가운데 하나를 고르고, 그 결과가 세계에 남는다
const FXK = { gold: 1, people: 1, order: 1, ruin: 1, food: 1 }, TERMS = ['tribute', 'vassal', 'puppet', 'annex', 'raze', 'free'];
const whole = st => { for (const p of st.prov) { const l = st.lords[p.owner]; assert(l && l.alive, p.n + '의 주인이 죽은 영주다'); }
  for (const l of st.lords) if (l.alive) { assert.equal(st.prov[l.seat].owner, l.id, l.nm + '이(가) 본거지를 쥐고 있지 않다'); assert(SIM.own(st, l).some(q => !q.waste), l.nm + '에게 사람 사는 땅이 없다'); assert(l.liege == null || st.lords[l.liege].alive, l.nm + '의 주군이 죽었다'); assert(isFinite(l.tre)); } };
{
  const seen = {}, kinds = {}; let razed = 0, fell = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) { const st = SIM.create(seed, 'seven'); st.ext = true; let lastId = 0;
    for (let i = 0; i < 12 * 120; i++) {
      for (let v = 0; v < 7; v++) SIM.sync(st, v, { people: 24 + (v * 3 + i) % 8, foodMonths: 8, order: 70 + (i + v) % 25, fort: 2, silver: 40 + ((Math.floor(i / 12) * 37 + v * 211 + seed * 53) % 1400), attack: 18 + (v * 5 + seed) % 5, defense: 15 + (v * 3 + seed) % 4 });
      SIM.step(st); if (i % 12 == 0) whole(st);
      for (const e of SIM.feed(st, 0, lastId)) { lastId = e.id; kinds[e.kind] = 1;
        for (const f of e.fx) { assert(FXK[f.k], '모르는 효과 ' + f.k); for (const k of ['from', 'to', 'at']) if (f[k] != null) assert(Number.isInteger(f[k]) && f[k] >= -1 && f[k] < 7, e.kind + ' ' + k + '=' + f[k]);
          if (f.k == 'gold') assert(Number.isInteger(f.n) && f.n >= 1 && (f.from >= 0 || f.to >= 0), e.text); if (f.k == 'people') assert(f.at >= 0 && (f.frac < 0 || f.n > 0), e.text); if (f.k == 'order') assert(f.at >= 0 && isFinite(f.n)); }
        if (e.kind == 'war' && st.wars.some(w => w.id == e.war && !w.over)) { const tgt = e.target, before = st.prov[tgt].owner, r = SIM.resolve(st, e.war, { win: 'attacker' }); assert(r.ok);
          const pe = SIM.feed(st, 0, lastId).find(x => x.kind == 'peace' && x.war == e.war); assert(pe, '강화 사건이 없다');
          if (e.goal != 'raid' && e.goal != 'rebel') { assert(TERMS.includes(pe.terms), '끝맺음이 없다: ' + pe.text); seen[pe.terms] = (seen[pe.terms] || 0) + 1;
            if (pe.terms == 'raze') { razed++; const v = SIM.view(st).villages[tgt]; assert(v.waste, '불탄 땅이 폐허로 보이지 않는다'); assert(pe.fx.some(f => f.k == 'people' && f.frac < 0) && pe.fx.some(f => f.k == 'ruin')); }
            if (pe.terms == 'annex') assert.notEqual(st.prov[tgt].owner, before, '합병했는데 주인이 그대로다');
            if (pe.terms == 'vassal') assert.equal(st.lords[r.defender].liege, r.attacker); } } } }
    fell += st.stat.fall || 0; whole(st); sane(st); }
  for (const t of ['tribute', 'vassal', 'puppet', 'annex', 'raze']) assert(seen[t], t + ' 끝맺음이 한 번도 나오지 않았다');
  for (const k of ['fall', 'rise', 'works', 'court', 'levy', 'due', 'league', 'loan', 'improve']) assert(kinds[k], k + ' 사건이 한 번도 나오지 않았다');
  assert(razed > 0 && fell > 0);
  ok('전쟁의 끝 다섯 가지와 효과 목록 (' + JSON.stringify(seen) + ', 멸망 ' + fell + ')');
}
// 11. 엔진 혼자 돌 때는 효과 목록이 비어 있다 (엔진이 제 장부를 직접 고친다)
{
  for (const world of ['seven', 'feudal']) { const st = SIM.create(5, world); for (let i = 0; i < 12 * 200; i++) { SIM.step(st); if (i % 12 == 0) whole(st); }
    assert(SIM.feed(st).every(e => e.fx.length == 0), world + ': 혼자 도는데 fx가 붙었다'); sane(st); }
  ok('혼자 돌 때는 fx 없음, 200년 뒤에도 주인 없는 땅 없음');
}
// 12. 폐허는 언젠가 다시 선다: 새 나라가 서거나 이웃이 사람을 옮겨 심는다
{
  let back = 0, n = 0;
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) { const st = SIM.create(seed, 'seven'), p = st.prov[5], A = st.lords[0], L = st.lords[5];
    SIM.raze(st, A, p); st.exiles.push({ house: L.house, cul: L.cul, nm: L.nm, home: 5, t: st.t, v: L.v }); SIM.give(st, p, A); assert(!L.alive && SIM.view(st).villages[5].waste && SIM.view(st).exiles.length == 1);
    for (let i = 0; i < 12 * 120 && st.prov[5].waste; i++) SIM.step(st); n++; if (!st.prov[5].waste) back++; whole(st); }
  assert(back >= n - 1, `폐허 ${n}곳 가운데 ${back}곳만 다시 섰다`);
  ok(`폐허에서 다시 일어남 (${back}/${n})`);
}
// 13. 빈집: 군대를 보낸 나라는 집이 비었다고 읽힌다
{
  const st = SIM.create(3, 'seven'); st.ext = true; for (let v = 0; v < 7; v++) SIM.sync(st, v, { people: 30, silver: 500, attack: 20, defense: 16 });
  SIM.step(st); for (let v = 0; v < 7; v++) SIM.sync(st, v, { silver: 500 }); for (const w of st.wars) w.over = 'none';
  assert(!SIM.away(st, st.lords[0])); const w = SIM.declare(st, st.lords[0], st.lords[4], 'conquer', 4, '검사'); assert(w && SIM.away(st, st.lords[0]) && !SIM.away(st, st.lords[4]));
  const ev = SIM.feed(st).find(e => e.kind == 'war'); assert(ev.fx.length == 1 && ev.fx[0].k == 'gold' && ev.fx[0].from == 0 && ev.fx[0].to == -1, '군자금 효과가 없다'); assert(ev.help && Array.isArray(ev.help.att));
  SIM.resolve(st, w.id, { win: 'defender' }); for (let i = 0; i < 6; i++) SIM.step(st); assert(!SIM.away(st, st.lords[0]));
  ok('빈집과 군자금');
}
// 14. 옛 저장본도 열린다
{
  const a = SIM.create(4, 'seven'); for (let i = 0; i < 24; i++) SIM.step(a); const o = JSON.parse(SIM.save(a));
  for (const k of ['exiles', 'loans', 'faiths', 'nextFaith', 'hegemon', 'leagueAt', 'leagueWar']) delete o[k]; for (const l of o.lords) { delete l.amb; delete l.raidy; }
  const b = SIM.load(JSON.stringify(o)); for (let i = 0; i < 12 * 40; i++) SIM.step(b); sane(b); whole(b); SIM.view(b);
  ok('새 칸이 없는 옛 저장본');
}
// 15. 살림 밑천: 땅마다 먹여 살릴 수 있는 사람 수가 다르고, 길이 막히면 줄어든다
{
  const st = SIM.create(1, 'seven'), caps = st.prov.map(p => SIM.living(st, p).cap); assert(caps.every(c => c > 5 && c < 60), caps.join(' ')); assert(Math.max(...caps) > Math.min(...caps) * 1.5, '마을마다 차이가 없다');
  const v = SIM.view(st).villages[4].living; for (const k of ['field', 'flock', 'fish', 'wood', 'craft']) assert(v.by[k] >= 0); assert(v.by.fish > 0 && v.by.craft > 0, '소금포에 고기잡이와 소금 장사가 없다');
  const before = SIM.living(st, st.prov[4]).by.craft; for (const o of [0, 3, 5]) { const T = SIM.tr(st, 4, o); T.embargo = true; T.embargoBy = o; } assert(SIM.living(st, st.prov[4]).by.craft < before * .2, '길이 다 막혔는데 장사로 먹는 몫이 그대로다');
  const c0 = SIM.living(st, st.prov[0]).cap; st.prov[0].cleared += 8; assert(SIM.living(st, st.prov[0]).cap > c0);
  ok('살림 밑천 (' + caps.map(Math.round).join(' ') + ')');
}
// 16. 계책: 바깥 모드에서는 켰을 때만 나오고, 싸움 없는 약탈은 엔진이 끝낸다
{
  const mk = on => { const st = SIM.create(5, 'seven'); st.ext = true; if (on) st.plans = true; SIM.step(st); for (let v = 0; v < 7; v++) SIM.sync(st, v, { silver: 900, attack: 15, defense: 12 }); for (const w of st.wars) w.over = 'none'; return st; };
  const off = mk(false), w0 = SIM.declare(off, off.lords[0], off.lords[4], 'conquer', 4, '검사'); assert(w0 && !w0.plan && !SIM.feed(off).find(e => e.kind == 'war' && e.war == w0.id).plan, '켜지 않았는데 계책이 나왔다');
  const seen = { a: new Set(), d: new Set() }; let field = 0;
  for (let i = 0; i < 400; i++) { const st = mk(true); st.rs = 1000 + i * 7919; st.m = i % 12; const a = st.lords[i % 7], d = st.lords[(i + 1 + i % 5) % 7]; if (a.id == d.id) continue; const goal = i % 3 ? 'conquer' : 'raid', w = SIM.declare(st, a, d, goal, d.seat, '검사'); if (!w) continue;
    const ev = SIM.feed(st).find(e => e.kind == 'war' && e.war == w.id), P = ev.plan; assert(P && SIM.PLAN[P.a] && SIM.COUNTER[P.d], '계책이 없다'); seen.a.add(P.a); seen.d.add(P.d);
    assert(Number.isInteger(P.att) && Number.isInteger(P.def) && Math.abs(P.att) <= 8 && Math.abs(P.def) <= 8 && (P.walls === 0 || P.walls === 1) && ['day', 'night', 'dawn'].includes(P.when) && ['main', 'back', 'both'].includes(P.gate) && P.delay >= 0 && P.delay <= 4, JSON.stringify(P));
    for (const f of ev.fx) assert(['gold', 'food', 'order', 'people'].includes(f.k), f.k); assert(ev.text.includes(SIM.PLAN[P.a]));
    if (P.battle === false) { field++; assert(P.a == 'ravage'); for (let k = 0; k < 3; k++) SIM.step(st); assert(w.over == 'att', '싸움 없는 약탈이 끝나지 않았다'); assert(SIM.resolve(st, w.id, { win: 'attacker' }).ok === false); const pe = SIM.feed(st).find(e => e.kind == 'peace' && e.war == w.id); assert(pe && pe.field); }
    else assert(SIM.resolve(st, w.id, { win: i % 2 ? 'attacker' : 'defender' }).ok); }
  assert(seen.a.size == 6 && seen.d.size == 5, '안 나온 계책이 있다: ' + [...seen.a, ...seen.d].join(' ')); assert(field > 5);
  const st = SIM.create(2, 'feudal'); let sab = 0; for (let i = 0; i < 12 * 120; i++) SIM.step(st); for (const e of st.log) if (e.kind == 'sabotage') { sab++; assert(e.sub && e.by != null); } assert(sab > 0, '방해 공작이 없다');
  const R = SIM.view(st).relations; assert(Array.isArray(R) && R.every(r => ['war', 'kin', 'ally', 'friend', 'foe', 'neutral'].includes(r.tag)));
  assert(st.log.filter(e => ['rise', 'works', 'loan', 'faith'].includes(e.kind)).every(e => e.sub), '세부 종류가 빠진 사건');
  ok('계책과 방해 공작, 사이 (' + field + '번은 싸움 없이 끝남)');
}
// 17. 보여 주기: 전조, 볼거리, 장면 대본. 읽기만 하고 역사를 바꾸지 않는다
{
  const a = SIM.create(3, 'seven'), b = SIM.create(3, 'seven'), kinds = {}, seen = new Set(); let scripts = 0, brew = new Set(), spots = 0;
  for (let i = 0; i < 12 * 150; i++) { SIM.step(a); SIM.step(b);
    const V = SIM.view(b); for (const x of V.brewing) { brew.add(x.k); assert(x.at >= 0 && x.at < 7 && x.pct >= 0 && x.pct <= 100, JSON.stringify(x)); } spots += V.spots.length; assert(V.spots.length <= 10 && V.spots.every(x => x.at >= 0 && x.at < 7 && x.pri > 0));
    for (const x of [...V.brewing, ...V.spots]) assert(x.say && !/undefined|NaN|\(가\)|\(는\)|\(를\)|\(으\)/.test(x.say), JSON.stringify(x));
    for (const e of SIM.feed(b, 0, 0).filter(e => e.t == b.t)) { const S = SIM.script(b, e, e.kind == 'war' ? ['attacker', 'defender', 'draw', undefined][e.id % 4] : undefined); kinds[e.kind] = (kinds[e.kind] || 0) + (S ? 1 : 0); if (!S) continue; scripts++;
      assert(S.at >= 0 && S.at < 7 && ['day', 'night', 'dawn'].includes(S.when) && S.beats.length >= 1 && S.beats.length <= 12, e.kind + ' ' + JSON.stringify(S).slice(0, 200));
      if (e.kind == 'war') { const ord = S.beats.map(x => ['go', 'plan', 'fight', 'end'].indexOf(x.ph)); assert(ord[0] == 0 && ord.every((o, i) => o >= 0 && (!i || o >= ord[i - 1])), 'ph 순서 ' + ord.join('')); assert(!/\(가\)|\(는\)|\(으\)/.test(S.beats.map(x => x.say).join('')), '조사'); }
      for (const x of S.beats) { assert(x.k && ['a', 'd', 'folk', 'lord'].includes(x.who) && x.at && x.say && !/undefined|NaN/.test(x.say), JSON.stringify(x)); seen.add(x.k); } } }
  assert(SIM.save(a) == SIM.save(b), '보기만 했는데 역사가 달라졌다');
  for (const k of ['war', 'peace', 'succ', 'sabotage', 'works', 'plague', 'famine']) assert(kinds[k] > 0, k + ' 장면이 한 번도 안 나왔다');
  for (const sub of ['assart', 'drain', 'boats', 'flock']) assert(SIM.script(b, { kind: 'improve', sub, prov: 1 }).beats.length >= 2);
  for (const sub of ['won', 'crushed']) { const S = SIM.script(b, { kind: 'revolt', sub, prov: 2, lords: [b.prov[2].owner] }); assert(S && S.at == 2 && S.beats.length == 5); }
  for (const k of ['war', 'succession']) assert(brew.has(k), k + ' 전조가 없다'); assert(spots > 500 && scripts > 200 && seen.size >= 30, [spots, scripts, seen.size].join(' '));
  for (const k in SIM.SCENES) for (const x of SIM.SCENES[k]) assert(x.k && x.who && x.at && x.say, k);
  ok('전조와 볼거리와 장면 대본 (장면 ' + scripts + '개, 동작 ' + seen.size + '가지)');
}
// 22. 바깥 마을 모드의 흉년은 화면 쪽 마을이 실제로 굶을 때만 난다. 속아서 진 쪽은 망을 본다
{
  const run = hungry => { const st = SIM.create(4, 'seven'); st.ext = true; let n = 0, last = 0;
    for (let i = 0; i < 12 * 30; i++) { for (let v = 0; v < 7; v++) SIM.sync(st, v, { people: 24, foodMonths: 6, order: 80, silver: 300, attack: 18, defense: 16, hungry: hungry && v == 3 });
      SIM.step(st); for (const e of SIM.feed(st, 0, last)) { last = e.id; if (e.kind == 'famine') { n++; assert.equal(e.place, 3); } } for (const w of st.wars) if (!w.over) SIM.resolve(st, w.id, { win: 'defender' }); }
    return n; };
  assert.equal(run(false), 0, '굶지 않는데 흉년이 났다'); const n = run(true); assert(n >= 20, '굶는 마을에 흉년 소식이 없다 ' + n);
  const st = SIM.create(8, 'seven'); st.plans = true; let w0 = 0, w1 = 0; const a = st.lords[0], d = st.lords[1];
  for (let i = 0; i < 300; i++) { const w = SIM.declare(st, a, d, 'conquer', d.seat, '시험'); if (w.plan.d == 'watch') w0++; w.over = 'none'; st.tr = {}; }
  d.wary = st.t + 180; for (let i = 0; i < 300; i++) { const w = SIM.declare(st, a, d, 'conquer', d.seat, '시험'); if (w.plan.d == 'watch') w1++; w.over = 'none'; st.tr = {}; }
  assert(w1 > w0 * 1.5 && w1 > 60, '속은 뒤에도 망을 보지 않는다 ' + w0 + ' ' + w1);
  ok('바깥 마을의 흉년과 망보기 (굶는 마을 흉년 ' + n + '번, 경계 ' + w0 + '→' + w1 + ')');
}
console.log('모두 통과');
