// 살림: 날씨, 농사, 가축, 인구, 민심, 재화, 교역, 영주의 수입과 지출
{
const D = SIM.D, { rnd, clamp, log, pop } = SIM;

SIM.WX = { good: { n: '풍년', y: 1.22 }, normal: { n: '평년', y: 1 }, dry: { n: '가뭄', y: .68 }, wet: { n: '긴 장마', y: .62 }, cold: { n: '혹독한 겨울', y: .86 } };
SIM.rollWeather = st => {
  const r = rnd(st), type = r < .2 ? 'good' : r < .68 ? 'normal' : r < .79 ? 'dry' : r < .91 ? 'wet' : 'cold', r2 = rnd(st);
  st.wx = { type, mast: r2 < .22 ? 1.6 : r2 < .45 ? .5 : 1 };     // mast: 도토리가 많이 열리는 해와 안 열리는 해
  for (const p of st.prov) {
    let f = SIM.WX[type].y + (rnd(st) - .5) * .2;
    if (type == 'wet' && (p.ter == 'river' || p.ter == 'marsh')) f *= .85;          // 강가는 넘친다
    if (type == 'dry' && (p.ter == 'river' || p.ter == 'marsh')) f *= 1.3;           // 물가는 가뭄을 덜 탄다
    if (type == 'dry' && p.ter == 'steppe') f *= .8;
    p.wxf = f;
  }
  if (type != 'normal') log(st, 'weather', `올해는 ${SIM.WX[type].n}이다.`, { big: type == 'wet' || type == 'dry' });
};

// 백성이 지는 짐: 부역, 세금, 방앗간 삯, 재판, 소집
SIM.burden = (st, p) => { const l = st.lords[p.owner]; return l.pol.lab * 8 + l.pol.tax * 130 + (p.bld.mill ? l.pol.mill * 4 : 0) + l.pol.just * 4 + (p.levyOut / (p.pe + 1)) * 80 + (l.pol.seize ? 6 : 0); };

SIM.ecoProv = (st, p) => {
  const T = D.TERRAIN[p.ter], l = st.lords[p.owner], C = D.CULTURE[l.cul], m = st.m, tech = l.tech;
  const P0 = pop(p), workers = Math.max(0, p.pe - p.levyOut), winter = m == 11 || m < 2;
  const rot = tech.threeField ? 2 / 3 : 1 / 2, per = tech.horseCollar ? 3.4 : 4, seedPer = SIM.seedPer(T);

  // 1. 밭: 4월에 뿌리고 8월에 거둔다. 일손이 군대에 가 있으면 그만큼 못 뿌리고 못 거둔다
  if (m == 3) {
    const area = Math.min(p.cleared * rot, workers / (per * .62)), need = area * seedPer;
    if (p.seedStock < need) { const q = Math.min(need - p.seedStock, p.food * .3); p.food -= q; p.seedStock += q; }       // 씨앗이 모자라면 먹을 것을 덜어 뿌린다
    if (p.seedStock < need && p.store > 0) { const q = Math.min(need - p.seedStock, p.store * .6); p.store -= q; p.seedStock += q; }   // 그래도 모자라면 영주 곳간에서 꾼다
    p.sown = need > 0 ? area * Math.min(1, p.seedStock / need) : 0;
    p.seedStock = Math.max(0, p.seedStock - p.sown * seedPer);
  }
  if (m == 7) {
    const lab = Math.min(1, workers / (p.sown * per * .8 + 1));
    const gross = p.sown * lab * SIM.YIELD * T.fert * p.fertMod * p.wxf * (1 - p.dev) * (.9 + .1 * p.sat.iron) * (tech.heavyPlough && (p.ter == 'plain' || p.ter == 'river') ? 1.1 : 1) * (p.bld.mill ? 1.04 : 1);
    const seed = Math.min(gross * .32, Math.max(0, p.cleared * rot * seedPer * 1.1 - p.seedStock)); p.seedStock += seed;   // 씨앗부터 떼어 둔다
    const net = gross - seed, tithe = net * .1, lord = net * (l.pol.lab * .06 + (p.bld.mill ? l.pol.mill * .03 : 0));
    p.store += lord + (l.pol.seize ? tithe : 0); p.food += net - lord - (l.pol.seize ? tithe : 0);
    p.harv = (net - lord + SIM.side(st, p) * 12) / (P0 * 12 + 1); p.sown = 0;
    if ((st.ext ? p.hunger > 0 : p.harv < .75) && P0 > 150) log(st, 'famine', `${p.n}의 밭이 거의 비었다. 겨울을 넘기기 어렵다.`, { prov: p.id });
  }

  // 2. 가축, 물고기, 숲에서 얻는 것
  p.food += SIM.side(st, p) * (winter ? .8 : 1.1) * Math.min(1, workers / (p.pe * .6 + 1));
  if (m == 10) { const kill = p.pigs * .6; p.food += kill * 8 * Math.sqrt(st.wx.mast) * (.5 + .5 * p.sat.salt); p.pigs -= kill; }   // 11월: 도토리 먹인 돼지를 잡아 소금에 절인다
  p.pigs += (p.wood * 3 * (C.nomad ? 0 : 1) - p.pigs) * .12;
  p.sheep += (Math.max(0, p.past - p.horses * 2) - p.sheep) * .03;
  p.horses += ((C.nomad ? p.past * .22 : p.past * .12) - p.horses) * .015;
  if (m == 0 && st.wx.type == 'cold') { p.sheep *= C.nomad ? .65 : .8; p.horses *= C.nomad ? .8 : .92; }
  p.wood = Math.max(0, p.wood + (p.woodMax - p.wood) * .01 - P0 * .00025);

  // 3. 먹는다. 모자라면 씨앗까지 먹고, 그러면 다음 해 밭이 준다
  let eat = Math.min(p.food, P0); p.food -= eat; let short = P0 - eat;
  if (short > 0 && p.store > 0 && l.v.in >= 5 && !p.siege) { const s = Math.min(short, p.store * .5); p.store -= s; short -= s; l.legit = Math.min(100, l.legit + .2); }   // 어진 영주는 곳간을 연다
  if (short > 0 && p.seedStock > 0) { const s = Math.min(short, p.seedStock * .12); p.seedStock -= s; short -= s; }
  const sh = short / (P0 + 1); p.hunger = p.hunger * .5 + sh * .5;
  p.food *= p.bld.granary ? .996 : .99;
  if (p.food > P0 * 24) p.food -= (p.food - P0 * 24) * .05;                          // 두 해 치가 넘는 곡식은 썩고 쥐가 먹는다
  const cap = 500 + 1500 * p.bld.granary + 400 * p.fort;
  const keep = Math.min(cap, (l.seat == p.id ? (l.kn * 3 + l.maa + l.merc + l.ha * .5) * (10 + l.v.ji) : 40) + p.fort * 120);
  if (p.store > keep && !p.siege) { const q = (p.store - keep) * (p.store > cap ? 1 : .3); p.store -= q; p.food += q; l.tre += q * p.price.grain * .12; }   // 남는 곡식은 장에 내다 판다
  if (l.seat != p.id && p.store > 120 && !p.siege) { const mv = (p.store - 120) * .5, seat = st.prov[l.seat]; if (seat && seat.owner == l.id) { p.store -= mv; seat.store += mv * .95; } }

  // 4. 사람: 땅이 남고 배가 부르면 늘고, 굶주림과 추위와 역병에 준다
  const full = p.pe / (p.cleared * per + (C.nomad ? p.past * .35 : 0) + 1);
  let g = (.02 / 12) * clamp((1.35 - full) * 2, 0, 1) * clamp((p.harv - 1) * 4, 0, 1) * (p.hunger < .03 ? 1 : 0) - sh * .05 - (winter && p.wood < P0 * .015 ? .003 : 0) - (winter && st.wx.type == 'cold' ? .003 : 0);
  if (p.plague > 0) { g -= .03 * (1 - .33 * p.sat.herb); p.plague--; if (!p.plague) { p.immune = 360; log(st, 'plague', `${p.n}에서 역병이 물러갔다.`, { prov: p.id }); } } else if (p.immune > 0) p.immune--;
  p.pe = Math.max(20, p.pe * (1 + g)); p.bu = Math.max(0, p.bu * (1 + g * .8)); p.cl = Math.max(0, p.cl * (1 + g * .6));
  const toTown = clamp((25 * p.bld.market ** 2 + Math.min(40 * p.bld.market + 8, p.tradeVol * .15) + (p.charter ? 40 : 0) + 4 - p.bu) * .01, -p.bu * .02, p.harv > 1 ? p.pe * .002 : 0);   // 장터가 있어야 장사꾼이 모인다 p.bu += toTown; p.pe -= toTown;
  const toCl = (P0 * (.006 + .012 * p.bld.shrine) - p.cl) * .02; p.cl += toCl; p.pe -= toCl;

  // 5. 민심: 짐과 굶주림과 폐허가 불만을 올리고, 정통성과 사당과 잔치가 내린다
  const target = SIM.burden(st, p) * .9 + p.hunger * 130 + p.dev * 40 + (p.plague ? 10 : 0) + (p.occ != null ? 20 : 0) - (l.legit - 50) * .3 - p.bld.shrine * 4 - (p.feast > 0 ? 8 : 0) - l.v.eom - (p.charter ? 5 : 0) + (l.excom ? 10 : 0) - 3 * p.sat.herb;
  p.unrest = clamp(p.unrest + (target - p.unrest) * .15, 0, 100); if (p.feast > 0) p.feast--;
  p.dev *= .97;

  SIM.ecoGoods(st, p);

  // 6. 영주의 은화 수입: 인두세, 장터세, 벌금
  const fx = (1 - p.dev) * (p.occ != null ? .3 : 1);
  p.inc = (l.pol.tax * p.pe * (.7 + .03 * l.v.eom) + p.bu * .4 * (1 + .3 * p.bld.market) + p.tradeVol * .04 + p.pe * .02 * l.pol.just + (C.nomad ? p.sheep * .02 : 0)) * fx;
};

SIM.YIELD = 150;
SIM.seedPer = T => 36 * (.5 + .5 * T.fert);
// 밭 말고 다달이 들어오는 먹을거리: 양젖과 치즈, 말젖, 물고기, 숲의 열매와 사냥
SIM.side = (st, p) => { const T = D.TERRAIN[p.ter], nomad = D.CULTURE[st.lords[p.owner].cul].nomad; return p.sheep * .3 + (nomad ? p.horses * .25 : 0) + T.fish * Math.min(p.pe, 120 + p.cleared) * .22 + p.wood * .15; };
// 재화 만들기, 쓰기, 값 매기기. 모자라면 다른 살림에 탈이 난다
SIM.ecoGoods = (st, p, init) => {
  const l = st.lords[p.owner], C = D.CULTURE[l.cul], m = st.m, P = pop(p), w = Math.max(0, p.pe - p.levyOut), seat = l.seat == p.id, s = p.stock;
  const need = { salt: P * .004 + (m == 10 ? p.pigs * .03 : 0), wool: P * .003, iron: P * .002 + (seat ? (l.kn + l.maa) * .01 : 0), timber: P * .002,
    wine: (p.bu + p.cl) * .02 + (seat ? l.kn * .05 + 1 : 0), furs: p.bu * .003 + (seat ? l.kn * .01 + .2 : 0), spice: p.bu * .0015 + (seat ? .15 : 0), horse: seat ? l.kn * .008 : 0, herb: P * .002, stone: P * .001 + p.fort * .15 };
  if (init) { for (const g in need) s[g] = need[g] * 4; p.need = need; return; }
  if (p.res.salt) s.salt += w * .06 * (m > 3 && m < 9 ? 1.4 : .6);
  if (m == 5) s.wool += p.sheep * .12;                                           // 6월 털 깎기
  if (p.res.iron) { const a = w * .05 * (p.wood > 5 ? 1 : .3); s.iron += a; p.wood = Math.max(0, p.wood - a * .03); }   // 쇠를 녹이려면 숯이 든다
  if (p.wood > 12) { const a = Math.min(p.wood * .012, w * .004); s.timber += a; p.wood -= a * .25; }
  if (p.res.vine && m == 8) s.wine += p.pe * .5;                                        // 9월 포도 따기
  if ((p.ter == 'forest' || p.ter == 'mountain') && (m == 11 || m < 2)) s.furs += p.wood * .04;
  if (p.res.herb && m > 3 && m < 9) s.herb += w * .03;                                   // 여름에 캐서 말린다
  if (p.res.stone) s.stone += w * .04;
  if (p.res.spice) s.spice += 4;                                                        // 먼 나라에서 배로 들어온다
  const hcap = C.nomad ? p.past * .22 : p.past * .12; if (p.horses > hcap * .8 && p.horses > 12) { const a = p.horses * .012; s.horse += a; p.horses -= a; }
  for (const g in need) { const use = Math.min(s[g], need[g]); s[g] -= use; p.sat[g] = p.sat[g] * .8 + .2 * (need[g] > 0 ? use / need[g] : 1); s[g] *= .99;
    p.price[g] = D.GOODS[g].base * clamp((need[g] * 4 + .3) / (s[g] + .3), .25, 5); }
  const toHarvest = ((7 - m + 12) % 12) || 12;
  p.price.grain = clamp((toHarvest + 1.5) / (p.food / (P + 1) + .5), .3, 6); p.need = need;
};

// 교역: 값이 싼 곳에서 비싼 곳으로, 길이 감당하는 만큼 흐른다. 통행세, 전쟁, 도적이 길을 막는다
SIM.trade = st => {
  const m = st.m, winter = m == 11 || m < 2;
  for (const p of st.prov) p.tradeVol *= .6;
  for (const e of st.edges) {
    e.flow *= .5; const R = D.ROUTE[e.type], A = st.prov[e.a], B = st.prov[e.b], la = st.lords[A.owner], lb = st.lords[B.owner];
    if (winter && R.winterClosed) continue;
    if (la.id != lb.id && (SIM.hostile(st, la.id, lb.id) || SIM.tr(st, la.id, lb.id).embargo)) continue;
    const cap = R.cap * (winter && R.winterCap ? R.winterCap : 1) * ((m == 4 || m == 9) && (A.bld.market >= 2 || B.bld.market >= 2) ? 2.2 : 1);   // 5월과 10월의 큰 장
    const risk = (A.unrest + B.unrest) / 100 * .12 + (A.dev + B.dev) * .2 + (A.siege || B.siege ? .4 : 0);
    const same = la.id == lb.id, cost = .1 / R.cap + (same ? la.pol.toll * .3 : la.pol.toll + lb.pol.toll) + risk - (!same && SIM.tr(st, la.id, lb.id).pact ? .06 : 0);
    for (const g in D.GOODS) {
      let f = A, t = B; if (A.price[g] > B.price[g]) { f = B; t = A; }
      const gap = t.price[g] / f.price[g] - 1 - cost; if (gap <= 0) continue;
      const grain = g == 'grain', avail = grain ? Math.max(0, f.food - pop(f) * 4) : f.stock[g];
      const q = Math.min(avail * .3, cap * D.GOODS[g].k * gap); if (q <= 0) continue;
      if (grain) { f.food -= q; t.food += q; } else { f.stock[g] -= q; t.stock[g] += q; }
      const val = q * f.price[g] * (grain ? .15 : 1) * (1 + gap / 2), lf = st.lords[f.owner], lt = st.lords[t.owner];
      f.tradeVol += val; t.tradeVol += val; e.flow += val;
      lf.tre += val * (lf.pol.toll + .06 * D.CULTURE[lf.cul].trade); lt.tre += val * lt.pol.toll;
      if (lf.id != lt.id) { lf.op[lt.id] = Math.min(100, lf.op[lt.id] + val * .004); lt.op[lf.id] = Math.min(100, lt.op[lf.id] + val * .004); }
    }
    // 역병은 짐과 함께 길을 따라 번진다
    if (e.flow > 1) for (const [x, y] of [[A, B], [B, A]]) if (x.plague > 0 && !y.plague && !y.immune && rnd(st) < .12) { y.plague = 5 + Math.floor(rnd(st) * 4); log(st, 'plague', `역병이 ${x.n}에서 ${y.n}(으)로 번졌다.`, { prov: y.id, big: 1 }); }
  }
};

// 영주의 가계부: 수입, 군대 유지비, 빚
SIM.finance = (st, l) => {
  const own = SIM.own(st, l), seat = st.prov[l.seat], a = l.army || { kn: 0, maa: 0, merc: 0, ha: 0, lev: 0 };
  let inc = 0; for (const p of own) inc += p.inc; l.inc = inc;
  if (l.liege != null) { const due = inc * .08; inc -= due; st.lords[l.liege].tre += due; }       // 봉신이 주군에게 바치는 몫
  const kn = l.kn + a.kn, maa = l.maa + a.maa, merc = l.merc + a.merc, ha = l.ha + a.ha;
  l.upk = kn * 1.6 + maa * .8 + merc * 3 + ha * .1 + (a.lev && a.months > 2 ? a.lev * .3 : 0);   // 40일이 지나면 민병에게도 삯을 줘야 한다
  l.tre += inc - l.upk; if (l.tre > 600) { const lux = (l.tre - 600) * .012; l.tre -= lux; l.pres = clamp(l.pres + lux * .004, 0, 100); }   // 넘치는 은은 잔치와 비단과 향신료로 나간다
  if (seat && seat.owner == l.id) { const eatN = l.kn * 3 + l.maa + l.merc + l.ha * .5; if (seat.store >= eatN) seat.store -= eatN; else { const lack = eatN - seat.store; seat.store = 0; const take = Math.min(seat.food * .1, lack); seat.food -= take; seat.unrest = Math.min(100, seat.unrest + 2); if (take < lack * .7) l.loy -= 2; } }
  if (l.debt > 0) { l.debt *= 1.015; if (l.tre > 150) { const pay = Math.min(l.debt, l.tre - 150); l.debt -= pay; l.tre -= pay; } }
  if (l.tre < 0) {
    if (l.debt < inc * 30 + 100) { l.debt += -l.tre; l.tre = 0; }                                  // 상인에게 빌린다
    else {                                                                                         // 더는 못 빌린다: 삯을 못 받은 군대가 떠난다
      l.tre = 0; l.loy = Math.max(0, l.loy - 4);
      if (l.merc > 0) { const go = Math.ceil(l.merc * .5); l.merc -= go; if (seat) seat.dev = Math.min(.8, seat.dev + .06); log(st, 'desert', `삯을 못 받은 용병들이 ${SIM.nm(l)}의 땅을 털고 떠났다.`, { lords: [l.id] }); }
      l.maa = Math.floor(l.maa * .96); l.kn = Math.floor(l.kn * .98);
    }
  }
  l.loy = clamp(l.loy + (58 + l.v.sin * 1.5 + l.v.in - l.loy) * .03, 0, 100);
};
}
