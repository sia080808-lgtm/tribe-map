// 위계와 외교: 호감, 봉신의 충성, 반란, 계승, 혼인, 교회와 제사, 해마다 일어나는 일
{
const D = SIM.D, { rnd, clamp, log, pop, tr, nm } = SIM;

SIM.baseOp = (st, a, b) => { const k1 = a.cul + '-' + b.cul, k2 = b.cul + '-' + a.cul; return (a.cul == b.cul ? 15 : D.AFFINITY[k1] ?? D.AFFINITY[k2] ?? 0) + (b.v.sin - 5) * 3 + 20; };
SIM.truce = (st, a, b) => (tr(st, a, b).truce || 0) > st.t;
SIM.allied = (st, a, b) => (tr(st, a, b).ally || 0) > st.t || !!tr(st, a, b).marriage;
SIM.realm = (st, top) => st.lords.filter(l => l.alive && SIM.top(st, l).id == top.id);
SIM.realmProv = (st, top) => st.prov.filter(p => SIM.top(st, st.lords[p.owner]).id == top.id);
SIM.neigh = (st, top) => { const s = new Set(); for (const p of SIM.realmProv(st, top)) for (const { to } of st.adj[p.id]) { const o = SIM.top(st, st.lords[st.prov[to].owner]); if (o.id != top.id) s.add(o.id); } return [...s].map(i => st.lords[i]); };
SIM.mem = (l, text, st) => { (l.memo || (l.memo = [])).push({ y: st.year, text }); if (l.memo.length > 6) l.memo.shift(); };
SIM.grudge = (st, a, bId, n, why) => { a.grudge[bId] = clamp((a.grudge[bId] || 0) + n, 0, 100); a.op[bId] = clamp((a.op[bId] || 0) - n * .6, -100, 100); if (why) SIM.mem(a, why, st); };
SIM.like = (a, bId, n) => { a.op[bId] = clamp((a.op[bId] || 0) + n, -100, 100); };

// 새 영주를 세계에 더한다 (새 봉신, 갈라선 형제, 자유 도시, 반란 두목)
SIM.addLord = (st, cul, seat, o = {}) => {
  const id = st.lords.length, l = SIM.makeLord(st, { id, cul, nm: SIM.newName(st, cul), seat, v: SIM.virt(st, o.like), liege: o.liege ?? null, age: 24 + Math.floor(rnd(st) * 16), tre: o.tre ?? 40, kn: o.kn || 0, maa: o.maa ?? 8, merc: 0, ha: o.ha || 0 });
  l.house = o.house ?? st.houses++; l.legit = o.legit ?? 50; st.lords.push(l);
  for (const b of st.lords) if (b != l) { l.op[b.id] = SIM.baseOp(st, l, b); b.op[l.id] = SIM.baseOp(st, b, l); l.intel[b.id] = b.intel[l.id] = .3; l.grudge[b.id] = b.grudge[l.id] = 0; }
  st.prov[seat].owner = id; st.prov[seat].occ = null; return l;
};

// 땅을 넘긴다. 땅을 모두 잃은 영주는 사라진다
SIM.give = (st, p, to) => {
  const old = st.lords[p.owner]; p.owner = to.id; p.occ = null; p.siege = null; p.levyOut = 0; p.unrest = clamp(p.unrest + (to.cul == old.cul ? 8 : 18), 0, 100);
  SIM.lostLand(st, old, p, to, to);
};
// 사람 사는 땅을 모두 잃은 영주는 사라진다 (폐허만 쥐고는 집안을 잇지 못한다)
SIM.lostLand = (st, old, p, heir, by) => {
  if (!old.alive) return; const rest = SIM.own(st, old).filter(q => !q.waste);
  if (!rest.length) { for (const q of SIM.own(st, old)) q.owner = heir.id; SIM.fall(st, old, by); }
  else if (old.seat == p.id || st.prov[old.seat].owner != old.id) old.seat = rest.sort((a, b) => pop(b) - pop(a))[0].id;
};
SIM.fall = (st, l, by) => {
  l.alive = false; if (l.army) SIM.disband(st, l);
  for (const v of st.lords) if (v.alive && v.liege == l.id) { v.liege = by && by.alive && by.id != v.id ? SIM.top(st, by).id == v.id ? null : by.id : null; }
  for (const w of st.wars) { if (!w.over && (w.a == l.id || w.d == l.id)) { w.over = 'fall'; w.end = st.t; st.stat.moot = (st.stat.moot || 0) + 1; } w.al = w.al.filter(i => i != l.id); w.dl = w.dl.filter(i => i != l.id); }
  for (const k in st.tr) { const [a, b] = k.split('-'); if (+a == l.id || +b == l.id) delete st.tr[k]; }
  st.loans = st.loans.filter(x => x.from != l.id && x.to != l.id);
  log(st, 'fall', st.exiles.some(e => e.house == l.house && e.t == st.t) ? `${nm(l)}의 집안은 땅을 모두 잃고 떠돌이가 되었다. 언젠가 돌아올지도 모른다.` : `${nm(l)}의 집안이 땅을 모두 잃고 사라졌다.`, { lords: [l.id], big: 1 });
};

// 계승. 문화마다 법이 다르다
const SUCC = { primo: '맏아들이 물려받는다', partition: '아들들이 땅을 나눈다', elect: '가장 센 부하가 차지한다', order: '기사들이 새 단장을 뽑는다', tanistry: '집안에서 가장 유능한 어른이 잇는다', council: '원로들이 뽑는다' };
SIM.SUCC = SUCC;
SIM.succeed = (st, l, cause) => {
  const C = D.CULTURE[l.cul], old = l.nm, oldV = l.v, own = SIM.own(st, l); let note = '', law = SUCC[C.succ], investedName;
  if (C.succ == 'primo' || C.succ == 'partition') {
    if (!l.heir) {                                                    // 대가 끊겼다
      const kin = st.lords.find(o => o.alive && o.id != l.id && tr(st, l.id, o.id).marriage);
      if (kin && rnd(st) < .6) { log(st, 'succ', `${nm(l)}이(가) ${cause} 죽었다. 자식이 없어 사돈인 ${nm(kin)}이(가) 땅을 물려받는다.`, { lords: [l.id, kin.id], big: 1 });
        const lg = l.liege; for (const p of own) SIM.give(st, p, kin); if (kin.liege == null && lg != null && lg != kin.id && st.lords[lg].alive) SIM.grudge(st, st.lords[lg], kin.id, 25, `${kin.nm}이(가) 봉신의 땅을 가져갔다`); return; }
      if (l.liege != null && st.lords[l.liege].alive) { const lg = st.lords[l.liege]; log(st, 'succ', `${nm(l)}이(가) ${cause} 죽었다. 대가 끊겨 땅은 주군 ${nm(lg)}에게 돌아간다.`, { lords: [l.id, lg.id], big: 1 }); for (const p of own) SIM.give(st, p, lg); return; }
      l.v = SIM.virt(st); l.age = 25 + Math.floor(rnd(st) * 15); l.legit = 40; l.house = st.houses++; l.gen = 1; note = ' 다른 집안이 자리를 이었다.'; law = '대를 이을 자식이 없다';
    } else {
      investedName = l.heir.nm; l.v = l.heir.v; l.age = l.heir.age; l.gen++; l.legit = clamp(l.legit * .5 + 32, 30, 80);
      if (l.age < 16) { l.regent = 16 - l.age; l.legit -= 12; note = ` 새 ${C.title}은(는) 겨우 ${l.age}살이라 섭정이 다스린다.`; }
      if (C.succ == 'partition' && own.filter(p => p.id != l.seat && !p.waste).length && rnd(st) < .7) {      // 형제가 땅을 나눈다 (폐허는 나눌 땅이 아니다)
        const p = own.filter(p => p.id != l.seat && !p.waste).sort((a, b) => pop(b) - pop(a))[0], bro = SIM.addLord(st, l.cul, p.id, { like: oldV, house: l.house, legit: 50, maa: Math.floor(l.maa * .4), kn: Math.floor(l.kn * .3) });
        l.maa -= bro.maa; l.kn -= bro.kn; bro.claims[l.id] = 1; l.claims[bro.id] = 1; SIM.grudge(st, l, bro.id, 20); SIM.grudge(st, bro, l.id, 20);
        note += ` 관습대로 동생 ${bro.nm}이(가) ${p.n}을(를) 떼어 받았다.`;
      }
    }
    l.heir = null;
  } else if (C.succ == 'elect') { l.v = SIM.virt(st, { ji: 5, sin: 2, in: 2, yong: 9, eom: 6 }); l.age = 26 + Math.floor(rnd(st) * 12); l.legit = 42; l.gen++; l.heir = null; }
  else if (C.succ == 'order') { l.v = SIM.virt(st, { ji: 6, sin: 7, in: 4, yong: 6, eom: 9 }); l.age = 38 + Math.floor(rnd(st) * 14); l.legit = 62; l.gen++; l.heir = null; }
  else if (C.succ == 'tanistry') {
    let best = null; for (let i = 0; i < (st.even ? 1 : 3); i++) { const v = SIM.virt(st, oldV, 2.5); if (!best || v.ji + v.yong > best.ji + best.yong) best = v; }
    l.v = best; l.age = 24 + Math.floor(rnd(st) * 14); l.legit = 55; l.gen++; l.heir = null;
    const vs = SIM.vassals(st, l); if (vs.length && rnd(st) < .4) { const v = vs[Math.floor(rnd(st) * vs.length)]; v.liege = null; SIM.grudge(st, v, l.id, 30); v.claims[l.id] = 1; note = ` ${v.nm}은(는) 새 ${C.title}을(를) 인정하지 않고 갈라섰다.`; }
  } else { l.v = SIM.virt(st, { ji: 8, sin: 6, in: 5, yong: 3, eom: 6 }); l.age = 40 + Math.floor(rnd(st) * 15); l.legit = 58; l.gen++; l.heir = null; }
  l.nm = investedName || SIM.newName(st, l.cul); l.capt = null; l.excom = 0; l.memo = []; l.forced = null;
  // 뽑아서 잇는 나라는 어린 주인이 없는 대신 자리를 두고 다툰다 (타니스트리와 선출의 값)
  if ((C.succ == 'tanistry' || C.succ == 'elect') && rnd(st) < .45) { l.legit = clamp(l.legit - 15, 0, 100); l.wex += 25; l.cd.war = st.t + 72; l.pres = clamp(l.pres - 10, 0, 100); const c = Math.round(l.tre * .2); l.tre -= c; st.prov[l.seat].unrest = clamp(st.prov[l.seat].unrest + 12, 0, 100);
    note += ` 자리를 두고 집안이 둘로 갈라져 다투었다. 새 ${C.title}이(가) 이겼으나 나라가 지쳤다.`; l.dispute = { c, t: st.t }; }
  for (const v of SIM.vassals(st, l)) tr(st, v.id, l.id).hostage = 0;                 // 볼모는 죽은 주군과의 약속이었다
  l.pol.lab = clamp(Math.round(1 + (10 - l.v.in) / 4.5), 0, 3); l.pol.tax = +(0.05 + (10 - l.v.in) * 0.011).toFixed(3); l.pol.just = l.v.eom >= 7 ? 2 : 1;
  if (C.succ != 'primo' && C.succ != 'partition') l.vig = clamp(l.vig + 3, 0, 100); else l.vig = clamp(l.vig - (C.nomad ? 2 : 5), 20, 100);   // 이븐 할둔: 대를 이을수록 결속이 풀린다
  for (const o of st.lords) if (o.alive && o != l) {                    // 약속은 사람과 사람 사이의 것: 동맹은 다시 맺어야 한다
    const T = tr(st, l.id, o.id); if (T.ally && !T.marriage) T.ally = 0; if (T.marriage) T.marriage = Math.max(0, T.marriage - 1) || undefined;
    l.op[o.id] = (l.op[o.id] + SIM.baseOp(st, l, o)) / 2; o.op[l.id] = (o.op[l.id] + SIM.baseOp(st, o, l)) / 2; l.grudge[o.id] *= .5; o.grudge[l.id] *= .6; l.intel[o.id] = .3;
  }
  l.amb = clamp((st.even ? .45 : C.ambition) * .25 + .2 + rnd(st) * .5, .05, .95); l.raidy = clamp((st.even ? .3 : C.raid) * .4 + rnd(st) * .45 - .05, 0, .95); l.debtCB = null;
  const dfx = st.ext && l.dispute && l.dispute.t == st.t ? { fx: [{ k: 'gold', n: Math.max(1, Math.round(l.dispute.c / 10)), from: l.seat, to: -1 }, { k: 'order', at: l.seat, n: -12 }] } : {};
  log(st, 'succ', `${D.CULTURE[l.cul].n} ${C.title} ${old}이(가) ${cause} 죽었다. ${law}: 새 ${C.title}은(는) ${l.nm}.${note}`, { lords: [l.id], big: 1, ...dfx });
  SIM.afterSuccession(st, l);
};

// 해가 바뀔 때
SIM.newYear = st => {
  for (const l of st.lords) if (l.alive) {
    const C = D.CULTURE[l.cul], own = SIM.own(st, l), seat = st.prov[l.seat];
    l.age++; if (l.regent > 0) { l.regent--; if (!l.regent) { l.legit += 10; log(st, 'succ', `${nm(l)}이(가) 어른이 되어 직접 다스리기 시작했다.`, { lords: [l.id] }); } }
    if (l.heir) l.heir.age++; else if ((C.succ == 'primo' || C.succ == 'partition') && l.age >= 18 && l.age < 58 && rnd(st) < (l.spouse != null ? .22 : .1)) l.heir = { age: 0, v: SIM.virt(st, l.v) };
    // 이븐 할둔의 결속력: 거친 살림과 승리가 올리고, 넉넉함과 오랜 평화가 내린다
    const rich = clamp(l.tre / 3000, 0, 1), tgt = C.vig - rich * 15 - (l.gen - 1) * (C.nomad ? 1 : 3) - (l.liege == null ? Math.max(0, SIM.realmProv(st, l).length - 2) * 4 : 0);   // 넓어질수록 느슨해진다
    l.vig = clamp(l.vig + (tgt - l.vig) * .05, 20, 100);
    l.pres = clamp(l.pres + (20 - l.pres) * .06, 0, 100); l.wex = Math.max(0, l.wex - (SIM.atWar(st, l) ? 0 : 10));
    l.legit = clamp(l.legit + (55 + (l.piety - 50) * .2 + l.pres * .2 - l.legit) * .08, 0, 100);
    for (const k in l.grudge) l.grudge[k] = Math.max(0, l.grudge[k] - 3);
    // 한겨울 잔치와 제사. 교회 나라는 성탄 잔치, 옛 신을 믿는 부족은 짐승을 잡아 피를 뿌린다
    if (seat && seat.owner == l.id) {
      if (C.faith == 'pagan') { const cost = Math.min(seat.sheep * .05, 12); seat.sheep -= cost; l.vig = clamp(l.vig + 1.5, 0, 100); l.piety = clamp(l.piety + 2, 0, 100); for (const p of own) p.feast = 4; }
      else if (l.tre > 60 + l.upk * 3 && l.v.in + l.v.sin >= 9) { l.tre -= 15 + own.length * 5; for (const p of own) p.feast = 5; for (const v of SIM.vassals(st, l)) SIM.like(v, l.id, 3); }
    }
    // 새 지식은 장삿길과 성직자를 따라 온다
    for (const t in D.TECH) if (!l.tech[t]) { let src = 0; for (const p of own) for (const { to, e } of st.adj[p.id]) { const o = st.lords[st.prov[to].owner]; if (o.tech[t]) src += .01 + Math.min(.04, e.flow * .0006) + p.cl * .0004; }
      if (rnd(st) < Math.min(.12, src) * (.5 + l.v.ji / 10)) { l.tech[t] = 1; log(st, 'tech', `${nm(l)}의 땅에 ${D.TECH[t].n}이(가) 전해졌다. ${D.TECH[t].d}.`, { lords: [l.id] }); } }
    const pd = .006 + Math.max(0, l.age - 45) ** 2 * .00035 + (seat && seat.plague ? .1 : 0);
    if (rnd(st) < pd) SIM.succeed(st, l, seat && seat.plague ? '역병으로' : l.age > 62 ? '늙어서' : '병으로');
  }
  for (const p of st.prov) { const l = st.lords[p.owner]; if (p.cul != l.cul && rnd(st) < .025) { p.cul = l.cul; log(st, 'culture', `${p.n} 사람들이 이제 ${D.CULTURE[l.cul].n}의 모자를 쓴다.`, { prov: p.id }); } }
  if (rnd(st) < .016) { const c = st.prov.filter(p => (p.ter == 'coast' || p.bld.market >= 2) && !p.immune && !p.plague); if (c.length) { const p = c[Math.floor(rnd(st) * c.length)]; p.plague = 6; log(st, 'plague', `${p.n}에 배를 타고 역병이 들어왔다.`, { prov: p.id, big: 1 }); } }
};

SIM.atWar = (st, l) => { const T = SIM.top(st, l).id; return st.wars.some(w => !w.over && (w.a == T || w.d == T || w.al.includes(T) || w.dl.includes(T))); };
SIM.warSide = (st, w, l) => { const T = SIM.top(st, l).id; return T == w.a || w.al.includes(T) ? 1 : T == w.d || w.dl.includes(T) ? -1 : 0; };
SIM.hostile = (st, a, b) => { const A = st.lords[a], B = st.lords[b]; for (const w of st.wars) if (!w.over) { const x = SIM.warSide(st, w, A); if (x && SIM.warSide(st, w, B) == -x) return true; } return false; };

// 다달이: 호감의 흐름, 봉신의 마음, 농민 봉기, 조공, 파문
SIM.polStep = st => {
  const live = st.lords.filter(l => l.alive);
  for (const k in st.tr) { const T = st.tr[k]; if (T.ally && T.ally <= st.t) { T.ally = 0; const [a, b] = k.split('-').map(i => st.lords[i]);      // 기한이 다한 동맹은 끝났다고 알린다
    if (a.alive && b.alive && !T.marriage) log(st, 'expire', `${nm(a)}와(과) ${nm(b)}의 동맹이 기한이 다해 끝났다.`, { lords: [a.id, b.id] }); } }
  if (st.t % 3 == 0) for (const a of live) for (const b of live) if (a != b) {
    const T = tr(st, a.id, b.id); let tg = SIM.baseOp(st, a, b) - (a.grudge[b.id] || 0) * .5 + (SIM.allied(st, a.id, b.id) ? 20 : 0) + (T.pact ? 8 : 0) + (T.tribute && T.tribute.from == a.id ? -12 : 0);
    if (a.liege == b.id) tg += (b.legit - 50) * .5 + b.v.sin * 2 + b.pres * .15 - a.wex * .25 - (b.regent ? 15 : 0) - (b.excom ? 20 : 0) - (a.cul != b.cul ? 12 : 0) + (T.hostage > st.t ? 12 : 0) + (b.v.eom - 5) * 1.5;
    if (b.liege == a.id) tg += 12;
    if (a.liege == b.id) tg -= Math.max(0, SIM.vassals(st, b).length - 2) * 5 + (a.forced == b.id ? 12 : 0); else if (!SIM.sameRealm(st, a, b) && b.liege == null) tg -= Math.max(0, SIM.realmProv(st, b).length - 4) * 5;   // 너무 커진 나라는 모두가 두려워한다
    if (b.excom && SIM.faithOf(a) == 'church') tg -= 15; if (SIM.faithOf(a) != SIM.faithOf(b) && (a.faith || b.faith)) tg -= 10;                                 // 새 가르침을 받아들인 나라와 옛 믿음의 나라는 서로 꺼린다
    a.op[b.id] = clamp(a.op[b.id] + (tg - a.op[b.id]) * .1, -100, 100);
    a.intel[b.id] = clamp(a.intel[b.id] + ((T.pact || a.liege == b.id || b.liege == a.id ? .55 : .3) - a.intel[b.id]) * .05, 0, 1);
    if (a.bias && a.bias[b.id]) a.bias[b.id] *= .9;
  }
  for (const k in st.tr) { const T = st.tr[k], tb = T.tribute; if (tb) { const f = st.lords[tb.from], to = st.lords[tb.to];
    if (!f.alive || !to.alive || st.t > tb.until || SIM.sameRealm(st, f, to)) { delete T.tribute; continue; }
    if (st.ext) { if (st.m == 9) { const q = Math.round(Math.max(tb.amt, f.tre * (tb.rate || .1))); if (f.tre >= q + 30) { tb.late = 0; log(st, 'due', `${nm(f)}이(가) ${nm(to)}에게 올해의 조공 은 ${q}닢을 보냈다.`, { lords: [f.id, to.id], fx: [{ k: 'gold', n: Math.max(1, Math.round(q / 10)), from: f.seat, to: to.seat }] }); } else if (!tb.late) { tb.late = 1; SIM.grudge(st, to, f.id, 15, `${f.nm}이(가) 조공을 거른다`); log(st, 'due', `${nm(f)}이(가) ${nm(to)}에게 보낼 조공을 걸렀다.`, { lords: [f.id, to.id] }); } } continue; }
    const q = tb.amt / 12; if (f.tre >= q) { f.tre -= q; to.tre += q; } else if (!tb.late) { tb.late = 1; SIM.grudge(st, to, f.id, 15, `${f.nm}이(가) 조공을 거른다`); } } }
  for (const l of live) {
    if (l.excom > 0 && --l.excom == 0) log(st, 'church', `${nm(l)}의 파문이 풀렸다.`, { lords: [l.id] });
    // 봉신이 등을 돌릴 때: 마음이 떠났고, 주군이 약해 보일 때
    if (l.liege != null && (st.t + l.id) % 6 == 0 && !SIM.atWar(st, l)) {
      const lg = st.lords[l.liege], op = l.op[lg.id];
      if (op < 30 + l.v.yong - l.v.sin * 1.5 && !(tr(st, l.id, lg.id).hostage > st.t)) {
        const sum = a => a.reduce((s, v) => s + SIM.force(st, v, true), 0), others = SIM.vassals(st, lg).filter(v => v != l), busy = SIM.atWar(st, lg) || lg.regent > 0;
        const friends = others.filter(v => v.op[lg.id] < 38 && !tr(st, v.id, lg.id).hostage), his = SIM.force(st, lg, true) + sum(others.filter(v => v.op[lg.id] >= 45));   // 주군 편에 설 봉신만 센다
        if (SIM.force(st, l, true) + sum(friends) > his * (busy ? .45 : .75)) SIM.rebel(st, l, lg, friends);
      }
    }
  }
  // 농민 봉기
  for (const p of st.prov) if (p.unrest > 76 && !p.siege && rnd(st) < .05) {
    const l = st.lords[p.owner], rebels = p.pe * .09 * .6 + p.bu * .1, guard = SIM.garrison(st, p);
    if (rebels > guard * 1.1 || l.v.in >= 7) { l.pol.lab = Math.max(0, l.pol.lab - 1); l.pol.tax = Math.max(.03, l.pol.tax * .7); p.unrest -= 35; l.legit = clamp(l.legit - (l.v.in >= 7 ? 0 : 8), 0, 100); l.cd.squeeze = st.t + 120;
      log(st, 'revolt', `${p.n} 농민들이 쇠스랑을 들고 일어났다. ${nm(l)}은(는) 부역과 세금을 줄여 주기로 했다.`, { prov: p.id, lords: [l.id], big: 1, sub: 'won' });
      if (p.bu > 110 && !p.charter && l.seat != p.id && rnd(st) < .6) { const old = l, town = SIM.addLord(st, 'town', p.id, { maa: Math.round(p.bu * .1), tre: 80, legit: 60 }); p.charter = true; p.fort = Math.max(p.fort, 1); SIM.grudge(st, old, town.id, 25); log(st, 'charter', `${p.n}의 장사꾼들이 스스로 다스리겠다고 선언했다. 새 자유 도시가 생겼다.`, { prov: p.id, big: 1 }); }
    } else { p.pe *= .95; p.unrest -= 28; p.dev = Math.min(.8, p.dev + .1); l.legit = clamp(l.legit - 3, 0, 100); log(st, 'revolt', `${p.n}의 봉기를 ${nm(l)}의 병사들이 짓밟았다.`, { prov: p.id, lords: [l.id], sub: 'crushed' }); }
  }
  st.wars = st.wars.filter(w => !w.over || st.t - w.end < 2);
};

SIM.rebel = (st, v, lg, friends) => {
  v.exLiege = lg.id; v.liege = null; for (const f of friends) { f.exLiege = lg.id; f.liege = null; }
  log(st, 'rebel', `${nm(v)}이(가) 주군 ${nm(lg)}에게 한 맹세를 거두었다${friends.length ? ` (${friends.map(f => f.nm).join(', ')}도 함께)` : ''}.`, { lords: [v.id, lg.id], big: 1 });
  const w = SIM.declare(st, lg, v, 'rebel', v.seat, '맹세를 깬 봉신'); if (w) for (const f of friends) { w.dl.push(f.id); }
};
}

