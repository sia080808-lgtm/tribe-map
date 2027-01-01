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
  if (old.alive && !SIM.own(st, old).length) SIM.fall(st, old, to);
  else if (old.alive && old.seat == p.id) old.seat = SIM.own(st, old).sort((a, b) => pop(b) - pop(a))[0].id;
};
SIM.fall = (st, l, by) => {
  l.alive = false; if (l.army) SIM.disband(st, l);
  for (const v of st.lords) if (v.alive && v.liege == l.id) { v.liege = by && by.alive && by.id != v.id ? SIM.top(st, by).id == v.id ? null : by.id : null; }
  for (const w of st.wars) { if (w.a == l.id || w.d == l.id) w.over = 'fall'; w.al = w.al.filter(i => i != l.id); w.dl = w.dl.filter(i => i != l.id); }
  for (const k in st.tr) { const [a, b] = k.split('-'); if (+a == l.id || +b == l.id) delete st.tr[k]; }
  log(st, 'fall', `${nm(l)}의 집안이 땅을 모두 잃고 사라졌다.`, { lords: [l.id], big: 1 });
};

// 계승. 문화마다 법이 다르다
const SUCC = { primo: '맏아들이 물려받는다', partition: '아들들이 땅을 나눈다', elect: '가장 센 부하가 차지한다', order: '기사들이 새 단장을 뽑는다', tanistry: '집안에서 가장 유능한 어른이 잇는다', council: '원로들이 뽑는다' };
SIM.SUCC = SUCC;
SIM.succeed = (st, l, cause) => {
  const C = D.CULTURE[l.cul], old = l.nm, oldV = l.v, own = SIM.own(st, l); let note = '', law = SUCC[C.succ];
  if (C.succ == 'primo' || C.succ == 'partition') {
    if (!l.heir) {                                                    // 대가 끊겼다
      const kin = st.lords.find(o => o.alive && o.id != l.id && tr(st, l.id, o.id).marriage);
      if (kin && rnd(st) < .6) { log(st, 'succ', `${nm(l)}이(가) ${cause} 죽었다. 자식이 없어 사돈인 ${nm(kin)}이(가) 땅을 물려받는다.`, { lords: [l.id, kin.id], big: 1 });
        const lg = l.liege; for (const p of own) SIM.give(st, p, kin); if (kin.liege == null && lg != null && lg != kin.id && st.lords[lg].alive) SIM.grudge(st, st.lords[lg], kin.id, 25, `${kin.nm}이(가) 봉신의 땅을 가져갔다`); return; }
      if (l.liege != null && st.lords[l.liege].alive) { const lg = st.lords[l.liege]; log(st, 'succ', `${nm(l)}이(가) ${cause} 죽었다. 대가 끊겨 땅은 주군 ${nm(lg)}에게 돌아간다.`, { lords: [l.id, lg.id], big: 1 }); for (const p of own) SIM.give(st, p, lg); return; }
      l.v = SIM.virt(st); l.age = 25 + Math.floor(rnd(st) * 15); l.legit = 40; l.house = st.houses++; l.gen = 1; note = ' 다른 집안이 자리를 이었다.'; law = '대를 이을 자식이 없다';
    } else {
      l.v = l.heir.v; l.age = l.heir.age; l.gen++; l.legit = clamp(l.legit * .5 + 32, 30, 80);
      if (l.age < 16) { l.regent = 16 - l.age; l.legit -= 12; note = ` 새 ${C.title}은(는) 겨우 ${l.age}살이라 섭정이 다스린다.`; }
      if (C.succ == 'partition' && own.length > 1 && rnd(st) < .7) {      // 형제가 땅을 나눈다
        const p = own.filter(p => p.id != l.seat).sort((a, b) => pop(b) - pop(a))[0], bro = SIM.addLord(st, l.cul, p.id, { like: oldV, house: l.house, legit: 50, maa: Math.floor(l.maa * .4), kn: Math.floor(l.kn * .3) });
        l.maa -= bro.maa; l.kn -= bro.kn; bro.claims[l.id] = 1; l.claims[bro.id] = 1; SIM.grudge(st, l, bro.id, 20); SIM.grudge(st, bro, l.id, 20);
        note += ` 관습대로 동생 ${bro.nm}이(가) ${p.n}을(를) 떼어 받았다.`;
      }
    }
    l.heir = null;
  } else if (C.succ == 'elect') { l.v = SIM.virt(st, { ji: 5, sin: 2, in: 2, yong: 9, eom: 6 }); l.age = 26 + Math.floor(rnd(st) * 12); l.legit = 42; l.gen++; l.heir = null; }
  else if (C.succ == 'order') { l.v = SIM.virt(st, { ji: 6, sin: 7, in: 4, yong: 6, eom: 9 }); l.age = 38 + Math.floor(rnd(st) * 14); l.legit = 62; l.gen++; l.heir = null; }
  else if (C.succ == 'tanistry') {
    let best = null; for (let i = 0; i < 3; i++) { const v = SIM.virt(st, oldV, 2.5); if (!best || v.ji + v.yong > best.ji + best.yong) best = v; }
    l.v = best; l.age = 24 + Math.floor(rnd(st) * 14); l.legit = 55; l.gen++; l.heir = null;
    const vs = SIM.vassals(st, l); if (vs.length && rnd(st) < .4) { const v = vs[Math.floor(rnd(st) * vs.length)]; v.liege = null; SIM.grudge(st, v, l.id, 30); v.claims[l.id] = 1; note = ` ${v.nm}은(는) 새 ${C.title}을(를) 인정하지 않고 갈라섰다.`; }
  } else { l.v = SIM.virt(st, { ji: 8, sin: 6, in: 5, yong: 3, eom: 6 }); l.age = 40 + Math.floor(rnd(st) * 15); l.legit = 58; l.gen++; l.heir = null; }
  l.nm = SIM.newName(st, l.cul); l.capt = null; l.excom = 0; l.memo = []; l.forced = null;
  for (const v of SIM.vassals(st, l)) tr(st, v.id, l.id).hostage = 0;                 // 볼모는 죽은 주군과의 약속이었다
  l.pol.lab = clamp(Math.round(1 + (10 - l.v.in) / 4.5), 0, 3); l.pol.tax = +(0.05 + (10 - l.v.in) * 0.011).toFixed(3); l.pol.just = l.v.eom >= 7 ? 2 : 1;
  if (C.succ != 'primo' && C.succ != 'partition') l.vig = clamp(l.vig + 3, 0, 100); else l.vig = clamp(l.vig - (C.nomad ? 2 : 5), 20, 100);   // 이븐 할둔: 대를 이을수록 결속이 풀린다
  for (const o of st.lords) if (o.alive && o != l) {                    // 약속은 사람과 사람 사이의 것: 동맹은 다시 맺어야 한다
    const T = tr(st, l.id, o.id); if (T.ally && !T.marriage) T.ally = 0; if (T.marriage) T.marriage = Math.max(0, T.marriage - 1) || undefined;
    l.op[o.id] = (l.op[o.id] + SIM.baseOp(st, l, o)) / 2; o.op[l.id] = (o.op[l.id] + SIM.baseOp(st, o, l)) / 2; l.grudge[o.id] *= .5; o.grudge[l.id] *= .6; l.intel[o.id] = .3;
  }
  log(st, 'succ', `${D.CULTURE[l.cul].n} ${C.title} ${old}이(가) ${cause} 죽었다. ${law}: 새 ${C.title}은(는) ${l.nm}.${note}`, { lords: [l.id], big: 1 });
};

