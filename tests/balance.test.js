// Balance guardrails, measured with tools/simulate.js on fixed seeds (so results never flicker between runs).
// If a content change trips one of these, run `node tools/simulate.js --best 400` for the full picture, then either
// fix the content or, if the change is intended, update the limit here and say why in the commit message.
'use strict';
const test=require('node:test'), assert=require('node:assert');
const {run}=require('../tools/simulate.js');

const adult=run({games:600,best:150,rollouts:6,kids:false,json:true,seed:'guard'});
const kids=run({games:450,best:0,rollouts:6,kids:true,json:true,seed:'guard'});
const rate=(a,b)=>b? a/b : 0;

test('good play finishes the adult mission on time', ()=>{
  const p=adult.players.good;
  assert.ok(rate(p.wins,p.games)>=0.97,'good player completed only '+(100*rate(p.wins,p.games)).toFixed(1)+'%');
  assert.ok(rate(p.late,p.wins)<=0.05,'good player missed the launch window in '+(100*rate(p.late,p.wins)).toFixed(1)+'% of completed missions');
});

test('the adult version is a challenge, but random play is not hopeless', ()=>{
  const p=adult.players.random, done=rate(p.wins,p.games);
  assert.ok(done>=0.65&&done<=0.9,'random players completed '+(100*done).toFixed(1)+'% (expected 65% to 90%)');
  assert.ok(rate(p.late,p.wins)<=0.15,'random players were late in '+(100*rate(p.late,p.wins)).toFixed(1)+'% of completed missions');
});

test('the kids version always finishes and rarely needs rescuing', ()=>{
  for(const [name,p] of Object.entries(kids.players)){
    assert.equal(p.wins,p.games,name+' kids players did not always finish');
    assert.ok(p.rescues/p.games<=0.5,name+' kids players needed '+(p.rescues/p.games).toFixed(2)+' rescues per game');
  }
});

test('every adult choice is the best pick in some situations', ()=>{
  const weak=[];
  for(const [k,e] of Object.entries(adult.best)){
    const core=!k.startsWith('sit:'); if(e.seen<(core?30:20)) continue;
    const best=rate(e.best,e.seen), close=rate(e.close,e.seen);
    // core phases: best in at least 3% of situations. Situations (fewer samples): best in 2% or a close call in 20%.
    if(core? best<0.03 : (best<0.02&&close<0.2)) weak.push(k+': best in '+(100*best).toFixed(1)+'%, close in '+(100*close).toFixed(1)+'% of '+e.seen);
  }
  assert.deepEqual(weak,[],'these choices are (almost) never worth picking:\n  '+weak.join('\n  '));
});