// ════════════════════════════════════════════════════════════
// 나라의 흥망: 전쟁의 끝, 다스리는 부담, 폐허와 새 나라, 망명자, 세력 균형, 빚과 대역사, 새 가르침
{
const D = SIM.D, { rnd, clamp, log, pop, tr, nm } = SIM;
const pick = (st, a) => a[Math.floor(rnd(st) * a.length)];

// 화면 쪽이 한 번씩 적용할 효과. 바깥 싸움 모드에서만 붙인다 (엔진 혼자 돌 때는 엔진이 제 장부를 직접 고친다)
//   gold: 은을 금화로(÷10). from이나 to가 -1이면 세상 밖으로 나가거나 밖에서 들어온다
//   people: 주민. frac이면 그 비율만큼, n이면 엔진 인구(÷scale). to가 있으면 그 마을로 옮겨 간다
//   order: 질서 ±n,  ruin: 건물이 frac만큼 무너진다,  food: 먹을 것이 frac만큼 사라진다
const logSub = (st, kind, sub, text, o = {}) => log(st, kind, text, { ...o, sub });
const G = (st, silver, from, to) => ({ k: 'gold', n: Math.max(1, Math.round(silver / 10)), from, to });
const FX = (st, list) => st.ext ? { fx: list.filter(Boolean) } : {};
SIM.faithOf = l => l.faith || D.CULTURE[l.cul].faith;
SIM.lands = (st, l) => SIM.own(st, l).filter(p => !p.waste);                       // 폐허는 다스리는 땅으로 치지 않는다
SIM.roomFor = (st, l) => 2 + Math.floor(l.v.eom / 4) + (['council', 'order'].includes(D.CULTURE[l.cul].succ) ? 1 : 0);
// 군대가 집을 비웠는가 (빈집)
SIM.away = (st, l) => { const T = SIM.top(st, l); if (st.ext) return (T.awayUntil || 0) > st.t || st.wars.some(w => !w.over && (w.a == T.id || w.al.includes(T.id)));
  return !!T.army && SIM.top(st, st.lords[st.prov[T.army.at].owner]).id != T.id; };

// ── 1. 전쟁의 끝 ─────────────────────────────────────────────
// 이긴 쪽의 성격, 진 쪽의 말솜씨, 원한, 믿음, 다스릴 손이 남았는지에 따라 다섯 길 가운데 하나로 끝난다
//   tribute 조공국   vassal 봉신   puppet 꼭두각시를 앉힘   annex 합병   raze 불태우고 버림
const exile = (st, l, home, why) => { st.exiles.push({ house: l.house, cul: l.cul, nm: l.nm, home, t: st.t, v: l.heir ? l.heir.v : l.v, faith: l.faith }); if (st.exiles.length > 12) st.exiles.shift(); };
SIM.raze = (st, A, p) => {
  const lost = p.pe * .7, ns = st.adj[p.id].map(x => st.prov[x.to]).filter(q => !q.waste && q.owner != A.id);
  for (const q of ns) { q.pe += lost * .35 / ns.length; q.unrest = clamp(q.unrest + 4, 0, 100); }          // 살아남은 이들은 이웃 마을로 흩어진다
  A.tre += p.bu * .8 + p.pe * .1 + p.cl * 2; p.pe -= lost; p.bu *= .15; p.cl *= .3; p.food *= .1; p.store = 0; p.sheep *= .2; p.pigs *= .2; p.fort = 0; p.dev = .8; p.charter = false;
  for (const k in p.bld) p.bld[k] = 0; p.waste = Math.max(1, st.t); p.work = null; p.great = []; p.unrest = 0;
  for (const o of st.lords) if (o.alive && o != A) SIM.like(o, A.id, SIM.faithOf(o) == SIM.faithOf(A) ? -12 : -6);                  // 모두가 그 이름을 두려워하고 미워한다
  return ns;
};
SIM.settleWar = (st, w) => {
  const A = st.lords[w.a], L = st.lords[w.d], p = st.prov[w.target], CA = D.CULTURE[A.cul], own = SIM.lands(st, L), owner = st.lords[p.owner];
  if (w.goal == 'rebel') {
    L.liege = A.id; L.exLiege = null; const fine = Math.min(L.tre, 80); L.tre -= fine; A.tre += fine; tr(st, A.id, L.id).hostage = st.t + 120; L.op[A.id] = 30; A.legit = clamp(A.legit + 6, 0, 100);
    for (const id of w.dl) { const f = st.lords[id]; if (f.alive && f.exLiege == A.id) { f.liege = A.id; f.exLiege = null; } }
    return SIM.endWar(st, w, 'att', `${nm(A)}이(가) 맹세를 깬 ${L.nm}을(를) 다시 무릎 꿇렸다. 벌금을 물리고 볼모를 잡았다.`, FX(st, [G(st, fine, L.seat, A.seat)]));
  }
  if (w.goal == 'free') {                                                                 // 합종이 이겼다: 꿇렸던 이들이 풀려나고 빼앗긴 땅이 일어선다
    const freed = SIM.vassals(st, L).filter(v => v.forced == L.id || v.cul != L.cul || v.op[L.id] < 60), names = [];
    for (const v of freed) { v.liege = null; v.forced = null; v.exLiege = null; tr(st, v.id, L.id).hostage = 0; tr(st, v.id, L.id).truce = st.t + 120; SIM.like(v, A.id, 20); names.push(v.nm); }
    for (const q of SIM.own(st, L)) if (q.id != L.seat && !q.waste && q.cul != L.cul) { const v = newHouse(st, q, {}); tr(st, v.id, L.id).truce = st.t + 120; SIM.like(v, A.id, 20); names.push(v.nm); }
    for (const k in st.tr) { const tb = st.tr[k].tribute; if (tb && tb.to == L.id) delete st.tr[k].tribute; }
    const pay = Math.round(Math.min(L.tre * .25, 400)); L.tre -= pay; A.tre += pay; L.pres = clamp(L.pres - 20, 0, 100); L.legit = clamp(L.legit - 8, 0, 100); A.pres = clamp(A.pres + 15, 0, 100);
    return SIM.endWar(st, w, 'att', `${nm(A)}과(와) 함께한 이들이 ${nm(L)}을(를) 꺾었다. ${names.length ? names.join(', ') + '이(가) 풀려나 홀로 섰다. ' : ''}${L.nm}은(는) 은 ${pay}닢을 물고 조공 받던 것도 잃었다.`, { terms: 'free', ...FX(st, [G(st, pay, L.seat, A.seat)]) });
  }
  const last = owner.id == L.id && own.length <= 1 && SIM.vassals(st, L).length == 0, whole = owner.id == L.id && p.id == L.seat;      // 본거지가 떨어졌는가
  const same = SIM.faithOf(A) == SIM.faithOf(L), kin = A.cul == L.cul, room = SIM.lands(st, A).length < SIM.roomFor(st, A), hate = A.grudge[L.id] || 0, f = SIM.faults(A.v), lf = SIM.faults(L.v);
  const talk = clamp((L.v.ji + L.v.sin * .5 - 6) * .06 - (lf.includes('proud') ? .2 : 0), -.25, .4);                                       // 진 쪽의 말솜씨
  const u = {
    tribute: .3 + (CA.nomad ? .5 : 0) + (same ? 0 : .2) + talk + (room ? 0 : .15) + (L.cul == 'town' ? .4 : 0),
    vassal: CA.nomad || L.cul == 'town' ? -9 : .35 + (same ? .2 : -.1) + (kin ? .15 : 0) + talk * .7,
    puppet: !whole || CA.nomad ? -9 : .12 + (A.v.ji >= 7 ? .25 : 0) + hate / 200 + (lf.includes('proud') ? .2 : 0) + (same ? 0 : .1),
    annex: CA.nomad && p.ter != 'steppe' ? -9 : .2 + (A.amb ?? CA.ambition) * .5 + (kin ? .2 : 0) - (same ? 0 : .1) - (room ? 0 : .4) - talk * .5,
    raze: -.45 + hate / 110 + (10 - A.v.in) * .05 + (CA.nomad ? .2 : 0) + (same ? 0 : .15) + (f.includes('hot') || f.includes('reckless') ? .1 : 0) - talk,
  };
  if (w.goal == 'conquer') { u.annex += .35; u.raze += .1; u.vassal -= .2; u.tribute -= .2; } else { u.vassal += .3; u.tribute += .2; u.puppet += .1; u.annex -= .1; }
  if (!whole) { u.vassal = u.tribute = u.puppet = -9; }                                   // 본거지가 아닌 땅 한 곳을 두고 싸웠다: 갖거나 태운다
  // 가장 그럴듯한 길이 가장 자주 나오지만 늘 그 길로 가지는 않는다
  const ks = Object.keys(u).filter(k => u[k] > -5), ws = ks.map(k => Math.exp(u[k] * 3)); let r = rnd(st) * ws.reduce((a, b) => a + b, 0), how = ks[ks.length - 1];
  for (let i = 0; i < ks.length; i++) { r -= ws[i]; if (r <= 0) { how = ks[i]; break; } }
  const  soft = talk > .12 ? ` ${L.nm}의 사신이 말을 잘해 이만큼으로 막았다.` : '';
  A.pres = clamp(A.pres + 12, 0, 100);
  if (how == 'tribute') {
    const amt = Math.round(Math.max(20, L.inc * (3.5 - talk * 3))); tr(st, A.id, L.id).tribute = { from: L.id, to: A.id, amt, until: st.t + 180 };
    return SIM.endWar(st, w, 'att', `${nm(L)}이(가) ${nm(A)}에게 무릎을 꿇었다. 해마다 은 ${amt}닢을 바친다.${soft}`, { terms: how });
  }
  if (how == 'vassal') {
    L.liege = A.id; L.exLiege = null; L.forced = A.id; if (talk <= .12) tr(st, A.id, L.id).hostage = st.t + 120; L.op[A.id] = 35 + (talk > .12 ? 10 : 0);
    for (const q of SIM.own(st, L)) q.occ = null;
    return SIM.endWar(st, w, 'att', `${nm(L)}이(가) ${nm(A)} 앞에 무릎 꿇고 두 손을 내밀어 봉신이 되었다.${talk > .12 ? soft + ' 볼모는 보내지 않는다.' : ' 아들을 볼모로 보냈다.'}`, { terms: how });
  }
  if (how == 'puppet') {                                                                  // 옛 주인을 내쫓고 말 잘 듣는 사람을 앉힌다
    const old = nm(L); exile(st, L, L.seat);
    L.house = st.houses++; L.gen = 1; L.v = SIM.virt(st, { ji: 4, sin: 3, in: 4, yong: 3, eom: 4 }); L.nm = SIM.newName(st, L.cul); L.age = 28 + Math.floor(rnd(st) * 14); L.heir = null; L.legit = 28; L.amb = .1;
    L.liege = A.id; L.exLiege = null; L.forced = null; L.op[A.id] = 78; L.memo = []; L.claims = {}; for (const q of SIM.own(st, L)) { q.occ = null; q.unrest = clamp(q.unrest + 14, 0, 100); }
    return SIM.endWar(st, w, 'att', `${nm(A)}이(가) ${old}을(를) 내쫓고 말 잘 듣는 ${L.nm}을(를) 그 자리에 앉혔다. 쫓겨난 이는 이웃 땅으로 달아났다.`, { terms: how, ...FX(st, [{ k: 'order', at: L.seat, n: -14 }]) });
  }
  const pn = p.n, lnm = L.nm;
  if (how == 'raze') {
    const silver = Math.round(p.bu * .8 + p.pe * .1 + p.cl * 2), ns = SIM.raze(st, A, p);
    if (last) exile(st, L, p.id); else SIM.grudge(st, L, A.id, 40, `${A.nm}이(가) ${pn}을(를) 불태웠다`);
    SIM.endWar(st, w, 'att', `${nm(A)}이(가) ${pn}을(를) 불태우고 사람들을 흩어 버렸다. ${last ? lnm + '의 집안은 달아났고 ' : ''}땅은 폐허로 남았다.`,
      { terms: how, prov: p.id, ...FX(st, [{ k: 'people', at: p.id, frac: -.7, to: ns.length ? ns[0].id : -1 }, { k: 'ruin', at: p.id, frac: .8 }, { k: 'food', at: p.id, frac: -.9 }, G(st, silver, p.id, A.seat)]) });
    SIM.give(st, p, A); p.unrest = 0; p.held = 0; return;                                  // 강화를 먼저 적고 땅을 넘긴다 (땅을 넘기다 집안이 사라지면 전쟁도 함께 지워지므로)
  }
  if (last) exile(st, L, p.id); else { SIM.grudge(st, L, A.id, 25, `${A.nm}에게 ${pn}을(를) 빼앗겼다`); L.claims[A.id] = 1; }
  A.legit = clamp(A.legit + 4, 0, 100);
  SIM.endWar(st, w, 'att', `${nm(A)}이(가) ${pn}을(를) 제 땅으로 삼았다. ${last ? lnm + '의 집안은 땅을 잃고 달아났다.' : lnm + '은(는) 이를 갈며 물러났다.'}`, { terms: 'annex', prov: p.id, ...FX(st, [{ k: 'order', at: p.id, n: -12 }]) });
  SIM.give(st, p, A); p.held = st.t; SIM.afterConquest(st, A, p, owner);
};

// ── 2. 다스리는 부담 ─────────────────────────────────────────
// 빼앗은 땅은 열 해 동안 수비대를 먹여야 하고 민심이 사납다. 감당 못 하면 옛 주인에게 돌려주고 조공을 받거나, 부하에게 떼어 주거나, 손을 뗀다
const newHouse = (st, p, o = {}) => { const old = st.lords[p.owner], v = SIM.addLord(st, o.cul || p.cul, p.id, { legit: o.legit ?? 55, maa: o.maa ?? Math.round(pop(p) * .03), tre: o.tre ?? 40, house: o.house, like: o.like });
  if (o.nm) v.nm = o.nm; if (o.faith) v.faith = o.faith; p.waste = 0; p.held = 0; p.occ = null; if (old.alive) { v.claims[old.id] = 1; SIM.lostLand(st, old, p, v, null); } return v; };
const burden = (st, l, own) => {
  for (const p of own) { if (p.waste) continue;
    if (st.ext && p.id != l.seat && p.xSilver >= 100) { const tax = Math.round(p.xSilver * .1); log(st, 'levy', `${nm(l)}이(가) 딸린 마을 ${p.n}에서 세금으로 은 ${tax}닢을 거두었다.`, { prov: p.id, lords: [l.id], fx: [G(st, tax, p.id, l.seat), { k: 'order', at: p.id, n: -2 }] }); }
    if (!p.held) continue; const yrs = (st.t - p.held) / 12, foreign = p.cul != l.cul; if (yrs > (foreign ? 12 : 6)) { p.held = 0; continue; }
    const cost = Math.max(pop(p) * (foreign ? .09 : .045), st.ext ? l.tre * (foreign ? .05 : .025) : 0); l.tre -= cost; if (!st.ext) p.unrest = clamp(p.unrest + (foreign ? 5 : 2) - l.v.in * .3, 0, 100);
    const hard = l.tre < 0 || p.unrest > 68 || (l.regent > 0 && p.unrest > 50);
    if (st.ext && cost >= 5) log(st, 'garrison', `${nm(l)}이(가) ${p.n}에 둔 수비대의 삯을 치렀다.`, { prov: p.id, lords: [l.id], ...FX(st, [G(st, cost, l.seat, -1), foreign ? { k: 'order', at: p.id, n: -3 } : null]) });
    if (!hard || p.id == l.seat || rnd(st) > .5) continue;
    const ex = st.exiles.find(e => e.home == p.id);
    if (ex && l.v.ji >= 5) {                                                                // 옛 주인을 불러 조공을 약속받고 돌려준다
      st.exiles = st.exiles.filter(e => e != ex); const v = newHouse(st, p, { house: ex.house, cul: ex.cul, nm: ex.nm, like: ex.v, legit: 60, faith: ex.faith }); v.claims = {};
      tr(st, l.id, v.id).tribute = { from: v.id, to: l.id, amt: Math.round(Math.max(15, pop(p) * .08)), until: st.t + 180 }; tr(st, l.id, v.id).truce = st.t + 120; SIM.like(v, l.id, 20);
      log(st, 'release', `${nm(l)}은(는) ${p.n}을(를) 다스리기가 벅차 쫓겨났던 ${v.nm}을(를) 불러들였다. 조공을 약속받고 땅을 돌려주었다.`, { prov: p.id, lords: [l.id, v.id], big: 1 });
    } else if (l.v.eom >= 5 || rnd(st) < .5) {                                               // 부하에게 떼어 준다
      const v = SIM.addLord(st, l.cul, p.id, { like: l.v, liege: l.id, legit: 45, maa: Math.min(10, Math.floor(l.maa * .2)) }); l.maa -= v.maa; v.op[l.id] = 68; p.held = 0; p.unrest = clamp(p.unrest - 10, 0, 100);
      log(st, 'vassal', `${nm(l)}이(가) 다스리기 벅찬 ${p.n}을(를) 부하 ${v.nm}에게 맡겼다.`, { prov: p.id, lords: [l.id, v.id] });
    } else {                                                                                 // 손을 뗀다: 그 땅 사람들이 스스로 우두머리를 세운다
      const v = newHouse(st, p, {}); SIM.grudge(st, l, v.id, 10);
      logSub(st, 'rise', 'abandon', `${nm(l)}이(가) ${p.n}에서 손을 뗐다. 그곳 사람들은 ${v.nm}을(를) 우두머리로 세웠다.`, { prov: p.id, lords: [v.id, l.id], big: 1 });
    }
  }
};

// ── 3. 폐허, 새 나라, 돌아온 망명자 (해마다) ─────────────────
const wasteland = st => {
  for (const p of st.prov) if (p.waste) { const yrs = (st.t - p.waste) / 12, owner = st.lords[p.owner]; if (yrs < 3) continue;
    const ex = st.exiles.find(e => e.home == p.id), creed = st.adj[p.id].map(x => st.prov[x.to]).find(q => q.creed && q.creedShare > .3);
    const near = st.adj[p.id].map(x => SIM.top(st, st.lords[st.prov[x.to].owner])).filter((o, i, a) => o.alive && a.indexOf(o) == i && o.tre > 350 && SIM.lands(st, o).length < SIM.roomFor(st, o) && !SIM.atWar(st, o));
    // 빈 땅은 오래 묵을수록 소문이 퍼지고 밭이 쉬어, 해마다 사람이 모여들 가망이 커진다. 폐허는 대개 열 해 만에 다시 선다.
    const more = Math.min(.25, (yrs - 3) * .012), r = rnd(st);
    if (r < .07 + more) {                                                                          // 새 나라가 선다
      const settlers = 60 + Math.floor(rnd(st) * 60);
      if (ex) { st.exiles = st.exiles.filter(e => e != ex); const v = newHouse(st, p, { house: ex.house, cul: ex.cul, nm: ex.nm, like: ex.v, legit: 65, faith: ex.faith }); p.pe += settlers;
        logSub(st, 'rise', 'exile', `쫓겨났던 ${v.nm}의 집안이 흩어진 사람들을 모아 ${p.n}의 폐허로 돌아왔다. 나라를 다시 세운다.`, { prov: p.id, lords: [v.id], big: 1, ...FX(st, [{ k: 'people', at: p.id, n: settlers, from: -1 }]) }); }
      else if (creed) { const F = st.faiths[creed.creed], v = newHouse(st, p, { faith: creed.creed, legit: 60, like: { ji: 6, sin: 8, in: 7, yong: 5, eom: 7 } }); p.pe += settlers; p.creed = creed.creed; p.creedShare = .8; p.bld.shrine = 1;
        logSub(st, 'rise', 'creed', `${F.n}을(를) 따르는 무리가 ${p.n}의 폐허에 모여 새 나라를 세웠다. 우두머리는 설교자 ${v.nm}.`, { prov: p.id, lords: [v.id], big: 1, ...FX(st, [{ k: 'people', at: p.id, n: settlers, from: -1 }]) }); }
      else { const v = newHouse(st, p, {}); p.pe += settlers; logSub(st, 'rise', 'wander', `떠돌던 사람들이 ${p.n}의 폐허에 모여들었다. ${v.nm}을(를) 우두머리로 세우고 새 나라를 열었다.`, { prov: p.id, lords: [v.id], big: 1, ...FX(st, [{ k: 'people', at: p.id, n: settlers, from: -1 }]) }); }
    } else if (r < .17 + more && near.length) {                                                    // 이웃이 돈을 들여 사람을 옮겨 심는다
      const o = near.sort((a, b) => b.tre - a.tre)[0], seat = st.prov[o.seat], n = Math.min(90, seat.pe * .15); o.tre -= 250; seat.pe -= n; p.pe += n; p.waste = 0; p.dev = .4;
      if (p.owner != o.id) { if (owner.alive) SIM.grudge(st, owner, o.id, 10); p.owner = o.id; } p.cul = o.cul; p.held = 0;
      log(st, 'settle', `${nm(o)}이(가) 은 250닢을 들여 ${p.n}의 폐허에 사람들을 옮겨 살게 했다.`, { prov: p.id, lords: [o.id], big: 1, ...FX(st, [G(st, 250, o.seat, -1), { k: 'people', at: p.id, n, from: o.seat }]) });
      SIM.afterConquest(st, o, p, owner);
    }
  }
  // 망명자는 옛 땅이 어지러울 때 돌아온다
  for (const e of [...st.exiles]) { const p = st.prov[e.home], l = st.lords[p.owner]; if (st.t - e.t > 480) { st.exiles = st.exiles.filter(x => x != e); continue; }
    if (p.waste || st.t - e.t < 36 || l.house == e.house) continue; const weak = p.unrest > 55 || l.regent > 0 || SIM.away(st, l) || l.legit < 38;
    if (!weak || rnd(st) > .12) continue; st.exiles = st.exiles.filter(x => x != e);
    if (p.unrest + l.v.in * -2 + rnd(st) * 40 > 50) { const seatOf = l.seat == p.id && SIM.own(st, l).length == 1; if (seatOf) continue;
      const v = newHouse(st, p, { house: e.house, cul: e.cul, nm: e.nm, like: e.v, legit: 70, faith: e.faith }); p.unrest = 25; SIM.grudge(st, l, v.id, 30, `${v.nm}이(가) 돌아와 ${p.n}을(를) 되찾았다`);
      logSub(st, 'rise', 'return', `쫓겨났던 ${v.nm}의 집안이 돌아왔다. ${p.n} 사람들이 성문을 열어 옛 주인을 맞았다.`, { prov: p.id, lords: [v.id, l.id], big: 1, ...FX(st, [{ k: 'order', at: p.id, n: 15 }]) }); }
    else logSub(st, 'rise', 'caught', `쫓겨났던 ${e.nm}의 집안이 ${p.n}을(를) 되찾으려 했으나 ${nm(l)}의 병사들에게 잡혔다.`, { prov: p.id, lords: [l.id] });
  }
};

// ── 4. 세력 균형: 하나가 너무 커지면 나머지가 손을 잡는다 (합종) ──
const balance = st => {
  const tops = st.lords.filter(l => l.alive && l.liege == null), land = st.prov.filter(p => !p.waste).length;
  const H = tops.map(l => [l, SIM.realmProv(st, l).filter(p => !p.waste).length]).sort((a, b) => b[1] - a[1])[0];
  if (!H || tops.length < 3 || H[1] / land < .4) { st.hegemon = null; return; }
  const h = H[0]; st.hegemon = h.id; const rest = tops.filter(l => l != h && !SIM.allied(st, l.id, h.id) && !(tr(st, l.id, h.id).tribute));
  for (const l of rest) { SIM.like(l, h.id, -6); for (const o of rest) if (o != l) SIM.like(l, o.id, 5); }
  if (rest.length >= 2 && st.t > (st.leagueAt || 0)) { st.leagueAt = st.t + 120; const ms = rest.slice(0, 4);
    for (const a of ms) for (const b of ms) if (a.id < b.id && !SIM.hostile(st, a.id, b.id)) { tr(st, a.id, b.id).ally = st.t + 144; tr(st, a.id, b.id).truce = st.t + 144; }
    log(st, 'league', `${nm(h)}이(가) 너무 커졌다. ${ms.map(l => l.nm).join(', ')}이(가) 함께 맞서기로 맹세했다.`, { lords: [ms[0].id, ms[1].id], big: 1 }); }
  // 합종의 칼: 패권자가 흔들리거나 집을 비웠을 때 가장 센 이가 앞장선다
  if (rest.length >= 2 && st.t > (st.leagueWar || 0) && !SIM.atWar(st, rest[0])) { const ms = rest.filter(l => !SIM.truce(st, l.id, h.id) && !SIM.atWar(st, l)).sort((a, b) => SIM.force(st, b) - SIM.force(st, a)), lead = ms[0];
    const weak = h.regent > 0 || SIM.away(st, h) || SIM.atWar(st, h) || h.legit < 45, sum = ms.reduce((s, l) => s + SIM.force(st, l), 0);
    if (lead && ms.length >= 2 && sum * .8 > SIM.est(st, lead, h) * (weak ? .7 : 1.15) && lead.v.yong + lead.v.ji >= 9) { st.leagueWar = st.t + 96;
      const w = SIM.declare(st, lead, h, 'free', h.seat, '너무 커진 이웃'); if (w) for (const l of ms.slice(1)) if (!w.al.includes(l.id) && l.op[h.id] < 30) { w.al.push(l.id); if (!st.ext) { const a = SIM.muster(st, l, w, .25); a.mode = 'march'; a.war = w.id; } } } }
  const rich = rest.filter(l => l.v.ji >= 6 && l.tre > 200).sort((a, b) => b.tre - a.tre)[0], weak = SIM.vassals(st, h).sort((a, b) => a.op[h.id] - b.op[h.id])[0];   // 벌교(伐交): 패권자의 봉신을 돈으로 흔든다
  if (rich && weak && weak.op[h.id] < 60) { rich.tre -= 60; weak.tre += 60; SIM.like(weak, h.id, -12); SIM.like(weak, rich.id, 10);
    log(st, 'spy', `${nm(rich)}의 은이 ${h.nm}의 봉신 ${weak.nm}에게 몰래 건너갔다.`, { lords: [rich.id, weak.id], ...FX(st, [G(st, 60, rich.seat, weak.seat)]) }); }
};
// 큰 나라는 주인이 죽을 때 갈라진다. 힘으로 꿇린 봉신과 마음이 뜬 봉신은 새 주군을 인정하지 않는다
SIM.afterSuccession = (st, l) => {
  const vs = SIM.vassals(st, l); if (!vs.length) return; const shaky = l.regent > 0 || l.gen == 1 || l.legit < 45 || (l.dispute && l.dispute.t == st.t), gone = [];
  for (const v of vs) { const pr = (v.forced == l.id ? .45 : 0) + clamp((55 - v.op[l.id]) / 60, 0, .4) + (shaky ? .25 : 0) + (vs.length > 2 ? .1 : 0) - l.v.eom * .02;
    if (rnd(st) < pr) { v.liege = null; v.forced = null; v.exLiege = null; tr(st, v.id, l.id).hostage = 0; tr(st, v.id, l.id).truce = st.t + 36; SIM.grudge(st, l, v.id, 15); gone.push(v); } }
  if (gone.length) log(st, 'rebel', `${gone.map(v => nm(v)).join(', ')}이(가) 새 주군 ${l.nm}을(를) 인정하지 않고 홀로 섰다. 맹세는 죽은 이와 한 것이었다.`, { lords: [gone[0].id, l.id], big: 1 });
  for (const p of SIM.own(st, l)) if (p.held && !p.waste && p.id != l.seat && p.cul != l.cul && shaky && p.unrest > 40 && rnd(st) < .5) { const v = newHouse(st, p, {});
    logSub(st, 'rise', 'revolt', `주인이 바뀐 틈에 ${p.n} 사람들이 들고일어나 ${v.nm}을(를) 우두머리로 세웠다.`, { prov: p.id, lords: [v.id, l.id], big: 1 }); }
};

// ── 5. 돈의 쓰임 (해마다) ────────────────────────────────────
// 성군은 풀고 짓고, 낭비꾼은 잔치로 날리고, 장사 나라는 이웃에 빌려준다. 빚을 떼이면 싸울 명분이 된다
const WORK = { minster: ['큰 성당', 1100], grove: ['큰 신전', 800], hall: ['궁전', 900], road: ['돌다리와 큰길', 600] };
const money = (st, l, own) => {
  const C = D.CULTURE[l.cul], seat = st.prov[l.seat], f = SIM.faults(l.v), rich = l.tre - (300 + l.upk * 6), war = SIM.atWar(st, l);
  const saint = l.v.ji + l.v.in >= 14, waster = (l.v.eom <= 4 && l.v.ji <= 6) || (f.includes('proud') && l.v.ji <= 4) || (l.regent > 0 && rnd(st) < .4), miser = l.v.eom >= 8 && l.v.in <= 4;
  // 무너진 것을 다시 짓는다
  for (const p of own) if (!p.waste && p.dev > .15 && l.tre > 120 && !miser) { const c = Math.min(l.tre * .2, p.dev * 220); l.tre -= c; p.dev = Math.max(0, p.dev - c / 400);
    if (c >= 20 && st.t > (p.cdRebuild || 0)) { p.cdRebuild = st.t + 36; log(st, 'rebuild', `${nm(l)}이(가) 은 ${Math.round(c)}닢을 들여 ${p.n}의 무너진 집과 다리를 고친다.`, { prov: p.id, lords: [l.id], ...FX(st, [G(st, c, l.seat, -1), { k: 'ruin', at: p.id, frac: -.15 }]) }); } }
  if (rich <= 0) return;
  // 궁정 살림: 포도주, 비단, 향신료, 사냥개와 매. 곳간이 찰수록 씀씀이도 커진다
  if (st.ext) { const c = Math.round(rich * (miser ? .01 : waster ? .07 : .035)); if (c >= 20) { l.tre -= c; log(st, 'court', `${nm(l)}의 집안 살림에 올해 은 ${c}닢이 들었다.`, { lords: [l.id], fx: [G(st, c, l.seat, -1)] }); } }
  if (war) return;
  if (waster && rnd(st) < .4) { const c = rich * .45; l.tre -= c; l.pres = clamp(l.pres + 3, 0, 100); for (const p of own) p.feast = 3;
    if (c >= 40) log(st, 'waste', `${nm(l)}은(는) ${pick(st, ['사냥과 잔치', '마상 시합', '비단과 보석', '아첨꾼들에게 준 선물'])}(으)로 은 ${Math.round(c)}닢을 날렸다.`, { lords: [l.id], ...FX(st, [G(st, c, l.seat, -1)]) }); return; }
  if (waster) return;
  if (saint && rich > 80) { const c = rich * .2; l.tre -= c; l.legit = clamp(l.legit + 3, 0, 100); l.piety = clamp(l.piety + 2, 0, 100); for (const p of own) { p.unrest = clamp(p.unrest - 6, 0, 100); p.food += c / own.length; }
    if (st.t > (l.cd.alms || 0)) { l.cd.alms = st.t + 48; log(st, 'alms', `${nm(l)}이(가) 곳간을 열어 세금을 덜고 가난한 이들을 먹였다. 사람들은 어진 ${C.title}이라 부른다.`, { lords: [l.id], ...FX(st, [G(st, c, l.seat, -1), ...own.map(p => ({ k: 'order', at: p.id, n: 5 }))]) }); } }
  // 대역사: 한 세대가 걸리는 큰 공사
  const done = seat.great || [], holy = SIM.faithOf(l) == 'pagan' ? 'grove' : 'minster';
  if (!seat.work && rich > 250 && !miser && done.length < 3) { const want = [l.piety >= 55 || saint ? holy : null, f.includes('proud') || l.pres < 25 ? 'hall' : null, l.v.ji >= 7 ? 'road' : null, holy, 'hall', 'road'].filter(k => k && !done.includes(k)), kind = want[0];
    if (kind && rnd(st) < .3) { seat.work = { kind, cost: Math.round(Math.max(WORK[kind][1], rich * .6)), paid: 0, by: l.id, t: st.t }; logSub(st, 'works', 'start', `${nm(l)}이(가) ${seat.n}에 ${WORK[kind][0]}을(를) 짓기 시작했다. 한 세대는 걸릴 일이다.`, { prov: seat.id, lords: [l.id], big: 1, work: kind }); } }
  if (seat.work && rich > 40) { const wk = seat.work, c = Math.min(rich * .4, Math.max(110, wk.cost / 8), wk.cost - wk.paid); l.tre -= c; wk.paid += c;
    if (wk.paid >= wk.cost) { seat.work = null; seat.great = [...done, wk.kind]; l.pres = clamp(l.pres + 20, 0, 100); l.legit = clamp(l.legit + 8, 0, 100); seat.unrest = clamp(seat.unrest - 10, 0, 100);
      if (wk.kind == 'minster' || wk.kind == 'grove') { l.piety = clamp(l.piety + 15, 0, 100); seat.cl += 6; } if (wk.kind == 'road') for (const x of st.adj[seat.id]) x.e.paved = 1;
      logSub(st, 'works', 'done', `${seat.n}의 ${WORK[wk.kind][0]}이(가) ${Math.round((st.t - wk.t) / 12)}해 만에 다 지어졌다. ${wk.kind == 'road' ? '장삿길이 넓어졌다.' : wk.kind == 'hall' ? '이웃들이 부러워한다.' : '멀리서 순례자가 찾아온다.'}`, { prov: seat.id, lords: [l.id], big: 1, work: wk.kind, done: 1, ...FX(st, [G(st, c, l.seat, -1), { k: 'order', at: seat.id, n: 10 }]) }); }
    else if (st.ext && c >= 10) logSub(st, 'works', 'pay', `${seat.n}의 ${WORK[wk.kind][0]} 공사에 은 ${Math.round(c)}닢이 들어갔다 (${Math.round(wk.paid / wk.cost * 100)}%).`, { prov: seat.id, lords: [l.id], work: wk.kind, ...FX(st, [G(st, c, l.seat, -1)]) }); }
  // 빌려주기
  if (l.tre > 500 + l.upk * 6 && (C.trade >= .4 || l.v.ji >= 7) && !st.loans.some(x => x.from == l.id && !x.over)) {
    const b = st.lords.filter(o => o.alive && o != l && o.tre < Math.max(70, l.tre * .12) && !(o.bad > st.t) && l.op[o.id] >= 5 && !SIM.hostile(st, l.id, o.id) && !st.loans.some(x => x.to == o.id && !x.over) && (SIM.atWar(st, o) || SIM.own(st, o).some(p => p.dev > .2 || p.hunger > .03) || o.tre < Math.max(20, l.tre * .05)) && (SIM.neigh(st, SIM.top(st, l)).includes(SIM.top(st, o)) || tr(st, l.id, o.id).pact)).sort((a, b) => l.op[b.id] - l.op[a.id])[0];
    if (b) { const amt = Math.round(Math.min(l.tre * .3, st.ext ? 1500 : 300)), owed = Math.round(amt * 1.5); l.tre -= amt; b.tre += amt; st.loans.push({ from: l.id, to: b.id, amt, owed, left: owed, due: st.t + 60, miss: 0 }); SIM.like(b, l.id, 10);
      logSub(st, 'loan', 'lend', `${nm(l)}이(가) ${nm(b)}에게 은 ${amt}닢을 빌려주었다. 다섯 해에 걸쳐 ${owed}닢으로 갚기로 했다.`, { lords: [l.id, b.id], big: 1, ...FX(st, [G(st, amt, l.seat, b.seat)]) }); } }
};
const loans = st => { for (const x of st.loans) { if (x.over) continue; const L = st.lords[x.from], B = st.lords[x.to];
    if (!L.alive || !B.alive) { x.over = 'gone'; continue; } const inst = Math.min(x.left, x.owed / 5);
    if (B.tre >= inst + 30 && !(B.v.sin <= 2 && rnd(st) < .3)) { B.tre -= inst; L.tre += inst; x.left -= inst; if (st.ext) logSub(st, 'loan', 'pay', `${nm(B)}이(가) ${L.nm}에게 빚 ${Math.round(inst)}닢을 갚았다.`, { lords: [B.id, L.id], ...FX(st, [G(st, inst, B.seat, L.seat)]) });
      if (x.left <= 1) { x.over = 'paid'; SIM.like(L, B.id, 8); logSub(st, 'loan', 'paid', `${nm(B)}이(가) ${L.nm}에게 진 빚을 다 갚았다.`, { lords: [B.id, L.id] }); } }
    else if (++x.miss >= 2) { x.over = 'default'; B.bad = st.t + 240; SIM.grudge(st, L, B.id, 35, `${B.nm}이(가) 빚을 떼먹었다`); L.claims[B.id] = 1; L.debtCB = B.id; for (const o of st.lords) if (o.alive && o != B) SIM.like(o, B.id, -5);
      const ruin = x.left > L.tre * .8; if (ruin) L.legit = clamp(L.legit - 10, 0, 100);
      log(st, 'default', `${nm(B)}이(가) ${nm(L)}에게 진 빚 ${Math.round(x.left)}닢을 떼먹었다.${ruin ? ` ${L.nm}의 곳간이 휘청거린다.` : ''} 이제 아무도 ${B.nm}에게 돈을 꾸어 주지 않는다.`, { lords: [B.id, L.id], big: 1 }); } }
  st.loans = st.loans.filter(x => !x.over || st.t - x.due < 120); };

// ── 6. 새 가르침 (해마다) ────────────────────────────────────
// 역병과 굶주림과 못된 주인이 있는 곳에 떠돌이 설교자가 나타난다. 장삿길을 따라 번지고, 주인은 눈감거나 짓밟거나 스스로 받아들인다
const CREEDS = ['맨발의 형제들', '흰 옷의 무리', '등불을 든 이들', '가난한 이들의 길', '새벽 기도회', '숲의 가르침', '닫힌 책의 사람들'];
const faith = st => {
  const live = Object.keys(st.faiths).filter(k => !st.faiths[k].dead);
  for (const p of st.prov) { if (p.waste || p.meetingsBanned45) continue; const l = st.lords[p.owner];
    if (!p.creed && live.length < 2) { const s = .0015 + (p.plagued > st.t ? .02 : 0) + (p.unrest > 55 ? .008 : 0) + (l.excom ? .02 : 0) + (l.piety < 35 ? .008 : 0) + (p.hunger > .05 ? .01 : 0) + (p.dev > .3 ? .008 : 0);
      if (rnd(st) < s) { const id = 'f' + st.nextFaith++, n = CREEDS[(st.nextFaith + st.seed) % CREEDS.length], who = SIM.newName(st, p.cul); st.faiths[id] = { n, at: p.id, t: st.t, who }; live.push(id); p.creed = id; p.creedShare = .15;
        logSub(st, 'faith', 'preach', `${p.n}에 떠돌이 설교자 ${who}이(가) 나타났다. 가진 것을 나누고 주인의 사제를 따르지 말라 한다. 사람들은 그들을 '${n}'이라 부른다.`, { prov: p.id, big: 1, creed: id }); } continue; }
    if (!p.creed) continue; const F = st.faiths[p.creed], mine = SIM.faithOf(l) == p.creed;
    if (mine) { p.creedShare = clamp(p.creedShare + .08, 0, 1); continue; }
    const seatShare = st.prov[l.seat].creed == p.creed ? st.prov[l.seat].creedShare : 0;
    const pol = (seatShare > .5 && l.v.yong < 8) || (l.excom > 0 && p.creedShare > .2) || (l.piety < 30 && l.v.ji >= 7 && p.creedShare > .3) ? 'convert' : l.piety >= 55 || l.v.eom >= 8 ? 'crush' : 'let';
    if (pol == 'convert') { const take = SIM.own(st, l).reduce((s, q) => s + q.cl * 8, 0); l.faith = p.creed; l.tre += take; l.piety = 60; l.vig = clamp(l.vig + 8, 0, 100); l.excom = 0; for (const q of SIM.own(st, l)) { q.cl *= .5; if (q.creed == p.creed) q.unrest = clamp(q.unrest - 12, 0, 100); else { q.creed = p.creed; q.creedShare = .3; } }
      for (const o of st.lords) if (o.alive && o != l && SIM.faithOf(o) != p.creed) SIM.like(o, l.id, -18);
      logSub(st, 'faith', 'convert', `${nm(l)}이(가) '${F.n}'의 가르침을 받아들였다. 옛 사제들을 내보내고 그들의 땅과 은 ${Math.round(take)}닢을 거두었다. 이웃 나라들이 웅성거린다.`, { lords: [l.id], prov: p.id, big: 1, creed: p.creed, ...FX(st, [G(st, take, -1, l.seat)]) }); continue; }
    if (pol == 'crush') { p.creedShare -= .07; if (!st.ext) p.unrest = clamp(p.unrest + 5, 0, 100); l.piety = clamp(l.piety + 1, 0, 100);
      if (p.creedShare > .5 && p.id != l.seat && rnd(st) < .35) { const v = newHouse(st, p, { faith: p.creed, legit: 60, like: { ji: 6, sin: 8, in: 6, yong: 7, eom: 7 }, maa: Math.round(pop(p) * .06) }); p.creedShare = .85; SIM.grudge(st, l, v.id, 35, `${F.n}의 무리가 ${p.n}을(를) 떼어 갔다`);
        logSub(st, 'faith', 'uprising', `짓밟힐수록 불어난 '${F.n}'의 무리가 ${p.n}에서 들고일어났다. ${nm(l)}의 관리를 내쫓고 설교자 ${v.nm}을(를) 우두머리로 세웠다.`, { prov: p.id, lords: [v.id, l.id], big: 1, creed: p.creed }); continue; }
      if (st.t > (p.cdCrush || 0)) { p.cdCrush = st.t + 60; logSub(st, 'faith', 'crush', `${nm(l)}이(가) ${p.n}에서 '${F.n}'의 집회를 금하고 설교자들을 잡아들인다.`, { prov: p.id, lords: [l.id], creed: p.creed, ...FX(st, [{ k: 'order', at: p.id, n: -5 }]) }); } }
    else p.creedShare += .03 + p.unrest / 1500;
    p.creedShare = clamp(p.creedShare, 0, 1); if (p.creedShare < .03) { p.creed = null; p.creedShare = 0; continue; }
    for (const { to, e } of st.adj[p.id]) { const q = st.prov[to]; if (!q.creed && !q.waste && !q.meetingsBanned45 && rnd(st) < p.creedShare * .1 * (1 + Math.min(2, e.flow / 40))) { q.creed = p.creed; q.creedShare = .06; if (p.creedShare > .3) logSub(st, 'faith', 'spread', `'${F.n}'의 설교자들이 장삿길을 따라 ${q.n}에도 나타났다.`, { prov: q.id, creed: p.creed }); } }
  }
  for (const id of live) if (!st.prov.some(p => p.creed == id) && !st.lords.some(l => l.alive && l.faith == id)) { st.faiths[id].dead = st.t; logSub(st, 'faith', 'fade', `'${st.faiths[id].n}'의 가르침은 따르는 이가 없어 잊혔다.`, { creed: id }); }
};

// ── 7. 살림 밑천: 이 땅이 몇 사람을 먹여 살리는가 ────────────
// 밭, 짐승, 물고기, 숲, 그리고 캐고 만든 것을 팔아 사 오는 곡식. 화면 쪽 주민 수(엔진 인구 ÷ scale)로 돌려준다.
//   cap은 보통 해의 부양 인구, now는 올해 날씨와 막힌 길까지 셈한 값. 주민이 now보다 많으면 굶고 떠난다
SIM.living = (st, p) => {
  const T = D.TERRAIN[p.ter], l = st.lords[p.owner], rot = l.tech.threeField ? 2 / 3 : 1 / 2, u = 26 / st.scale, r1 = x => Math.round(x * 10) / 10;
  const ways = st.adj[p.id], top = SIM.top(st, l), open = ways.length ? ways.filter(({ to }) => { const o = SIM.top(st, st.lords[st.prov[to].owner]), K = st.tr[SIM.key(top.id, o.id)] || {}; return o.id == top.id || !(K.embargo || SIM.hostile(st, top.id, o.id) || st.prov[to].waste); }).length / ways.length : 0;
  const res = ['iron', 'salt', 'stone', 'herb', 'vine', 'spice'].filter(k => p.res[k]).length, ruin = (1 - p.dev * .5) * (p.waste ? .1 : 1);
  const by = {
    field: (p.district||0) + p.cleared * rot * T.fert * (p.fertMod || 1) * (1 + .06 * p.bld.mill) * (l.tech.heavyPlough && (p.ter == 'plain' || p.ter == 'river') ? 1.1 : 1) * .21 * u,
    flock: (p.sheep * .02 + p.horses * .015) * u,
    fish: T.fish * 5 * (1 + .35 * (p.boats || 0)) * u,
    wood: (p.wood * .03 + p.pigs * .02) * u,
    craft: (res * (3 + 2 * p.bld.market) + p.bld.market) * open * u,                       // 길이 막히면 사 올 곡식도 끊긴다
  };
  const fixed = by.flock + by.fish + by.wood + by.craft, people = p.xPeople ?? pop(p) / st.scale;
  for (const k in by) by[k] = r1(by[k] * ruin);
  return { cap: r1((by.field + by.flock + by.fish + by.wood + by.craft)), now: r1(by.field * (p.wxf || 1) + by.flock + by.fish + by.wood + by.craft), by, open: r1(open), people: r1(people), room: r1((by.field + by.flock + by.fish + by.wood + by.craft) - people) };
};
// 살림을 넓힌다 (바깥 모드, 해마다 영주 하나가 하나씩): 숲을 밭으로, 늪에 물길을, 배를 더, 양 떼를 더
const IMP = { assart: ['숲을 베어 새 밭을 일궜다', 60], drain: ['물길을 파고 둑을 쌓아 젖은 땅을 말렸다', 100], boats: ['고깃배를 더 지어 띄웠다', 80], flock: ['양 떼를 사들여 풀밭에 풀었다', 50] };
const improve = (st, l, own) => {
  if (SIM.atWar(st, l) || (l.v.eom <= 4 && l.v.ji <= 6)) return; const opts = [];
  for (const p of own) { const L = SIM.living(st, p), T = D.TERRAIN[p.ter], crowded = L.people >= L.cap - 2; if (!crowded && l.v.ji + l.v.in < 14) continue;
    if (p.cleared + 8 <= p.arable && p.wood > 6) opts.push([T.fert * 1.2, 'assart', p]);
    if ((p.drain || 0) < 3 && ['marsh', 'river', 'coast'].includes(p.ter) && p.cleared + 8 > p.arable) opts.push([.9, 'drain', p]);
    if (T.fish > 0 && (p.boats || 0) < 3) opts.push([T.fish * 1.4, 'boats', p]);
    if (p.sheep + 60 <= p.past) opts.push([1, 'flock', p]); }
  opts.sort((a, b) => b[0] - a[0]); const o = opts[0]; if (!o || rnd(st) > .2 + l.v.ji * .04 + l.v.in * .03) return;
  const [, kind, p] = o, cost = IMP[kind][1] * (1 + (kind == 'assart' ? p.cleared / 150 : kind == 'boats' ? (p.boats || 0) * .6 : kind == 'drain' ? (p.drain || 0) * .5 : p.sheep / 300)); if (l.tre < 100 + cost * 1.5) return;
  const before = SIM.living(st, p).cap; l.tre -= cost;
  if (kind == 'assart') { p.cleared += 8; p.wood = Math.max(0, p.wood - 5); p.woodMax = Math.max(4, p.woodMax - 4); } else if (kind == 'drain') { p.drain = (p.drain || 0) + 1; p.arable += 16; p.cleared += 6; } else if (kind == 'boats') p.boats = (p.boats || 0) + 1; else p.sheep += 60;
  log(st, 'improve', `${nm(l)}이(가) 은 ${Math.round(cost)}닢을 들여 ${p.n}에서 ${IMP[kind][0]}. 이제 ${Math.round(SIM.living(st, p).cap)}명이 먹고살 수 있다 (전에는 ${Math.round(before)}명).`, { sub: kind, prov: p.id, lords: [l.id], improve: kind, fx: [G(st, cost, l.seat, -1)] });
};
// 사람은 먹을 것을 따라 움직인다 (바깥 모드, 봄마다)
const migrate = st => { for (const p of st.prov) { if (p.waste || p.xPeople == null) continue; const L = SIM.living(st, p), l = SIM.top(st, st.lords[p.owner]);
    if (L.people > L.cap + 3 && L.people > 6 && st.t > (p.cdMove || 0)) { const n = Math.min(2, Math.ceil((L.people - L.cap - 2) / 2)); p.cdMove = st.t + 24;      // 화면이 cap을 주민 상한으로 쓰면 이 일은 거의 일어나지 않는다
      const q = st.adj[p.id].map(x => st.prov[x.to]).filter(q => !q.waste && q.xPeople != null && !SIM.hostile(st, l.id, SIM.top(st, st.lords[q.owner]).id)).map(q => [q, SIM.living(st, q).room]).filter(x => x[1] >= n + 1).sort((a, b) => b[1] - a[1])[0];
      p.xPeople -= n; if (q) { q[0].xPeople += n; log(st, 'move', `${p.n}의 땅으로는 다 먹고살 수 없어 ${n}명이 ${q[0].n}(으)로 옮겨 갔다.`, { prov: p.id, fx: [{ k: 'people', at: q[0].id, n: n * st.scale, from: p.id }] }); }
      else log(st, 'move', `${p.n}의 땅으로는 다 먹고살 수 없어 ${n}명이 보따리를 싸서 먼 곳으로 떠났다.`, { prov: p.id, fx: [{ k: 'people', at: p.id, frac: -n / L.people, to: -1 }] }); }
    else if (L.room >= 4 && p.unrest < 35 && rnd(st) < .3) { p.xPeople += 1; log(st, 'move', `${p.n}에 땅이 남는다는 소문을 듣고 한 집이 이사 왔다.`, { prov: p.id, fx: [{ k: 'people', at: p.id, n: st.scale, from: -1 }] }); } } };

// ── 다달이, 해마다 ───────────────────────────────────────────
SIM.fateStep = st => {
  if (st.m == 6 && SIM.sabotage) SIM.sabotage(st);
  for (const p of st.prov) { if (p.plague > 0) { p.plagued = st.t + 60; if (st.ext && !p.pestOn) { p.pestOn = 1; log(st, 'pest', `${p.n}에 돌림병이 돌았다. 집집마다 문을 걸어 잠갔으나 다섯 가운데 하나가 죽었다.`, { prov: p.id, big: 1, fx: [{ k: 'people', at: p.id, frac: -.2, to: -1 }, { k: 'order', at: p.id, n: -8 }] }); } } else p.pestOn = 0; if (p.waste) { p.unrest = 0; p.pe = Math.min(p.pe, 60 + (st.t - p.waste) * .2); } }
  if (st.m == 5) for (const l of st.lords) if (l.alive) burden(st, l, SIM.own(st, l));
  if (st.ext && st.m == 3) migrate(st);
  if (st.m != 0) return;
  wasteland(st); balance(st); loans(st);
  if (st.ext) for (const l of st.lords) if (l.alive) improve(st, l, SIM.lands(st, l));
  for (const l of st.lords) if (l.alive) money(st, l, SIM.lands(st, l));
  faith(st);
};
}
