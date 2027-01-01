// 명령줄에서 돌려 보기:  node sim/run.js [씨앗] [햇수] [all] [seven]
//   node sim/run.js 7 100 seven  GPT v0.3.0과 같은 일곱 마을 세계
//   node sim/run.js 7 100        씨앗 7번 세계를 100년, 큰 사건만 출력
//   node sim/run.js 7 30 all     모든 사건 출력
const vm = require('vm'), fs = require('fs'), path = require('path');
for (const f of ['data', 'core', 'economy', 'politics', 'war', 'ai', 'view']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8'), { filename: f + '.js' });
const seed = +process.argv[2] || 7, years = +process.argv[3] || 100, all = process.argv.includes('all'), world = process.argv.includes('seven') ? 'seven' : 'feudal';
const st = SIM.create(seed, world); let n = 0;
for (let i = 0; i < years * 12; i++) { SIM.step(st); for (; n < st.log.length; n++) { const e = st.log[n]; if (all || e.big) console.log(`${e.y}년 ${e.m + 1}월 [${e.kind}] ${e.text}`); } if (st.log.length > 700) { st.log.length = 0; n = 0; } }
console.log(`\n── ${st.year}년의 세계 (씨앗 ${seed}) ──  인구 ${Math.round(st.prov.reduce((a, p) => a + SIM.pop(p), 0))}명`);
for (const l of st.lords.filter(l => l.alive && l.liege == null)) console.log(`${SIM.nm(l)} (${l.gen}대째): 땅 ${SIM.realmProv(st, l).map(p => p.n).join(', ')} / 봉신 ${SIM.vassals(st, l).map(v => v.nm).join(', ') || '없음'} / 은 ${Math.round(l.tre)} / 기사 ${l.kn} 무장병 ${l.maa} 기마궁수 ${l.ha}`);
console.log('사건 수:', JSON.stringify(st.stat));
