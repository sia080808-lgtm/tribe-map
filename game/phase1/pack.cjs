// The comparison build remains in ../. This entry builds the independent phase-one app.
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.resolve(__dirname, f), 'utf8');
const engine = ['data','core','economy','politics','war','ai','view'];
const sources = [
  ...engine.map(name => '../../sim/' + name + '.js'),
  'js/marches.js','js/estates.js','js/forts.js','js/land-use.js','js/slopes.js','js/masonry.js','js/clearance.js','js/recovery.js','js/campaign.js','js/siege.js','js/medicine.js','js/aid-crew.js','js/lines.js','js/inn.js','js/ale-evening.js','js/commons.js','js/cordon.js','js/evacuation.js','js/inner.js','js/embassy.js','js/intervention.js','js/restoration.js','js/husbandry.js','js/life.js','js/towns.js','js/dwellings.js','js/realm.js','js/celebrations.js','js/honours.js','js/culture.js','js/events.js','js/diplomacy.js','js/council.js','js/intrigue.js','js/gaol.js','js/theft.js','js/watch.js','js/families.js','js/incursions.js','js/shifts.js','js/relief.js',
  'js/region.js','js/house-art.js','js/settlement-art.js','js/justice-art.js','js/terraces.js','js/fort-art.js','js/mason-art.js','js/scenes.js','js/ruler.js','js/scene-actors.js','js/ink-scenes.js','js/raid-art.js','js/director.js','js/livery.js','js/atlas.js','js/art.js','js/streets.js','js/brush.js','js/motion.js','js/combat.js','js/field-art.js','js/medical-art.js','js/vigil.js','js/flight-art.js','js/inner-art.js','js/frontier-art.js','js/intervention-art.js','js/margins.js','js/ramparts.js','js/lanterns.js','js/land.js','js/chancery.js','../js/icons.js','js/interiors.js','js/domestic.js','js/chapel.js','js/workrooms.js','js/crafts.js','js/shelters.js','js/register.js','js/work-art.js','js/inn-art.js','js/culture-art.js','js/commons-art.js','js/inspect.js','js/ui.js'
];
if (require.main === module) {
  const page = read('../page.tpl')
    .replace('일곱 부족','웨일스 변경')
    .replace('CREST', () => read('../crest.txt').replace('일곱 부족','웨일스 변경').replace('<small>TRIBE MAP</small>','<span class="regionName"></span>'))
    .replace('CODE', () => sources.map(read).join('\n;\n'))
    .replace('</style>', () => read('screen.css') + '</style>');
  // Check the full game, including the simulation, Korean names and canvas labels.
  const glyphs=[...new Set(Array.from(page.normalize('NFC')).filter(ch=>ch.codePointAt(0)>=32))].sort().join('');
  if(process.argv.includes('--glyphs')){process.stdout.write(glyphs);process.exit(0)}
  const covered=new Set(read('fonts/glyphs.txt'));
  const missing=Array.from(glyphs).filter(ch=>!covered.has(ch));
  if(missing.length)throw Error('Missing Book glyphs '+missing.join('')+'. Run python3 fonts/prepare.py');
  const face=(name,weight)=>{
    const data=fs.readFileSync(path.join(__dirname,'fonts',name+'.woff')).toString('base64');
    return '@font-face{font-family:Book;font-weight:'+weight+';src:url(data:font/woff;base64,'+data+') format("woff")}';
  };
  const html=page.replace('@font-face{font-family:Book;src:url(data:font/woff;base64,FONTDATA)}',
    ()=>face('regular',400)+'\n'+face('bold',700));
  if(!html.includes('data:font/woff;base64,')||html.includes('FONTDATA'))throw Error('Font template changed');
  if (process.argv.includes('--check')) {
    require('node:assert/strict').equal(html === read('index.html'), true, 'Rebuild with node pack.cjs');
    console.log('OK: integrated index.html');
  } else fs.writeFileSync(path.join(__dirname,'index.html'), html);
}
module.exports = { sources, read };
