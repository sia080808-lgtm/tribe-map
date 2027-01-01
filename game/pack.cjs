const fs = require('node:fs');
const path = require('node:path');
const load = f => fs.readFileSync(path.join(__dirname, f));
const read = f => load(f).toString('utf8');
const asset = f => load('assets/' + f).toString('base64');
const image = f => 'data:image/png;base64,' + asset(f);
const images = {land: image('world.png')};
for (const team of ['white','black']) {
  for (const action of ['thrust','walk']) {
    const key = team[0] + (action === 'thrust' ? 'hit' : 'walk');
    images[key] = image(team + '_' + action + '.png');
  }
}
const code = ['life','realm','region','atlas','art','icons'].map(x => read('js/' + x + '.js'));
code.push('const pngs=' + JSON.stringify(images), read('js/ui.js'));
const html = read('page.tpl')
  .replace('FONTDATA', asset('type.woff'))
  .replace('CREST', read('crest.txt').replace('일곱 부족','여울목').replace('게임 방법','마을 살펴보기'))
  .replace('CODE', () => code.join('\n'));
const out = path.join(__dirname, 'index.html');
if (process.argv.includes('--check')) {
  require('node:assert/strict').deepEqual(Buffer.from(html), load('index.html'));
  console.log('index.html matches sources');
} else fs.writeFileSync(out, html);
