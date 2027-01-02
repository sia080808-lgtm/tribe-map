const {sources,read}=require('../pack.cjs');
new Function('assert',sources.slice(0,sources.indexOf('js/region.js')).map(read).join('\n;\n')+'\n;'+read('tests/tradition-fixture.js'))(require('node:assert/strict'))
