// Checks the rules: thousands of games run without errors or impossible values, a seed always replays the same
// mission, and the schedule and supply forecasts shown to the player match what actually happens.
'use strict';
const test=require('node:test'), assert=require('node:assert');
const {loadGame}=require('../tools/load-game');
const g=loadGame();

function rng(seed){ let t=seed>>>0; return ()=>{ t=(t+0x6D2B79F5)>>>0; let r=Math.imul(t^(t>>>15),1|t); r^=r+Math.imul(r^(r>>>7),61|r); return ((r^(r>>>14))>>>0)/4294967296; }; }
const CARGOS=[{},{parts:2,med:1,radio:1},{rations:3},{parts:1,batt:1,shelter:1,med:1,seeds:1}];

function play(k,kids,pick){
  g.newState({bg:g.BACKGROUNDS[k%3],cargo:CARGOS[k%CARGOS.length],kids,seed:'engine-'+k});
  const R=rng(k+1), trace=[];
  for(;;){ const S=g.getS(); if(S.over||S.qi>=S.queue.length) break;
    const it=g.current(); const i= it.type==='event'? null : (pick? pick(it,R) : Math.floor(R()*it.choices.length));
    g.step(it,i===null?null:it.choices[i]); g.getS().qi++; trace.push(i);
    const s=g.getS();
    for(const f of ['budget','supplies','indep','science','support','day']) assert.ok(Number.isFinite(s[f]),'game '+k+': '+f+' is '+s[f]);
    assert.ok(s.supplies>=0&&s.supplies<=100,'game '+k+': supplies '+s.supplies);
    assert.ok(s.indep>=0&&s.indep<=100,'game '+k+': independence '+s.indep);
    assert.ok(s.support>=0&&s.support<=100,'game '+k+': support '+s.support);
    for(const [c,n] of Object.entries(s.cargo)) assert.ok(n>=0,'game '+k+': cargo '+c+' is '+n);
    if(kids) assert.equal(s.over,null,'kids game '+k+' ended early: '+s.over);
  }
  g.finalize(); const sc=g.scoreOf();
  assert.ok(Number.isFinite(sc.total),'game '+k+': score '+sc.total);
  return {score:sc.total,trace,S:g.getS()};
}

test('2,000 random adult and kids games run cleanly', ()=>{
  for(let k=0;k<2000;k++) play(k,k%2===1);
});

test('the same seed and choices replay the same mission', ()=>{
  for(let k=0;k<50;k++){ const a=play(k,false), b=play(k,false); assert.equal(a.score,b.score); assert.deepEqual(a.trace,b.trace); }
});

test('the schedule forecast predicts the finish day exactly', ()=>{
  for(let k=0;k<300;k++){
    g.newState({bg:g.BACKGROUNDS[k%3],seed:'sched-'+k}); const R=rng(k+7);
    // at every decision, spare days + the choice's days must equal what is left at the end if nothing else is added
    const predicted=g.spareDays(); let extra=0;
    for(;;){ const S=g.getS(); if(S.over||S.qi>=S.queue.length) break;
      const it=g.current(); const i= it.type==='event'? null : Math.floor(R()*it.choices.length);
      if(i!==null){ const o=g.preview(it.choices[i].calc); const fc=g.choiceForecast(o); assert.equal(fc.spareAfter,fc.spareBefore-(o.days||0)); }
      const before=g.getS().day; g.step(it,i===null?null:it.choices[i]); g.getS().qi++;
      const fixed= it.type==='core'? g.PHASE_DAYS : it.type==='sit'? g.SIT_DAYS : 0;
      extra+=g.getS().day-before-fixed; }
    const S=g.getS(); if(S.over) continue;
    assert.equal(g.DEADLINE-S.day,predicted-extra,'game '+k+': forecast '+predicted+' spare days, minus '+extra+' days of delays, but finished on day '+S.day);
  }
});

