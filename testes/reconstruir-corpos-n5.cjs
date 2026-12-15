'use strict';
const A=require('../js/xodo-body-assembly.js'),M=require('../js/xodo-body-n4.js');
const raw=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify(raw.map(b=>A.repair(b,M.piece))));
