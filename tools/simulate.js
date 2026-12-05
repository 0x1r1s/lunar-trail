#!/usr/bin/env node
// Plays thousands of Lunar Trail games with the real rules and prints win rates, scores and how useful every choice is.
//
//   node tools/simulate.js                     adult version, 3000 random + 3000 good-player games
//   node tools/simulate.js --kids              kids version
//   node tools/simulate.js --games 500 --best 200   also run the "best choice" study (slower)
//   node tools/simulate.js --json              machine-readable summary (used by tests/balance.test.js)
//
// Players:
//   random  picks every choice and its cargo at random.
//   good    looks one step ahead: for each choice it weighs both outcomes of any risk and picks the one that leaves the
//           best projected final score (schedule, supplies and budget forecasts included). It packs the best cargo found
//           for its background.
// The "best choice" study plays good-player games and, at every decision, tries each option with several
// continuations to see which one really scores best in that situation. An option that is never best is dominated.
'use strict';
const {loadGame}=require('./load-game');

function parseArgs(argv){
  const a={games:3000,best:0,rollouts:12,kids:false,json:false,seed:'sim'};
  for(let i=2;i<argv.length;i++){ const k=argv[i];
    if(k==='--kids') a.kids=true; else if(k==='--json') a.json=true;
    else if(k==='--games') a.games=+argv[++i]; else if(k==='--best') a.best=+argv[++i];
    else if(k==='--rollouts') a.rollouts=+argv[++i]; else if(k==='--seed') a.seed=argv[++i];
    else { console.error('unknown option '+k); process.exit(2); } }
  return a;
}

// small seeded generator for the players' own random picks (the game has its own seeded dice)
function mulberry(seed){ let t=0; for(const c of String(seed)) t=Math.imul(t^c.charCodeAt(0),2654435761)>>>0; return ()=>{ t=(t+0x6D2B79F5)>>>0; let r=Math.imul(t^(t>>>15),1|t); r^=r+Math.imul(r^(r>>>7),61|r); return ((r^(r>>>14))>>>0)/4294967296; }; }

function makeSim(g,kids){
  const clone=x=>structuredClone(x);
  const BG=g.BACKGROUNDS;

  function randomCargo(bg,R){ const c={}; const items=g.CARGO.slice().sort(()=>R()-0.5); let cost=0;
    for(const it of items){ const n=Math.floor(R()*(it.max+1)); for(let k=0;k<n;k++){ const t={...c,[it.k]:(c[it.k]||0)+1}; if(g.cargoMass(t)>g.MASS_MAX||cost+it.cost>bg.budget*0.25) break; c[it.k]=t[it.k]; cost+=it.cost; } }
    return c; }

  // projected final score from the current state, with forecasts for what is still to come
  function estimate(){ const S=g.getS();
    const crew=g.crewCount();
    if(S.over) return -3000+crew*50;
    const left=g.corePhasesLeft(), drain=g.drainOf(S.indep,S.f).drain;
    let sitsLeft=0; for(let i=S.qi;i<S.queue.length;i++) if(S.queue[i][0]!=='core') sitsLeft++;
    // situations and surprises usually cost a little; later core choices usually add some supplies (~6 each)
    const endSup=S.supplies-left*drain-sitsLeft*3+Math.max(0,left-1)*4, endBudget=S.budget+g.income()*left-sitsLeft*5;
    const proj=S.day+g.fixedDaysLeft(), late=proj-g.DEADLINE;
    let v=crew*100+S.indep*6+S.science*4+S.support*3;
    v+= endSup>=0? 2*endSup : 8*endSup;
    v+= endBudget>=0? 0.5*endBudget : 6*endBudget;
    v+= late>0? -late*g.LATE_PTS-g.LATE_FEE*0.5-30 : -late*2;
    v-= S.rescues*g.RESCUE_PTS;
    return v; }

  function applyChoice(it,choice,roll){ const S=g.getS(); if(roll!==undefined) S.forceRoll=roll; g.step(it,choice); delete g.getS().forceRoll; g.getS().qi++; }

  // value of taking a choice now, weighing a risk's two outcomes by their odds
  function choiceValue(it,i){ const base=g.getS(); const c=it.choices[i];
    const o=g.preview(c.calc); const p=o.risk? o.risk.p : 0; let v=0;
    for(const [roll,w] of p? [[0,p],[0.9999,1-p]] : [[0.9999,1]]){ g.setS(clone(base)); const it2=g.current(); applyChoice(it2,it2.choices[i],roll); v+=w*estimate(); }
    g.setS(base); return v; }

  const policies={
    random:(it,R)=>Math.floor(R()*it.choices.length),
    good:(it)=>{ let best=0,bv=-Infinity; for(let i=0;i<it.choices.length;i++){ const v=choiceValue(it,i); if(v>bv){ bv=v; best=i; } } return best; },
  };

  // play from the current state to the end; onDecision(it,i) is told about every choice made
  function playOut(policy,R,onDecision){
    for(;;){ const S=g.getS(); if(S.over||S.qi>=S.queue.length) break;
      const it=g.current();
      if(it.type==='event'){ applyChoice(it,null); continue; }
      const i=policies[policy](it,R); if(onDecision) onDecision(it,i); applyChoice(it,it.choices[i]); }
    g.finalize(); return result(); }
  function result(){ const S=g.getS(); const sc=g.scoreOf();
    return {score:sc.total,done:sc.done,late:sc.done&&S.day>g.DEADLINE,day:S.day,crew:g.crewCount(),supplies:S.supplies,budget:S.budget,rescues:S.rescues,
      cause: !S.over? null : g.crewCount()<2? 'crew' : S.supplies<=0? 'supplies' : 'budget'}; }

  function start(bg,cargo,seed){ g.newState({bg,cargo,kids,seed}); }

  // cargo: the good player packs the loadout that scores best for its background
  const CANDIDATES=[{},{parts:2},{parts:1,med:1},{parts:2,med:1},{parts:2,med:1,radio:1},{parts:1,batt:1,med:1},{parts:2,batt:1,med:1},
    {parts:2,shelter:1,med:1},{parts:1,shelter:1,batt:1,med:1},{parts:2,med:2,radio:1},{rations:2,parts:1},{rations:3},{parts:1,med:1,seeds:1,radio:1},{parts:2,med:1,seeds:1}];
  const cargoCache={};
  function bestCargo(bg,n){ if(cargoCache[bg.id]) return cargoCache[bg.id];
    let best=null,bv=-Infinity; for(const c of CANDIDATES){ if(g.cargoMass(c)>g.MASS_MAX) continue; let s=0;
      for(let k=0;k<n;k++){ start(bg,c,'cargo-'+bg.id+'-'+k); s+=playOut('good',null).score; }
      if(s/n>bv){ bv=s/n; best=c; } }
    return cargoCache[bg.id]=best; }

  return {policies,playOut,start,randomCargo,bestCargo,choiceValue,estimate,applyChoice,clone};
}

