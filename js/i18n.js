// Lunar Trail: translations.
// The game is written in English. This file translates text as it reaches the page, so content and rules never need
// to know about languages. Each language file (js/lang/xx.js) is a dictionary from English to that language.
//
// How a piece of text is looked up:
//  1. It is split into sentences, and each sentence is looked up on its own. Text built from several parts still matches.
//  2. Numbers become {0}, {1}... and crew names become {n0}, {n1}... so "+12 SUPPLIES" matches the key "+{0} SUPPLIES".
//  3. Anything without a translation stays in English (and is reported by I18N.misses, which the tests check).
// Mark an element translate="no" to keep its text as it is (player names, scores, the language menu).
'use strict';

const LANGS={en:'English',es:'Español',fr:'Français',de:'Deutsch'};
const I18N={lang:'en',dicts:{en:{}},lower:{},misses:new Set(),collect:null,namesFn:null,onChange:[]};
function I18N_ADD(code,dict){ I18N.dicts[code]=dict; const low={}; for(const k in dict) low[k.toLowerCase()]=dict[k]; I18N.lower[code]=low; }

const I18N_NUM=/\d+(?:[.,]\d+)*/g;
const I18N_SPLIT=/(?<=[.!?…][”’")]*)(\s+)(?=[A-Z0-9“"(¡¿‘'À-Ý])/;
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

// "Riley found 12 ice cores" -> {key:"{n0} found {0} ice cores", nums:["12"], names:["Riley"]}
function i18nNormalize(s,names){
  const found=[]; let k=s;
  const list=(names||[]).filter(n=>n&&/[A-Za-z]/.test(n)).sort((a,b)=>b.length-a.length);
  for(const n of list){ const re=new RegExp('(^|[^A-Za-z])'+reEsc(n)+'(?![A-Za-z])','g'); if(re.test(k)){ const i=found.length; found.push(n); k=k.replace(re,(m,p)=>p+String.fromCharCode(0xE000+i)); } }
  const nums=[]; k=k.replace(I18N_NUM,m=>{ nums.push(m); return '{'+(nums.length-1)+'}'; });
  // number names in the order they appear (longest names were matched first, so the markers are out of order)
  const order=[]; k=k.replace(/[\uE000-\uE0FF]/g,c=>{ const i=c.charCodeAt(0)-0xE000; let j=order.indexOf(i); if(j<0){ j=order.length; order.push(i); } return '{n'+j+'}'; });
  return {key:k,nums,names:order.map(i=>found[i])};
}
// numbers keep their value but follow the language's way of writing decimals and thousands
function i18nNumber(tok,lang){
  if(lang==='en') return tok;
  if(/^\d{1,3}(,\d{3})+$/.test(tok)) return Number(tok.replace(/,/g,'')).toLocaleString(lang);
  if(/^\d+\.\d+$/.test(tok)){ const d=tok.split('.')[1].length; return Number(tok).toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false}); }
  return tok;
}
function i18nFill(t,nums,names,lang){ return t.replace(/\{(n?)(\d+)\}/g,(m,n,i)=> n? (names[+i]!==undefined? names[+i] : m) : (nums[+i]!==undefined? i18nNumber(nums[+i],lang) : m)); }
function i18nNames(){ try{ return I18N.namesFn? I18N.namesFn() : []; }catch(e){ return []; } }
function i18nSentences(s){ return s.split(I18N_SPLIT); }   // odd entries are the whitespace between sentences

function i18nChunk(c,names){
  const m=c.match(/^(\s*)([\s\S]*?)(\s*)$/); const core=m[2];
  if(!core||!/[A-Za-z]/.test(core)) return c;
  const n=i18nNormalize(core,names);
  if(!/[A-Za-z]/.test(n.key.replace(/\{n?\d+\}/g,''))) return c;   // only names and numbers
  if(I18N.collect) I18N.collect(n.key);
  if(I18N.lang==='en') return c;
  const d=I18N.dicts[I18N.lang]||{};
  let t=d[n.key];
  if(t===undefined&&n.key===n.key.toUpperCase()){ const low=(I18N.lower[I18N.lang]||{})[n.key.toLowerCase()]; if(low!==undefined) t=low.toUpperCase(); }
  if(t===undefined){ I18N.misses.add(n.key); return c; }
  return m[1]+i18nFill(t,n.nums,n.names,I18N.lang)+m[3];
}
// translate a string of English text into the current language
function tr(s){
  if(typeof s!=='string'||!s||(I18N.lang==='en'&&!I18N.collect)) return s;
  const names=i18nNames();
  return i18nSentences(s).map((c,i)=> i%2? c : i18nChunk(c,names)).join('');
}

// ---------- the page: translate every piece of text as it appears
const I18N_ATTRS=['title','aria-label','placeholder','alt'];
const I18N_SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','SELECT','OPTION','CANVAS','svg','SVG','NOSCRIPT']);
function i18nSkip(n){ for(let e=n.nodeType===1?n:n.parentNode;e&&e.nodeType===1;e=e.parentNode){ if(I18N_SKIP.has(e.tagName)||e.getAttribute('translate')==='no') return true; } return false; }
function i18nText(n){ if(i18nSkip(n)) return; const cur=n.data; if(n.__tr!==undefined&&cur===n.__tr) return;
  n.__en=cur; const out=tr(cur); n.__tr=out; if(out!==cur) n.data=out; }
function i18nAttr(el,a){ const v=el.getAttribute(a); if(v==null||i18nSkip(el)) return; const st=el.__trA||(el.__trA={});
  if(st[a]&&st[a].out===v) return; const out=tr(v); st[a]={en:v,out}; if(out!==v) el.setAttribute(a,out); }
function i18nWalk(root){
  if(root.nodeType===3){ i18nText(root); return; }
  if(root.nodeType!==1||i18nSkip(root)) return;
  for(const a of I18N_ATTRS) if(root.hasAttribute(a)) i18nAttr(root,a);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  for(let n=w.nextNode();n;n=w.nextNode()){ if(n.nodeType===3) i18nText(n); else for(const a of I18N_ATTRS) if(n.hasAttribute(a)) i18nAttr(n,a); }
}
// the English behind a node, even after it has been translated
function i18nEnglish(el){ let s=''; const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); for(let n=w.nextNode();n;n=w.nextNode()) s+= (n.__tr!==undefined&&n.data===n.__tr)? n.__en : n.data; return s; }
// after a language change: put every piece of text back to English, then translate it again
function i18nRetranslate(){
  const w=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  for(let n=w.currentNode;n;n=w.nextNode()){
    if(n.nodeType===3){ if(n.__tr!==undefined&&n.data===n.__tr&&n.data!==n.__en) n.data=n.__en; n.__tr=undefined; }
    else if(n.__trA){ for(const a in n.__trA){ const st=n.__trA[a]; if(n.getAttribute(a)===st.out) n.setAttribute(a,st.en); } n.__trA=undefined; }
  }
  i18nWalk(document.documentElement);
}
let i18nObserver=null;
function i18nObserve(){
  if(i18nObserver||typeof MutationObserver==='undefined') return;
  i18nObserver=new MutationObserver(muts=>{ for(const m of muts){
    if(m.type==='childList') m.addedNodes.forEach(i18nWalk);
    else if(m.type==='characterData') i18nText(m.target);
    else if(m.type==='attributes') i18nAttr(m.target,m.attributeName); } });
  i18nObserver.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTRS});
}

