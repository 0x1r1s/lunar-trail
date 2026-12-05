#!/usr/bin/env node
// Writes a language file from translation JSON files, in the order of tools/i18n/keys.json.
//   node tools/i18n-build.js es tools/i18n/work/es-*.json
// Existing entries in js/lang/es.js are kept unless a JSON file gives a new text for them, so this also adds new keys.
'use strict';
const fs=require('fs'), path=require('path');
const ROOT=path.join(__dirname,'..');
const [code,...files]=process.argv.slice(2);
if(!code||!/^[a-z]{2}$/.test(code)){ console.error('usage: node tools/i18n-build.js <code> <translations.json>...'); process.exit(1); }
const out=path.join(ROOT,'js/lang',code+'.js');
const dict=fs.existsSync(out)? readLang(out) : {};
for(const f of files) Object.assign(dict,JSON.parse(fs.readFileSync(f,'utf8')));
const order=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/i18n/keys.json'),'utf8')).map(e=>e.key);
const keys=order.filter(k=>k in dict).concat(Object.keys(dict).filter(k=>!order.includes(k)).sort());
const body=keys.map(k=>JSON.stringify(k)+':'+JSON.stringify(dict[k])).join(',\n');
fs.writeFileSync(out,'// Lunar Trail: '+code+' translations. One line per piece of English text; see tools/i18n/glossary.md.\n'+
  "I18N_ADD('"+code+"',{\n"+body+'\n});\n');
console.log('wrote '+path.relative(ROOT,out)+': '+keys.length+' entries');

function readLang(file){ let d=null; new Function('I18N_ADD',fs.readFileSync(file,'utf8'))((c,x)=>{ d=x; }); return d||{}; }
module.exports={readLang};
