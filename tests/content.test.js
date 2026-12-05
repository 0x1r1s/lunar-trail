// Checks that the game content is complete and consistent: every phase, situation and surprise has what the
// screens need, the kids text lines up with the adult text, and every tech file and quiz question is reachable.
'use strict';
const test=require('node:test'), assert=require('node:assert');
const {loadGame}=require('../tools/load-game');
const g=loadGame();

// visit many real mid-game states so that choices written as functions of S get exercised
function* states(n){
  for(let k=0;k<n;k++){ const kids=k%4===3;
    g.newState({bg:g.BACKGROUNDS[k%3],cargo:k%2?{parts:1,med:1,batt:1,radio:1,seeds:1,shelter:1}:{},kids,seed:'content-'+k});
    let r=k*2654435761>>>0; const next=()=>{ r=Math.imul(r^(r>>>15),2246822507)>>>0; r=(r^(r>>>13))>>>0; return r/4294967296; };
    for(;;){ const S=g.getS(); if(S.over||S.qi>=S.queue.length) break; const it=g.current(); yield {it,S,kids};
      g.step(it,it.type==='event'?null:it.choices[Math.floor(next()*it.choices.length)]); g.getS().qi++; } }
}

test('every core phase and situation is complete', ()=>{
  for(const k of g.CORE_ORDER){ const p=g.CORE[k]; assert.ok(p,'missing phase '+k); assert.ok(p.title&&p.icon&&p.flag,'phase '+k+' needs title, icon and flag');
    assert.ok(g.NASA[k],'phase '+k+' needs a NASA comparison'); assert.ok(p.choices.length>=2,'phase '+k+' needs choices'); }
  for(const [k,s] of Object.entries(g.SITS)){ assert.ok(s.title&&s.key&&s.icon&&s.fact,'situation '+k+' needs title, key, icon and fact'); assert.ok(s.choices.length>=2,'situation '+k+' needs choices'); }
  for(const [k,e] of Object.entries(g.EVENTS)){ assert.equal(typeof e.run,'function','surprise '+k+' needs run'); assert.equal(typeof e.ok,'function','surprise '+k+' needs ok'); assert.ok(e.fact,'surprise '+k+' needs a fact'); }
});

test('kids text lines up with the adult content', ()=>{
  for(const k of g.CORE_ORDER.concat(Object.keys(g.SITS))){ const adult=g.CORE[k]||g.SITS[k], kid=g.KC[k];
    assert.ok(kid,'kids text missing for '+k);
    assert.equal((kid.c||[]).length,adult.choices.length,'kids text for '+k+' has '+(kid.c||[]).length+' choices, the adult version has '+adult.choices.length); }
  for(const k of Object.keys(g.KC)) assert.ok(g.CORE[k]||g.SITS[k],'kids text for '+k+' has no matching phase or situation');
  for(const k of Object.keys(g.EVENTS)) assert.ok(g.KE[k],'kids text missing for surprise '+k);
  for(const k of Object.keys(g.KE)) assert.ok(g.EVENTS[k],'kids text for unknown surprise '+k);
  for(const id of Object.keys(g.TECH)) assert.ok(g.KTECH[id],'kids science card missing for tech file '+id);
  for(const id of Object.keys(g.KQUIZ)) assert.ok(g.TECH[id],'kids quiz question for unknown tech file '+id);
  for(const k of g.CORE_ORDER) assert.ok(g.KUI.nasa[k],'kids NASA comparison missing for '+k);
});

test('tech files are complete', ()=>{
  for(const [id,t] of Object.entries(g.TECH)){
    for(const f of ['name','real','how','ready','line']) assert.ok(t[f],'tech file '+id+' needs '+f);
    assert.ok(Array.isArray(t.nums)&&t.nums.length,'tech file '+id+' needs numbers');
    for(const n of t.nums) assert.ok(['MEASURED','LAB TEST','ESTIMATE','DESIGN GOAL'].includes(n[2]),'tech file '+id+' has an unknown number kind: '+n[2]);
    assert.ok(Array.isArray(t.src)&&t.src[0],'tech file '+id+' needs a source');
    if(t.quiz) assert.ok(t.quiz.q&&t.quiz.a.length>=2,'tech file '+id+' has a broken quiz'); }
});

test('every choice works in real game states', ()=>{
  const NUM=['budget','supplies','indep','science','support','days','imports'];
  const usedTech=new Set();
  for(const {it,kids} of states(400)){
    const list= it.type==='event'? [{calc:it.run,label:it.title}] : it.choices;
    if(it.type!=='event'){ const t=it.text&&it.text(g.getS()); assert.equal(typeof t,'string',it.id+' text'); }
    for(const c of list){
      const where=it.id+' / '+g.val(c.label);
      assert.equal(typeof g.val(c.label),'string','label of '+where);
      if(it.type!=='event') assert.equal(typeof g.val(c.desc),'string','description of '+where);
      for(const id of (g.val(c.tech)||it.tech||[])){ assert.ok(g.TECH[id],'unknown tech file '+id+' in '+where); usedTech.add(id); }
      const o=g.preview(c.calc);
      for(const f of NUM) assert.ok(Number.isFinite(o[f]),where+': '+f+' is '+o[f]);
      assert.equal(typeof o.out,'string',where+' needs out text');
      if(o.use) assert.ok(g.CARGO_BY[o.use],where+' uses unknown cargo '+o.use);
      if(o.risk){ assert.ok(o.risk.p>=0.25&&o.risk.p<=0.7,where+' risk odds '+o.risk.p); assert.ok(o.risk.text,where+' risk needs text'); if(o.risk.guard) assert.ok(g.CARGO_BY[o.risk.guard],where+' risk guarded by unknown cargo'); }
      if(kids&&it.type!=='event'){ const kc=g.KC[it.id].c[it.choices.indexOf(c)]; for(const f of ['l','d','out','hit','saved','fact']) if(kc&&kc[f]!==undefined){ const v=typeof kc[f]==='function'? kc[f](g.getS(),o) : kc[f]; assert.equal(typeof v,'string','kids '+f+' of '+where); } }
    }
  }
  // tech files can also be opened by tapping things in the scene
  const scene=require('fs').readFileSync(require('path').join(__dirname,'..','js','game.js'),'utf8');
  for(const m of scene.matchAll(/kind:'info',id:'([a-z0-9]+)'/g)) usedTech.add(m[1]);
  for(const id of Object.keys(g.TECH)) if(!usedTech.has(id)) assert.fail('tech file '+id+' is never unlocked by any choice, situation, surprise or scene item');
});

test('every adult quiz question matches a fact the player can see', ()=>{
  const facts=[];
  for(const k of g.CORE_ORDER){ const p=g.CORE[k]; if(p.fact&&typeof p.fact==='object') facts.push(...Object.values(p.fact)); }
  for(const s of Object.values(g.SITS)) facts.push(s.fact);
  for(const e of Object.values(g.EVENTS)) facts.push(e.fact);
  for(const {it} of states(120)) if(it.type!=='event') for(const c of it.choices){ const o=g.preview(c.calc); if(o.fact) facts.push(o.fact); }
  for(const q of g.QUIZ){ assert.ok(facts.some(f=>f.includes(q.key)),'quiz question "'+q.q+'" looks for "'+q.key+'", which no fact contains'); assert.ok(q.a.length>=3,'quiz question "'+q.q+'" needs three answers'); }
});