// ---------- choosing and loading a language
const LANG_KEY='lunar-trail-lang';
function langSaved(){ try{ const s=localStorage.getItem(LANG_KEY); return s&&LANGS[s]? s : ''; }catch(e){ return ''; } }
function langFromBrowser(){ const list=(typeof navigator!=='undefined'&&navigator.languages&&navigator.languages.length)? navigator.languages : [(typeof navigator!=='undefined'&&navigator.language)||'en'];
  for(const l of list){ const c=String(l).toLowerCase().split('-')[0]; if(LANGS[c]) return c; } return 'en'; }
function langLoad(code,cb){
  if(I18N.dicts[code]){ cb(true); return; }
  const s=document.createElement('script'); s.src='js/lang/'+code+'.js'; s.async=true;
  s.onload=()=>cb(!!I18N.dicts[code]); s.onerror=()=>cb(false); document.head.appendChild(s);
}
function langApply(code){ I18N.lang=code; document.documentElement.lang=code; i18nRetranslate(); for(const f of I18N.onChange) try{ f(code); }catch(e){} }
// code: a language, or '' to follow the browser
function setLang(code,done){
  try{ if(code) localStorage.setItem(LANG_KEY,code); else localStorage.removeItem(LANG_KEY); }catch(e){}
  const want=code||langFromBrowser();
  langLoad(want,ok=>{ langApply(ok? want : 'en'); if(done) done(); });
}
// start-up: pick the saved language, or the browser's; keep the page hidden until it is ready (at most 2 seconds)
function i18nStart(){
  const want=langSaved()||langFromBrowser();
  const show=()=>document.documentElement.classList.remove('i18n-wait');
  i18nObserve();
  if(want==='en'){ document.documentElement.lang='en'; show(); return; }
  const t=setTimeout(show,2000);
  langLoad(want,ok=>{ if(ok) langApply(want); clearTimeout(t); show(); });
}
