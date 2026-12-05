// Translations: the lookup rules in js/i18n.js, and that every language file covers every piece of text.
'use strict';
const test=require('node:test'), assert=require('node:assert');
const fs=require('fs'), path=require('path'), vm=require('vm');
const ROOT=path.join(__dirname,'..');

function loadI18n(){
  const ctx=vm.createContext({console});
  vm.runInContext(fs.readFileSync(path.join(ROOT,'js/i18n.js'),'utf8'),ctx);
  return {ctx,api:vm.runInContext('({i18nNormalize,i18nNumber,i18nSentences,i18nFill,tr,I18N,I18N_ADD,LANGS})',ctx)};
}
const readLang=file=>{ let d=null; new Function('I18N_ADD',fs.readFileSync(file,'utf8'))((c,x)=>{ d=x; }); return d; };
const {api:I}=loadI18n();
const KEYS=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/i18n/keys.json'),'utf8')).map(e=>e.key);
const ph=s=>(s.match(/\{n?\d+\}/g)||[]).sort().join(' ');

test('numbers and names become placeholders', ()=>{
  assert.deepEqual(JSON.parse(JSON.stringify(I.i18nNormalize('Riley found 12 ice cores and 1,500 kg of water.',['Riley']))),
    {key:'{n0} found {0} ice cores and {1} kg of water.',nums:['12','1,500'],names:['Riley']});
  // a name inside another word is left alone, and a name with a digit-free private marker is not renumbered
  assert.equal(I.i18nNormalize('Samantha met Sam on day 3',['Sam']).key,'Samantha met {n0} on day {0}');
  assert.equal(I.i18nNormalize('+$40M BUDGET',[]).key,'+${0}M BUDGET');
  // names are numbered by position, whatever their length
  const two=I.i18nNormalize('Sam and Riley were sent home.',['Riley','Sam']);
  assert.equal(two.key,'{n0} and {n1} were sent home.'); assert.deepEqual([...two.names],['Sam','Riley']);
});

test('text is split into sentences, keeping the spaces between them', ()=>{
  assert.deepEqual([...I.i18nSentences('Good job. The base is safe! Next: “Ice.” Done')],['Good job.',' ','The base is safe!',' ','Next: “Ice.”',' ','Done']);
  assert.deepEqual([...I.i18nSentences('Costs $1.5M per kg. 3 left.')],['Costs $1.5M per kg.',' ','3 left.']);
});

test('numbers follow the language', ()=>{
  assert.equal(I.i18nNumber('1,500','de'),(1500).toLocaleString('de'));
  assert.equal(I.i18nNumber('2.5','fr'),(2.5).toLocaleString('fr'));
  assert.equal(I.i18nNumber('2.5','en'),'2.5');
  assert.equal(I.i18nNumber('1969','de'),'1969');   // years and plain numbers stay as they are
});

test('tr() translates sentence by sentence and falls back to English', ()=>{
  const {api:J}=loadI18n();
  J.I18N_ADD('xx',{'{n0} found {0} ice cores.':'{n0} a trouvé {0} carottes.','SUPPLIES':'RÉSERVES','Next phase':'Phase suivante'});
  J.I18N.lang='xx'; J.I18N.namesFn=()=>['Riley'];
  assert.equal(J.tr('Riley found 3 ice cores.  Unknown sentence.'),'Riley a trouvé 3 carottes.  Unknown sentence.');
  assert.ok(J.I18N.misses.has('Unknown sentence.'));
  assert.equal(J.tr('NEXT PHASE'),'PHASE SUIVANTE');   // an upper-case label can use the sentence-case entry
  assert.equal(J.tr('42'),'42');
});

for(const code of Object.keys(I.LANGS).filter(c=>c!=='en')){
  test('language file '+code+' translates every key, keeping placeholders', ()=>{
    const file=path.join(ROOT,'js/lang',code+'.js');
    assert.ok(fs.existsSync(file),'missing js/lang/'+code+'.js');
    const d=readLang(file), bad=[];
    for(const k of KEYS){ const t=d[k];
      if(typeof t!=='string'||!t.trim()) bad.push('missing: '+k);
      else if(ph(t)!==ph(k)) bad.push('placeholders differ: '+k+' -> '+t);
      else if(k===k.toUpperCase()&&/[A-Z]{2}/.test(k)&&t!==t.toUpperCase()) bad.push('not upper case: '+k+' -> '+t);
    }
    assert.deepEqual(bad.slice(0,20),[],bad.length+' problems (run node tools/i18n-keys.js --missing '+code+')');
    // roles use the standard (masculine) form, never inclusive spellings like médico/a, ingénieur·e or Ingenieur:in
    const incl=Object.values(d).filter(t=>/\p{L}\/(a|as|A|AS)\b|·|\p{L}:(in|innen|r|IN|INNEN|R)\b|Ärztin\/Arzt|Ärztin oder/u.test(t));
    assert.deepEqual(incl.slice(0,10),[],'inclusive forms (see tools/i18n/glossary.md)');
  });
}
