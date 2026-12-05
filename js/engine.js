// Lunar Trail: the rules. No screens, no sound, no storage: this file runs the same in the browser and in Node,
// so tools/simulate.js and the tests play exactly the game that players play.
// Everything works on the global state S, which newState() creates.
'use strict';

// ---------- balance knobs
const DEADLINE=275;                    // crew rotation (launch) window, in days
const PHASE_DAYS=25, SIT_DAYS=8;       // days that every core phase and every situation take on their own
const LATE_PTS=6, EARLY_PTS=2, LATE_FEE=50, LATE_SUPPORT=10;
const CREW_LOSS_SUPPORT=18;           // public support lost when an astronaut is sent home
const KIDS_BUDGET=100, KIDS_RISK=0.6, RESCUE_PTS=150;
const SUPPLY_WARN_PHASES=2;            // warn when supplies are forecast to run out within this many phases
const PAD_BONUS=25;                     // extra refuelling income when ships can use your landing pad

let S=null;

// income paid at the end of every phase: research grants from science, funding from public support
function grants(){ return Math.min(30,Math.round(S.science*0.2)); }
function funding(){ return Math.round((S.support-50)*0.4); }
function income(){ return grants()+funding()-S.imports*10; }
function today(){ return new Date().toISOString().slice(0,10); }
function hash32(str){ let h=2166136261; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); } h^=h>>>13; h=Math.imul(h,0x5bd1e995); h^=h>>>15; return h>>>0; }
function rnd(tag){ return hash32(S.seed+'|'+tag)/4294967296; }
const val=v=> typeof v==='function'? v(S) : v;
function crewHere(job){ return S.crew.some(m=>m.job===job&&m.here); }
function crewCount(){ return S.crew.filter(m=>m.here).length; }
function pickCrew(tag,keep){ if(S.sticky&&S.sticky.tag===tag+S.qi) return S.sticky.m; const here=S.crew.filter(m=>m.here); if(!here.length) return null; const m=here[Math.floor(rnd('crew'+tag+S.qi)*here.length)]; if(keep) S.sticky={tag:tag+S.qi,m}; return m; }
function cargoMass(c){ return CARGO.reduce((a,x)=>a+(c[x.k]||0)*x.mass,0); }
function cargoCost(c){ return CARGO.reduce((a,x)=>a+(c[x.k]||0)*x.cost,0); }
function startBudget(setup){ return setup.bg.budget+(setup.kids?KIDS_BUDGET:0); }

