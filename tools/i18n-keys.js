#!/usr/bin/env node
// Lists every piece of text the game can show, as translation keys (see js/i18n.js for how keys are made).
//
//   node tools/i18n-keys.js            content keys only (fast, no browser)
//   node tools/i18n-keys.js --browser  also plays games in a browser and records every text that appears on screen
//   node tools/i18n-keys.js --missing es   list keys that js/lang/es.js does not translate yet
//
// Writes tools/i18n/keys.json: [{key, ctx}] where ctx tells translators where the text comes from:
// kids (kids version: simple words for ages 8 to 12), tech (tech files), game (adult game text), ui (buttons and screens).
'use strict';
const fs=require('fs'), path=require('path'), vm=require('vm');
const {loadGame,ROOT}=require('./load-game');

function loadI18n(){ const ctx=vm.createContext({console}); vm.runInContext(fs.readFileSync(path.join(ROOT,'js/i18n.js'),'utf8'),ctx,{filename:'js/i18n.js'});
  return vm.runInContext('({i18nSentences,i18nNormalize,LANGS})',ctx); }
const I=loadI18n();
const NAMES=['Riley','Sam','Maya','Kenji','TST','Moon Base One'];

const keys=new Map();   // key -> Set of contexts
function addKey(k,ctx){ if(!/[A-Za-z]/.test(k.replace(/\{n?\d+\}/g,''))) return; if(!keys.has(k)) keys.set(k,new Set()); keys.get(k).add(ctx); }
// the game log and recap write a choice label or event title in sentence case: "BUILD A GREENHOUSE" -> "Build a greenhouse."
function addLabel(s,ctx){ if(typeof s!=='string'||!s) return; const l=s.charAt(0)+s.slice(1).toLowerCase(); addText(l,ctx); addText(l+'.',ctx); }
function addText(s,ctx){ if(typeof s!=='string') return; I.i18nSentences(s).forEach((c,i)=>{ if(i%2) return; const core=c.trim(); if(!core||!/[A-Za-z]/.test(core)) return; addKey(I.i18nNormalize(core,NAMES).key,ctx); }); }