test('the supply forecast matches the real use of supplies at the end of each phase', ()=>{
  for(let k=0;k<300;k++){
    g.newState({bg:g.BACKGROUNDS[k%3],seed:'sup-'+k}); const R=rng(k+11);
    for(;;){ const S=g.getS(); if(S.over||S.qi>=S.queue.length) break;
      const it=g.current(); const i= it.type==='event'? null : Math.floor(R()*it.choices.length);
      if(it.type==='core'){
        // forecast for this choice: supplies after the choice, independence and flags after the choice
        const o=g.preview(it.choices[i].calc); const fc=g.choiceForecast(o);
        const before=S.supplies; const r=g.step(it,it.choices[i]); g.getS().qi++;
        assert.equal(r.up.drain,fc.supply.drain,'game '+k+' '+it.id+': forecast use '+fc.supply.drain+'% a phase, real use '+r.up.drain+'%');
        if(!r.o.hit&&!r.res.lost&&!r.res.hurt&&!g.getS().kids){
          // without bad luck, supplies after this phase = forecast start minus one phase of use
          const expect=Math.max(0,Math.min(100,before+o.supplies)-Math.round((o.days||0)*0.4)-fc.supply.drain);
          if(before+o.supplies<=100) assert.equal(g.getS().supplies,Math.min(100,expect),'game '+k+' '+it.id);
        }
      } else { g.step(it,i===null?null:it.choices[i]); g.getS().qi++; }
    }
  }
});

test('a red supply alert comes before supplies run out', ()=>{
  // when an adult mission ends for lack of supplies, the red alert (supplies last SUPPLY_WARN_PHASES phases or less)
  // should usually have been on screen first. A single disaster can still empty the stores without warning.
  let ran=0, alerted=0;
  const red=f=>f.short&&f.phases<=g.SUPPLY_WARN_PHASES;
  for(let k=0;k<3000;k++){
    g.newState({bg:g.BACKGROUNDS[k%3],seed:'warn-'+k}); const R=rng(k+3); let warned=false;
    for(;;){ const S=g.getS(); if(S.over||S.qi>=S.queue.length) break;
      if(red(g.supplyForecast())) warned=true;
      const it=g.current(); const i= it.type==='event'? null : Math.floor(R()*it.choices.length);
      if(i!==null&&red(g.choiceForecast(g.preview(it.choices[i].calc)).supply)) warned=true;
      g.step(it,i===null?null:it.choices[i]); g.getS().qi++; }
    const S=g.getS(); if(S.over&&S.supplies<=0&&g.crewCount()>=2){ ran++; if(warned) alerted++; }
  }
  assert.ok(ran>20,'too few games ran out of supplies to test the alert');
  console.log('# supplies ran out in '+ran+' of 3000 random games; the red alert came first in '+alerted+' ('+Math.round(100*alerted/ran)+'%)');
  assert.ok(alerted/ran>=0.85,'only '+alerted+' of '+ran+' supply failures were preceded by a red alert');
});

test('missing the launch window costs what the screens say', ()=>{
  g.newState({bg:g.BACKGROUNDS[0],seed:'late'}); const S=g.getS(); S.qi=S.queue.length; S.day=g.DEADLINE+4; const b=S.budget, sup=S.support;
  assert.equal(g.finalize(),true); assert.equal(S.budget,b-g.LATE_FEE); assert.ok(S.support<sup);
  const sc=g.scoreOf(); assert.ok(sc.late); assert.ok(sc.parts.some(p=>p[2]===-4*g.LATE_PTS));
});

test('risks: the doctor is the normal case, cargo is shown as a cut, a missing doctor raises the risk', ()=>{
  // find a crew risk in the first phases of some game
  let found=0;
  for(let k=0;k<40&&!found;k++){
    g.newState({bg:g.BACKGROUNDS[0],cargo:{},kids:false,seed:'risk-'+k});
    for(let n=0;n<12&&!found;n++){ const S=g.getS(); if(S.over||S.qi>=S.queue.length) break; const it=g.current();
      if(it.type!=='event') for(const c of it.choices){ const o=g.preview(c.calc); if(!o.risk||!o.risk.crew) continue;
        assert.ok(!o.risk.by.includes('YOUR DOCTOR'),'the doctor is listed as a cut');
        assert.equal(o.risk.base,o.risk.p,'with a doctor and no cargo, the risk is not shown as lowered');
        assert.equal(o.risk.noDoc,false);
        const doc=S.crew.find(m=>m.job==='doc'); doc.here=false;
        const o2=g.preview(c.calc); doc.here=true;
        assert.ok(o2.risk&&o2.risk.noDoc&&o2.risk.p>o.risk.p,'without the doctor the risk is higher and flagged');
        found++; break; }
      g.step(it,it.type==='event'?null:it.choices[0]); g.getS().qi++; }
  }
  assert.ok(found,'no crew risk found to check');
});