const CARGO_GAMES=100;   // games per candidate loadout when the good player chooses its cargo
const CLOSE=30;          // an option within this many points of the best counts as a close call
function optKey(it,i){ const c=it.choices[i]; return (it.type==='core'?it.id:'sit:'+it.id)+' | '+String(g_val(c.label)); }
let g_val=x=>x;

function run(args){
  const g=loadGame(); g_val=g.val;
  const sim=makeSim(g,args.kids);
  const out={version:args.kids?'kids':'adult',deadline:g.DEADLINE,players:{},options:{},best:null,cargo:{}};
  const R=mulberry(args.seed);

  for(const policy of ['random','good']){
    const agg={games:0,wins:0,late:0,score:0,days:0,rescues:0,causes:{crew:0,supplies:0,budget:0},byBg:{}};
    const opt={};
    for(let n=0;n<args.games;n++){
      const bg=g.BACKGROUNDS[n%g.BACKGROUNDS.length];
      const cargo= policy==='random'? sim.randomCargo(bg,R) : sim.bestCargo(bg,CARGO_GAMES);
      sim.start(bg,cargo,args.seed+'-'+policy+'-'+n);
      const picks=[]; const r=sim.playOut(policy,R,(it,i)=>picks.push(optKey(it,i)));
      agg.games++; agg.score+=r.score; agg.days+=r.day; agg.rescues+=r.rescues; if(r.done) agg.wins++; if(r.late) agg.late++; if(r.cause) agg.causes[r.cause]++;
      const b=agg.byBg[bg.id]||(agg.byBg[bg.id]={games:0,wins:0,late:0,score:0}); b.games++; b.score+=r.score; if(r.done) b.wins++; if(r.late) b.late++;
      for(const k of picks){ const s=opt[k]||(opt[k]={n:0,wins:0,score:0}); s.n++; s.score+=r.score; if(r.done) s.wins++; }
    }
    out.players[policy]=agg; out.options[policy]=opt;
  }
  for(const bg of g.BACKGROUNDS) out.cargo[bg.id]=sim.bestCargo(bg,CARGO_GAMES);

  if(args.best>0){
    // at each decision of a good player's game, which option scores best with good play afterwards?
    const best={};
    for(let n=0;n<args.best;n++){
      const bg=g.BACKGROUNDS[n%g.BACKGROUNDS.length];
      // half the games pack the best cargo, half pack at random like many real players
      sim.start(bg,n%2? sim.randomCargo(bg,R) : sim.bestCargo(bg,CARGO_GAMES),args.seed+'-best-'+n);
      for(;;){ const S=g.getS(); if(S.over||S.qi>=S.queue.length) break;
        const it=g.current();
        if(it.type==='event'){ sim.applyChoice(it,null); continue; }
        {
          const base=g.getS(); const means=[];
          for(let i=0;i<it.choices.length;i++){ let s=0;
            for(let k=0;k<args.rollouts;k++){ const c=sim.clone(base); c.seed=base.seed+'|roll'+k; g.setS(c); const it2=g.current(); sim.applyChoice(it2,it2.choices[i]); s+=sim.playOut('good',null).score; }
            means.push(s/args.rollouts); }
          g.setS(base);
          const top=Math.max(...means);
          it.choices.forEach((c,i)=>{ const k=optKey(it,i); const e=best[k]||(best[k]={seen:0,best:0,close:0,gap:0}); e.seen++; if(means[i]===top) e.best++; if(top-means[i]<=CLOSE) e.close++; e.gap+=top-means[i]; });
        }
        // mostly good play, with some random picks so the study visits many different situations
        const i= R()<0.35? Math.floor(R()*it.choices.length) : sim.policies.good(it);
        sim.applyChoice(it,it.choices[i]);
      }
    }
    out.best=best;
  }
  return out;
}