// ---------- 1. content, read through real game states
function collectContent(){
  const g=loadGame();
  const S0=()=>g.getS();
  const deep=(v,ctx)=>{ if(typeof v==='string') addText(v,ctx); else if(Array.isArray(v)) v.forEach(x=>deep(x,ctx)); else if(v&&typeof v==='object') for(const x of Object.values(v)) deep(x,ctx); };
  // static tables
  for(const b of g.BACKGROUNDS){ addText(b.name,'game'); addText(b.desc,'game'); b.tags.forEach(t=>addText(t[0],'ui')); }
  for(const c of g.CREWDEF){ addText(c.title,'game'); addText(c.title.toUpperCase(),'ui'); addText(c.bonus,'game'); addText(c.def,'game');
    const t=c.title.toLowerCase(); addText(c.title+', back on Earth','ui'); addText(NAMES[0]+', '+t+', back on Earth.','ui'); addText(NAMES[0]+', '+t+'.','ui'); }
  for(const c of g.CARGO){ addText(c.name,'game'); addText(c.name.toUpperCase(),'ui'); addText(c.desc,'game'); }
  // what lowers a risk: your doctor and/or one cargo item, shown on chips and on the risk screen (see engine.js preview)
  const bys=[['YOUR DOCTOR']].concat(g.CARGO.map(c=>[c.name.toUpperCase()]),g.CARGO.map(c=>['YOUR DOCTOR',c.name.toUpperCase()]));
  for(const by of bys){ const up=by.join(' AND '), low=by.join(' and ').toLowerCase();
    for(const t of ['CUT BY '+up,'RISK REMOVED BY '+up]) addText(t,'ui');
    addText('SAFER THANKS TO '+up,'kids'); addText('NO RISK THANKS TO '+up,'kids');
    addText('30% chance of trouble, already lowered by '+low,'game'); addText('30% chance of trouble, already made safer by '+low,'kids'); }
  for(const k of [2,3,4]){ const n=NAMES.slice(0,k).join(' and '); addText(n+' were sent home along the way.','game'); }
  // schedule chips and the day tile (game.js chipsFor and dayNote), singular and plural
  for(const n of [1,2]){ const d=n===1?' DAY':' DAYS';
    for(const t of ['MISSES THE LAUNCH WINDOW BY '+n+d, n+' MORE'+d+' LATE','LEAVES '+n+d+' SPARE',n+d+' SPARE',n+' DAYS LATE']) addText(t,'ui');
    addText('TOO LATE FOR THE ROCKET HOME BY '+n+d,'kids'); }
  addText('30% RISK, DOWN FROM 45%','ui'); addText('30% CHANCE OF TROUBLE, DOWN FROM 45%','kids');   // a risk lowered by crew or cargo
  for(const k of g.CORE_ORDER){ addText(k,'ui'); addText(g.CORE[k].title,'game'); deep(g.CORE[k].fact,'game'); addText(g.NASA[k].line,'game'); }
  for(const s of Object.values(g.SITS)){ addText(s.key,'ui'); addText(s.title,'game'); addText(s.fact,'game'); }
  for(const e of Object.values(g.EVENTS)){ addText(e.title,'game'); addText(e.title.toUpperCase(),'ui'); addLabel(e.title.toUpperCase(),'game'); addText(e.fact,'game'); }
  for(const q of g.QUIZ.concat(g.GENERAL_Q)){ addText(q.q,'game'); q.a.forEach(a=>addText(a,'game')); }
  for(const t of Object.values(g.TECH)){ for(const f of ['name','real','how','rx','ready','line']) if(t[f]) addText(t[f],'tech'); addText(t.name.toUpperCase(),'ui');
    (t.uses||[]).forEach(u=>{ addText(u[0],'tech'); addText(u[1],'tech'); }); t.nums.forEach(n=>{ addText(n[0],'tech'); addText(n[1],'tech'); addText(n[2],'ui'); });
    if(t.src) addText(t.src[0],'tech'); if(t.quiz){ addText(t.quiz.q,'tech'); t.quiz.a.forEach(a=>addText(a,'tech')); } }
  for(const v of Object.values(g.KTECH)){ addText(v[0],'kids'); addText(v[0].toUpperCase(),'kids'); addText(v[1],'kids'); }
  for(const q of Object.values(g.KQUIZ).concat(g.KQUIZ_GENERAL)){ addText(q.q,'kids'); q.a.forEach(a=>addText(a,'kids')); }
  for(const [k,v] of Object.entries(g.KUI)){ if(k==='chips') v.forEach(p=>addText(p[1],'kids')); else deep(v,'kids'); }
  for(const e of Object.values(g.KE)){ for(const f of ['title','fact']) if(typeof e[f]==='string') addText(e[f],'kids'); if(typeof e.title==='string') addLabel(e.title.toUpperCase(),'kids'); }
  for(const e of Object.values(g.KC)){ if(typeof e.text==='string') addText(e.text,'kids'); if(typeof e.title==='string') addText(e.title,'kids'); if(typeof e.fact==='string') addText(e.fact,'kids'); }
  // everything that depends on the game state: walk many games in both versions
  for(let k=0;k<600;k++){ const kids=k%2===1;
    g.newState({bg:g.BACKGROUNDS[k%3],cargo:[{},{parts:2,med:2,batt:1,radio:2,seeds:1,shelter:1},{rations:3},{parts:1,med:1}][k%4],kids,seed:'keys-'+k});
    let r=(k*2654435761)>>>0; const R=()=>{ r=Math.imul(r^(r>>>15),2246822507)>>>0; r=(r^(r>>>13))>>>0; return r/4294967296; };
    for(;;){ const S=S0(); if(S.over||S.qi>=S.queue.length) break; const it=g.current();
      const ctx=kids?'kids':'game';
      if(it.type!=='event'){ if(it.text) addText(it.text(S),'game');
        it.choices.forEach((c,i)=>{ addText(g.val(c.label),'game'); addLabel(g.val(c.label),'game'); addText(g.val(c.desc),'game'); const o=g.preview(c.calc);
          for(const f of ['out','fact']) addText(o[f],'game'); if(o.factKey&&it.fact) addText(it.fact[o.factKey],'game');
          if(o.risk){ addText(o.risk.text,'game'); addText(o.risk.saved,'game'); for(const n of NAMES.slice(0,4)){ addText((o.risk.text||'').replace('{name}',n),'game'); addText((o.risk.saved||'').replace('{name}',n),'game'); } }
          for(const n of NAMES.slice(0,4)) addText((o.out||'').replace('{name}',n),'game');
          const kc=g.KC[it.id]&&g.KC[it.id].c[i];
          if(kc) for(const f of ['l','d','out','hit','saved','fact']) if(kc[f]!==undefined){ const v=typeof kc[f]==='function'? kc[f](S,o) : kc[f]; addText(v,'kids'); if(f==='l') addLabel(String(v).toUpperCase(),'kids'); }
          if(kc&&kc.hurt) for(const n of NAMES.slice(0,4)) addText(kc.hurt(n),'kids');
        });
        const ke=g.KC[it.id]; if(ke&&typeof ke.text==='function') addText(ke.text(S),'kids');
      } else { const o=g.preview(it.run); addText(o.out,'game'); const ke=g.KE[it.id]; if(ke) for(const f of ['out','fact']) if(ke[f]!==undefined) addText(typeof ke[f]==='function'? ke[f](S,o) : ke[f],'kids'); }
      const i= it.type==='event'? null : Math.floor(R()*it.choices.length);
      g.step(it,i===null?null:it.choices[i]); S0().qi++; }
  }
  // the hurt message that the rules write for the kids version
  for(const n of NAMES.slice(0,4)) addText(n+' gets hurt and has to rest in the sick bay for a few days. Don’t worry: '+n+' feels better soon and gets back to work.','kids');
}