// setup: {bg (a BACKGROUNDS entry), cargo, kids, daily, names, init, name, seed (optional, for tests and the simulator)}
function newState(setup){
  const bg=setup.bg; const cargo={}; for(const c of CARGO) cargo[c.k]=(setup.cargo&&setup.cargo[c.k])||0;
  const names=setup.names||CREWDEF.map(c=>c.def);
  S={bg:bg.id,bgName:bg.name,mult:bg.mult,build:bg.build||1,sciMult:bg.sci||1,init:setup.init,name:setup.name,daily:!!setup.daily,date:today(),kids:!!setup.kids,rescues:0,
     seed: setup.seed || (setup.daily? 'daily-'+today() : 'free-'+Math.random().toString(36).slice(2)),
     budget:startBudget(setup)-cargoCost(cargo),supplies:60+4*(cargo.rations||0),indep:0,science:0,support:50,day:1,imports:0,
     crew:CREWDEF.map((c,i)=>({job:c.job,title:c.title,col:c.col,name:(names[i]||c.def).slice(0,14),here:true})),
     cargo,cargo0:{...cargo},f:{},journal:[],facts:[],tech:[],moments:[],builtTech:{},mapMode:false,picks:{},qi:0,queue:[],over:null,quiz:0,nightNow:false,lostNames:[]};
  // build the mission from the seed
  const pickFrom=(tag,ids)=>ids[Math.floor(rnd(tag)*ids.length)];
  const a=pickFrom('slotA',['dust','stuck','blast']);
  const b=pickFrom('slotB',['leak','ill','quake','tv']);
  const early=rnd('stormWhen')<0.5;
  const evs=Object.keys(EVENTS); const order=evs.map(e=>[rnd('ev'+e),e]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
  S.evOrder=order; S.evUsed=0;
  S.queue=[['core','LANDING'],['core','POWER'],['sit',a],['core','WATER'],['event',0],['core','AIR']].concat(early?[['sit','storm']]:[],[['core','SHELTER']],early?[]:[['sit','storm']],[['core','FOOD'],['event',1],['sit',b],['core','INDUSTRY'],['sit','night'],['event',2],['core','FUTURE']]);
  return S;
}
function current(){ const q=S.queue[S.qi]; if(!q) return null;
  if(q[0]==='core') return {type:'core',id:q[1],key:q[1],...CORE[q[1]]};
  if(q[0]==='sit') return {type:'sit',id:q[1],...SITS[q[1]]};
  // event: next valid one from the shuffled order
  if(!q[2]){ let id=null; while(S.evUsed<S.evOrder.length){ const e=S.evOrder[S.evUsed++]; if(EVENTS[e].ok(S)){ id=e; break; } } q[2]=id||'fans'; }
  return {type:'event',id:q[2],key:'SURPRISE',icon:'alert',...EVENTS[q[2]]}; }
function coreIndex(){ let n=0; for(let i=0;i<S.qi&&i<S.queue.length;i++) if(S.queue[i][0]==='core') n++; return n; }

// what a choice (or event) would do right now, with crew, cargo, background and synergy bonuses applied
function preview(calc){ const r=calc(S); const o={budget:0,supplies:0,indep:0,science:0,support:0,days:0,imports:0,crewLoss:0,...r};
  const f=o.flags||{}; o.syn=[];
  if(o.budget<0){ let m=1; if(o.build) m*=S.build*(crewHere('eng')?0.9:1); if(o.orbit) m*=crewHere('pilot')?0.7:1;
    // systems that reward being combined
    if(S.f.power==='nuclear'&&(f.air==='dust'||f.ind==='smelter')){ m*=0.7; o.syn.push('REACTOR POWER: -30% COST'); }
    if(S.f.bricks&&o.build){ m*=0.8; o.syn.push('MOON BRICKS: -20% COST'); }
    o.budget=Math.round(o.budget*m); }
  if(f.food==='farm'&&S.f.water==='recycle'){ o.flags={...f,loop:1}; o.syn.push('CLOSED LOOP WITH YOUR RECYCLER: -3% SUPPLY USE EACH PHASE'); }
  if(f.end==='fuel'&&S.f.ind==='pad'&&o.budget>0){ o.budget+=PAD_BONUS; o.syn.push('LANDING PAD: +$'+PAD_BONUS+'M FROM SHIPS THAT CAN LAND SAFELY'); }
  if(o.science>0) o.science=Math.round(o.science*S.sciMult*(crewHere('geo')?1.25:1));
  if(S.kids&&o.crewLoss){ o.crewLoss=0; o.kidHurt=1; o.supplies-=5; o.days+=3; }
  // A doctor is part of every starting crew, so the risk with a doctor is the normal one and is not shown as a cut.
  // What the player chose (cargo) is shown as a cut from that; losing the doctor is shown as a raised risk.
  if(o.risk){ const r={...o.risk}; let p=r.p*(S.kids?KIDS_RISK:1); const noDoc=!!r.crew&&!crewHere('doc'); if(r.crew&&!noDoc) p-=0.15;
    const round=x=>Math.min(0.7,Math.round(x*20)/20), base=round(p), by=[];
    const gn= r.guard? (S.cargo[r.guard]||0) : 0; if(gn){ p-=0.15*gn; by.push(CARGO_BY[r.guard].name.toUpperCase()); }
    p=round(p); if(p<0.25){ o.safeBy=by; o.risk=null; } else { r.p=p; r.base=base; r.by=by; r.noDoc=noDoc; r.covered=false; o.risk=r; } }
  return o; }

// apply an outcome object; returns {out, lost, hurt}
function applyOutcome(o,item){
  let out=o.out||''; let lost=null, hurt=null;
  // kids mode: nobody is sent home; a hurt astronaut rests and the base pays in supplies and days
  const lose=(pref,paid)=>{ const m= pref==='ill'? pickCrew('ill',true) : pickCrew('loss'); if(!m) return m;
    if(S.kids){ hurt=m; if(!paid){ o.supplies-=5; o.days+=3; } return m; }
    m.here=false; lost=m; S.lostNames.push(m.name); S.support=Math.max(0,S.support-CREW_LOSS_SUPPORT); return m; };
  if(o.use&&S.cargo[o.use]>0) S.cargo[o.use]--;
  o.roll= o.risk? (S.forceRoll!==undefined? S.forceRoll : rnd('risk'+S.qi)) : 1;   // forceRoll: used only by tools/simulate.js
  if(o.risk&&o.roll<o.risk.p){
    if(o.risk.covered){ S.cargo[o.risk.guard]--; o.usedGuard=o.risk.guard; const m= o.risk.crew? (o.who==='ill'? pickCrew('ill',true) : pickCrew('loss')) : null; out=(o.risk.saved||o.risk.text).replace('{name}',m?m.name:'An astronaut'); }
    else { if(o.risk.crew){ const m=lose(o.who); o.crewLoss=(o.crewLoss||0)+1; out=o.risk.text.replace('{name}',m?m.name:'An astronaut'); } for(const k of ['supplies','budget','support','days','indep','science']) if(o.risk[k]){ o[k]+=o.risk[k]; out=o.risk.text; } o.hit=true; }
  } else if(o.crewLoss||o.kidHurt){ const m=lose(o.who,o.kidHurt); out=out.replace('{name}',m?m.name:'An astronaut'); }
  if(hurt){ o.crewLoss=0; out=hurt.name+' gets hurt and has to rest in the sick bay for a few days. Don’t worry: '+hurt.name+' feels better soon and gets back to work.'; }
  out=out.replace('{name}','An astronaut');
  S.budget+=o.budget; S.supplies=Math.min(100,S.supplies+o.supplies); S.indep=Math.min(100,S.indep+o.indep); S.science=Math.max(0,S.science+o.science);
  S.support=Math.max(0,Math.min(100,S.support+o.support+(o.science>0?Math.round(o.science/5):0))); S.imports+=o.imports; S.day+=o.days;
  if(o.days){ const extra=Math.round(o.days*0.4); S.supplies-=extra; o.delayCost=extra; }
  Object.assign(S.f,o.flags||{});
  return {out,lost,hurt};
}
// supplies used up at the end of every core phase
function drainOf(indep,f){ const cold=(f.site==='floor'?1:0)+(f.home==='inflatable'?1:0), loop=f.loop?3:0; return {drain:Math.max(1,Math.max(3,11-Math.floor(indep/10))+cold-loop),cold,loop}; }
// kids mode: running out of money or supplies brings help from Earth instead of ending the mission. Returns a note, or ''.
function rescue(){
  if(!S.kids) return '';
  let note='';
  if(S.budget<0){ S.budget+=80; S.rescues++; note+='You ran out of money, so people on Earth raised $80M to keep the base going. That costs you '+RESCUE_PTS+' points. '; }
  if(S.supplies<=0){ S.supplies=25; S.rescues++; note+='You ran out of supplies, so an emergency rocket brought more. That costs you '+RESCUE_PTS+' points.'; }
  return note.trim();
}
function checkOver(){
  if(crewCount()<2) S.over='With fewer than two astronauts left, the base could not be run safely. The mission was called home.';
  if(crewCount()<2){} else if(S.supplies<=0){ S.supplies=0; S.over='The base ran out of air, water and food before it could support itself. The crew had to evacuate.'; }
  else if(S.budget<0) S.over='The money ran out. Headquarters cancelled the mission and brought the crew home.';
}

// Resolve the current item with a choice (null for a surprise event). Applies every rule, but does not advance S.qi
// and writes no text for the player: the caller does that. Returns what happened, for the screens to describe.
function step(it,choice){
  const tech=((choice&&val(choice.tech))||it.tech||[]); for(const id of tech) if(!S.tech.includes(id)) S.tech.push(id);
  const o=preview(choice? choice.calc : it.run); const res=applyOutcome(o,it);
  const up={drain:0,fee:0,grants:0,funding:0,cold:0,loop:0,delayCost:o.delayCost||0,help:''};
  if(it.type==='core'){
    S.day+=PHASE_DAYS; const d=drainOf(S.indep,S.f); up.drain=d.drain; up.cold=d.cold; up.loop=d.loop; up.fee=S.imports*10;
    S.supplies-=up.drain; S.budget-=up.fee; up.grants=grants(); up.funding=funding(); S.budget+=up.grants+up.funding;
    S.picks[it.id]={v:S.f[CORE[it.id].flag]};
  } else if(it.type==='sit') S.day+=SIT_DAYS;
  S.supplies=Math.max(0,Math.min(100,S.supplies));
  up.help=rescue();
  checkOver();
  return {o,res,up,tech};
}
// the end of the mission: missing the launch window costs an extra flight
function finalize(){
  if(!S.over&&S.day>DEADLINE){ S.budget-=LATE_FEE; S.support=Math.max(0,S.support-LATE_SUPPORT); return true; }
  return false;
}

// ---------- forecasts shown to the player
// days that the rest of the mission will take on its own, counting the item at S.qi and everything after it
function fixedDaysLeft(from){ let d=0; for(let i=(from===undefined?S.qi:from);i<S.queue.length;i++) d+= S.queue[i][0]==='core'? PHASE_DAYS : S.queue[i][0]==='sit'? SIT_DAYS : 0; return d; }
function corePhasesLeft(from){ let n=0; for(let i=(from===undefined?S.qi:from);i<S.queue.length;i++) if(S.queue[i][0]==='core') n++; return n; }
// spare days before the launch window if nothing else adds delays (negative: that many days late)
function spareDays(extra){ return DEADLINE-(S.day+(extra||0)+fixedDaysLeft()); }
// supplies forecast: how many more phase ends the current supplies last at the current rate of use.
// Situations and surprises can take more, so this is a best case. Returns {drain, phases, short} where short means
// supplies run out before the mission ends.
function supplyForecast(sup,indep,f,from){
  sup= sup===undefined? S.supplies : sup; indep= indep===undefined? S.indep : indep; f=f||S.f;
  const drain=drainOf(indep,f).drain, left=corePhasesLeft(from);
  const phases= sup<=0? 0 : Math.ceil(sup/drain);
  return {drain,phases,left,short:phases<=left};
}
// what a previewed choice would do to the schedule and the supplies, for the warning chips
function choiceForecast(o){
  const days=o.days||0, before=spareDays(), after=before-days;
  const f={...S.f,...(o.flags||{})};
  const sup=Math.min(100,S.supplies+(o.supplies||0))-Math.round(days*0.4);
  const sf=supplyForecast(sup,Math.min(100,S.indep+(o.indep||0)),f);
  return {spareBefore:before,spareAfter:after,supply:sf};
}

// ---------- scoring
function scoreOf(){
  const late=S.day>DEADLINE; const tb= late? -(S.day-DEADLINE)*LATE_PTS : (DEADLINE-S.day)*EARLY_PTS;
  const parts=[['Crew still on the Moon',crewCount()+' x 100',crewCount()*100],['Supplies in reserve',S.supplies+'% x 2',S.supplies*2],['Independence from Earth',S.indep+'% x 6',S.indep*6],['Science',S.science+' x 4',S.science*4],['Public support',S.support+'% x 3',S.support*3],['Budget left','$'+Math.max(0,S.budget)+'M x 0.5',Math.round(Math.max(0,S.budget)*0.5)],[late?'Days past the launch window':'Days ahead of the launch window', late? (S.day-DEADLINE)+' x -'+LATE_PTS : (DEADLINE-S.day)+' x '+EARLY_PTS,tb],['Bonus round',S.quiz+' x 40',S.quiz*40]].concat(S.rescues?[['Help from Earth',S.rescues+' x -'+RESCUE_PTS,-S.rescues*RESCUE_PTS]]:[]);
  const sum=parts.reduce((a,p)=>a+p[2],0); const done=!S.over; return {parts,sum,total:Math.round(sum*S.mult*(done?1:0.5)),done,late};
}
function rankOf(n){ return n>=2300?'LUNAR LEGEND':n>=1900?'BASE COMMANDER':n>=1500?'MISSION SPECIALIST':n>=1000?'ROOKIE ASTRONAUT':'SPACE TOURIST'; }

