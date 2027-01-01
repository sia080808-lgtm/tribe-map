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
      if (e.kind == 'war') { const win = ['attacker', 'defender', 'draw'][n++ % 3], r = SIM.resolve(st, e.war, { win }); assert(r.ok, r.why); res[win]++; assert.equal(SIM.resolve(st, e.war, { win }).why, 'over'); assert(!SIM.view(st).wars.some(w => w.id == e.war)); } }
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
console.log('모두 통과');