// ---------- 2. whole sentences written straight into the screen code
function collectScreens(){
  const src=fs.readFileSync(path.join(ROOT,'js/game.js'),'utf8');
  for(const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)){ const s=m[1].replace(/\\'/g,"'").replace(/\\u00a0/g,' ');
    // skip pieces of a longer sentence (glued to something else with +)
    const before=src.slice(Math.max(0,m.index-3),m.index), after=src.slice(m.index+m[0].length,m.index+m[0].length+3);
    if(/\+\s*$/.test(before)||/^\s*\+/.test(after)) continue;
    if(/^[A-Z][^<>{}=;|]*[.!?]$/.test(s)&&s.includes(' ')) addText(s,'ui');
    else if(/^[A-Z][A-Z0-9 :'’&,!?/+%$-]*[A-Z]$/.test(s)&&s.length>=3&&!/^[A-Z]+_[A-Z]/.test(s)) addText(s,'ui'); }
  const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').replace(/<style>[\s\S]*?<\/style>/,'').replace(/<script[\s\S]*?<\/script>/g,'');
  for(const m of html.matchAll(/>([^<>]+)</g)){ const t=m[1].replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim(); if(t) addText(t,'ui'); }
  for(const m of html.matchAll(/(?:title|aria-label|placeholder|alt)="([^"]+)"/g)) addText(m[1],'ui');
  addText('Lunar Trail: full scene','ui');
}

// ---------- 3. what actually appears on screen while playing
async function collectBrowser(){
  const {chromium}=require('playwright');
  const browser=await chromium.launch(); const seen=new Set();
  const runs=[];
  for(const kids of [false,true]) for(let bg=0;bg<3;bg++) for(let v=0;v<(kids?4:6);v++) runs.push({kids,bg,deep:!kids&&v%2===1,daily:v===0,pick:v});
  for(const r of runs){
    const page=await browser.newPage({viewport:{width:1280,height:900}});
    await page.route(/^https?:/,x=>x.abort());
    await page.addInitScript(()=>{ try{ localStorage.setItem('lunar-trail-lang','en'); }catch(e){} });
    await page.goto('file://'+path.join(ROOT,'index.html'));
    await page.evaluate(()=>{ window.__keys=new Set(); I18N.collect=k=>window.__keys.add(k); i18nRetranslate(); });
    const vis=async s=>{ const l=page.locator(s); return (await l.count())&&await l.first().isVisible(); };
    // the menus
    await page.evaluate(ids=>{ localStorage.setItem('lunar-trail-notebook',JSON.stringify(ids)); },await page.evaluate(()=>Object.keys(TECH)));
    await page.evaluate(()=>{ for(const b of document.querySelectorAll('button')) if(b.id==='go-notebook') b.click(); });
    for(let i=0;i<await page.locator('#nbgrid button').count();i++){ await page.locator('#nbgrid button').nth(i).click(); if(await vis('#tech-back')) await page.click('#tech-back'); }
    await page.evaluate(()=>document.getElementById('tech-modal').classList.remove('on'));
    await page.click('#go-scores'); for(const t of await page.locator('#lb-modal [data-tab]').all()) await t.click(); await page.click('#close-scores');
    await page.click('#go-settings'); await page.click('#close-settings');
    await page.click('#go-setup');
    await page.locator('#ages .card').nth(r.kids?0:1).click();
    if(!r.kids) await page.locator('#levels .card').nth(r.deep?1:0).click();
    await page.locator('#roles .card').nth(r.bg).click();
    await page.locator('#modes .card').nth(r.daily?0:1).click();
    await page.fill('#in-init','TST'); await page.fill('#in-name','Moon Base One');
    await page.click('#go-crew'); await page.click('#go-cargo');
    // cargo screen: load every crate until the limits and warnings show, unload, then pack a little
    for(let i=0;i<await page.locator('#depot .drow').count();i++) for(let k=0;k<4;k++) await page.locator('#depot .drow').nth(i).locator('.dinfo').click();
    for(let k=0;k<20&&await page.locator('#bay button').count();k++) await page.locator('#bay button').first().click();
    if(r.pick%2) for(const i of [0,4]) await page.locator('#depot .drow').nth(i).locator('.dinfo').click();
    await page.click('#go-game');
    let n=0;
    for(let guard=0;guard<500;guard++){
      if(await page.locator('#scr-quiz.on, #scr-end.on').count()) break;
      if(await vis('#pc-skip')){ await page.click('#pc-skip'); continue; }
      if(await vis('#rk-skip')){ await page.click('#rk-skip'); continue; }
      if(await vis('#choices .choice')){ const c=await page.locator('#choices .choice').count(); await page.locator('#choices .choice').nth((n*(r.pick+1)+r.bg+r.pick)%c).click(); n++;
        for(const p of await page.locator('#choices .peek').all()){ if(await p.isVisible()){ await p.click(); await page.evaluate(()=>document.getElementById('tech-modal').classList.remove('on')); break; } }
        await page.click('#confirm'); continue; }
      if(await vis('#next')){ if(await vis('#log-btn')&&n===3){ await page.click('#log-btn'); await page.keyboard.press('Escape'); } await page.click('#next'); continue; }
      await page.waitForTimeout(30);
    }
    if(await page.locator('#scr-quiz.on').count()) for(let i=0;i<3;i++){ await page.locator('#qopts .choice').nth(i%2).click(); await page.click('#qnext'); }
    await page.waitForSelector('#scr-end.on',{timeout:5000}).catch(()=>{});
    for(const k of await page.evaluate(()=>[...window.__keys])) seen.add(k);
    await page.close();
    process.stderr.write('.');
  }
  await browser.close(); process.stderr.write('\n');
  return seen;
}

function langKeys(code){ const p=path.join(ROOT,'js/lang',code+'.js'); if(!fs.existsSync(p)) return {};
  const ctx=vm.createContext({}); vm.runInContext('var out;function I18N_ADD(c,d){out=d}'+fs.readFileSync(p,'utf8'),ctx); return ctx.out||{}; }

async function main(){
  const args=process.argv.slice(2);
  const file=path.join(ROOT,'tools/i18n/keys.json');
  if(args[0]==='--missing'){ const have=langKeys(args[1]); const all=JSON.parse(fs.readFileSync(file,'utf8')); const miss=all.filter(e=>have[e.key]===undefined); console.log(JSON.stringify(miss,null,1)); console.error(miss.length+' of '+all.length+' keys missing in '+args[1]); return; }
  collectContent(); collectScreens();
  if(args.includes('--browser')){ const seen=await collectBrowser(); for(const k of seen) addKey(k,'ui'); }
  // keep keys found on screen in earlier runs too: games are random, so one run never shows everything
  if(fs.existsSync(file)){ for(const e of JSON.parse(fs.readFileSync(file,'utf8'))) if(e.seen) addKey(e.key,'ui'); }
  const order=['kids','tech','game','ui'];
  const out=[...keys].map(([key,ctxs])=>({key,ctx:order.find(c=>ctxs.has(c)&&!(c==='ui'&&ctxs.size>1))||[...ctxs][0],...(ctxs.has('ui')?{seen:true}:{})}))
    .sort((a,b)=>order.indexOf(a.ctx)-order.indexOf(b.ctx)||a.key.localeCompare(b.key));
  fs.mkdirSync(path.dirname(file),{recursive:true}); fs.writeFileSync(file,JSON.stringify(out,null,0).replace(/\},\{/g,'},\n{')+'\n');
  const by={}; for(const e of out) by[e.ctx]=(by[e.ctx]||0)+1;
  console.log(out.length+' keys ('+Object.entries(by).map(([k,v])=>k+' '+v).join(', ')+'), '+Math.round(out.reduce((a,e)=>a+e.key.length,0)/1024)+' KB of English text');
}
main().catch(e=>{ console.error(e); process.exit(1); });
