#!/usr/bin/env node
// Checks translations against the keys they translate.
//   node tools/i18n-check.js <keys.json> <translations.json>...   (translation files are JSON objects: English key -> text)
// Every key must be translated, and each translation must keep exactly the same placeholders ({0}, {n0}, ...).
'use strict';
const fs=require('fs');
const [keysFile,...outs]=process.argv.slice(2);
const keys=JSON.parse(fs.readFileSync(keysFile,'utf8')).map(e=>e.key);
const tr={}; for(const f of outs) Object.assign(tr,JSON.parse(fs.readFileSync(f,'utf8')));
const ph=s=>(s.match(/\{n?\d+\}/g)||[]).sort().join(' ');
const problems=[];
for(const k of keys){ const t=tr[k];
  if(typeof t!=='string'||!t.trim()){ problems.push('MISSING: '+k); continue; }
  if(ph(t)!==ph(k)) problems.push('PLACEHOLDERS: '+k+'  ->  '+t);
  if(k===k.toUpperCase()&&/[A-Z]{2}/.test(k)&&t!==t.toUpperCase()) problems.push('NOT UPPERCASE: '+k+'  ->  '+t);
  if((k.match(/\$\{\d+\}M/g)||[]).length!==(t.match(/\$\{\d+\}M/g)||[]).length) problems.push('MONEY FORMAT: '+k+'  ->  '+t);
}
const extra=Object.keys(tr).filter(k=>!keys.includes(k));
for(const k of extra) problems.push('UNKNOWN KEY (not in the list, check it was copied exactly): '+k);
console.log(problems.length? problems.join('\n') : 'OK');
console.log(Object.keys(tr).length+' translations, '+keys.length+' keys, '+problems.length+' problems');
process.exit(problems.length?1:0);
