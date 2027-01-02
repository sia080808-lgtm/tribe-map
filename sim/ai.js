// 영주의 머리: 저마다 성격과 기억을 가지고, 철마다 회의를 열어 살림과 싸움과 외교를 정한다
{
const D = SIM.D, { rnd, clamp, log, pop, tr, nm } = SIM;
const avg = (a, f) => a.length ? a.reduce((s, x) => s + f(x), 0) / a.length : 0;

// The local simulation records the month of a real battle, never a declaration or draw.
SIM.targetWeight57 = (st,l,n,p) => {
  if (p.lastBattle57 == null || l.claims[n.id] || (l.grudge[n.id] || 0) >= 60) return 1;
  const age = st.t - p.lastBattle57;
  return age < 12 ? .1 : age < 24 ? .4 : age < 36 ? .7 : 1;
};
SIM.think = (st, l) => {
  const own = SIM.own(st, l); if (!own.length) return;
  if ((st.t + l.id) % 3 == 0) domestic(st, l, own);
  if (l.liege == null && (st.t + l.id * 2) % 3 == 1 && !l.regent) council(st, l, own);
  if (l.build && st.t >= l.build.until) finish(st, l);
};

// ── 안살림: 세금, 구휼, 짓기, 군대, 혼인 ──
const BLD = { fort: '성벽', granary: '곳간', mill: '방앗간', market: '장터', shrine: '사당', assart: '숲 개간' };
const domestic = (st, l, own) => {
  const C = D.CULTURE[l.cul], seat = st.prov[l.seat], war = SIM.atWar(st, l), un = avg(own, p => p.unrest), bal = l.inc - l.upk;
  // 세금과 부역: 돈이 급하면 조이고, 민심이 끓으면 푼다. 어진 영주는 일찍 풀고 모진 영주는 늦게 푼다
  const limit = 38 + (10 - l.v.in) * 3;
  if ((l.debt > 0 || l.tre < l.upk * 3 || (war && l.tre < 200)) && un < limit - 8 && st.t > (l.cd.squeeze || 0)) { if (l.pol.tax < .2) l.pol.tax = +(l.pol.tax + .012).toFixed(3); else if (l.pol.lab < 3 && l.v.in < 6) l.pol.lab++; }
  else if (un > limit) { if (l.pol.lab > 1 && rnd(st) < .5) l.pol.lab--; else l.pol.tax = Math.max(.03, +(l.pol.tax - .012).toFixed(3)); }
  else if (l.tre > 800 && l.v.in >= 6 && l.pol.tax > .06) l.pol.tax = +(l.pol.tax - .006).toFixed(3);
  l.pol.toll = clamp(l.pol.toll + (l.tre < l.upk * 2 ? .01 : C.trade > .6 ? -.005 : 0), .02, .2);
  // 굶주림: 곡식을 사들여 푼다
  for (const p of own) if (p.hunger > .06 && l.tre > 40 && l.v.in >= 4) { const sp = Math.min(l.tre * .3, pop(p) * .6); l.tre -= sp; p.food += sp / Math.max(1, p.price.grain) * 2; l.legit = clamp(l.legit + 1, 0, 100); if (st.t > (l.cd.relief || 0)) { l.cd.relief = st.t + 12; log(st, 'relief', `${nm(l)}이(가) 은을 풀어 굶주린 ${p.n}에 곡식을 들였다.`, { prov: p.id, lords: [l.id] }); } }
  // 군대: 수입에 맞춘다. 기사는 땅(봉토)과 말과 쇠가 있어야 늘고, 유목민의 기병은 말 떼가 곧 군대다
  const budget = l.inc * (war ? 1.05 : .62) + Math.min(l.inc * .4, l.tre * .01), land = own.reduce((s, p) => s + p.cleared, 0), a = l.army || { kn: 0, maa: 0, ha: 0 };
  if (C.nomad) { const tgt = own.reduce((s, p) => s + p.horses, 0) * .3; l.ha += Math.round(clamp(tgt - l.ha - (a.ha || 0), -5, 6)); l.ha = Math.max(0, l.ha); }
  if (l.upk < budget && l.tre > 80) {
    if (!C.nomad && l.kn + a.kn < land / 7 && seat.horses > 8 && seat.sat.iron > .35 && l.tre > 120) { const n = Math.min(3, Math.floor(l.tre / 120)); l.kn += n; l.tre -= n * 25; seat.horses -= n; }
    else if (seat.sat.iron > .25 || rnd(st) < .3) { const n = Math.min(6, Math.floor((budget - l.upk) / .8)); if (n > 0) { l.maa += n; l.tre -= n * 6; } }
    if (war && l.tre > 350 && C.trade >= .3) { const n = Math.min(20, Math.floor((l.tre - 250) / 18)); if (l.army) l.army.merc += n; else l.merc += n; l.tre -= n * 12; if (n >= 15 && st.t > (l.cd.merc || 0) && (l.cd.merc = st.t + 24)) log(st, 'merc', `${nm(l)}이(가) 용병 ${n}명을 은으로 샀다.`, { lords: [l.id] }); }
  } else if (l.upk > l.inc * 1.15 && l.tre < l.upk * 4) { if (l.merc > 0 && !war) l.merc = Math.floor(l.merc * .5); else if (l.maa > 6) l.maa -= Math.ceil(l.maa * .1); }
  if (!war && l.merc > 0 && l.tre < 600) l.merc = Math.floor(l.merc * .7);
  // 짓기: 가장 급한 것 하나
  if (!l.build && l.tre > 90 + l.upk * 3) {
    const threat = l.threat || 0, opts = [];
    for (const p of own) { const big = pop(p), f = p.fort;
      if (f < C.fortMax && (p.id == l.seat || f == 0) && p.sat.timber > .3) opts.push([(threat * .9 + (p.id == l.seat ? .25 : 0) + (f == 0 ? .2 : 0)) * (1 - f * .15), 'fort', p, 70 * (f + 1) ** 1.6 * (p.ter == 'hill' || p.ter == 'mountain' ? .8 : 1) * (1 - .25 * p.sat.stone), 8 + f * 8]);
      if (p.bld.granary < 2 && big > 120) opts.push([.25 + (p.harv < 1.05 ? .4 : 0) + l.v.ji * .02, 'granary', p, 70, 6]);
      if (!p.bld.mill && p.pe > 140 && !C.nomad) opts.push([.35, 'mill', p, 60, 6]);
      if (p.bld.market < 3 && p.tradeVol > 45 * (p.bld.market + 1)) opts.push([.3 + C.trade * .4, 'market', p, 90 * (p.bld.market + 1), 8]);
      if (p.bld.shrine < 3 && big > 100) opts.push([.15 + (p.unrest > 40 ? .3 : 0) + (l.excom ? .6 : 0) + (l.piety < 40 ? .15 : 0), 'shrine', p, 80 * (p.bld.shrine + 1), 10]);
      if (!st.ext && !C.nomad && p.pe / (p.cleared * 4 + 1) > 1.02 && p.cleared < p.arable && p.wood > 8) opts.push([.45 + (p.hunger > 0 ? .3 : 0), 'assart', p, 35, 5]); }
    opts.sort((x, y) => y[0] - x[0]); const o = opts.find(o => o[3] < l.tre - l.upk * 3);
    if (o && o[0] > .3) { l.tre -= o[3]; l.build = { what: o[1], prov: o[2].id, until: st.t + o[4] }; }
  }
  // 도시 특허장: 돈을 받고 장사꾼들에게 자유를 판다
  for (const p of own) if (!p.charter && p.bu > 90 && (l.tre < l.upk * 3 || l.v.in >= 8) && st.t > (l.cd.charter || 0)) { const fee = Math.round(p.bu * 2.5); l.tre += fee; p.charter = true; p.unrest = Math.max(0, p.unrest - 10); l.cd.charter = st.t + 60; log(st, 'charter', `${nm(l)}이(가) 은 ${fee}닢을 받고 ${p.n} 장사꾼들에게 특허장을 써 주었다.`, { prov: p.id, lords: [l.id] }); }
  // 봉신 달래기: 선물과 잔치
  for (const v of SIM.vassals(st, l)) if (v.op[l.id] < 35 && l.tre > 150 && l.v.ji >= 5 && st.t > (l.cd['gift' + v.id] || 0)) { l.tre -= 40; v.tre += 40; SIM.like(v, l.id, 12); l.cd['gift' + v.id] = st.t + 24; }
  // 혼인: 집안과 집안을 묶는다. 기사단은 혼인하지 않는다
  if ((C.succ == 'primo' || C.succ == 'partition') && l.spouse == null && l.age >= 16 && l.age < 46 && st.t > (l.cd.wed || 0)) {
    l.cd.wed = st.t + 18; let best = null, bs = 0;
    for (const o of st.lords) { if (!o.alive || o == l || o.house == l.house) continue; const oc = D.CULTURE[o.cul]; if (oc.succ == 'order' || oc.succ == 'elect' || SIM.hostile(st, l.id, o.id)) continue; if (oc.faith != C.faith && C.faith == 'church' && oc.faith == 'pagan') continue;
      if (o.op[l.id] < 28 || l.op[o.id] < 20 || tr(st, l.id, o.id).marriage) continue; const s = SIM.est(st, l, o) / 200 + o.op[l.id] / 100 + (o.liege == l.id || l.liege == o.id ? .3 : 0) + SIM.h3(l.id, o.id, st.t) * .5; if (s > bs) { bs = s; best = o; } }
    if (best) { l.spouse = best.id; tr(st, l.id, best.id).marriage = 2; SIM.like(l, best.id, 20); SIM.like(best, l.id, 20); l.tre += 30; best.tre -= Math.min(best.tre, 30);
      log(st, 'marriage', `${nm(l)}이(가) ${nm(best)} 집안의 딸과 혼인했다. 두 집안은 이제 서로를 돕는다.`, { lords: [l.id, best.id], big: 1 }); }
  }
};

const finish = (st, l) => { const b = l.build, p = st.prov[b.prov]; l.build = null; if (p.owner != l.id) return;
  if (b.what == 'fort') { p.fort++; log(st, 'build', `${p.n}에 ${['', '흙 언덕과 나무 울타리', '돌 망루', '돌 성벽', '겹겹의 큰 성'][p.fort]}이(가) 섰다.`, { prov: p.id, lords: [l.id], big: p.fort >= 3 }); }
  else if (b.what == 'assart') { p.cleared = Math.min(p.arable, p.cleared + 8); p.wood = Math.max(0, p.wood - 5); p.woodMax = Math.max(4, p.woodMax - 4); log(st, 'build', `${p.n} 사람들이 숲을 베어 새 밭을 일궜다.`, { prov: p.id }); }
  else { p.bld[b.what]++; log(st, 'build', `${p.n}에 ${BLD[b.what]}이(가) 섰다.`, { prov: p.id, lords: [l.id] }); } };

// 땅의 값어치
const value = (st, l, p) => { const seat = st.prov[l.seat]; return clamp(pop(p) / 500 + p.tradeVol / 400 + (p.res.salt && seat.sat.salt < .6 ? .3 : 0) + (p.res.iron && seat.sat.iron < .6 ? .3 : 0) + (p.cul == l.cul ? .15 : 0) + p.cleared / 400, .1, 1.6); };

// ── 묘산(廟算): 싸우기 전에 사당에서 다섯 가지를 견준다. 道 天 地 將 法 ──
SIM.temple = (st, l, n, p) => {
  const T = D.TERRAIN[p.ter], C = D.CULTURE[l.cul], seat = st.prov[l.seat], m = st.m, know = l.intel[n.id];
  const friends = st.lords.filter(o => o.alive && o.liege == null && o != l && o != n && SIM.allied(st, o.id, l.id) && !SIM.allied(st, o.id, n.id)).reduce((s, o) => s + SIM.force(st, o) * .5, 0);
  const theirs = st.lords.filter(o => o.alive && o.liege == null && o != l && o != n && (SIM.allied(st, o.id, n.id) || (tr(st, o.id, n.id).tribute || {}).to == o.id)).reduce((s, o) => s + SIM.est(st, l, o) * (know > .4 ? .7 : .2), 0);
  const ratio = (SIM.force(st, l) + friends) / (SIM.est(st, l, n) + theirs + 1);
  const dao = SIM.dao(st, l) / (know > .5 ? SIM.dao(st, n) : 1);
  let tian = m >= 2 && m <= 5 ? 1 : m == 6 || m == 7 ? (C.levy > .12 ? .8 : .92) : m <= 9 ? .9 : C.nomad ? .8 : .6;
  const np = SIM.own(st, n); if (np.some(q => q.hunger > .1 || q.plague)) tian *= 1.25; if (n.regent) tian *= 1.3; if (SIM.atWar(st, n)) tian *= 1.3;       // 어지러우면 취한다
  const path = SIM.path(st, l, l.seat, p.id), di = path ? (1 / (1 + T.def * .6)) * (path.length >= 3 ? .8 : 1) * (C.nomad && T.cav < .9 ? .7 : 1) : 0;
  const jiang = SIM.lead(l) / (know > .5 ? SIM.lead(n) : 1);
  const need = (l.kn * 3 + l.maa + l.merc + l.ha) * .75 + 20, can = (seat.store + l.tre / 2) / need, must = 2 + (C.nomad ? 0 : p.fort * 3.5 / (l.tech.trebuchet ? 1.6 : 1));
  const fa = can >= must ? 1 : l.v.ji >= 6 ? .5 : .88;                                                                                        // 꾀 없는 장수는 군량을 세지 않는다
  const R = ratio * dao * tian * di * jiang * fa / (1 + (C.nomad ? .1 : p.fort * .3));
  if (st.ext && p.xDef != null && st.prov[l.seat].xAtk != null) {                                   // 싸움은 화면이 치른다: 화면의 셈법(공격 무리 > 수비)으로 견준다
    const atk = SIM.force(st, l) + friends * .3, def = (p.xDef + (SIM.realmProv(st, n).length - 1) * .6 + theirs * .2) * (1 + (1 - know) * (SIM.h3(l.id, n.id, st.year) - .5) * .5) * (SIM.away(st, n) ? .8 : 1);
    const r2 = atk / (def + 1); return { ratio: r2, dao, tian, di, jiang, fa, R: r2, pWin: 1 / (1 + Math.exp(-(atk - def) / 2.5)) }; }
  return { ratio, dao, tian, di, jiang, fa, R, pWin: R ** 1.5 / (1 + R ** 1.5) };
};

const council = (st, l, own) => {
  const C = D.CULTURE[l.cul], ns = SIM.neigh(st, l), myF = SIM.force(st, l) + 1, war = SIM.atWar(st, l), f = SIM.faults(l.v), seat = st.prov[l.seat];
  // 누가 무서운가
  let threat = 0, foe = null; for (const n of ns) { const h = clamp((28 - l.op[n.id]) / 60, 0, 1) + D.CULTURE[n.cul].raid * .3 + (l.grudge[n.id] || 0) / 200, t = SIM.est(st, l, n) / myF * h; if (t > threat && !SIM.allied(st, l.id, n.id)) { threat = t; foe = n; } }
  l.threat = clamp(threat / 2, 0, 1);
  if (war) return;
  // 1. 첩자 (용간): 두려운 상대와 노리는 상대를 먼저 알아본다
  if (foe && l.intel[foe.id] < .6 && l.tre > 120 && l.v.ji >= 5 && st.t > (l.cd.spy || 0)) { l.tre -= 25; l.intel[foe.id] = clamp(l.intel[foe.id] + .3, 0, 1); l.cd.spy = st.t + 12;
    const weak = SIM.vassals(st, foe).find(v => v.op[foe.id] < 45); if (weak && l.v.ji >= 7 && l.tre > 150) { l.tre -= 50; weak.tre += 50; SIM.like(weak, foe.id, -14); log(st, 'spy', `${nm(l)}의 은이 ${foe.nm}의 봉신 ${weak.nm}에게 몰래 건너갔다.`, { lords: [l.id, weak.id] }); }
    if (threat > 1 && l.v.ji >= 7) { (foe.bias || (foe.bias = {}))[l.id] = .45; } }                     // 사간(死間): 우리가 세다는 헛소문을 흘린다
  // 2. 살길 찾기: 동맹, 보호, 조공
  if (threat > .9 && foe) {
    if (st.t > (l.cd.ally || 0)) { l.cd.ally = st.t + 9; const c = st.lords.filter(o => o.alive && o.liege == null && o != l && o != foe && !SIM.allied(st, l.id, o.id) && o.op[l.id] >= 22 && l.op[o.id] >= 15 && (o.op[foe.id] < 25 || SIM.neigh(st, o).includes(foe)) && !SIM.allied(st, o.id, foe.id)).sort((a, b) => SIM.est(st, l, b) - SIM.est(st, l, a))[0];
      if (c) { tr(st, l.id, c.id).ally = st.t + 120; SIM.like(l, c.id, 10); SIM.like(c, l.id, 10); log(st, 'ally', `${nm(l)}과(와) ${nm(c)}이(가) ${foe.nm}에 맞서 손을 잡았다.`, { lords: [l.id, c.id], big: 1 }); return; } }
    if (threat > 2.4 && own.length <= 2 && st.t > (l.cd.bow || 0) && !f.includes('proud') && l.v.yong < 8) { l.cd.bow = st.t + 36;
      const prot = st.lords.filter(o => o.alive && o.liege == null && o != l && o != foe && D.CULTURE[o.cul].faith == C.faith && !D.CULTURE[o.cul].nomad && o.op[l.id] >= 30 && l.op[o.id] >= 30 && SIM.est(st, l, o) > SIM.est(st, l, foe) * .7 && (ns.includes(o) || SIM.path(st, o, o.seat, l.seat))).sort((a, b) => l.op[b.id] - l.op[a.id])[0];
      if (prot && C.succ != 'council') { l.liege = prot.id; delete tr(st, l.id, prot.id).tribute; SIM.like(prot, l.id, 15); log(st, 'vassal', `${nm(l)}이(가) ${foe.nm}이(가) 두려워 ${nm(prot)}에게 스스로 찾아가 충성을 맹세하고 보호를 얻었다.`, { lords: [l.id, prot.id], big: 1 }); return; }
      if (!tr(st, l.id, foe.id).tribute && l.inc > 10) { const amt = Math.round(l.inc * 2.5); tr(st, l.id, foe.id).tribute = { from: l.id, to: foe.id, amt, until: st.t + 120 }; tr(st, l.id, foe.id).truce = st.t + 60; SIM.like(foe, l.id, 15); log(st, 'tribute', `${nm(l)}이(가) ${nm(foe)}에게 해마다 은 ${amt}닢을 바치고 평화를 샀다.`, { lords: [l.id, foe.id], big: 1 }); return; } }
  }
  // 3. 장삿길 약속
  if (st.t > (l.cd.pact || 0) && rnd(st) < .3 + C.trade * .4) { l.cd.pact = st.t + 12; const o = ns.find(o => !tr(st, l.id, o.id).pact && l.op[o.id] > 22 && o.op[l.id] > 22 && !SIM.hostile(st, l.id, o.id)); if (o) { tr(st, l.id, o.id).pact = true; log(st, 'trade', `${nm(l)}과(와) ${nm(o)}이(가) 서로의 장사꾼에게 길을 열어 주기로 했다.`, { lords: [l.id, o.id] }); } }
  for (const o of ns) { const T = tr(st, l.id, o.id); if (!T.embargo && l.op[o.id] < -35 && l.v.ji >= 6 && C.trade >= .4) { T.embargo = true; T.embargoBy = l.id; T.pact = false; log(st, 'trade', `${nm(l)}이(가) ${nm(o)}(으)로 가는 장삿길을 막았다.`, { lords: [l.id, o.id] }); } else if (T.embargo && T.embargoBy == l.id && l.op[o.id] > 0) T.embargo = false; }
  // 4. 싸울 것인가. 상책은 꾀를 치고, 다음은 동맹을 치고, 다음은 군대를 치고, 성을 치는 것이 가장 아래다
  if (st.ext && st.world==="seven"){const seat=st.prov[l.seat];if(seat&&(seat.strain>=21||seat.reserves<.72||seat.xPeople<9&&seat.strain>4))return}   // 화면 쪽(Codex)이 넣은 조건: 지치거나 굶는 마을의 영주는 싸움을 걸지 않는다
  if (st.t < (l.cd.war || 0) || l.wex > 35 || (l.tre < l.upk * 2 && l.raidy < .4)) return;
  let best = null;
  for (const n of ns) { if ((SIM.allied(st, l.id, n.id) || SIM.truce(st, l.id, n.id)) && (l.v.sin >= 4 || rnd(st) > .12)) continue; const T = tr(st, l.id, n.id), nC = D.CULTURE[n.cul];
    const tp = SIM.realmProv(st, n).filter(p => st.adj[p.id].some(x => SIM.top(st, st.lords[st.prov[x.to].owner]).id == l.id));
    for (const p of tp) { const tc = SIM.temple(st, l, n, p); if (!tc.di) continue; const own1 = st.lords[p.owner];
      const pen = (SIM.truce(st, l.id, n.id) ? .3 + l.v.sin * .06 : 0) + (SIM.allied(st, l.id, n.id) ? .6 : 0) + (nC.faith == C.faith && C.faith == 'church' && !l.claims[n.id] ? .12 * l.piety / 50 : 0) + (T.tribute && T.tribute.to == l.id ? .35 : 0) + (T.pact ? .3 : 0) + clamp(l.op[n.id], 0, 100) / 250 + l.wex / 100;
      const other = ns.filter(o => o != n && l.op[o.id] < 10 && !SIM.away(st, o) && SIM.est(st, l, o) > myF * .8).length ? .12 + l.v.ji * .02 : 0;                                   // 뒤를 노리는 이웃이 있으면 집을 비우지 않는다
      const empty = SIM.away(st, n) ? (l.v.ji >= 6 ? .3 : .15) : 0, heg = st.hegemon == n.id ? .15 + (empty ? .15 : 0) : 0, debt = l.debtCB == n.id ? .2 : 0;   // 빈집을 친다 (攻其無備), 너무 커진 이웃을 깎는다, 떼인 빚을 받는다
      const glory = empty + heg + debt + l.amb * .18 + (l.legit < 42 ? .1 : 0) + (f.includes('reckless') ? .15 : 0) + (l.grudge[n.id] || 0) / 180 + (l.claims[n.id] ? .2 : 0);
      const opts = [];
      if ((l.raidy > .25 || (empty && (l.v.ji >= 6 || l.v.yong >= 7))) && (p.fort <= 2 || empty)) opts.push(['raid', (empty ? .2 : 0) + Math.max(l.raidy, empty ? .3 : 0) * (.25 + (p.food / (pop(p) + 1) > 3 ? .15 : 0) + p.sheep / 2000 + p.bu / 600) * clamp(tc.ratio * tc.tian * tc.di * 1.5, .2, 1.5) + (seat.hunger > .03 ? .3 : 0) + (l.tre < l.upk * 3 ? .15 : 0) - pen * .6 - other * .5, empty ? '집을 비운 이웃' : '굶주린 겨울과 빈 곳간']);
      const gain = value(st, l, p) * (.5 + l.amb), cost = (1 - tc.pWin) * (.55 + (10 - l.v.yong) * .04);
      const last = n.seat == p.id && SIM.own(st, n).length == 1;                                                                            // 마지막 남은 땅은 빼앗지 않고 무릎을 꿇린다
      if ((!C.nomad || p.ter == 'steppe') && !last) opts.push(['conquer', tc.pWin * gain - cost - pen - other + glory, debt ? '떼인 빚을 받는다' : empty ? '집을 비운 이웃' : heg ? '너무 커진 이웃' : l.claims[n.id] ? '빼앗긴 땅을 되찾는다' : l.grudge[n.id] > 30 ? '묵은 원한' : p.cul == l.cul ? '같은 모자를 쓴 사람들의 땅' : '땅 욕심']);
      if (tc.ratio > (last ? 1.3 : 1.8) && SIM.realmProv(st, n).length <= 3 && n.seat == p.id) opts.push(['subjugate', tc.pWin * (gain * 1.3) - cost - pen - other + glory, '힘이 곧 법']);
      const weight = SIM.targetWeight57(st,l,n,p);
      for (const [goal, score, cb] of opts) {
        const u = score > 0 ? score * weight : score;
        if (!best || u > best.u) best = { u, goal, n, p, cb, tc };
      } } }
  l.eye = best ? { n: best.n.id, p: best.p.id, goal: best.goal, u: Math.round(best.u / Math.max(.05, .24 - l.amb * .08) * 100) / 100, t: st.t } : null;
  if (!best || best.u < .24 - l.amb * .08) return;
  const { n, p, goal, tc } = best; l.cd.war = st.t + (goal == 'raid' ? 20 : 30);
  // 점과 제사: 옛 신을 믿는 부족은 싸움 전에 제비를 뽑는다. 꾀 많은 장수는 점을 믿지 않는다
  if (C.faith == 'pagan' && rnd(st) < .3) { if (l.v.ji < 7) { l.cd.war = st.t + 6; log(st, 'omen', `${nm(l)}이(가) 싸움을 앞두고 제비를 뽑았으나 점괘가 나빴다. 칼을 도로 꽂았다.`, { lords: [l.id] }); return; } }
  // 싸우지 않고 이기기: 힘이 압도하면 먼저 사신을 보낸다
  if (goal != 'raid' && tc.ratio > 2.3 && l.v.ji >= 6 && st.t > (l.cd['dem' + n.id] || 0) && !tr(st, l.id, n.id).tribute) { l.cd['dem' + n.id] = st.t + 60;
    const nf = SIM.faults(n.v), give = SIM.est(st, n, l) > SIM.force(st, n) * 2 && !nf.includes('proud') && !nf.includes('reckless') && n.v.yong < 8;
    if (give) { const same = D.CULTURE[n.cul].faith == C.faith && !C.nomad && n.cul != 'town' && SIM.realmProv(st, n).length <= 2;
      if (same) { n.liege = l.id; tr(st, l.id, n.id).hostage = st.t + 120; l.pres = clamp(l.pres + 10, 0, 100); log(st, 'vassal', `${nm(l)}의 사신이 다녀가자 ${nm(n)}은(는) 싸우지 않고 무릎을 꿇었다. 칼 한 번 뽑지 않은 승리.`, { lords: [l.id, n.id], big: 1 }); }
      else { const amt = Math.round(Math.max(15, n.inc * 3)); tr(st, l.id, n.id).tribute = { from: n.id, to: l.id, amt, until: st.t + 144 }; tr(st, l.id, n.id).truce = st.t + 60; l.pres = clamp(l.pres + 8, 0, 100); log(st, 'tribute', `${nm(l)}이(가) 군대를 보이기만 했는데 ${nm(n)}이(가) 해마다 은 ${amt}닢을 바치기로 했다.`, { lords: [l.id, n.id], big: 1 }); }
      return; }
    SIM.grudge(st, n, l.id, 12, `${l.nm}이(가) 무릎 꿇으라는 사신을 보냈다`); log(st, 'demand', `${nm(n)}은(는) 무릎 꿇으라는 ${l.nm}의 사신을 빈손으로 돌려보냈다.`, { lords: [l.id, n.id] }); }
  if (l.v.ji >= 8 && n.intel[l.id] > .3) (n.bias || (n.bias = {}))[l.id] = -.35;                                                          // 능하면서 못하는 척한다 (能而示之不能)
  const w = SIM.declare(st, l, n, goal, p.id, best.cb); if (w && l.army) { if (C.faith == 'pagan') l.army.mor += .06; else if (l.piety > 60 && !l.excom) l.army.mor += .03; }
};

// 땅을 얻은 뒤: 혼자 다 쥘 수 없다. 믿는 부하에게 떼어 주고 맹세를 받는다 (봉토)
SIM.afterConquest = (st, A, p, old) => {
  const C = D.CULTURE[A.cul], own = SIM.lands(st, A), limit = SIM.roomFor(st, A);                       // 폐허는 떼어 줄 땅이 아니다
  if (own.length <= limit || !A.alive) return;
  const far = own.filter(q => q.id != A.seat).sort((a, b) => Math.hypot(b.x - st.prov[A.seat].x, b.y - st.prov[A.seat].y) - Math.hypot(a.x - st.prov[A.seat].x, a.y - st.prov[A.seat].y))[0];
  const v = SIM.addLord(st, A.cul, far.id, { like: A.v, liege: A.id, kn: Math.min(2, Math.floor(A.kn * .15)), maa: Math.min(10, Math.floor(A.maa * .2)), ha: Math.floor(A.ha * .2), legit: 50 });
  A.kn -= v.kn; A.maa -= v.maa; A.ha -= v.ha; v.op[A.id] = 70; far.unrest = Math.max(0, far.unrest - 8);
  log(st, 'vassal', `${nm(A)}이(가) 부하 ${v.nm}에게 ${far.n}을(를) 떼어 주었다. ${v.nm}은(는) 두 손을 모아 내밀고 충성을 맹세했다.`, { lords: [A.id, v.id], prov: far.id, big: 1 });
};
}
