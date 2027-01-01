// 전쟁: 병력, 소집, 행군과 보급, 전투, 포위, 약탈, 강화
{
const D = SIM.D, { rnd, clamp, log, pop, tr, nm } = SIM;
const KINDS = ['kn', 'maa', 'merc', 'ha', 'lev'], W = { kn: 4, maa: 1.6, merc: 1.8, ha: 2.2, lev: .6 };
SIM.men = a => a ? a.kn + a.maa + a.merc + a.ha + a.lev : 0;

// 한 영주(와 봉신들)가 낼 수 있는 힘. solo면 봉신을 빼고 센다
SIM.force = (st, l, solo) => {
  if (st.ext && st.prov.some(p => p.xAtk != null)) { const ps = (solo ? SIM.own(st, l) : SIM.realmProv(st, SIM.top(st, l))).filter(p => !p.waste).map(p => p.xAtk || 0).sort((a, b) => b - a); return ps.length ? ps[0] + ps.slice(1).reduce((s, x) => s + x, 0) * .3 : 0; }
  let s = 0; const ls = solo ? [l] : SIM.realm(st, SIM.top(st, l));
  for (const o of ls) { const a = o.army || {}, C = D.CULTURE[o.cul]; let lev = 0; for (const p of SIM.own(st, o)) lev += p.pe * C.levy;
    s += ((o.kn + (a.kn || 0)) * W.kn + (o.maa + (a.maa || 0)) * W.maa + (o.merc + (a.merc || 0)) * W.merc + (o.ha + (a.ha || 0)) * W.ha + lev * W.lev) * (o == l || solo ? 1 : clamp(o.op[o.liege] / 60, .2, 1)); }
  return s * (.8 + l.vig / 250);
};
// 지피지기: 남의 힘은 아는 만큼만 보인다. intel이 낮으면 크게 틀린다
SIM.est = (st, me, o) => SIM.force(st, o) * (1 + (1 - me.intel[o.id]) * (SIM.h3(me.id, o.id, st.year) - .5) * 1.3 + ((me.bias && me.bias[o.id]) || 0));
SIM.lead = l => 1 + (l.v.ji - 5) * .03 + (l.v.yong - 5) * .02 + (l.v.eom - 5) * .015;
// 道: 윗사람과 아랫사람이 한마음인가
SIM.dao = (st, l) => { const own = SIM.own(st, l); let u = 0; for (const p of own) u += p.unrest; return clamp(1.12 - (own.length ? u / own.length : 50) / 250 + (l.legit - 50) / 400, .8, 1.15); };

SIM.garrison = (st, p) => { const l = st.lords[p.owner]; let s = p.pe * .03 * W.lev + p.bu * .15 * W.maa; if (l.seat == p.id) s += l.kn * W.kn * .6 + l.maa * W.maa * (l.tech.crossbow ? 1.15 : 1) + l.merc * W.merc; return s * (p.bless && p.bless.k == 'shield' && p.bless.until > st.t ? 1.5 : 1); };

// 군대를 일으킨다. 봉신은 마음이 있는 만큼만 보낸다. 마음이 없으면 방패세(돈)로 때운다
SIM.muster = (st, top, w, keep = .25) => {
  if (top.army) return top.army;
  const a = { kn: 0, maa: 0, merc: 0, ha: 0, lev: 0, at: top.seat, path: [], mode: 'idle', months: 0, mor: 1, war: w.id, src: [], sick: 0 };
  for (const l of SIM.realm(st, top)) {
    const C = D.CULTURE[l.cul], mine = l == top, op = mine ? 100 : l.op[l.liege];
    if (!mine && op < 38) { const sc = Math.min(l.tre, l.kn * 8 + l.maa * 2); if (op >= 22 && sc > 0) { l.tre -= sc; top.tre += sc; } continue; }   // 방패세
    const f = mine ? 1 - keep : op >= 55 ? .6 : .35, c = { id: l.id, kn: Math.floor(l.kn * f), maa: Math.floor(l.maa * f), merc: mine ? l.merc : 0, ha: Math.floor(l.ha * (mine ? .85 : f)), lev: 0, prov: {} };
    for (const p of SIM.own(st, l)) if (!p.siege && p.occ == null) { const n = Math.floor(p.pe * C.levy * (mine ? 1 : f) * (w.d == top.id || w.dl.includes(top.id) ? 1 : .8)); p.levyOut = n; c.prov[p.id] = n; c.lev += n; }
    for (const k of ['kn', 'maa', 'ha']) l[k] -= c[k]; if (mine) l.merc = 0;
    for (const k of KINDS) a[k] += c[k]; a.src.push(c);
  }
  a.init = Object.fromEntries(KINDS.map(k => [k, a[k]])); top.army = a; return a;
};
SIM.disband = (st, top) => {
  const a = top.army; if (!a) return; top.army = null;
  for (const c of a.src) { const l = st.lords[c.id]; for (const k of ['kn', 'maa', 'ha']) { const back = a.init[k] ? Math.round(c[k] * a[k] / a.init[k]) : 0; if (l.alive) l[k] += back; }
    if (c.id == top.id) top.merc += a.merc;
    const r = a.init.lev ? a.lev / a.init.lev : 0; for (const pid in c.prov) { const p = st.prov[pid]; p.pe = Math.max(20, p.pe - c.prov[pid] * (1 - r)); p.levyOut = 0; } }
};
const lose = (a, f) => { for (const k of KINDS) a[k] = Math.max(0, Math.round(a[k] * (1 - f * (k == 'lev' ? 1.3 : k == 'kn' ? .7 : 1)))); };

// 길 찾기. 적과 우리 땅, 길을 터 주는 이웃 땅만 지난다
SIM.path = (st, top, from, to) => {
  const prev = new Map([[from, -1]]), q = [from]; const winter = st.m == 11 || st.m < 2;
  while (q.length) { const c = q.shift(); if (c == to) break;
    for (const { to: n, e } of st.adj[c]) { if (prev.has(n)) continue; if (winter && D.ROUTE[e.type].winterClosed) continue; if (e.type == 'sea' && D.CULTURE[top.cul].nomad) continue;
      const o = SIM.top(st, st.lords[st.prov[n].owner]); if (n != to && o.id != top.id && !SIM.hostile(st, top.id, o.id) && !SIM.allied(st, top.id, o.id) && top.op[o.id] < 15) continue;
      prev.set(n, c); q.push(n); } }
  if (!prev.has(to)) return null; const path = []; for (let c = to; c != from; c = prev.get(c)) path.unshift(c); return path;
};

SIM.armyStr = (st, l, a, p, def) => { const T = D.TERRAIN[p.ter], C = D.CULTURE[l.cul];
  let s = a.kn * W.kn * T.cav * (l.tech.lance ? 1.1 : 1) + a.maa * W.maa + a.merc * W.merc + a.ha * W.ha * T.cav * (p.ter == 'steppe' || p.ter == 'plain' ? 1.15 : .8) + a.lev * W.lev;
  return s * a.mor * SIM.lead(l) * (.8 + l.vig / 250) * SIM.dao(st, l) * (def ? 1 + T.def : 1); };

// 전쟁을 건다. 동맹을 부르고, 믿음 없는 동맹은 오지 않는다
SIM.declare = (st, A, Dn, goal, target, cb) => {
  A = SIM.top(st, A); Dn = SIM.top(st, Dn); if (A.id == Dn.id || SIM.hostile(st, A.id, Dn.id)) return null;
  const w = { id: st.nextWar++, a: A.id, d: Dn.id, al: [], dl: [], goal, target, start: st.t, score: 0, cb, occ: 0 };
  const T = tr(st, A.id, Dn.id), CA = D.CULTURE[A.cul], CD = D.CULTURE[Dn.cul];
  if (SIM.truce(st, A.id, Dn.id) || SIM.allied(st, A.id, Dn.id)) { A.legit = clamp(A.legit - 18, 0, 100); for (const o of st.lords) if (o.alive && o != A) SIM.like(o, A.id, -12); T.ally = 0; T.truce = 0; T.marriage = undefined; SIM.grudge(st, Dn, A.id, 40, `${A.nm}이(가) 약속을 깨고 쳐들어왔다`); log(st, 'betray', `${nm(A)}이(가) ${nm(Dn)}과(와)의 약속을 깼다. 모두가 그 이름을 기억한다.`, { lords: [A.id, Dn.id], big: 1 }); }
  T.pact = false; if (T.tribute) delete T.tribute;
  // 신의 휴전: 같은 교회를 믿는 이웃을 대림절과 사순절에 치면 파문당한다
  if (SIM.faithOf(A) == 'church' && SIM.faithOf(Dn) == 'church' && goal != 'rebel' && (st.m == 11 || st.m == 2 || st.prov[target].cl > 30) && rnd(st) < .7) { A.excom = 18; A.piety = clamp(A.piety - 20, 0, 100); log(st, 'church', `주교가 ${nm(A)}을(를) 파문했다. 거룩한 때에 같은 믿음의 이웃을 쳤기 때문이다.`, { lords: [A.id], big: 1 }); }
  st.wars.push(w);
  for (const o of st.lords) if (o.alive && o.liege == null && o != A && o != Dn) {
    const prot = tr(st, o.id, Dn.id).tribute && tr(st, o.id, Dn.id).tribute.to == o.id;
    if ((SIM.allied(st, o.id, Dn.id) || prot) && !SIM.allied(st, o.id, A.id) && !SIM.truce(st, o.id, A.id)) {
      if (o.op[Dn.id] + o.v.sin * 6 > 62 && SIM.est(st, o, A) < (SIM.force(st, o) + SIM.force(st, Dn)) * 2.2) { w.dl.push(o.id); log(st, 'ally', `${nm(o)}이(가) 약속대로 ${Dn.nm}을(를) 도우러 나섰다.`, { lords: [o.id, Dn.id] }); }
      else { SIM.grudge(st, Dn, o.id, 30, `${o.nm}은(는) 도와 달라는 부름에 오지 않았다`); tr(st, o.id, Dn.id).ally = 0; log(st, 'betray', `${nm(o)}은(는) ${Dn.nm}의 도움 요청을 못 들은 척했다.`, { lords: [o.id, Dn.id] }); }
    } else if (SIM.allied(st, o.id, A.id) && goal != 'raid' && goal != 'rebel' && !SIM.allied(st, o.id, Dn.id) && !SIM.truce(st, o.id, Dn.id) && o.op[A.id] + o.v.yong * 3 > 70 && !SIM.atWar(st, o)) w.al.push(o.id);
  }
  const G = { raid: '약탈하러', conquer: `${st.prov[target].n}을(를) 빼앗으러`, subjugate: '무릎 꿇리려고', rebel: '맹세를 깬 봉신을 벌하러', claim: '물려받을 권리를 내세워', free: '너무 커진 나라를 깎으려고' }[goal];
  const pl = SIM.plansOn(st) && goal != 'rebel' ? SIM.plan(st, w) : null;
  log(st, 'war', `${nm(A)}이(가) ${nm(Dn)}에게 ${G} 군대를 일으켰다. 명분: ${cb}.${pl ? ' ' + pl.P.text : ''}`, { lords: [A.id, Dn.id], big: goal != 'raid', war: w.id, goal, target, ...(pl ? { plan: pl.P } : {}), route: [A.seat, ...(SIM.path(st, A, A.seat, target) || [])],
    help: { att: [...new Set([...SIM.realmProv(st, A).map(q => q.id), ...w.al.map(i => st.lords[i].seat)])].filter(i => i != A.seat), def: [...new Set([...SIM.realmProv(st, Dn).map(q => q.id), ...w.dl.map(i => st.lords[i].seat)])].filter(i => i != target) } });
  SIM.grudge(st, Dn, A.id, goal == 'raid' ? 15 : 25, `${A.nm}이(가) 쳐들어왔다`);
  if (st.ext) { A.awayUntil = st.t + 5; const c = Math.round(clamp(A.tre * (goal == 'raid' ? .05 : .12), 20, 1500)); if (A.tre >= c) { A.tre -= c; st.log[st.log.length - 1].fx = [{ k: 'gold', n: Math.max(1, Math.round(c / 10)), from: A.seat, to: -1 }]; st.log[st.log.length - 1].cost = c; } if (pl && pl.fx.length) { const ev = st.log[st.log.length - 1]; ev.fx = [...(ev.fx || []), ...pl.fx]; } return w; }   // 군자금: 삯과 군량과 화살값                                                                      // 싸움은 화면 쪽이 치른다: 군대를 모으지 않고 SIM.resolve를 기다린다
  for (const id of [w.a, ...w.al]) { const a = SIM.muster(st, st.lords[id], w, .25); a.mode = 'march'; a.war = w.id; }
  for (const id of [w.d, ...w.dl]) { const l = st.lords[id]; if (!l.army) { const a = SIM.muster(st, l, w, .15); a.mode = 'hold'; } }
  return w;
};

const battle = (st, w, X, Y, p) => {                       // X가 들어오는 쪽, Y가 지키는 쪽
  const ax = X.army, ay = Y.army; let sx = SIM.armyStr(st, X, ax, p, false), sy = SIM.armyStr(st, Y, ay, p, true), trick = '';
  const fx = SIM.faults(X.v), fy = SIM.faults(Y.v);
  if (w.plan && !w.plan.used && p.id == w.target && (X.id == w.a || w.al.includes(X.id))) { w.plan.used = 1; sx *= 1 + w.plan.att * .05; sy *= (1 + w.plan.def * .05) * (w.plan.walls ? 1 : .88); }
  // 궤도(詭道): 꾀 많은 장수는 상대의 약점을 쓴다. 초원 기병의 거짓 후퇴는 성급한 적을 끌어낸다
  if (Y.v.ji >= 7 && (fx.includes('reckless') || fx.includes('hot')) && rnd(st) < .6) { sy *= 1.3; trick = ` ${Y.nm}은(는) 달아나는 척하다 돌아서서 쳤다.`; }
  else if (X.v.ji >= 7 && (fy.includes('reckless') || fy.includes('hot')) && rnd(st) < .6) { sx *= 1.3; trick = ` ${X.nm}은(는) 욕을 퍼부어 적을 성 밖으로 끌어냈다.`; }
  else if (X.v.ji - Y.v.ji >= 3 && X.intel[Y.id] > .5 && rnd(st) < .4) { sx *= 1.2; trick = ` ${X.nm}의 매복이 먹혔다.`; }
  if (Y.seat == p.id && SIM.own(st, Y).length == 1) sy *= 1.15;                                   // 사지(死地): 물러설 곳이 없으면 죽기로 싸운다
  else if (p.owner == Y.id || SIM.top(st, st.lords[p.owner]).id == Y.id) ay.lev = Math.round(ay.lev * .95);   // 산지(散地): 제 땅에서는 민병이 집으로 샌다
  const r = sx / (sy + 1), px = r ** 1.7 / (1 + r ** 1.7), xw = rnd(st) < px, Wn = xw ? X : Y, L = xw ? Y : X, lw = .06 + rnd(st) * .08, ll = .2 + rnd(st) * .22;
  const nx = SIM.men(ax), ny = SIM.men(ay);
  lose(Wn.army, lw); lose(L.army, ll); L.army.mor = Math.max(.5, L.army.mor - .25); Wn.army.mor = Math.min(1.25, Wn.army.mor + .1);
  Wn.pres = clamp(Wn.pres + 12, 0, 100); L.pres = clamp(L.pres - 10, 0, 100); Wn.vig = clamp(Wn.vig + 2, 0, 100); Wn.wex += 3; L.wex += 10;
  const sgn = SIM.warSide(st, w, Wn); w.score += 22 * sgn;
  let tail = ''; const fl = SIM.faults(L.v), pc = fl.includes('coward') ? .3 : .12, pk = fl.includes('reckless') ? .22 : .07, q = rnd(st);
  if (L.regent > 0 || L.v.yong <= 2) { }                                                      // 대리 장수가 나갔다
  else if (q < pk) { tail = ` ${L.nm}은(는) 싸움터에서 죽었다.`; L.dead = 1; }
  else if (q < pk + pc) { const ran = Math.min(L.tre + 40, Math.max(60, L.inc * 10)); L.tre -= ran; Wn.tre += ran; L.loy -= 6; for (const v of SIM.vassals(st, L)) { const aid = Math.min(v.tre, ran * .15); v.tre -= aid; L.tre += aid; SIM.like(v, L.id, -5); }
    w.score += 15 * sgn; tail = ` ${L.nm}은(는) 사로잡혔다가 몸값 ${Math.round(ran)}닢을 내고 풀려났다.`; SIM.mem(L, `${Wn.nm}에게 사로잡혀 몸값을 냈다`, st); }
  log(st, 'battle', `${p.n} 싸움: ${nm(X)}(${nx}명)이(가) ${nm(Y)}(${ny}명)을(를) 쳤다. ${Wn.nm}의 승리.${trick}${tail}`, { prov: p.id, lords: [X.id, Y.id], big: 1, war: w.id });
  L.army.mode = 'home'; L.army.path = SIM.path(st, L, L.army.at, L.seat) || [];
  if (L.dead) { L.dead = 0; SIM.succeed(st, L, '싸움터에서'); }
  return xw;
};

// 약탈: 곡식과 짐승과 사람을 끌고 간다. 성 안의 것은 못 건드린다
const loot = (st, l, p, a) => { const nomad = D.CULTURE[l.cul].nomad, f = clamp(SIM.men(a) / (pop(p) * .5 + 20), .1, 1) * (p.fort ? .6 : 1);
  const food = p.food * .3 * f, sh = p.sheep * .3 * f, silver = (p.bu * .6 + p.pe * .12 + p.tradeVol * .3) * f, cap = p.pe * .02 * f;
  p.food -= food; p.sheep -= sh; p.pe -= cap; p.dev = Math.min(.8, p.dev + .13 * f); p.unrest = clamp(p.unrest + 10, 0, 100); p.horses *= 1 - .2 * f;
  const home = st.prov[l.seat]; home.food += food * .6; home.sheep += sh * .7; l.tre += silver; if (nomad) home.pe += cap * .5; a.loot = (a.loot || 0) + silver; l.pres = clamp(l.pres + 4, 0, 100);
  return Math.round(silver); };

const endWar = (st, w, how, text, extra = {}) => {
  if (w.over) return; w.over = how; w.end = st.t; const A = st.lords[w.a], Dn = st.lords[w.d];
  for (const p of st.prov) { if (p.siege && p.siege.war == w.id) p.siege = null; if (p.occ != null && (p.occ == w.a || w.al.includes(p.occ) || p.occ == w.d || w.dl.includes(p.occ)) && !st.wars.some(o => o != w && !o.over && SIM.warSide(st, o, st.lords[p.occ]))) p.occ = null; }
  for (const id of [w.a, w.d, ...w.al, ...w.dl]) { const l = st.lords[id]; if (l.alive && l.army && l.army.war == w.id) { if (st.wars.some(o => o != w && !o.over && SIM.warSide(st, o, l))) { const o = st.wars.find(o => o != w && !o.over && SIM.warSide(st, o, l)); l.army.war = o.id; l.army.mode = 'home'; } else { l.army.mode = 'home'; l.army.path = SIM.path(st, l, l.army.at, l.seat) || []; l.army.war = 0; } } }
  if (A.alive && Dn.alive) { const T = tr(st, A.id, Dn.id); T.truce = st.t + (w.goal == 'raid' ? 24 : 60); T.embargo = false; }
  if (text) log(st, 'peace', text, { lords: [w.a, w.d], big: w.goal != 'raid', war: w.id, ...extra });
};
SIM.endWar = endWar;
// 친 쪽이 졌다: 배상하고 체면을 잃는다. 맹세를 깬 봉신을 벌하러 갔다가 지면 그 봉신은 홀로 선다
const repel = (st, w) => { const A = st.lords[w.a], Dn = st.lords[w.d];
  const rep = Math.round(st.ext ? Math.min(A.tre * .15, 1500) : Math.min(A.tre * .3, 100)); A.tre -= rep; Dn.tre += rep; A.pres = clamp(A.pres - 10, 0, 100); A.legit = clamp(A.legit - 6, 0, 100); Dn.pres = clamp(Dn.pres + 12, 0, 100);
  if (w.goal == 'rebel') { Dn.exLiege = null; for (const id of w.dl) st.lords[id].exLiege = null; return endWar(st, w, 'def', `${nm(Dn)}이(가) ${nm(A)}을(를) 물리치고 홀로 섰다.`); }
  const fx = st.ext && rep >= 10 ? { fx: [{ k: 'gold', n: Math.round(rep / 10), from: A.seat, to: Dn.seat }] } : {};
  return endWar(st, w, 'def', `${nm(A)}이(가) 빈손으로 물러났다. ${Dn.nm}은(는) 땅을 지켰다.${rep >= 10 ? ` 배상으로 은 ${rep}닢을 물었다.` : ''}`, fx); };
SIM.repel = repel;

// 강화 조건을 실제로 옮긴다: 다섯 가지 끝맺음은 fate.js의 SIM.settleWar가 고른다
const settle = (st, w) => SIM.settleWar(st, w);

SIM.settle = settle;

SIM.warStep = st => {
  if (st.ext) { for (const w of st.wars) if (!w.over) { const A = st.lords[w.a], Dn = st.lords[w.d]; if (!A.alive || !Dn.alive || SIM.sameRealm(st, A, Dn)) { endWar(st, w, A.alive && Dn.alive ? 'none' : 'fall'); st.stat.moot = (st.stat.moot || 0) + 1; } else if (w.plan && w.plan.battle === false && st.t - w.start >= 2) { st.stat.moot = (st.stat.moot || 0) + 1; A.pres = clamp(A.pres + 3, 0, 100); Dn.pres = clamp(Dn.pres - 5, 0, 100); Dn.legit = clamp(Dn.legit - 4, 0, 100); endWar(st, w, 'att', `${nm(A)}의 무리가 ${st.prov[w.target].n}의 들을 태우고 짐승을 몰아 돌아갔다. ${Dn.nm}은(는) 담 안에서 지켜보기만 했다.`, { field: 1 }); }
    else if (st.t - w.start > 12) endWar(st, w, 'none', `${nm(A)}와(과) ${nm(Dn)}의 싸움은 흐지부지 끝났다.`); } return; }
  const winter = st.m == 11 || st.m < 2, harvest = st.m == 6 || st.m == 7;
  for (const l of st.lords) { const a = l.army; if (!l.alive || !a) continue;
    const w = st.wars.find(w => w.id == a.war && !w.over), C = D.CULTURE[l.cul], here = st.prov[a.at], mine = SIM.top(st, st.lords[here.owner]).id == l.id; a.months++;
    // 1. 보급. 내 땅에서는 곳간에서, 남의 땅에서는 빼앗아 먹는다 (因糧於敵). 굶으면 군대가 녹는다
    const need = a.kn * 3 + a.maa + a.merc + a.lev + a.ha * (here.ter == 'steppe' ? .3 : 1.2); let got = 0;
    if (mine) { const seat = st.prov[l.seat]; got = Math.min(need, seat.store); seat.store -= got; if (got < need) { const q = Math.min(need - got, here.food * .15); here.food -= q; got += q; } if (got < need) { const buy = Math.min(need - got, l.tre / (here.price.grain + .1)); l.tre -= buy * here.price.grain; got += buy; } }
    else { const T = D.TERRAIN[here.ter], q = Math.min(need, here.food * .22 * T.forage * (here.siege ? .6 : 1)); here.food -= q; got = q; here.dev = Math.min(.8, here.dev + .025); if (got < need && l.tre > 0) { const buy = Math.min(need - got, l.tre / 3, need * .5); l.tre -= buy * 3; got += buy; } }
    const fed = got / (need + 1); if (fed < .9) { lose(a, (1 - fed) * .3); a.mor = Math.max(.5, a.mor - (1 - fed) * .3); }
    if (winter && !mine) lose(a, C.nomad ? .02 : .05);
    // 2. 40일이 지난 민병은 집에 가고 싶다. 가을걷이 철에는 더하다
    if (a.months > 2 && a.lev > 0) { const go = (harvest ? .3 : .12) * (1 - l.v.eom * .05) * (l.tre > 50 ? .5 : 1); const n = Math.round(a.lev * go); a.lev -= n; for (const c of a.src) for (const pid in c.prov) { const back = Math.round(c.prov[pid] * go); c.prov[pid] -= back; st.prov[pid].levyOut = Math.max(0, st.prov[pid].levyOut - back); } a.init.lev -= n; }
    l.wex += .8 + (a.months > 6 ? .6 : 0);
    if (l.tre <= 0 && a.merc > 0) { a.merc = Math.floor(a.merc * .6); a.mor = Math.max(.5, a.mor - .1); }
    if (!w) { a.mode = 'home'; }
    if (SIM.men(a) < 8 && a.mode != 'home') { a.mode = 'home'; a.path = SIM.path(st, l, a.at, l.seat) || []; if (w) w.score -= 20 * SIM.warSide(st, w, l); }
    // 3. 움직인다
    if (a.mode == 'march' && w) {
      const sd = SIM.warSide(st, w, l), foe = st.lords[sd > 0 ? w.d : w.a], tgt = a.dest ?? (sd > 0 ? w.target : null);
      if (tgt == null) { a.mode = 'hold'; continue; }
      if (a.at != tgt) { if (!a.path.length) a.path = SIM.path(st, l, a.at, tgt) || []; if (!a.path.length) { a.mode = 'home'; a.path = SIM.path(st, l, a.at, l.seat) || []; if (sd > 0 && l.id == w.a) endWar(st, w, 'none', `${nm(l)}의 군대는 길이 막혀 돌아섰다.`); continue; }
        const nx = a.path[0], e = st.adj[a.at].find(x => x.to == nx).e; if (D.ROUTE[e.type].move > 1 && !a.half) { a.half = 1; continue; } a.half = 0; a.at = a.path.shift(); }
      if (a.at == tgt) arrive(st, w, l, a);
    } else if (a.mode == 'siege' && w) siege(st, w, l, a);
    else if (a.mode == 'in' && !here.siege) a.mode = 'hold';
    else if (a.mode == 'hold' && w) defend(st, w, l, a);
    else if (a.mode == 'home') { if (a.at != l.seat && st.prov[l.seat].owner == l.id) { if (!a.path.length) a.path = SIM.path(st, l, a.at, l.seat) || [l.seat]; a.at = a.path.shift(); } if (a.at == l.seat || st.prov[l.seat].owner != l.id) { if (!w || SIM.men(a) < 8) SIM.disband(st, l); else if (SIM.warSide(st, w, l) < 0 || a.loot == null) a.mode = 'hold'; } }
  }
  for (const w of st.wars) if (!w.over) peace(st, w);
};

const arrive = (st, w, l, a) => {
  const p = st.prov[a.at], owner = st.lords[p.owner], otop = SIM.top(st, owner), sd = SIM.warSide(st, w, l);
  if (otop.id == l.id || !SIM.hostile(st, l.id, otop.id)) {                                  // 우리 땅에 닿았다: 포위를 풀러 왔다
    const foe = st.lords.find(o => o.alive && o.army && o.army.at == p.id && SIM.hostile(st, l.id, o.id));
    if (foe) { const won = battle(st, w, l, foe, p); if (won) { p.siege = null; if (p.occ != null) p.occ = null; log(st, 'siege', `${p.n}의 포위가 풀렸다.`, { prov: p.id }); } } else if (p.occ != null && SIM.hostile(st, l.id, p.occ)) { p.occ = null; log(st, 'siege', `${nm(l)}이(가) ${p.n}을(를) 되찾았다.`, { prov: p.id, lords: [l.id] }); }
    a.mode = 'hold'; a.dest = null; return; }
  const def = otop.army && otop.army.at == p.id ? otop : null;
  if (def) {                                                                                 // 지키는 쪽의 선택: 들에서 싸울까, 성에 들어갈까 (베게티우스: 웬만하면 싸우지 마라)
    const r = SIM.armyStr(st, def, def.army, p, true) / (SIM.armyStr(st, l, a, p, false) + 1), f = SIM.faults(def.v);
    const fight = p.fort == 0 || r > 1.25 - def.v.yong * .05 + (def.v.ji - 5) * .04 || f.includes('hot') || f.includes('reckless') || (f.includes('soft') && p.dev > .2);
    if (fight) { if (!battle(st, w, l, def, p)) return; } else if (def.army.mode != 'in') { def.army.mode = 'in'; log(st, 'siege', `${nm(def)}은(는) 들에서 싸우지 않고 ${p.n} 성문을 닫아걸었다.`, { prov: p.id, lords: [def.id] }); }
  }
  if (w.goal == 'raid' && sd > 0) { const s = loot(st, l, p, a); log(st, 'raid', `${nm(l)}의 무리가 ${p.n}을(를) 털었다. 은 ${s}닢어치와 곡식, 양 떼를 끌고 갔다.`, { prov: p.id, lords: [l.id, owner.id], war: w.id }); SIM.grudge(st, owner, l.id, 20, `${l.nm}의 무리에게 약탈당했다`); w.score += 15; a.mode = 'home'; a.path = SIM.path(st, l, a.at, l.seat) || []; return; }
  if (p.fort == 0 || D.CULTURE[owner.cul].nomad) { p.occ = l.id; w.score += 18 * sd; if (p.id == w.target) w.occ = st.t; loot(st, l, p, a); log(st, 'siege', `${nm(l)}이(가) 성벽 없는 ${p.n}을(를) 그대로 차지했다.`, { prov: p.id, lords: [l.id], war: w.id }); a.mode = 'hold'; a.dest = null; return; }
  a.mode = 'siege'; p.siege = { by: l.id, war: w.id, start: st.t, breach: 0 }; p.dev = Math.min(.8, p.dev + .1);
  { const q = Math.min(p.food * .4, 250 + p.fort * 250); p.food -= q; p.store += q; }                       // 사람들이 곡식을 지고 성 안으로 피한다
  log(st, 'siege', `${nm(l)}이(가) ${p.n}을(를) 에워쌌다 (성벽 ${p.fort}단계).`, { prov: p.id, lords: [l.id, owner.id], war: w.id });
};

// 포위. 손자: 성을 치는 것은 가장 나쁜 방법이다. 굶기거나, 허물거나, 안에서 문을 열게 한다
const siege = (st, w, l, a) => {
  const p = st.prov[a.at], owner = st.lords[p.owner], otop = SIM.top(st, owner), T = D.TERRAIN[p.ter], sd = SIM.warSide(st, w, l), C = D.CULTURE[l.cul];
  if (!p.siege || p.siege.by != l.id) { a.mode = 'hold'; return; }
  const inside = otop.army && otop.army.at == p.id && otop.army.mode == 'in' ? otop.army : null;
  const gar = SIM.garrison(st, p) + (inside ? SIM.armyStr(st, otop, inside, p, false) : 0), mouths = p.bu * .5 + p.cl * .5 + (owner.seat == p.id ? owner.kn * 3 + owner.maa + owner.merc : 5) + (inside ? SIM.men(inside) : 0) + p.pe * .1;
  p.store = Math.max(0, p.store - mouths); p.unrest = clamp(p.unrest + 3, 0, 100);
  lose(a, .015 + T.sick + (st.m > 4 && st.m < 9 ? .012 : 0));                                   // 진영의 설사병
  const S = p.siege; S.breach += (.07 + (l.tech.trebuchet ? .08 : 0)) * (C.nomad ? .35 : 1) * clamp(SIM.men(a) / 150, .3, 1.5) / p.fort;
  const str = SIM.armyStr(st, l, a, p, false), wall = gar * (1 + p.fort * .9 * (1 - Math.min(.6, S.breach)));
  let fell = '';
  if (p.store <= 0 && st.t - S.start >= 2) fell = '곳간이 비어 성문을 열었다';
  else if (l.v.ji >= 7 && l.intel[otop.id] > .6 && owner.loy < 50 && rnd(st) < .06) fell = '안에서 누군가 밤에 문을 열어 주었다';        // 내간(內間)
  else if (str > wall * 2.2 && (l.v.yong >= 6 || S.breach > .5) && st.t - S.start >= 1) { lose(a, .12 + .04 * p.fort * (1 - Math.min(.6, S.breach))); if (rnd(st) < .75) fell = S.breach > .4 ? '무너진 성벽으로 밀고 들어갔다' : '사다리를 걸고 기어올랐다'; else { a.mor = Math.max(.5, a.mor - .12); log(st, 'siege', `${nm(l)}의 병사들이 ${p.n} 성벽을 기어오르다 떨어졌다.`, { prov: p.id, war: w.id }); } }
  if (fell) { p.siege = null; p.occ = l.id; w.score += (18 + p.fort * 5 + (otop.seat == p.id ? 20 : 0)) * sd; if (p.id == w.target) w.occ = st.t; const s = loot(st, l, p, a); p.store *= .3;
    if (inside) { lose(inside, .5); otop.army.mode = 'home'; otop.army.at = otop.seat != p.id ? otop.seat : p.id; if (otop.seat == p.id) { otop.army.mor = .5; } }
    log(st, 'siege', `${p.n} 함락: ${fell}. ${nm(l)}의 차지 (포위 ${st.t - S.start}달).`, { prov: p.id, lords: [l.id, owner.id], big: 1, war: w.id }); a.mode = 'hold'; a.dest = null; return; }
  // 포위를 풀 때: 먹을 것도 돈도 떨어졌거나, 사람이 너무 줄었을 때
  if (SIM.men(a) < 15 || a.mor < .6 || str < gar * .6 || (l.v.ji >= 6 && st.t - S.start > 14 && S.breach < .3)) { p.siege = null; w.score -= 15 * sd; l.pres = clamp(l.pres - 6, 0, 100); a.mode = 'home'; a.path = SIM.path(st, l, a.at, l.seat) || []; log(st, 'siege', `${nm(l)}이(가) ${p.n} 포위를 풀고 물러났다 (${st.t - S.start}달).`, { prov: p.id, lords: [l.id], war: w.id }); }
};

// 지키는 쪽과 할 일을 마친 쪽의 다음 수
const defend = (st, w, l, a) => {
  const sd = SIM.warSide(st, w, l), foes = st.lords.filter(o => o.alive && o.army && SIM.warSide(st, w, o) == -sd);
  const lost = st.prov.filter(p => (p.siege || p.occ != null) && p.id != a.at && SIM.warSide(st, w, st.lords[p.owner]) == sd && (!p.siege || SIM.hostile(st, l.id, p.siege.by))).concat(sd > 0 && st.prov[w.target].occ == null && a.at != w.target && l.id == w.a ? [st.prov[w.target]] : []);
  if (!lost.length) {
    // 공격하는 쪽: 목표를 차지했으면 적의 본거지를 노려 항복을 받아낸다
    if (sd > 0 && l.id == w.a && (w.goal == 'subjugate' || w.goal == 'claim' || w.goal == 'rebel')) { const seat = st.prov[st.lords[w.d].seat]; if (seat.occ == null && a.at != seat.id && !seat.siege) { a.dest = seat.id; a.path = []; a.mode = 'march'; } }
    if (sd > 0 && l.id != w.a) { const lead = st.lords[w.a].army; if (lead && lead.at != a.at && lead.mode != 'home') { a.dest = lead.at; a.path = []; a.mode = 'march'; } }
    return; }
  const p = lost[0], foe = foes.find(o => o.army.at == p.id), es = foe ? SIM.armyStr(st, foe, foe.army, p, true) * (1 + (1 - l.intel[foe.id]) * (SIM.h3(l.id, foe.id, st.t) - .5)) : SIM.garrison(st, p), my = SIM.armyStr(st, l, a, p, false), f = SIM.faults(l.v);
  const bold = 1.15 - l.v.yong * .05 + (l.v.ji - 5) * .03;
  if (my > es * bold || f.includes('hot') || (f.includes('soft') && p.dev > .25) || (f.includes('proud') && p.id == l.seat)) { a.dest = p.id; a.path = []; a.mode = 'march'; }
};

// 강화: 목표를 이뤘는가, 더 버틸 수 있는가, 돈으로 끝낼 수 있는가
const peace = (st, w) => {
  const A = st.lords[w.a], Dn = st.lords[w.d], mo = st.t - w.start, tp = st.prov[w.target];
  if (!A.alive || !Dn.alive) return endWar(st, w, 'fall');
  if (SIM.sameRealm(st, A, Dn)) return endWar(st, w, 'none');
  if (w.goal == 'raid') { if (!A.army || (A.army.mode == 'home' && A.army.at == A.seat) || mo > 8) endWar(st, w, w.score > 0 ? 'att' : 'def', w.score > 0 ? null : `${nm(A)}의 약탈대는 빈손으로 돌아갔다.`); return; }
  const aDone = SIM.top(st, st.lords[tp.owner]).id == A.id || (tp.occ != null && SIM.warSide(st, w, st.lords[tp.occ]) > 0 && st.t - (w.occ || st.t) >= 2);
  const dArmy = Dn.army ? SIM.men(Dn.army) : 0, aArmy = A.army ? SIM.men(A.army) : 0;
  if (w.goal == 'conquer' && aDone) { if (SIM.top(st, st.lords[tp.owner]).id != A.id) return settle(st, w); return endWar(st, w, 'att'); }
  if (w.goal == 'free' && w.score > 40) return settle(st, w);
  if ((w.goal == 'subjugate' || w.goal == 'claim' || w.goal == 'rebel' || w.goal == 'free')) { const seat = st.prov[Dn.seat]; if ((seat.occ != null && SIM.warSide(st, w, st.lords[seat.occ]) > 0) || (w.score > 55 && dArmy < aArmy * .4 && Dn.v.yong < 8)) return settle(st, w); }
  // 돈으로 산 평화 (데인겔드)
  if (w.score > 25 && mo >= 3 && Dn.tre > 120 && w.goal != 'rebel' && (D.CULTURE[A.cul].raid > .4 || A.wex > 30) && !w.bought) { const pay = Math.round(Math.min(Dn.tre * .6, 80 + A.upk * 6)); w.bought = 1;
    if (Dn.v.ji + (10 - Dn.v.yong) >= 9) { Dn.tre -= pay; A.tre += pay; A.pres = clamp(A.pres + 6, 0, 100); Dn.pres = clamp(Dn.pres - 6, 0, 100); return endWar(st, w, 'att', `${nm(Dn)}이(가) 은 ${pay}닢을 주고 ${nm(A)}의 군대를 돌려보냈다.`); } }
  if (w.score < -35 && (!A.army || aArmy < 20 || A.wex > 45)) return repel(st, w);
  if (mo > 30 || (A.wex > 60 && Dn.wex > 50) || (mo > 8 && !A.army)) { if (w.goal == 'rebel' && w.score <= 10) { Dn.exLiege = null; for (const id of w.dl) st.lords[id].exLiege = null; return endWar(st, w, 'def', `오랜 싸움 끝에 ${nm(Dn)}은(는) 홀로 섰다.`); } endWar(st, w, 'none', `${nm(A)}과(와) ${nm(Dn)}은(는) 지쳐서 싸움을 그만두었다. 얻은 것은 없다.`); }
};

// ════════════════════════════════════════════════════════════
// 계책: 어떻게 칠 것인가, 어떻게 막을 것인가
// 치는 쪽은 여섯 가지에서, 막는 쪽은 다섯 가지에서 고른다. 사람됨, 아는 만큼, 철, 땅이 고르는 무게를 바꾼다.
// 엔진 혼자 돌 때는 늘 쓰고, 바깥 싸움 모드에서는 화면이 st.plans = true로 켰을 때만 쓴다.
// ════════════════════════════════════════════════════════════
const PLAN = { storm: '정면 공격', night: '야습', feint: '양동', ruse: '위장 침투', starve: '보급로 차단', ravage: '들판 태우기' };
const COUNTER = { hold: '농성', sally: '출격', scorch: '청야', ambush: '매복', watch: '경계' };
const ENV = { frost: '얼어붙은 물길이 길이 되었다', cold: '추위에 군사가 지쳤다', flood: '불어난 물이 길을 막았다', harvest: '추수철이라 장정들이 밭에 있었다', mud: '긴 비에 길이 진창이다' };
SIM.PLAN = PLAN; SIM.COUNTER = COUNTER; SIM.ENV = ENV;
SIM.plansOn = st => !st.ext || !!st.plans;
const gold = (silver, from, to) => ({ k: 'gold', n: Math.max(1, Math.round(silver / 10)), from, to });
const choose = (st, ws) => { let t = 0; for (const k in ws) t += Math.max(0, ws[k]); let r = rnd(st) * t; for (const k in ws) { r -= Math.max(0, ws[k]); if (r <= 0) return k; } return Object.keys(ws)[0]; };

SIM.plan = (st, w) => {
  const A = st.lords[w.a], Dn = st.lords[w.d], p = st.prov[w.target], m = st.m, raid = w.goal == 'raid';
  const fa = SIM.faults(A.v), fd = SIM.faults(Dn.v), know = A.intel[Dn.id] || 0, seen = Dn.intel[A.id] || 0;
  const rough = ['forest', 'hill', 'mountain', 'marsh'].includes(p.ter), wet = p.ter == 'marsh' || p.ter == 'river';
  const winter = m == 11 || m <= 1, spring = m >= 2 && m <= 4, autumn = m == 8 || m == 9;
  const strong = p.fort >= 1 || (p.xDef || 0) >= 14, many = w.al.length > 0 || SIM.realmProv(st, A).length > 1, inside = !!(A.inside && A.inside[Dn.id] > st.t);
  const a = choose(st, { storm: 2 + A.v.yong * .3 + (fa.includes('reckless') ? 2 : 0), night: A.v.ji * .35 + (winter ? 1 : 0) - (m >= 5 && m <= 7 ? .8 : 0), feint: many ? A.v.ji * .35 + 1 : A.v.ji * .1,
    ruse: ((know > .45 || inside ? A.v.ji * .5 : A.v.ji * .1) + p.unrest / 40 + (inside ? 3 : 0)) * (1.3 - A.v.sin * .1), starve: raid ? 0 : (strong ? A.v.eom * .3 + 1 : .2) * (A.tre > 300 ? 1 : .4), ravage: raid ? 7 - A.v.in * .3 : (10 - A.v.in) * .15 });
  const d = choose(st, { hold: 2 + (p.fort ? 2 : 0) + Dn.v.eom * .2, sally: Dn.v.yong * .3 + (fd.includes('reckless') || fd.includes('hot') ? 2 : 0), scorch: Dn.v.ji * .25 + Dn.v.eom * .2 - Dn.v.in * .15,
    ambush: rough ? Dn.v.ji * .5 + 1 : Dn.v.ji * .1, watch: (seen > .5 ? Dn.v.ji * .5 + 1 : .3) + ((Dn.wary || 0) > st.t ? 3 : 0) });
  const P = { a, d, att: 0, def: 0, walls: 1, when: 'day', gate: 'main', delay: 0, battle: true, env: [] }, fx = [], note = [];
  // 치는 쪽
  if (a == 'night') { P.when = 'night'; if (d == 'watch') { P.att -= 2; note.push('지키는 쪽이 밤새 기다리고 있었다.'); }
    else P.att += 3; }
  if (a == 'feint') { P.gate = 'both'; if (d == 'watch') note.push('둘로 나눈 무리에 속지 않았다.'); else if (d == 'sally') { P.att -= 2; note.push('나뉜 무리가 따로따로 맞았다.'); } else P.def -= 3; }
  if (a == 'ruse') { P.gate = 'back'; P.when = 'dawn';
    P.ok = rnd(st) < clamp(.2 + A.v.ji * .05 + p.unrest / 250 + (know > .6 ? .1 : 0) + (inside ? .25 : 0) - Dn.v.ji * .03 - (d == 'watch' ? .35 : 0), .05, .85);
    if (P.ok) { P.walls = 0; P.def -= 2; note.push('문이 안에서 열렸다.'); }
    else { P.att -= 3; A.pres = clamp(A.pres - 6, 0, 100); for (const o of st.lords) if (o.alive && o != A) SIM.like(o, A.id, -3); note.push('속임수는 들켰고 이름만 더러워졌다.'); } }
  if (a == 'starve') { const c = Math.round(clamp(A.tre * .06, 10, 600)); if (A.tre >= c) { A.tre -= c; fx.push(gold(c, A.seat, -1)); }
    if (d == 'scorch') { P.att -= 2; note.push('에워쌌으나 들에 먹을 것이 없어 오래 버티지 못했다.'); } else if (d == 'sally') { P.walls = 0; P.delay = 1; }
    else { P.delay = 3; P.def -= winter ? 3 : 2; fx.push({ k: 'food', at: p.id, frac: -.3 }); if (!st.ext) p.food *= .7; } }
  if (a == 'ravage') { const loot = d == 'scorch' ? 0 : Math.round(clamp((p.xSilver == null ? 200 : p.xSilver) * .12 * (autumn ? 1.5 : 1), 0, 400)), burn = d == 'scorch' ? .1 : autumn ? .3 : .2;
    fx.push({ k: 'food', at: p.id, frac: -burn }, { k: 'order', at: p.id, n: -8 }); if (d != 'scorch') fx.push({ k: 'people', at: p.id, frac: -.06 }); if (loot) fx.push(gold(loot, p.id, A.seat));
    if (!st.ext) { p.food *= 1 - burn; p.unrest = clamp(p.unrest + 8, 0, 100); const take = Math.min(loot, Math.max(0, Dn.tre)); Dn.tre -= take; A.tre += take; }
    if (d == 'sally' || (d == 'ambush' && rough)) P.walls = 0; else P.battle = false;
    if (SIM.faithOf(A) == 'church' && SIM.faithOf(Dn) == 'church') A.piety = clamp(A.piety - 6, 0, 100); }
  // 막는 쪽
  if (d == 'hold') P.def += p.fort ? 2 : 1;
  if (d == 'sally') { P.walls = 0; P.def += Math.round((Dn.v.yong - 5) * .6) + 1; }
  if (d == 'scorch') { if (a != 'starve') P.att -= 1; if (a != 'ravage') { fx.push({ k: 'food', at: p.id, frac: -.12 }); if (!st.ext) p.food *= .88; } }
  if (d == 'ambush') { if (!rough) note.push('숨을 곳 없는 땅이라 매복은 헛일이었다.'); else if (a == 'night') note.push('밤길이라 매복을 그냥 지나쳤다.'); else if (know > .6) { P.att += 1; note.push('매복은 미리 새어 나갔다.'); } else P.att -= 3; }
  if (d == 'watch' && a != 'night' && a != 'feint' && a != 'ruse') P.def += 1;
  // 철과 땅과 날씨
  if (winter) { if (wet) { P.def -= 2; P.env.push('frost'); } else { P.att -= 1; P.env.push('cold'); } }
  if (spring && wet) { P.def += 2; P.delay += 1; P.env.push('flood'); }
  if (autumn) { P.def -= 1; P.env.push('harvest'); }
  if (st.wx.type == 'wet' && !winter) { P.att -= 1; P.env.push('mud'); }
  P.text = `${A.nm}은(는) ${PLAN[a]}을(를) 꾀했고 ${Dn.nm}은(는) ${COUNTER[d]}(으)로 맞섰다.` + note.map(x => ' ' + x).join('') + P.env.map(k => ' ' + ENV[k] + '.').join('');
  w.plan = P; return { P, fx };
};

// 방해 공작: 꾀 많은 영주가 미운 이웃에게 몰래 하는 짓. 들키면 원한과 명분을 준다
const SAB = { granary: '곳간에 불이 났다', cattle: '소 떼가 밤사이 사라졌다', rumor: '영주를 헐뜯는 소문이 돌았다', gate: '문지기가 낯선 돈을 받았다' };
SIM.sabotage = st => { if (!SIM.plansOn(st)) return;
  for (const l of st.lords) if (l.alive && l.liege == null && l.v.ji >= 6 && !(l.regent > 0) && (l.cd.sab || 0) <= st.t && l.tre >= 80 && rnd(st) < .4) {
    const n = SIM.neigh(st, l).filter(o => o.alive && o.liege == null && !SIM.allied(st, l.id, o.id) && !SIM.hostile(st, l.id, o.id) && ((l.op[o.id] || 0) < -8 || (l.grudge[o.id] || 0) > 15)).sort((x, y) => (l.op[x.id] || 0) - (l.op[y.id] || 0))[0]; if (!n) continue;
    const p = st.prov[n.seat], k = choose(st, { granary: 2, cattle: 2, rumor: 2, gate: l.v.sin <= 5 ? 2 : .5 }), caught = rnd(st) < clamp(.25 + n.v.ji * .04 - l.v.ji * .03, .08, .7), fx = [gold(40, l.seat, -1)];
    l.cd.sab = st.t + 36; l.tre -= 40;
    if (k == 'granary') { fx.push({ k: 'food', at: p.id, frac: -.18 }); if (!st.ext) p.food *= .82; }
    if (k == 'cattle') { fx.push({ k: 'food', at: p.id, frac: -.08 }, gold(60, p.id, l.seat)); if (!st.ext) { p.food *= .92; l.tre += 60; } }
    if (k == 'rumor') { fx.push({ k: 'order', at: p.id, n: -10 }); if (!st.ext) p.unrest = clamp(p.unrest + 10, 0, 100); }
    if (k == 'gate' && !caught) (l.inside ||= {})[n.id] = st.t + 36;
    if (caught) { SIM.grudge(st, n, l.id, 25, `${l.nm}이(가) 몰래 해코지했다`); l.pres = clamp(l.pres - 4, 0, 100); for (const o of st.lords) if (o.alive && o != l && o != n) SIM.like(o, l.id, -2); }
    log(st, 'sabotage', `${p.n}의 ${SAB[k]}.` + (caught ? ` ${nm(l)}이(가) 보낸 자가 붙잡혔다.` : ' 누구 짓인지는 아무도 모른다.'), { prov: p.id, lords: caught ? [n.id, l.id] : [n.id], big: caught ? 1 : 0, sub: k, by: l.id, caught, ...(st.ext ? { fx } : {}) });
  } };
}