// 해가 바뀔 때
SIM.newYear = st => {
  for (const l of st.lords) if (l.alive) {
    const C = D.CULTURE[l.cul], own = SIM.own(st, l), seat = st.prov[l.seat];
    l.age++; if (l.regent > 0) { l.regent--; if (!l.regent) { l.legit += 10; log(st, 'succ', `${nm(l)}이(가) 어른이 되어 직접 다스리기 시작했다.`, { lords: [l.id] }); } }
    if (l.heir) l.heir.age++; else if ((C.succ == 'primo' || C.succ == 'partition') && l.age >= 18 && l.age < 58 && rnd(st) < (l.spouse != null ? .22 : .1)) l.heir = { age: 0, v: SIM.virt(st, l.v) };
    // 이븐 할둔의 결속력: 거친 살림과 승리가 올리고, 넉넉함과 오랜 평화가 내린다
    const rich = clamp(l.tre / 3000, 0, 1), tgt = C.vig - rich * 15 - (l.gen - 1) * (C.nomad ? 1 : 3);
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
    if (a.excom && D.CULTURE[b.cul].faith == 'church') tg -= 0; if (b.excom && D.CULTURE[a.cul].faith == 'church') tg -= 15;
    a.op[b.id] = clamp(a.op[b.id] + (tg - a.op[b.id]) * .1, -100, 100);
    a.intel[b.id] = clamp(a.intel[b.id] + ((T.pact || a.liege == b.id || b.liege == a.id ? .55 : .3) - a.intel[b.id]) * .05, 0, 1);
    if (a.bias && a.bias[b.id]) a.bias[b.id] *= .9;
  }
  for (const k in st.tr) { const T = st.tr[k], tb = T.tribute; if (tb) { const f = st.lords[tb.from], to = st.lords[tb.to];
    if (!f.alive || !to.alive || st.t > tb.until || SIM.sameRealm(st, f, to)) { delete T.tribute; continue; }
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
      log(st, 'revolt', `${p.n} 농민들이 쇠스랑을 들고 일어났다. ${nm(l)}은(는) 부역과 세금을 줄여 주기로 했다.`, { prov: p.id, lords: [l.id], big: 1 });
      if (p.bu > 110 && !p.charter && l.seat != p.id && rnd(st) < .6) { const old = l, town = SIM.addLord(st, 'town', p.id, { maa: Math.round(p.bu * .1), tre: 80, legit: 60 }); p.charter = true; p.fort = Math.max(p.fort, 1); SIM.grudge(st, old, town.id, 25); log(st, 'charter', `${p.n}의 장사꾼들이 스스로 다스리겠다고 선언했다. 새 자유 도시가 생겼다.`, { prov: p.id, big: 1 }); }
    } else { p.pe *= .95; p.unrest -= 28; p.dev = Math.min(.8, p.dev + .1); l.legit = clamp(l.legit - 3, 0, 100); log(st, 'revolt', `${p.n}의 봉기를 ${nm(l)}의 병사들이 짓밟았다.`, { prov: p.id, lords: [l.id] }); }
  }
  st.wars = st.wars.filter(w => !w.over || st.t - w.end < 2);
};

SIM.rebel = (st, v, lg, friends) => {
  v.exLiege = lg.id; v.liege = null; for (const f of friends) { f.exLiege = lg.id; f.liege = null; }
  log(st, 'rebel', `${nm(v)}이(가) 주군 ${nm(lg)}에게 한 맹세를 거두었다${friends.length ? ` (${friends.map(f => f.nm).join(', ')}도 함께)` : ''}.`, { lords: [v.id, lg.id], big: 1 });
  const w = SIM.declare(st, lg, v, 'rebel', v.seat, '맹세를 깬 봉신'); if (w) for (const f of friends) { w.dl.push(f.id); }
};
}
