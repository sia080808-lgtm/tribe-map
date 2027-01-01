// Run the exact non-visual part of the offline bundle with no browser or dependencies.
const {sources,read}=require('../pack.cjs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const code=sources.slice(0,sources.indexOf('../js/region.js')).map(read).join('\n;\n');
vm.runInNewContext(code+'\n;\n'+read('tests/scenarios.js'),{assert,console},{filename:'phase1-simulation.js'});