function pct(a,b){ return b? (100*a/b).toFixed(1)+'%' : '-'; }
function report(o){
  const L=[]; const p=s=>L.push(s);
  p('LUNAR TRAIL BALANCE REPORT: '+o.version.toUpperCase()+' VERSION (launch window: day '+o.deadline+')');
  p('');
  for(const [name,a] of Object.entries(o.players)){
    p((name==='random'?'Random player':'Good player')+': '+a.games+' games');
    p('  completed '+pct(a.wins,a.games)+'   late for launch '+pct(a.late,a.wins)+' of completed   average score '+Math.round(a.score/a.games)+'   average finish day '+Math.round(a.days/a.games)+(a.rescues?'   rescues per game '+(a.rescues/a.games).toFixed(2):''));
    const fails=a.games-a.wins; if(fails) p('  failures: supplies '+pct(a.causes.supplies,fails)+', budget '+pct(a.causes.budget,fails)+', crew '+pct(a.causes.crew,fails));
    p('  by background: '+Object.entries(a.byBg).map(([k,b])=>k+' '+pct(b.wins,b.games)+' done, '+Math.round(b.score/b.games)+' pts').join('; '));
    p('');
  }
  p('Good player cargo: '+Object.entries(o.cargo).map(([k,c])=>k+' '+(Object.entries(c).map(([a,b])=>a+'x'+b).join('+')||'nothing')).join('; '));
  p('');
  const keys=Object.keys(o.options.random).sort();
  let group='';
  p('Every choice: random players (win rate, average score) | good player (how often picked when offered)');
  const offered={}; for(const k of keys){ const ph=k.split(' | ')[0]; offered[ph]=(offered[ph]||0)+o.options.random[k].n; }
  const offeredGood={}; for(const [k,s] of Object.entries(o.options.good)){ const ph=k.split(' | ')[0]; offeredGood[ph]=(offeredGood[ph]||0)+s.n; }
  for(const k of keys){ const [ph,label]=k.split(' | '); if(ph!==group){ p('  '+ph); group=ph; }
    const r=o.options.random[k], gd=o.options.good[k]||{n:0};
    p('    '+label.padEnd(34)+' win '+pct(r.wins,r.n).padStart(6)+'  avg '+String(Math.round(r.score/r.n)).padStart(5)+'  |  good picks '+pct(gd.n,offeredGood[ph]||0).padStart(6)); }
  if(o.best){
    p('');
    p('Best choice study: share of situations where each option scored best, came within '+CLOSE+' points of the best, and average points lost by picking it');
    let grp=''; for(const k of Object.keys(o.best).sort()){ const [ph,label]=k.split(' | '); if(ph!==grp){ p('  '+ph); grp=ph; } const e=o.best[k];
      p('    '+label.padEnd(34)+' best '+pct(e.best,e.seen).padStart(6)+'   close '+pct(e.close,e.seen).padStart(6)+'   avg loss '+String(Math.round(e.gap/e.seen)).padStart(4)+' pts   (n='+e.seen+')'); }
  }
  return L.join('\n');
}

if(require.main===module){
  const args=parseArgs(process.argv);
  const o=run(args);
  console.log(args.json? JSON.stringify(o,null,1) : report(o));
}
module.exports={run,report};
