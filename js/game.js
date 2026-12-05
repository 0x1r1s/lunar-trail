// Lunar Trail: screens, input, sound and pixel-art drawing.
// Game content lives in js/content.js, js/tech.js and js/kids.js; the rules live in js/engine.js.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICON={
  pin:'<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
  bolt:'<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
  drop:'<path d="M12 3c3 4.5 6 7.7 6 11a6 6 0 0 1-12 0c0-3.3 3-6.5 6-11z"/>',
  air:'<circle cx="9" cy="14" r="5"/><circle cx="17" cy="7" r="3"/>',
  home:'<path d="M3 20h18M5 20v-7a7 7 0 0 1 14 0v7M10 20v-5h4v5"/>',
  storm:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  leaf:'<path d="M12 21v-9"/><path d="M12 12c0-4 3-7 8-7 0 5-3 7-8 7z"/><path d="M12 15c0-3-2.5-5-7-5 0 4 2.5 5 7 5z"/>',
  factory:'<path d="M3 21V9l6 4V9l6 4V4h4v17z"/><path d="M8 17h2M13 17h2"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.6 6.6 0 0 0 20 14.5z"/>',
  flag:'<path d="M5 22V3M5 4h12l-2 4 2 4H5"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c-.5-1-1.5-1.5-3-1.5s-3 .7-3 2 1.5 1.7 3 2 3 .7 3 2-1.5 2-3 2-2.5-.5-3-1.5"/>',
  crew:'<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>',
  box:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  loop:'<path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5 5 0 0 0-9 3M20 12a8 8 0 0 1-14 5l-2 2v-6h6l-2 2a5 5 0 0 0 9-3"/>',
  flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
  heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v5M12 17.5v.5"/>',
  tool:'<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9a4 4 0 0 1-2-2z"/>',
  radio:'<path d="M12 12v9M8 21h8"/><circle cx="12" cy="10" r="2"/><path d="M7 5a7 7 0 0 0 0 10M17 5a7 7 0 0 1 0 10"/>',
  cross:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  batt:'<rect x="3" y="7" width="16" height="10"/><path d="M21 10v4M7 10v4M11 10v4"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">'+ICON[k]+'</svg>';

// ---------- sound
let AC=null, soundOn=true; try{ soundOn=localStorage.getItem('lunar-trail-sound')!=='off'; }catch(e){}
function tone(f,d,when,type,vol){ if(!AC) return; const o=AC.createOscillator(), g=AC.createGain(); o.type=type||'square'; o.frequency.value=f; const t0=AC.currentTime+(when||0); g.gain.setValueAtTime(vol||0.05,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0+d+0.02); }
function sfx(n){ if(!soundOn) return; try{ if(!AC){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; AC=new A(); } if(AC.state==='suspended') AC.resume();
  if(n==='click') tone(660,0.05); else if(n==='pick') tone(520,0.06); else if(n==='confirm'){ tone(440,0.08); tone(660,0.1,0.08); }
  else if(n==='good'){ tone(523,0.09); tone(659,0.09,0.09); tone(784,0.14,0.18); } else if(n==='bad'){ tone(220,0.16,0,'sawtooth'); tone(165,0.25,0.14,'sawtooth'); }
  else if(n==='alert'){ tone(880,0.12); tone(660,0.12,0.16); tone(880,0.12,0.32); tone(660,0.12,0.48); }
  else if(n==='win'){ [523,659,784,1047,784,1047].forEach((f,i)=>tone(f,0.14,i*0.12)); } else if(n==='lose'){ [392,330,262,196].forEach((f,i)=>tone(f,0.22,i*0.2,'sawtooth')); }
  else if(n==='phase'){ [392,494,587,784].forEach((f,i)=>tone(f,0.12,i*0.11)); for(let i=0;i<8;i++) tone(90+((i%2)*14),0.05,0.55+i*0.28,'triangle',0.03); }
  else if(n==='roll'){ for(let i=0;i<12;i++) tone(300+(i%2)*90,0.03,i*0.14,'square',0.035); }
  else if(n==='launch'){ for(let i=0;i<10;i++) tone(120+i*45,0.09,i*0.06,'sawtooth',0.04); } }catch(e){} }
function setSound(on){ soundOn=on; try{ localStorage.setItem('lunar-trail-sound',on?'on':'off'); }catch(e){} const b=$('set-sound'); if(b){ b.textContent= on?'ON':'OFF'; b.setAttribute('aria-pressed',String(on)); } }

function swapText(el,on,kid){ if(!el) return; if(el.dataset.orig===undefined) el.dataset.orig=i18nEnglish(el); el.textContent= on? kid : el.dataset.orig; }
const kidsOn=()=> S? !!S.kids : !!setup.kids;
const kv=(v,o)=> typeof v==='function'? v(S,o||{}) : v;
function kidEntry(it){ return S&&S.kids? (it.type==='event'? KE[it.id] : KC[it.id]) : null; }
function kidChoice(it,i){ const e=kidEntry(it); return e&&e.c? e.c[i] : null; }
function kw(t){ if(!kidsOn()) return t; for(const [a,b] of KUI.chips) t=t.split(a).join(b); return t; }
function ktitle(it){ const e=kidEntry(it); return e&&e.title? e.title : it.title; }
function clabel(it,c,i){ const k=kidChoice(it,i); return k&&k.l? kv(k.l) : val(c.label); }
function bonusOf(job){ const d=CREWDEF.find(c=>c.job===job); return kidsOn()? KUI.bonus[job] : (d?d.bonus:''); }
function kfirst(t){ const m=String(t).match(/^.*?[.!?](\s|$)/); return m? m[0].trim() : t; }
const TECH_IDS=Object.keys(TECH); const NKEY='lunar-trail-notebook';
function notebook(){ try{ const a=JSON.parse(localStorage.getItem(NKEY)||'[]'); return a.filter(x=>TECH[x]); }catch(e){ return []; } }
function unlockTech(ids){ try{ const a=notebook(); let ch=false; for(const id of ids) if(TECH[id]&&!a.includes(id)){ a.push(id); ch=true; } if(ch) localStorage.setItem(NKEY,JSON.stringify(a)); }catch(e){} updateNbBtn(); }
function updateNbBtn(){ const b=$('go-notebook'); if(b) b.textContent='LAB NOTEBOOK '+notebook().length+'/'+TECH_IDS.length; }
function techHtml(id){ const t=TECH[id]; if(!t) return '';
  if(kidsOn()&&KTECH[id]) return '<div class="tech"><small>SCIENCE CARD</small><h3>'+esc(KTECH[id][0])+'</h3><p>'+esc(KTECH[id][1])+'</p></div>';
  let h='<div class="tech"><small>TECH FILE</small><h3>'+esc(t.name)+'</h3><div class="tk">THE REAL THING</div><p>'+esc(t.real)+'</p><div class="tk">HOW IT WORKS</div><p>'+esc(t.how)+'</p>';
  if(t.uses) h+='<div class="tk">WHAT WE CAN DO WITH IT</div><ul class="uses">'+t.uses.map(u=>'<li><b>'+esc(u[0])+'.</b> '+esc(u[1])+'</li>').join('')+'</ul>';
  if(t.rx) h+='<div class="tk">REACTION</div><p class="rx">'+esc(t.rx)+'</p>';
  h+='<div class="tk">NUMBERS</div><div class="numsbox"><table class="nums"><tbody>'+t.nums.map(n=>'<tr><td>'+esc(n[0])+'</td><td>'+esc(n[1])+'</td><td><span class="kind k-'+n[2].charAt(0)+'">'+n[2]+'</span></td></tr>').join('')+'</tbody></table></div>';
  h+='<div class="tk">READINESS</div><p class="ready">'+esc(t.ready)+'</p><div class="tk">SOURCE</div><p>'+(t.src[1]?'<a href="'+esc(t.src[1])+'" target="_blank" rel="noopener">'+esc(t.src[0])+'</a>':esc(t.src[0]))+'</p></div>'; return h; }
function openTech(ids,back){ const m=$('tech-modal'); $('tech-body').innerHTML=ids.map(techHtml).join(''); $('tech-back').hidden=!back; m.classList.add('on'); m.querySelector('.pane').scrollTop=0; }
function openNotebook(){ const have=notebook(); const m=$('tech-modal');
  $('tech-body').innerHTML='<div class="tech"><small>LAB NOTEBOOK</small><h3>'+have.length+' of '+TECH_IDS.length+' tech files found</h3><p>Every machine and hazard you meet on a mission adds its tech file here. Different choices unlock different files.</p><div class="nbgrid" id="nbgrid"></div></div>';
  const g=$('nbgrid'); for(const id of TECH_IDS){ const ok=have.includes(id); const b=document.createElement('button'); b.type='button'; b.className='nb'+(ok?'':' off'); b.textContent= ok? TECH[id].name : 'NOT FOUND YET'; b.disabled=!ok; if(ok) b.addEventListener('click',()=>{ sfx('click'); openTech([id],true); }); g.appendChild(b); }
  $('tech-back').hidden=true; m.classList.add('on'); m.querySelector('.pane').scrollTop=0; }

// ---------- state
let sel=-1, mode='choose', last=null, setup={bg:null,daily:true,deep:false,names:CREWDEF.map(c=>c.def),cargo:{},kids:false}; try{ setup.deep=localStorage.getItem('lunar-trail-deep')==='1'; setup.kids=localStorage.getItem('lunar-trail-kids')==='1'; }catch(e){}
const deep=()=>setup.deep&&!(S&&S.kids);
I18N.namesFn=()=> (S? S.crew.map(m=>m.name).concat([S.name,S.init]) : setup.names.concat([setup.name||'',setup.init||'']));
i18nStart();
function newGame(){ newState(setup); FX=[]; GHOST=null; chooser=null; }
function chipsFor(o,actual){
  const a=[];
  if(o.budget<0) a.push(['-$'+(-o.budget)+'M','bad']); if(o.budget>0) a.push(['+$'+o.budget+'M','good']);
  if(o.supplies) a.push([(o.supplies>0?'+':'')+o.supplies+' SUPPLIES',o.supplies>0?'ice':'bad']);
  if(o.indep) a.push(['+'+o.indep+' INDEPENDENCE','warn']);
  if(o.science>0) a.push(['+'+o.science+' SCIENCE','sci']);
  if(o.support) a.push([(o.support>0?'+':'')+o.support+' SUPPORT',o.support>0?'good':'bad']);
  if(!actual){ const sup=o.support+(o.science>0?Math.round(o.science/5):0); const d=Math.round(Math.max(0,o.science)*0.2+sup*0.4); if(Math.abs(d)>=2) a.push([(d>0?'+':'-')+'$'+Math.abs(d)+'M INCOME EACH PHASE',d>0?'good':'bad']); }
  for(const s of o.syn||[]) a.push(['SYNERGY: '+s,'sci']);
  if(o.days) a.push(['+'+o.days+(o.days===1?' DAY':' DAYS'),'warn']);
  if(o.crewLoss) a.push(['-'+o.crewLoss+' CREW','bad']);
  if(o.imports) a.push(['RESUPPLY $10M EACH PHASE','bad']);
  if(o.use) a.push(['USES '+CARGO_BY[o.use].name.toUpperCase(),'ice']);
  // the risk shown already includes what lowers it, so say so and name the reason right next to it
  if(!actual&&o.risk){ const p=Math.round(o.risk.p*100), b=Math.round((o.risk.base||o.risk.p)*100);
    a.push([b>p? p+'% RISK, DOWN FROM '+b+'%' : p+'% RISK','warn']);
    if(o.risk.by.length) a.push(['CUT BY '+o.risk.by.join(' AND '),'good']);
    if(o.risk.noDoc) a.push(['HIGHER WITH NO DOCTOR','bad']); }
  if(!actual){ const fc=choiceForecast(o);
    if(o.days>0&&fc.spareAfter<0) a.push([fc.spareBefore>=0? 'MISSES THE LAUNCH WINDOW BY '+(-fc.spareAfter)+(fc.spareAfter===-1?' DAY':' DAYS') : (o.days===1?'1 MORE DAY':o.days+' MORE DAYS')+' LATE','bad']);
    else if(o.days>0&&fc.spareAfter<=5) a.push(['LEAVES '+fc.spareAfter+(fc.spareAfter===1?' DAY':' DAYS')+' SPARE','warn']);
    const sf=fc.supply, now=supplyForecast();
    if(sf.short&&sf.phases<=SUPPLY_WARN_PHASES) a.push([sf.phases===0?'SUPPLIES RUN OUT NOW':'SUPPLIES RUN OUT IN '+sf.phases+(sf.phases===1?' PHASE':' PHASES'),'bad']);
    else if(now.short&&now.phases<=SUPPLY_WARN_PHASES&&!sf.short) a.push(['SUPPLIES LAST TO THE END','good']); }
  if(!actual&&o.safeBy&&o.safeBy.length) a.push(['RISK REMOVED BY '+o.safeBy.join(' AND '),'good']);
  if(!a.length) a.push(['NO COST','good']);
  return a.map(([t,k])=>'<span class="chip c-'+k+'">'+esc(kw(t))+'</span>').join('');
}
// ---------- screens
function show(id){ for(const s of document.querySelectorAll('.screen')) s.classList.toggle('on',s.id===id); window.scrollTo(0,0); }
function buildSetup(){
  const host=$('roles'); host.innerHTML='';
  BACKGROUNDS.forEach(r=>{ const b=document.createElement('button'); b.className='card'; b.type='button'; b.setAttribute('aria-pressed','false');
    b.setAttribute('aria-pressed',String(setup.bg===r)); b.innerHTML='<h3>'+r.name+'</h3><p>'+(setup.kids?KUI.bg[r.id]:r.desc)+'</p><div class="tags">'+r.tags.map(([t,k])=>'<span class="t-'+k+'">'+t+'</span>').join('')+'</div>';
    b.addEventListener('click',()=>{ sfx('pick'); setup.bg=r; for(const x of host.children) x.setAttribute('aria-pressed',String(x===b)); checkSetup(); }); host.appendChild(b); });
  const mh=$('modes'); mh.innerHTML='';
  [[true,'DAILY MISSION',setup.kids?KUI.modes[0]:'Everyone in the world gets the same surprises today. The fairest way to compete.'],[false,'FREE PLAY',setup.kids?KUI.modes[1]:'A fresh mix of situations and surprises every time.']].forEach(([d,t,p])=>{
    const b=document.createElement('button'); b.className='card'; b.type='button'; b.setAttribute('aria-pressed',String(setup.daily===d)); b.innerHTML='<h3>'+t+'</h3><p style="margin:0">'+p+'</p>';
    b.addEventListener('click',()=>{ sfx('pick'); setup.daily=d; for(const x of mh.children) x.setAttribute('aria-pressed',String(x===b)); }); mh.appendChild(b); });
  const ah=$('ages'); ah.innerHTML='';
  [[true,'KIDS (8 TO 12)','Simpler words, a bigger budget and smaller risks. Nobody gets sent home: hurt astronauts rest and get better, and if you run out of money or supplies, Earth sends help.'],[false,'TEENS AND ADULTS','The full challenge. Astronauts can be sent home, and the mission ends if the money or supplies run out.']].forEach(([d,t,p])=>{
    const b=document.createElement('button'); b.className='card'; b.type='button'; b.setAttribute('aria-pressed',String(setup.kids===d)); b.innerHTML='<h3>'+t+'</h3><p style="margin:0">'+p+'</p>';
    b.addEventListener('click',()=>{ sfx('pick'); setup.kids=d; try{ localStorage.setItem('lunar-trail-kids',d?'1':'0'); }catch(e){} buildSetup(); }); ah.appendChild(b); });
  $('levels-wrap').hidden=setup.kids;
  const lh=$('levels'); lh.innerHTML='';
  [[false,'EXPLORER','The story and the key facts. Tech files are one tap away if you get curious.'],[true,'ENGINEER','Real machines, chemical reactions and yields shown as you play, and a tougher bonus round.']].forEach(([d,t,p])=>{
    const b=document.createElement('button'); b.className='card'; b.type='button'; b.setAttribute('aria-pressed',String(setup.deep===d)); b.innerHTML='<h3>'+t+'</h3><p style="margin:0">'+p+'</p>';
    b.addEventListener('click',()=>{ sfx('pick'); setup.deep=d; try{ localStorage.setItem('lunar-trail-deep',d?'1':'0'); }catch(e){} for(const x of lh.children) x.setAttribute('aria-pressed',String(x===b)); }); lh.appendChild(b); });
  swapText(document.querySelector('#scr-crew .hint'),setup.kids,KUI.crewHint);
  const cg=$('crewgrid'); cg.innerHTML='';
  CREWDEF.forEach((c,i)=>{ const d=document.createElement('div'); d.className='card'; d.innerHTML='<label for="cn'+i+'" style="color:'+c.col+'">'+c.title.toUpperCase()+'</label><input class="in" id="cn'+i+'" maxlength="14" autocomplete="off"><p>'+(setup.kids?KUI.bonus[c.job]:c.bonus)+'</p>';
    cg.appendChild(d); const inp=d.querySelector('input'); inp.value=setup.names[i]; inp.addEventListener('input',()=>{ setup.names[i]=inp.value.trim(); }); });
}
function checkSetup(){ const i=$('in-init').value.toUpperCase().replace(/[^A-Z0-9]/g,''); $('in-init').value=i; $('go-crew').disabled=!(i.length>=1&&setup.bg); }
const CRATE_COL={parts:'#9aa3b0',rations:'#6ec6ff',batt:'#f5c542',shelter:'#4ade80',med:'#f87171',radio:'#c4a1ff',seeds:'#9ad89a'};
function buildCargo(){
  for(const c of CARGO) if(setup.cargo[c.k]===undefined) setup.cargo[c.k]=0;
  $('cg-start').textContent='$'+startBudget(setup)+'M';
  swapText(document.querySelector('#scr-cargo .hint'),setup.kids,KUI.cargoHint); swapText(document.querySelector('#scr-cargo .warn p'),setup.kids,KUI.cargoWarn);
  const depot=$('depot'), bay=$('bay'), note=$('pack-note'); depot.innerHTML='';
  const say=(m,bad)=>{ note.textContent=m; note.style.color= bad?'var(--bad)':'var(--muted)'; if(bad){ const L=$('lander'); L.classList.remove('shake'); void L.offsetWidth; L.classList.add('shake'); sfx('bad'); } };
  const why=c=>{ const mass=cargoMass(setup.cargo), cost=cargoCost(setup.cargo); if(setup.cargo[c.k]>=c.max) return setup.kids? 'You already have enough '+c.name.toLowerCase()+'!' : 'You already have as much '+c.name.toLowerCase()+' as could ever be useful.'; if(mass+c.mass>MASS_MAX) return 'Too heavy: the lander can only carry '+MASS_MAX+' tonnes.'; if(startBudget(setup)-cost-c.cost<150) return 'You need to keep at least $150M for the mission itself.'; return ''; };
  const add=k=>{ const c=CARGO_BY[k], w=why(c); if(w){ say(w,true); return; } setup.cargo[k]++; sfx('pick'); say(c.name+' loaded.'); refresh(); };
  const remove=k=>{ if(setup.cargo[k]>0){ setup.cargo[k]--; sfx('click'); say(CARGO_BY[k].name+' taken out.'); refresh(); } };
  const overBay=e=>{ const rc=$('l-body').getBoundingClientRect(); return e.clientX>=rc.left-20&&e.clientX<=rc.right+20&&e.clientY>=rc.top-20&&e.clientY<=rc.bottom+30; };
  const refresh=()=>{ const mass=cargoMass(setup.cargo), cost=cargoCost(setup.cargo);
    $('cg-mass').textContent=mass+' / '+MASS_MAX+' TONNES'; $('cg-mass').className='px'+(mass>=MASS_MAX?' over':''); $('cg-left').textContent='$'+(startBudget(setup)-cost)+'M';
    bay.innerHTML=''; for(const c of CARGO) for(let n=0;n<setup.cargo[c.k];n++){ const b=document.createElement('button'); b.type='button'; b.className='block'+(c.mass>1?' wide':''); b.style.background=CRATE_COL[c.k]; b.innerHTML=icon(c.icon)+'<span></span>'; b.querySelector('span').textContent=({parts:'PARTS',rations:'SUPPLIES',batt:'BATTERY',shelter:'SHELTER',med:'MED',radio:'RADIO',seeds:'SEEDS'})[c.k]; b.setAttribute('aria-label','Take out '+c.name); b.addEventListener('click',()=>remove(c.k)); bay.appendChild(b); }
    for(const c of CARGO){ const row=$('dp-'+c.k), left=c.max-setup.cargo[c.k]; row.querySelector('.left').textContent= left+' OF '+c.max+' LEFT'; row.classList.toggle('out',!!why(c)); }
    const sink=Math.round(mass*1.5); $('l-body').style.transform='translateY('+sink+'px)';
    $('l-legs').innerHTML='<path d="M44 '+(4+sink)+' L14 62 M196 '+(4+sink)+' L226 62 M70 '+(6+sink)+' L52 62 M170 '+(6+sink)+' L188 62" fill="none" stroke="#9197a0" stroke-width="5"/><path d="M2 62h26M212 62h26M42 62h20M178 62h20" stroke="#c8ccd2" stroke-width="6"/><path d="M0 68h240" stroke="#3d4b6b" stroke-width="3"/>'; };
  for(const c of CARGO){ const row=document.createElement('div'); row.className='drow'; row.id='dp-'+c.k;
    row.innerHTML='<button type="button" class="crate'+(c.mass>1?' wide':'')+'" style="background:'+CRATE_COL[c.k]+'" aria-label="Load '+c.name+'">'+icon(c.icon)+'</button><div class="dinfo"><h3 class="px"></h3><p></p></div><div class="dmeta px"><span>$'+c.cost+'M</span><span>'+c.mass+' t</span><span class="left"></span></div>';
    row.querySelector('h3').textContent=c.name; row.querySelector('p').textContent=setup.kids?KUI.cargo[c.k]:c.desc; depot.appendChild(row);
    const tile=row.querySelector('.crate');
    row.addEventListener('click',e=>{ if(e.target.closest('.crate')) return; add(c.k); });
    tile.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); add(c.k); } });
    tile.addEventListener('pointerdown',e=>{ if(e.button) return; e.preventDefault(); const sx=e.clientX, sy=e.clientY; let ghost=null;
      const move=ev=>{ if(!ghost&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>6){ ghost=tile.cloneNode(true); ghost.classList.add('dragging'); document.body.appendChild(ghost); }
        if(ghost){ ghost.style.left=ev.clientX+'px'; ghost.style.top=ev.clientY+'px'; $('lander').classList.toggle('over',overBay(ev)); } };
      const up=ev=>{ window.removeEventListener('pointermove',move); window.removeEventListener('pointerup',up); window.removeEventListener('pointercancel',up); $('lander').classList.remove('over');
        if(ghost){ ghost.remove(); if(ev.type==='pointerup'&&overBay(ev)) add(c.k); else say('Drop the crate on the lander to load it.'); } else if(ev.type==='pointerup') add(c.k); };
      window.addEventListener('pointermove',move); window.addEventListener('pointerup',up); window.addEventListener('pointercancel',up); }); }
  note.textContent='\u00a0'; refresh();
}
// short forecast lines under the supplies and day tiles
function supplyNote(){ const f=supplyForecast(); if(!f.left) return {t:'',lvl:''};
  if(f.short) return {t:(S.kids?'RUNS OUT IN ':'OUT IN ')+f.phases+(f.phases===1?' PHASE':' PHASES'),lvl:f.phases<=SUPPLY_WARN_PHASES?'alert':'caution'};
  return {t:'-'+f.drain+'% A PHASE',lvl:''}; }
function dayNote(){ if(!S.queue||S.qi>=S.queue.length) return {t:'',lvl:''}; const d=spareDays();
  if(d<0) return {t:(-d)+' DAYS LATE',lvl:'alert'};
  return {t:d+(d===1?' DAY':' DAYS')+' SPARE',lvl:d<=5?'caution':''}; }
// one-sentence warning after each turn, when the supplies or the schedule are heading for trouble
function statusWarnings(){ const out=[]; const f=supplyForecast(), d=spareDays();
  if(f.short) out.push(S.kids? 'Watch out! At this rate, your supplies run out in '+f.phases+(f.phases===1?' phase.':' phases.')+' Pick choices that add supplies or make things on the Moon.'
    : 'At this rate, supplies run out in '+f.phases+(f.phases===1?' phase':' phases')+', before the mission ends. Choices that add supplies or independence will stretch them.');
  if(d<0) out.push(S.kids? 'You are running late: at this speed you will miss the rocket home by '+(-d)+' days.' : 'On the current schedule you will miss the launch window by '+(-d)+' days, costing '+LATE_PTS+' points a day and an extra flight.');
  else if(d<=5) out.push(S.kids? 'Only '+d+' spare days left before the rocket home! Pick quick choices.' : 'Only '+d+(d===1?' day':' days')+' to spare before the launch window. Anything slow from here will make you late.');
  return out.join(' '); }
function renderStats(prev){
  const inc=income(), sn=supplyNote(), dn=dayNote(); const fc=n=>n.t?'<span class="fc">'+esc(n.t)+'</span>':'';
  const defs=[['budget','s-budget','coin','BUDGET','$'+S.budget+'M'+(inc?'<span class="lg"> '+(inc>0?'+':'-')+'$'+Math.abs(inc)+'/PH</span>':'')],['crew','s-crew','crew','CREW',crewCount()+'<span class="lg"> / 4</span>'],['supplies','s-sup','box','SUPPLIES',S.supplies+'%'+fc(sn),sn.lvl],['indep','s-ind','loop','INDEPENDENCE',S.indep+'%'],['science','s-sci','flask','SCIENCE',String(S.science)],['support','s-supp','heart','SUPPORT',S.support+'%'],['day','s-day','clock','DAY',S.day+'<span class="lg"> / '+DEADLINE+'</span>'+fc(dn),dn.lvl]];
  const cur={budget:S.budget,crew:crewCount(),supplies:S.supplies,indep:S.indep,science:S.science,support:S.support,day:S.day};
  $('stats').innerHTML=defs.map(([k,c,ic,l,v,lvl])=>'<div class="stat '+c+(lvl?' '+lvl:'')+(prev&&prev[k]!==cur[k]?' flash':'')+'"'+(k==='supplies'&&sn.t?' title="'+esc(S.kids?'How long your supplies last if you keep using them this fast':'Forecast at the current rate of use. Situations and surprises can use more.')+'"':k==='day'?' title="'+esc((S.kids?'The rocket home leaves on day ':'Launch window: day ')+DEADLINE)+'"':'')+'>'+icon(ic)+'<div><small>'+(S.kids&&KUI.stats[l]||l)+'</small><b>'+v+'</b></div></div>').join('');
  return cur;
}
function renderSide(){
  const ci=Math.min(coreIndex(),CORE_ORDER.length-1);
  $('timeline').innerHTML=CORE_ORDER.map((k,i)=>'<li class="'+(i<ci?'done':i===ci&&!S.over?'now':'')+'"><span class="ico">'+icon(CORE[k].icon)+'</span><span>'+k+'<small>'+(i<ci?'DONE':i===ci?'NOW':'PENDING')+'</small></span></li>').join('');
  const cl=$('crewlist'); cl.innerHTML='';
  for(const m of S.crew){ const li=document.createElement('li'); if(!m.here) li.className='gone'; li.innerHTML='<span class="dot" style="background:'+m.col+'"></span><span><b></b><small></small></span>'; li.querySelector('b').textContent=m.name; li.querySelector('small').textContent=m.title+(m.here?'':', back on Earth'); if(m.here){ const d=CREWDEF.find(c=>c.job===m.job); const bn=document.createElement('span'); bn.className='cbonus'; bn.textContent=bonusOf(m.job); li.lastChild.appendChild(bn); } cl.appendChild(li); }
  const cb=$('crewbar'); if(cb){ cb.innerHTML=''; for(const m of S.crew){ const d=CREWDEF.find(c=>c.job===m.job); const el=document.createElement('button'); el.type='button'; el.className='cchip'+(m.here?'':' gone');
      el.title=m.name+', '+m.title.toLowerCase()+(m.here? '. '+bonusOf(m.job) : ', back on Earth.'); el.setAttribute('aria-label',el.title); el.innerHTML='<i style="background:'+m.col+'"></i><b></b>'; el.querySelector('i').textContent=m.name.charAt(0).toUpperCase(); el.querySelector('b').textContent=m.name; cb.appendChild(el); } }
  const gb=$('cargobar'); if(gb){ gb.innerHTML=''; for(const c of CARGO){ if(!S.cargo0[c.k]||c.k==='rations') continue; const el=document.createElement('button'); el.type='button'; el.className='gchip'+(S.cargo[c.k]?'':' gone'); el.title=c.name+': '+S.cargo[c.k]+' left'; el.setAttribute('aria-label',el.title); el.style.setProperty('--gc',CRATE_COL[c.k]); el.innerHTML=icon(c.icon)+'<b>'+S.cargo[c.k]+'</b>'; gb.appendChild(el); } }
  const cg=$('cargolist'); cg.innerHTML=''; let any=false;
  for(const c of CARGO){ if(!S.cargo0[c.k]||c.k==='rations') continue; any=true; const li=document.createElement('li'); li.innerHTML='<span>'+c.name+'</span><b>'+S.cargo[c.k]+' LEFT</b>'; cg.appendChild(li); }
  if(!any){ const li=document.createElement('li'); li.textContent='You packed no extra cargo.'; cg.appendChild(li); }
  const ul=$('journal'); ul.innerHTML=''; if(!S.journal.length){ const li=document.createElement('li'); li.textContent='The journey begins...'; ul.appendChild(li); }
  for(const j of S.journal.slice().reverse()){ const li=document.createElement('li'); const b=document.createElement('b'); b.textContent=j[0]; li.appendChild(b); li.appendChild(document.createTextNode(j[1])); ul.appendChild(li); }
}
function dots(){ return '<div class="dots" aria-hidden="true">'+S.queue.map((s,i)=>'<i class="'+(i<S.qi?'done':i===S.qi?'now':'')+'"></i>').join('')+'</div>'; }
function renderGame(prev){
  zoomOut();
  $('g-name').textContent=S.name; $('g-role').innerHTML='<span>'+esc(S.bgName)+'</span><span>, callsign </span><span translate="no">'+esc(S.init)+'</span>'+(S.daily?'<span>, daily mission</span>':'');
  const ci=Math.min(coreIndex(),CORE_ORDER.length-1); $('g-phase').textContent='PHASE: '+CORE_ORDER[ci]+'  '+(ci+1)+'/'+CORE_ORDER.length;
  renderStats(prev); renderSide();
  const host=$('sit');
  if(mode==='choose'){
    const it=current(); S.nightNow=!!it.night; S.stormNow= it.id==='storm'; S.sitNow= it.type==='sit'? it.id : null; if(it.id==='quake') addFx('quake'); if(it.id==='leak') addFx('meteor',{fx:0.55});
    if(it.type==='event'){ resolve(it,null); return; }
    host.innerHTML=dots()+'<div class="dk-l"><div class="sit-head'+(it.type==='sit'?' event':'')+'"><span class="ico">'+icon(it.icon)+'</span><div><small>'+esc(it.key)+'</small><h1>'+esc(ktitle(it))+'</h1></div></div><p class="sit-text">'+esc(kidEntry(it)&&kidEntry(it).text? kv(kidEntry(it).text) : it.text(S))+'</p></div><div class="dk-r"><p class="your">&gt; YOUR DECISION</p><div class="choices" id="choices"></div><button class="btn confirm" id="confirm" disabled>CONFIRM DECISION</button></div>';
    const ch=$('choices');
    const pickChoice=i=>{ sel=i; sfx('pick'); ch.querySelectorAll('.choice').forEach((x,n)=>x.setAttribute('aria-pressed',String(n===i))); $('confirm').disabled=false; setGhost(i); };
    chooser= it.type==='core'? {key: it.id==='LANDING'?'site':PHASE_KEY[it.id], flags: it.choices.map(c=>preview(c.calc).flags||{}), labels: it.choices.map((c,i)=>clabel(it,c,i)), pick: pickChoice} : null;
    S.mapMode= it.type==='core'&&it.id==='LANDING'; GHOST=null; setGhost(sel);
    it.choices.forEach((c,i)=>{ const o=preview(c.calc); const tech=(val(c.tech)||[]).filter(x=>TECH[x]); const w=document.createElement('div'); w.className='cwrap'; const b=document.createElement('button'); b.className='choice'; b.type='button'; b.setAttribute('aria-pressed',String(i===sel));
      const kc=kidChoice(it,i); b.innerHTML='<b>'+esc(clabel(it,c,i))+'</b><span class="d">'+esc(kc&&kc.d? kv(kc.d) : val(c.desc))+'</span>'+(deep()&&tech.length?'<span class="spec">'+esc(TECH[tech[0]].line)+'</span>':'')+'<span class="chips">'+chipsFor(o,false)+'</span>';
      b.addEventListener('click',()=>pickChoice(i));
      b.addEventListener('pointerenter',()=>setGhost(i)); b.addEventListener('focus',()=>setGhost(i));
      b.addEventListener('pointerleave',()=>setGhost(sel)); b.addEventListener('blur',()=>setGhost(sel)); w.appendChild(b);
      if(tech.length){ const k=document.createElement('button'); k.type='button'; k.className='peek'; k.textContent='HOW DOES THIS WORK?'; k.addEventListener('click',()=>{ sfx('click'); openTech(tech); }); w.appendChild(k); }
      ch.appendChild(w); });
    if(it.tech){ const k=document.createElement('button'); k.type='button'; k.className='peek'; k.textContent='WHAT IS GOING ON HERE?'; k.addEventListener('click',()=>{ sfx('click'); openTech(it.tech); }); host.querySelector('.sit-text').after(k); }
    $('confirm').disabled=sel<0; $('confirm').addEventListener('click',()=>{ if(sel>=0) resolve(it,it.choices[sel]); });
    if(it.id==='storm'||it.type==='sit'&&it.icon==='alert') sfx('alert');
    if(S.mapMode) sceneFocus(0.5); else if(chooser&&SLOT[chooser.key]) sceneFocus(SLOT[chooser.key][0]);
  } else {
    const r=last; const endNow=S.over||S.qi>=S.queue.length;
    host.innerHTML=dots()+'<div class="dk-l"><div class="sit-head'+(r.type!=='core'?' event':'')+'"><span class="ico">'+icon(r.icon)+'</span><div><small>'+esc(r.key)+'</small><h1>'+esc(r.label)+'</h1></div></div><div class="result"><p class="out">'+esc(r.out)+'</p><div class="chips">'+chipsFor(r.o,true)+'</div>'+(r.upkeep?'<p class="upkeep">'+esc(r.upkeep)+'</p>':'')+'</div></div><div class="dk-r"><div class="result">'+(r.fact?'<div class="factbox"><small>'+(S.kids?'COOL FACT':'MISSION FACT')+'</small><p>'+esc(r.fact)+'</p></div>':'')+(r.tech||[]).map(id=>'<details class="techd"'+(deep()?' open':'')+'><summary>'+(S.kids?'SCIENCE CARD: '+esc(KTECH[id][0].toUpperCase()):'TECH FILE: '+esc(TECH[id].name.toUpperCase()))+'</summary>'+techHtml(id)+'</details>').join('')+'</div><button class="btn confirm" id="next">'+(endNow?(S.over?'SEE YOUR SCORE':'BONUS ROUND'):'CONTINUE')+' <span aria-hidden="true">&gt;</span></button></div>';
    $('next').addEventListener('click',()=>{ sfx('click'); S.nightNow=false; S.stormNow=false; S.sitNow=null; if(S.over){ finish(); } else if(S.qi>=S.queue.length){ startQuiz(); } else { const go=()=>{ mode='choose'; sel=-1; renderGame(); window.scrollTo(0,0); }; if(last.type==='core') phaseComplete(last.key,go); else go(); } });
    $('next').focus({preventScroll:true});
    if(r.type==='core') sceneFocus(r.key==='LANDING'? 0.16 : (SLOT[PHASE_KEY[r.key]]||[0.3])[0]);
  }
}
function resolve(it,choice){
  chooser=null; GHOST=null; S.mapMode=false;
  const prev={budget:S.budget,crew:crewCount(),supplies:S.supplies,indep:S.indep,science:S.science,support:S.support,day:S.day};
  const {o,res,up,tech:tech0}=step(it,choice); const tech=tech0.filter(x=>TECH[x]); unlockTech(tech);
  if(it.type==='core'&&tech.length) S.builtTech[it.id==='LANDING'?'lander':PHASE_KEY[it.id]]=tech;
  const ci= choice? it.choices.indexOf(choice) : -1; const label= choice? clabel(it,choice,ci) : ktitle(it).toUpperCase();
  const ke=kidEntry(it), kc= ke? (choice? (ke.c||[])[ci] : ke) : null;
  if(kc){ const t= res.hurt? (kc.hurt? kc.hurt(res.hurt.name) : null) : o.usedGuard? kv(kc.saved,o) : o.hit? kv(kc.hit,o) : kv(kc.out,o); if(t) res.out=t; }
  { const sev=(res.lost?200:0)+(o.hit?60:0)+Math.max(0,-o.supplies)*4+Math.max(0,-o.budget)*0.6+o.days*3+Math.max(0,-o.support)*3;
    const gain=Math.max(0,o.science)*3+Math.max(0,o.support)*3+Math.max(0,o.budget)*0.6+Math.max(0,o.supplies)*2+o.indep*3;
    const k=(it.type==='event'?'SURPRISE':(it.key||it.id));
    if(res.lost||o.hit||(it.type==='event'&&sev>gain)) S.moments.push({k,t:res.out,bad:sev});
    else if((o.risk&&choice)||o.use||(it.type==='event'&&gain>sev)) S.moments.push({k,t:res.out,good:gain+(o.risk?50:0)+(o.use?30:0)}); }
  let upkeep='';
  if(it.type==='core'){
    const {drain,fee,cold,loop}=up, g=up.grants, fu=up.funding;
    if(S.kids){ upkeep='Your crew used up '+drain+'% of the supplies this phase.'+(fee?' Deliveries from Earth cost $'+fee+'M.':'')+(cold?' It is so cold that the heaters needed extra.':'')+(loop?' Your greenhouse and water recycler work together, so you used '+loop+'% less!':'');
      if(g) upkeep+=' Scientists on Earth paid you $'+g+'M for your discoveries!';
      if(fu>0) upkeep+=' Your fans sent $'+fu+'M!'; else if(fu<0) upkeep+=' Not enough people are cheering for you, so you lost $'+(-fu)+'M.'; }
    else { upkeep='Living on the Moon this phase used '+drain+'% of your supplies'+(fee?' and $'+fee+'M in resupply flights.':'.')+(cold?' Extra heating is part of that.':'')+(loop?' Your greenhouse and water recycler work as a closed loop and saved '+loop+'%.':'');
      if(g) upkeep+=' Your science earned $'+g+'M in research grants.';
      if(fu>0) upkeep+=' Public support brought in $'+fu+'M of funding.'; else if(fu<0) upkeep+=' With public support below 50%, you lost $'+(-fu)+'M of funding.'; }
    S.picks[it.id].label=label.charAt(0)+label.slice(1).toLowerCase();
  }
  if(up.delayCost) upkeep=(upkeep?upkeep+' ':'')+(S.kids?'Waiting around used up another '+up.delayCost+'% of supplies.':'The delay used another '+up.delayCost+'% of supplies.');
  S.journal.push([it.key||it.id, label.charAt(0)+label.slice(1).toLowerCase()+'.'+(res.lost?' '+res.lost.name+' went home.':'')+(res.hurt?' '+res.hurt.name+' was hurt but got better.':'')]);
  const fact=(kc&&kv(kc.fact,o))||(ke&&kv(ke.fact,o))||o.fact|| (o.factKey&&it.fact? it.fact[o.factKey] : (typeof it.fact==='string'? it.fact : ''));
  if(fact) S.facts.push(fact);
  if(up.help){ S.journal.push(['HELP FROM EARTH',up.help]); upkeep=(upkeep?upkeep+' ':'')+up.help; }
  last={type:it.type,key:it.key||it.id,icon:it.icon,label,out:res.out,o,upkeep,fact,tech};
  S.qi++; mode='result';
  if(!S.over&&S.qi<S.queue.length){ const w=statusWarnings(); if(w) last.upkeep=(last.upkeep?last.upkeep+' ':'')+w; }
  const bad= res.lost||o.hit||S.over|| (o.supplies<-9) || (o.budget<-40&&it.type==='event');
  const snd= S.over?'lose': bad?'bad': it.type==='event'&&(o.support>0||o.science>0)?'good':'confirm';
  fxFor(it,choice,o,res);
  const showResult=quiet=>{ if(!quiet||S.over) sfx(snd); startFx(); renderGame(prev); window.scrollTo(0,0); };
  if(o.risk&&choice) riskReveal(o,label,()=>showResult(true)); else showResult(false);
}

// ---------- phase complete: a short drive across the Moon
const TSPR={
 LANDING:['...gggg...','..gwwwwg..','..gwBBwg..','.ssssssss.','.ssssssss.','..d....d..','.d......d.','dd......dd'],
 solar:['bBbBbBbB','BbBbBbBb','bBbBbBbB','BbBbBbBb','bBbBbBbB','BbBbBbBb','...dd...','...dd...','...dd...','...dd...','..dddd..'],
 nuclear:['......X......','.....www.....','ww...www...ww','ww..wwwww..ww','wwddwwwwwddww','ww..wwcww..ww','ww..wwcww..ww','....wwwww....','....wwwww....','...ddddddd...'],
 weak:['.gggg.','gyyyyg','gyyyyg','dddddd'],
 WATER:['...X...','...d...','..dgd..','..d.d..','.d.g.d.','.dgggd.','.d.g.d.','d..g..d','d..g..d','.yyyyy.','.ddddd.'],
 AIR:['..www....ggg.','.wwwwd..ggggd','.wFFFd..ggggd','.wwwwd..ggggd','.wwwwd..ggggd','.wwwwd..ggggd','.dwwdd..dggdd'],
 SHELTER:['....gwwwwwwg....','..gwwwwwwwwwwg..','.gwwwwwwwwwwwwg.','gwwWWwwwwwwWWwwd','gwwWWwwwwwwWWwwd','gwwwwwwkkwwwwwwd','gwwwwwwkkwwwwwwd'],
 FOOD:['...GGGGGGGGGG...','.GGgGGGgGGGgGGG.','GGGgGGGgGGGgGGGG','GNNgNNNgNNNgNNGG','GNNgNNNgNNNgNNGG'],
 INDUSTRY:['.....RR..','.....rr..','.rrrrrrr.','rrRrrrRrr','rrFFFrrrr','rrFFFrRrr','RRRRRRRRR'],
 crate:['dddddd','dyyyyd','dyyyyd','dddddd'],
};
const TPAL={w:'#eceff2',g:'#c8ccd2',d:'#9197a0',k:'#3d424b',b:'#213f72',B:'#6f9bd6',y:'#e0b13a',r:'#a8643f',R:'#7a4930',n:'#5bc08d',N:'#2f8a55',s:'#d9b24a',c:'#9fd3ff',W:'#ffd36b',G:'#9ad89a',F:'#ff9a3a',X:'#ff5a4a'};
function drawTravel(cv,t,phase){
  const W=320,H=140,G=100; if(cv.width!==W) cv.width=W; if(cv.height!==H) cv.height=H; const c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
  const R=(x,y,w,h,col)=>{ c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),w,h); };
  const disc=(cx,cy,r,col)=>{ c.fillStyle=col; for(let j=-r;j<=r;j++){ const hw=Math.round(Math.sqrt(r*r-j*j)); c.fillRect(Math.round(cx-hw),Math.round(cy+j),hw*2+1,1); } };
  const dark= S&&S.f.site==='floor';
  R(0,0,W,H,'#000');
  for(let i=0;i<70;i++){ const x=(Math.floor(hsh(i,2)*W)-Math.floor(t*0.004))%W, y=Math.floor(hsh(i,4)*(G-20)); const b=hsh(i,6); if(b<0.5&&hsh(i,Math.floor(t/600)+9)>0.8) continue; R((x+W)%W,y,1,1,b>0.85?'#fff':b>0.5?'#a9b2c6':'#5d667c'); }
  disc(250,26,9,'#2c6fb8'); disc(248,24,6,'#4a8fd6'); R(244,22,5,1,'#e8f3ff'); R(249,27,5,1,'#e8f3ff'); R(252,20,3,2,'#3fa06a'); R(243,27,3,2,'#3fa06a');
  if(!dark){ c.fillStyle='rgba(255,220,130,0.2)'; for(let j=-11;j<=11;j++){ const hw=Math.round(Math.sqrt(121-j*j)); c.fillRect(40-hw,34+j,hw*2+1,1); } disc(40,34,7,'#ffe9a8'); disc(40,34,5,'#fffbe6'); }
  const o1=t*0.012, o2=t*0.03, o3=t*0.07;
  for(let x=0;x<W;x++){ const u=x+o1; const h=Math.round(22+9*Math.sin(u*0.021+1)+5*Math.sin(u*0.063)+3*Math.sin(u*0.151+2)); R(x,G-h,1,h,dark?'#12151b':'#3b4048'); if(!dark&&Math.sin(u*0.063)>0.3) R(x,G-h,1,2,'#565b64'); }
  for(let x=0;x<W;x++){ const u=x+o2; const h=Math.round(9+4*Math.sin(u*0.034+3)+3*Math.sin(u*0.09+1)+2*Math.sin(u*0.21)); R(x,G-h,1,h,dark?'#1b1f27':'#62676f'); if(!dark) R(x,G-h,1,1,'#8a8f97'); }
  R(0,G,W,H-G,dark?'#262b34':'#9499a1'); R(0,G,W,1,dark?'#333944':'#b9bdc3');
  for(let i=0;i<120;i++){ const x=((Math.floor(hsh(i,31)*W*2)-Math.floor(o3))%(W)+W)%W, y=G+3+Math.floor(hsh(i,33)*(H-G-4)); R(x,y,hsh(i,35)>0.6?2:1,1,hsh(i,37)>0.5?(dark?'#1e222a':'#7e838b'):(dark?'#2d323c':'#a5aab1')); }
  for(let i=0;i<5;i++){ const x=((Math.floor(hsh(i,41)*W*2)-Math.floor(o3))%(W*2)+W*2)%(W*2)-20, y=G+14+Math.floor(hsh(i,43)*16), rx=6+Math.floor(hsh(i,45)*6); for(let j=-2;j<=2;j++){ const hw=Math.round(rx*Math.sqrt(1-j*j/6.5)); R(x-hw,y+j,hw*2,1,dark?'#1e222a':'#7e838b'); } R(x-rx+1,y+2,rx*2-2,1,dark?'#333944':'#b9bdc3'); }
  // what you just built slides past in the background
  let key=phase; if(phase==='POWER') key=S.f.power==='nuclear'?'nuclear':S.f.solar?'solar':'weak'; if((phase==='WATER'&&S.f.water==='import')||(phase==='AIR'&&S.f.air==='import')||(phase==='FOOD'&&S.f.food==='import')||(phase==='INDUSTRY'&&S.f.ind==='import')) key='crate';
  const rows=TSPR[key]||TSPR.crate, sw=Math.max(...rows.map(r=>r.length))*2, px=Math.round(W+30-(t*0.055)%(W+140));
  rows.forEach((r,j)=>{ for(let i=0;i<r.length;i++){ const ch=r[i]; if(ch!=='.') R(px+i*2,G-rows.length*2+j*2,2,2,TPAL[ch]); } });
  if(!dark) R(px+sw-2,G+1,Math.round(rows.length*2.2),2,'rgba(0,0,0,0.25)');
  // rover
  const rx=118, bob=Math.round(Math.sin(t/160)*1), by=G-1+bob;
  if(!dark) R(rx+2,G+2,54,2,'rgba(0,0,0,0.28)');
  R(rx,by-16,44,9,'#eceff2'); R(rx,by-16,44,1,'#ffffff'); R(rx,by-8,44,1,'#c8ccd2'); R(rx+26,by-25,18,10,'#eceff2'); R(rx+26,by-25,18,1,'#fff'); R(rx+30,by-23,11,6,'#213f72'); R(rx+30,by-23,5,2,'#6f9bd6');
  R(rx+2,by-19,20,3,'#d9b24a'); R(rx+2,by-19,20,1,'#f3d985'); R(rx+8,by-30,1,11,'#9197a0'); R(rx+5,by-31,7,1,'#eceff2'); R(rx+8,by-33,1,2,Math.floor(t/400)%2?'#ff5a4a':'#8a2f2a');
  const crew= S? S.crew.filter(m=>m.here) : []; crew.slice(0,3).forEach((m,i)=>{ R(rx+31+i*3,by-21,2,2,'#eceff2'); R(rx+31+i*3,by-19,2,1,m.col); });
  for(const wx of [6,22,38]){ disc(rx+wx,by-3,5,'#2e333b'); disc(rx+wx,by-3,2,'#9197a0'); const a=t/120+wx; R(rx+wx+Math.round(Math.cos(a)*3.5),by-3+Math.round(Math.sin(a)*3.5),1,1,'#c8ccd2'); R(rx+wx-Math.round(Math.cos(a)*3.5),by-3-Math.round(Math.sin(a)*3.5),1,1,'#c8ccd2'); }
  // dust thrown up behind the wheels: with no air it flies in clean arcs
  for(let i=0;i<9;i++){ const ph=((t/700)+i/9)%1; const dx=rx-4-ph*34, dy=G-1-Math.sin(ph*Math.PI)*(8+hsh(i,71)*8); R(dx,dy,ph<0.5?2:1,1,dark?'#4a505b':'#c2c6cc'); }
  // one astronaut bounding ahead in low gravity
  if(crew.length){ const ph=(t/620)%1, hop=Math.round(Math.sin(ph*Math.PI)*13), ax=196, ay=G-hop; if(!dark) R(ax-1,G+2,7-Math.round(hop/4),1,'rgba(0,0,0,0.25)');
    R(ax,ay-13,5,5,'#eceff2'); R(ax+2,ay-12,3,3,'#d9b24a'); R(ax-1,ay-8,7,6,'#eceff2'); R(ax-2,ay-8,1,5,'#c8ccd2'); R(ax-1,ay-6,7,1,crew[crew.length-1].col); R(ax+(ph<0.5?0:1),ay-2,2,2,'#c8ccd2'); R(ax+3+(ph<0.5?1:0),ay-2,2,2,'#eceff2'); }
  if(dark){ R(0,0,W,H,'rgba(5,9,28,0.2)'); R(rx+30,by-23,11,6,'#ffd36b'); c.fillStyle='rgba(255,230,160,0.10)'; c.beginPath(); c.moveTo(rx+44,by-14); c.lineTo(rx+110,G-2); c.lineTo(rx+110,G+8); c.lineTo(rx+44,by-9); c.fill(); }
}
let pcTimer=null;
function phaseComplete(done,then){
  const still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches; const dur= still?1400:3000;
  const nextKey=CORE_ORDER[Math.min(coreIndex(),CORE_ORDER.length-1)];
  const host=$('sit'); host.innerHTML='<div class="pc"><small>PHASE COMPLETE</small><h1></h1><div class="view"><canvas id="pcv" width="320" height="140" role="img" aria-label="The crew drive on across the Moon"></canvas></div><p class="adv"></p><div class="pbar" aria-hidden="true">'+'<i></i>'.repeat(24)+'</div><button class="peek" id="pc-skip" type="button">SKIP</button></div>';
  host.querySelector('h1').textContent=done; host.querySelector('.adv').textContent='ADVANCING TO '+nextKey+'...';
  const segs=host.querySelectorAll('.pbar i'), cv=$('pcv'), t0=performance.now(); let finished=false;
  const end=()=>{ if(finished) return; finished=true; clearInterval(pcTimer); pcTimer=null; then(); };
  sfx('phase'); drawTravel(cv,0,done);
  pcTimer=setInterval(()=>{ const el=performance.now()-t0; const p=Math.min(1,el/dur); const n=Math.floor(p*segs.length); segs.forEach((s,i)=>s.classList.toggle('on',i<n)); if(!still) drawTravel(cv,el,done); if(p>=1) end(); },60);
  $('pc-skip').addEventListener('click',()=>{ sfx('click'); end(); });
  host.scrollIntoView({block:'nearest'});
}

// ---------- risk check: show the roll before the outcome
function riskReveal(o,label,then){
  const still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches; const spin= still?300:1900, hold=1500;
  const p=Math.round(o.risk.p*100), roll=Math.min(99,Math.floor(o.roll*100)), hit=o.roll<o.risk.p, saved=hit&&!!o.usedGuard;
  const host=$('sit');
  host.innerHTML='<div class="pc rk"><small>RISK CHECK</small><h1></h1><p class="rk-odds"></p><div class="rmeter"><div class="rdanger" style="width:'+p+'%"></div><div class="rneedle" id="rneedle"></div></div><div class="rlabels"><span>TROUBLE</span><span>SAFE</span></div><p class="rk-verdict" id="rk-verdict">&nbsp;</p><p class="rk-note" id="rk-note">&nbsp;</p><button class="peek" id="rk-skip" type="button">SKIP</button></div>';
  host.querySelector('h1').textContent=label; host.querySelector('.rk-odds').textContent=p+'% chance of trouble'+(o.risk.by.length?(S.kids?', already made safer by ':', already lowered by ')+o.risk.by.join(' and ').toLowerCase():'');
  const needle=$('rneedle'), t0=performance.now(); let phase=0, timer=null, ended=false;
  const place=x=>{ needle.style.left=Math.max(0,Math.min(100,x))+'%'; };
  const reveal=()=>{ if(phase) return; phase=1; place(roll+0.5);
    const v=$('rk-verdict'); v.textContent= saved? 'SAVED BY YOUR '+CARGO_BY[o.usedGuard].name.toUpperCase() : hit? (S.kids?'UH OH!':'FAILURE') : (S.kids?'PHEW, IT WORKED!':'SUCCESS'); v.className='rk-verdict '+(saved?'sv':hit?'ko':'ok');
    $('rk-note').textContent= S.kids? 'The arrow stopped at '+roll+'. Anything below '+p+' means trouble.' : 'The marker landed on '+roll+'. Anything below '+p+' meant trouble.'; sfx(saved?'confirm':hit?'bad':'good'); setTimeout(end,hold); };
  const end=()=>{ if(ended) return; ended=true; clearInterval(timer); then(); };
  sfx('roll'); place(50);
  timer=setInterval(()=>{ if(phase) return; const u=Math.min(1,(performance.now()-t0)/spin); const k=(1-u)*(1-u); place(roll+0.5+k*55*Math.sin(u*17)); if(u>=1) reveal(); },40);
  $('rk-skip').addEventListener('click',()=>{ if(!phase) reveal(); else end(); });
  host.scrollIntoView({block:'nearest'});
}

// ---------- picture effects tied to what just happened
const PHASE_KEY={POWER:'power',WATER:'water',AIR:'air',SHELTER:'home',FOOD:'food',INDUSTRY:'ind',FUTURE:'end'};
const SLOT={power:[0.9,60,36],water:[0.675,34,36],air:[0.55,40,30],home:[0.31,66,22],food:[0.445,46,14],ind:[0.785,48,30],end:[0.185,26,30]};
let ZOOM=null, zoomOut=()=>{}, zoomTrack=()=>{}, sceneFocus=()=>{};   // close-up view of something tapped in the picture
let GHOST=null, HITS=[], chooser=null; const MOONC={}, MAPUI={show:false,items:[],W:1,hint:null};          // preview of a hovered choice, clickable regions of the picture, current decision
function setGhost(i){ if(!chooser){ GHOST=null; return; } if(i===null||i===undefined||i<0){ GHOST=null; return; } GHOST={idx:i,key:chooser.key,flags:chooser.flags[i]||{}}; }
let FX=[];
const FXDUR={landing:2800,cargo:5200,build:2900,launch:2600,meteor:1500,signal:3400,quake:1900,dark:4400};
function addFx(type,o,delay,pending){ const now=performance.now(); FX=FX.filter(e=>(e.pending||now<e.t0+e.dur+400)&&!(e.type===type&&(type!=='build'||e.key===(o&&o.key)))); FX.push(Object.assign({type,dur:FXDUR[type],delay:delay||0,pending:!!pending,t0: pending? 1e15 : now+(delay||0)},o||{})); }
function startFx(){ const now=performance.now(); for(const e of FX) if(e.pending){ e.pending=false; e.t0=now+e.delay; } }
function fxFor(it,choice,o,res){
  const KEY=PHASE_KEY;
  if(it.type==='core'){ if(it.id==='LANDING') addFx('landing',null,0,true); else { addFx('cargo',null,0,true); addFx('build',{key:KEY[it.id]},1900,true); } }
  else if(it.id==='night'&&o.flags&&o.flags.power==='nuclear'){ addFx('cargo',null,0,true); addFx('build',{key:'power'},1900,true); }
  else if(it.id==='tv'&&o.support>0) addFx('signal',null,0,true);
  else if(it.id==='delay'||(it.id==='leak'&&choice===it.choices[2])||(it.id==='blast'&&choice===it.choices[2])) addFx('cargo',null,0,true);
  else if(it.id==='strike') addFx('meteor',{fx:0.885},0,true);
  else if(it.id==='eclipse') addFx('dark',null,0,true);
  if(o.orbit||res.lost) addFx('launch',{dx:8},it.type==='core'?700:0,true);
  if(it.id==='FUTURE'&&o.flags&&o.flags.end==='he3') addFx('launch',{dx:8},4600,true);
}

// ---------- quiz
let qz=null;
function startQuiz(){
  const pool=QUIZ.filter(q=>S.facts.some(f=>f.includes(q.key))).map(q=>[rnd('q'+q.key),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  if(S.kids){ const kq=S.tech.filter(id=>KQUIZ[id]).map(id=>[rnd('kq'+id),KQUIZ[id]]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,3); for(let i=0;kq.length<3;i++) kq.push(KQUIZ_GENERAL[i]);
    qz={qs:kq,i:0,right:0}; $('quiz-hint').textContent='Three quick questions about your mission. Each right answer gives you 40 points!'; show('scr-quiz'); renderQuiz(); return; }
  let qs=[]; if(deep()){ qs=S.tech.filter(id=>TECH[id].quiz).map(id=>[rnd('tq'+id),TECH[id].quiz]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,3); }
  for(const q of pool){ if(qs.length>=3) break; qs.push(q); } for(let i=0;qs.length<3;i++) qs.push(GENERAL_Q[i]);
  qz={qs,i:0,right:0}; $('quiz-hint').textContent= deep()? 'Three questions from the tech files you opened up. Each right answer adds 40 points.' : 'Three questions from your mission. Each right answer adds 40 points.'; show('scr-quiz'); renderQuiz();
}
function renderQuiz(){
  const q=qz.qs[qz.i]; const host=$('quiz'); const opts=q.a.map((t,i)=>[rnd('qo'+qz.i+t),t,i===0]).sort((a,b)=>a[0]-b[0]);
  host.innerHTML='<div class="qz"><small>QUESTION '+(qz.i+1)+' OF 3</small><h3></h3><div class="choices" id="qopts"></div><p class="fb" id="qfb"></p><button class="btn confirm" id="qnext" hidden></button></div>';
  host.querySelector('h3').textContent=q.q; const box=$('qopts'); let done=false;
  opts.forEach(([_,t,ok])=>{ const b=document.createElement('button'); b.className='choice'; b.type='button'; const s=document.createElement('b'); s.style.fontFamily='"IBM Plex Sans",sans-serif'; s.style.fontWeight='500'; s.style.marginBottom='0'; s.textContent=t; b.appendChild(s);
    b.addEventListener('click',()=>{ if(done) return; done=true; if(ok){ qz.right++; b.dataset.state='right'; $('qfb').textContent=S.kids?'YES! +40 POINTS':'CORRECT. +40 POINTS'; $('qfb').style.color='var(--good)'; sfx('good'); }
      else { b.dataset.state='wrong'; for(const x of box.children) if(x.dataset.ok==='1') x.dataset.state='right'; $('qfb').textContent=S.kids?'NOT QUITE! THE RIGHT ANSWER IS SHOWN IN GREEN.':'NOT QUITE. THE ANSWER IS HIGHLIGHTED.'; $('qfb').style.color='var(--bad)'; sfx('bad'); }
      const n=$('qnext'); n.hidden=false; n.textContent= qz.i<2? 'NEXT QUESTION >' : 'SEE YOUR SCORE >'; n.focus({preventScroll:true}); });
    b.dataset.ok= ok?'1':'0'; box.appendChild(b); });
  $('qnext').addEventListener('click',()=>{ sfx('click'); if(qz.i<2){ qz.i++; renderQuiz(); } else { S.quiz=qz.right; finish(); } });
}

// ---------- scoring, badges, real plans
function badges(done){
  const mass=cargoMass(S.cargo0);
  return [
   ['NOBODY LEFT BEHIND','All four astronauts stayed on the Moon.',done&&crewCount()===4],
   ['ZERO IMPORTS','Never relied on regular deliveries from Earth.',done&&S.imports===0],
   ['MADE ON THE MOON','Reached 80% independence.',S.indep>=80],
   ['ICE MINER','Got your water from lunar ice.',S.f.water==='ice'],
   ['NIGHT OWL','Survived the lunar night on batteries.',done&&!!S.f.nightBatt],
   ['PACKED LIGHT','Launched with 4 tonnes of cargo or less.',done&&mass<=4],
   ['CROWD FAVOURITE','Finished with 80% public support.',done&&S.support>=80],
   ['AHEAD OF SCHEDULE','Finished 30 days before the launch window.',done&&S.day<=DEADLINE-30],
   ['TOP OF THE CLASS','Got all three bonus questions right.',S.quiz===3],
   ['ON A SHOESTRING','Completed the mission as Lead Scientist.',done&&S.bg==='scientist'],
  ];
}
function finish(){
  if(finalize()) S.journal.push(['LAUNCH WINDOW','Missed the crew rotation window. An extra flight cost $'+LATE_FEE+'M.']);
  const sc=scoreOf();
  $('e-title').textContent= sc.done?'MISSION COMPLETE':'MISSION ABORTED'; $('e-title').className= sc.done?'ok':'ko';
  let why= sc.done? 'Your base is up and running. '+(S.indep>=70?'It makes most of what it needs from the Moon itself.':S.indep>=40?'It still leans on Earth, but it is learning to live off the land.':'It depends on Earth for almost everything, which will be hard to keep paying for.') : S.over;
  if(sc.done&&sc.late) why+=' You missed the crew rotation window, which cost an extra flight.';
  if(S.kids) why= sc.done? 'Your Moon base is up and running! '+(S.indep>=70?'It makes almost everything it needs from the Moon.':S.indep>=40?'It still needs some help from Earth, but it is learning to look after itself.':'It still needs Earth for almost everything.')+(sc.late?' You took a bit too long, so an extra rocket had to be sent.':'')+(S.rescues?' Earth had to help you '+(S.rescues>1?S.rescues+' times.':'once.'):'') : S.over;
  if(S.lostNames.length) why+=' '+S.lostNames.join(' and ')+(S.lostNames.length>1?' were':' was')+' sent home along the way.';
  $('e-why').textContent=why;
  $('e-score').textContent=sc.total.toLocaleString('en'); $('e-rank').textContent=rankOf(sc.total);
  const bd=$('e-bd'); bd.innerHTML='';
  const row=(a,b)=>{ const tr=document.createElement('tr'); const t1=document.createElement('td'), t2=document.createElement('td'); t1.textContent=a; t2.textContent=b; tr.appendChild(t1); tr.appendChild(t2); bd.appendChild(tr); };
  sc.parts.forEach((p,i)=>{ const lb= S.kids? (KUI.score[i]||(sc.late?'Days late':'Days early')) : p[0]; row(lb+' ('+p[1]+')',String(p[2])); });
  row(S.bgName+' multiplier','x'+S.mult); if(!sc.done) row('Mission not completed','x0.5'); row('TOTAL',sc.total.toLocaleString('en'));
  const done8=CORE_ORDER.filter(k=>S.picks[k]).length;
  $('e-tiles').innerHTML=[['PHASES',done8+'/'+CORE_ORDER.length],['BUDGET','$'+S.budget+'M'],['CREW',crewCount()+'/4'],['SUPPLIES',S.supplies+'%'],['INDEPENDENCE',S.indep+'%'],['SUPPORT',S.support+'%'],['DAY',String(S.day)]].map(([a,b])=>'<div class="tile"><b>'+b+'</b><small>'+(S.kids&&KUI.stats[a]||a)+'</small></div>').join('');
  const mh=$('e-moments'); mh.innerHTML='';
  const sect=(title,cls,list)=>{ if(!list.length) return; const h=document.createElement('h2'); h.textContent=title; h.className=cls; mh.appendChild(h); const ul=document.createElement('ul'); ul.className='moments';
    for(const m of list){ const li=document.createElement('li'); const b=document.createElement('b'); b.textContent=m.k; li.appendChild(b); li.appendChild(document.createTextNode(m.t)); ul.appendChild(li); } mh.appendChild(ul); };
  sect('WHAT WENT WRONG','ko',S.moments.filter(m=>m.bad).sort((a,b)=>b.bad-a.bad).slice(0,3));
  sect('WHAT WENT RIGHT','ok',S.moments.filter(m=>m.good).sort((a,b)=>b.good-a.good).slice(0,sc.done?3:2));
  if(!mh.children.length){ const pz=document.createElement('p'); pz.className='note'; pz.style.margin='0 0 10px'; pz.textContent='A quiet mission: no disasters and no lucky breaks.'; mh.appendChild(pz); }
  $('e-tip').textContent= S.over? (S.budget<0? 'Every import adds $10M to each later phase. Make at least your water or your air on the Moon, and pack a lighter lander.'
      : crewCount()<2? 'Crew risks add up. Shield the habitat before the solar storm, pack medical supplies, and don’t gamble with people twice.'
      : 'Supplies ran out before your own machines could take over. One early import, or a few units of Extra supplies, buys the time you need.')
    : sc.late? 'You missed the launch window. Slow projects add up, so choose one or two long builds, not all of them.'
    : S.indep<50? 'Your base still leans on Earth. Mining ice or making oxygen from dust early pays off in every later phase.'
    : crewCount()<4? 'You finished, but not everyone stayed. A full crew is worth 100 points each, more than most gambles pay.'
    : 'A strong mission. For a higher score, try the crater floor or the Lead Scientist’s tight budget.';
  if(S.kids) $('e-tip').textContent= S.rescues? 'Earth had to help you out. Next time, spend a little less at the start, and pick choices that earn money every phase, like science and talking to your fans.'
    : sc.late? 'You were a bit slow. Try picking fewer things that take a long time to build.'
    : S.indep<50? 'Try making your own water or air on the Moon instead of buying it from Earth. It saves money every phase!'
    : 'Great job, commander! Next time, try the dark crater or the Lead Scientist for a bigger challenge.';
  const bh=$('e-badges'); bh.innerHTML=''; badges(sc.done).forEach(([t,d,ok],i)=>{ if(S.kids) d=KUI.badges[i]; const el=document.createElement('div'); el.className='bdg'+(ok?'':' off'); el.innerHTML='<b>'+t+'</b><span>'+d+'</span>'; bh.appendChild(el); });
  const nh=$('e-nasa'); nh.innerHTML='';
  for(const k of CORE_ORDER){ const p=S.picks[k]; if(!p) continue; const n=NASA[k]; const ok=n.match.includes(p.v); const el=document.createElement('div'); el.className='nasa';
    el.innerHTML='<div class="k">'+k+'</div><div class="v"><div class="mine"></div><b class="'+(ok?'y':'n')+'">'+(ok?(S.kids?'JUST LIKE THE REAL PLANS':'CLOSE TO CURRENT PLANS'):(S.kids?'YOUR OWN IDEA':'A DIFFERENT PATH'))+'</b><p></p></div>'; el.querySelector('.mine').textContent='You chose: '+p.label; el.querySelector('p').textContent=S.kids?KUI.nasa[k]:n.line; nh.appendChild(el); }
  swapText(nh.previousElementSibling,S.kids,'Here is how your choices compare with what real space agencies are planning. Plans can change!');
  $('e-nb').textContent= S.kids? 'You found '+S.tech.length+' science cards on this mission. Your lab notebook now has '+notebook().length+' of '+TECH_IDS.length+'. Play again to find the rest!' : 'This mission opened '+S.tech.length+' tech files. Your lab notebook now holds '+notebook().length+' of '+TECH_IDS.length+'. Other choices unlock the rest.';
  show('scr-end'); drawBase($('cv2'),performance.now()); sfx(sc.done?'win':'lose');
  let played=1; try{ played=(Number(localStorage.getItem('lunar-trail-played'))||0)+1; localStorage.setItem('lunar-trail-played',String(played)); }catch(e){}
  const better=localScores().filter(r=>Number(r.score)>sc.total).length;
  $('e-place').textContent= better<30||played<=30? 'RANK #'+(better+1)+' OF '+played+(played===1?' MISSION':' MISSIONS')+' ON THIS DEVICE' : 'OUTSIDE THE TOP 30 OF '+played+' MISSIONS ON THIS DEVICE';
  lastResult={score:sc.total,rank:rankOf(sc.total),done:sc.done,name:S.name,daily:S.daily,date:S.date,stats:'CREW '+crewCount()+'/4   INDEPENDENCE '+S.indep+'%   DAY '+S.day};
  $('share-note').textContent='\u00a0';
  submitScore({initials:S.init,mission:S.name,role:(S.kids?'Kids, ':'')+S.bgName,score:sc.total,done:sc.done,at:Date.now(),date:S.daily?S.date:''});
}

// ---------- pixel-art Moon for the logo
function pixelMoon(cv,t){ const n=cv.width, c=cv.getContext('2d'); c.clearRect(0,0,n,n); const r=n*0.43, cx=n/2-0.5, cy=n/2-0.5, k=n/50;
  const maria=[[-9,-9,8],[5,-7,5.5],[9,-1,5],[-13,2,6.5],[-3,4,4.5],[11,7,3.5],[-7,-1,4],[3,-15,3.5]], crat=[[2,13,2.6],[-10,12,1.8],[14,-9,1.6],[-16,-6,1.5],[7,16,1.4],[-3,-17,1.3],[16,3,1.2],[-1,-3,1.2],[-15,9,1.1]];
  if(n>=40) for(let i=0;i<14;i++){ const sx=Math.floor(hsh(i,201)*n), sy=Math.floor(hsh(i,203)*n); if(Math.hypot(sx-cx,sy-cy)>r+2&&hsh(i,Math.floor((t||0)/800)+7)>0.25){ c.fillStyle= i%4? '#8793ad':'#ffffff'; c.fillRect(sx,sy,1,1); } }
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const dx=x-cx, dy=y-cy, d=Math.hypot(dx,dy); if(d>r) continue;
    let v=200; for(const m of maria) if(Math.hypot(dx-m[0]*k,dy-m[1]*k)<m[2]*k) v=146;
    for(const q of crat){ const dd=Math.hypot(dx-q[0]*k,dy-q[1]*k); if(dd<q[2]*k) v= (dx-q[0]*k+dy-q[1]*k)<0? 120 : 226; }
    v+= Math.round((hsh(x,y)-0.5)*10);
    const lit=(dx*0.85+dy*0.35)/r; if(lit>0.72) v=Math.round(v*0.34); else if(lit>0.45) v=Math.round(v*0.55); else if(lit>0.2) v=Math.round(v*0.8); else if(lit<-0.6) v=Math.min(245,v+18);
    if(d>r-1) v=Math.round(v*0.7);
    c.fillStyle='rgb('+v+','+(v+3)+','+(v+9)+')'; c.fillRect(x,y,1,1); } }
function drawLogos(t){ const a=$('logo-moon'), b=$('badge-moon'); if(a) pixelMoon(a,t); if(b&&!b.dataset.done){ pixelMoon(b,0); b.dataset.done='1'; } }

// ---------- landing map labels: real text laid over the picture, so it stays sharp at any size
function syncMap(){ const box=$('maplabels'); if(!box) return; if(!MAPUI.show||!chooser){ if(!box.hidden) box.hidden=true; return; } box.hidden=false;
  const cvm=$('cv'), vr=box.parentElement.getBoundingClientRect(), cr=cvm.getBoundingClientRect(), k=cr.width/MAPUI.W, ox=cr.left-vr.left, oy=cr.top-vr.top;
  for(const it of MAPUI.items){ let el=box.querySelector('[data-idx="'+it.idx+'"]');
    if(!el){ el=document.createElement('button'); el.type='button'; el.dataset.idx=it.idx; const n=it.idx;
      el.addEventListener('click',()=>{ if(chooser) chooser.pick(n); }); el.addEventListener('pointerenter',()=>setGhost(n)); el.addEventListener('pointerleave',()=>setGhost(sel)); el.addEventListener('focus',()=>setGhost(n)); el.addEventListener('blur',()=>setGhost(sel)); box.appendChild(el); }
    if(el.textContent!==it.label) el.textContent=it.label; const cls='maplab '+it.al+(it.on?' on':''); if(el.className!==cls) el.className=cls;
    // keep each label on screen: as wide as the room between its pin and the edge (long names wrap), and below the stat bar
    const x=Math.round(ox+it.x*k); el.style.left=x+'px'; el.style.top=Math.round(oy+it.y*k)+'px';
    el.style.maxWidth=Math.max(90,(it.al==='right'? x : vr.width-x)-6)+'px';
    const st=$('stats'), sr=st&&st.offsetParent? st.getBoundingClientRect() : null, er=el.getBoundingClientRect();
    if(sr&&er.top<sr.bottom+4&&er.right>sr.left&&er.left<sr.right) el.style.top=Math.round(oy+it.y*k+(sr.bottom+4-er.top))+'px'; }
  let h=box.querySelector('.maphint'); if(!h){ h=document.createElement('div'); h.className='maphint'; h.textContent='TAP A SITE ON THE MOON'; box.appendChild(h); }
  h.style.left=Math.round(ox+MAPUI.hint.x*k)+'px'; h.style.top=Math.round(oy+MAPUI.hint.y*k)+'px';
  // on a narrow screen long site names wrap and can cover the hint; the pins say the same thing, so drop it then
  const hr=h.getBoundingClientRect(); h.style.visibility=[...box.querySelectorAll('.maplab')].some(l=>{ const r=l.getBoundingClientRect(); return r.bottom>hr.top+2&&r.top<hr.bottom&&r.right>hr.left&&r.left<hr.right; })? 'hidden' : ''; }

// ---------- share
let lastResult=null;
function shareText(){ const r=lastResult; // each sentence is translated on its own; the link stays as it is
  return tr('I scored '+r.score.toLocaleString('en')+' on Lunar Trail'+(r.daily?', daily mission '+r.date:'')+'.')+' '+tr('Rank: '+r.rank+'.')+' '+tr(r.done?'My Moon base made it.':'My Moon base did not make it.')+' '+tr('Can you beat me?')+' '+location.href.split('#')[0]; }
async function doShare(){ if(!lastResult) return; const text=shareText(); const note=$('share-note');
  try{ if(navigator.share){ await navigator.share({title:'Lunar Trail',text}); note.textContent='Shared.'; return; } }catch(e){ if(e&&e.name==='AbortError') return; }
  try{ await navigator.clipboard.writeText(text); note.textContent='Result copied. Paste it anywhere to share.'; }
  catch(e){ note.textContent=text; } }
function saveImage(){ if(!lastResult) return; const r=lastResult; const c=document.createElement('canvas'); c.width=1200; c.height=630; const x=c.getContext('2d');
  x.fillStyle='#080b12'; x.fillRect(0,0,1200,630); x.strokeStyle='#2a3550'; x.lineWidth=4; x.strokeRect(14,14,1172,602);
  x.textAlign='center'; x.fillStyle='#f5c542'; x.font='84px "Jersey 15", monospace'; x.fillText(tr('LUNAR TRAIL'),600,96);
  x.fillStyle=r.done?'#4ade80':'#f87171'; x.font='40px "Jersey 15", monospace'; x.fillText(tr(r.done?'MISSION COMPLETE':'MISSION ABORTED'),600,146);
  const src=$('cv2'); x.imageSmoothingEnabled=false; const w=1040, h=Math.round(w*src.height/src.width); x.drawImage(src,80,172,w,Math.min(h,250)); x.strokeRect(80,172,w,Math.min(h,250));
  x.fillStyle='#f5c542'; x.font='120px "Jersey 15", monospace'; x.fillText(tr(r.score.toLocaleString('en')),600,520);
  x.fillStyle='#6ec6ff'; x.font='36px "Jersey 15", monospace'; x.fillText(tr(r.rank)+'   '+r.name.toUpperCase(),600,562);
  x.fillStyle='#8793ad'; x.font='26px "Jersey 15", monospace'; x.fillText(tr(r.stats)+(r.daily?'   '+tr('DAILY')+' '+r.date:''),600,596);
  c.toBlob(b=>{ if(!b) return; const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='lunar-trail-'+r.score+'.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); $('share-note').textContent='Image saved to your downloads.'; },'image/png'); }

// ---------- leaderboard
const LKEY='lunar-trail-scores-v2';
let DB=null, uid=null, shared={all:null,daily:null}, sharedState='off', lbTab='device', lastEntry=null, sharedNote='';
function localScores(){ try{ return JSON.parse(localStorage.getItem(LKEY)||'[]'); }catch(e){ return []; } }
function saveLocal(e){ try{ const a=localScores(); a.push(e); a.sort((x,y)=>y.score-x.score); localStorage.setItem(LKEY,JSON.stringify(a.slice(0,30))); }catch(err){} }
function clean(e){ return {initials:String(e.initials||'???').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'???',mission:String(e.mission||'').slice(0,24),role:String(e.role||'').slice(0,28),score:Math.max(0,Math.min(99999,Math.round(Number(e.score)||0))),done:!!e.done,at:Number(e.at)||0,date:/^\d{4}-\d\d-\d\d$/.test(e.date||'')?e.date:''}; }
function timeout(p,ms){ return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]); }
async function initShared(){
  try{ if(!window.claude||typeof window.claude.use!=='function') return;
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(!db) return; DB=db; if(user){ try{ uid=await user.id(); }catch(e){} }
    sharedState='loading'; lbTab='today'; renderBoards(); await loadShared();
  }catch(e){}
}
async function loadShared(){
  if(!DB) return;
  try{ const [q1,q2]=await timeout(Promise.all([DB.collection('scores').orderBy('score','desc').limit(10).get(), DB.collection('daily').where('date','==',today()).limit(100).get()]),10000);
    shared.all=q1.docs.map(d=>clean(d.data()||{})); shared.daily=q2.docs.map(d=>clean(d.data()||{})).sort((a,b)=>b.score-a.score).slice(0,10); sharedState='ok'; }
  catch(e){ sharedState='error'; }
  renderBoards();
}
async function submitScore(e){
  e=clean(e); lastEntry=e; saveLocal(e); renderBoards();
  if(DB&&uid){ try{
      const ref=DB.doc('scores/'+uid); const snap=await timeout(ref.get(),10000); const prev=snap.exists? snap.data():null;
      if(!prev||e.score>(Number(prev.score)||0)) await timeout(ref.set(e),10000);
      if(e.date){ const dref=DB.doc('daily/'+uid); const ds=await timeout(dref.get(),10000); const dp=ds.exists? ds.data():null;
        if(!dp||dp.date!==e.date||e.score>(Number(dp.score)||0)) await timeout(dref.set(e),10000); }
    }catch(err){ sharedNote='Your score could not be saved to the shared board from this view.'; }
    await loadShared(); }
}
function boardHtml(){
  const hasShared=!!DB; let tab= hasShared? lbTab : (lbTab==='all'?'device':lbTab); if(!hasShared&&tab!=='today') tab='device';
  const tabs= hasShared? [['today','TODAY'],['all','ALL TIME'],['device','THIS DEVICE']] : [['today','TODAY'],['device','THIS DEVICE']];
  let h='<div class="lbtabs" role="tablist">'+tabs.map(([k,t])=>'<button role="tab" data-tab="'+k+'" aria-selected="'+(tab===k)+'">'+t+'</button>').join('')+'</div>';
  let rows;
  if(tab==='device') rows=localScores().slice(0,10);
  else if(tab==='today') rows= hasShared? shared.daily : localScores().filter(r=>r.date===today()).slice(0,10);
  else rows=shared.all;
  if(hasShared&&tab!=='device'&&sharedState==='loading') return h+'<p class="note">Loading scores...</p>';
  if(hasShared&&tab!=='device'&&sharedState==='error') return h+'<p class="note">The shared board could not be loaded right now.</p>';
  if(!rows||!rows.length) return h+'<p class="note">'+(tab==='today'?'Nobody has flown today’s daily mission yet. Be the first.':'No scores yet. Be the first.')+'</p>';
  h+='<table class="lb"><tbody translate="no">'+rows.map((r,i)=>{ r=clean(r); const me=lastEntry&&r.score===lastEntry.score&&r.initials===lastEntry.initials&&r.mission===lastEntry.mission;
    return '<tr class="'+(me?'me':'')+'"><td>'+(i+1)+'</td><td>'+esc(r.initials)+'</td><td class="m">'+esc(r.mission||r.role)+'</td><td class="sc">'+r.score.toLocaleString('en')+'</td></tr>'; }).join('')+'</tbody></table>';
  if(tab==='today') h+='<p class="note">Daily mission scores for '+today()+'.'+(hasShared?' One best score per player.':' On this device.')+(sharedNote?' '+esc(sharedNote):'')+'</p>';
  else if(tab==='all') h+='<p class="note">One best score per player.'+(sharedNote?' '+esc(sharedNote):'')+'</p>';
  return h;
}
function renderBoards(){ for(const id of ['lb-end','lb-modal']){ const el=$(id); if(!el) continue; el.innerHTML=boardHtml(); for(const b of el.querySelectorAll('[data-tab]')) b.addEventListener('click',()=>{ lbTab=b.dataset.tab; sfx('click'); renderBoards(); }); } }

// ---------- pixel base view (high detail)
function hsh(a,b){ const s=Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); }
function drawBase(cv,t){ t=t||0;
  const par=cv.parentElement, cw=(par&&par.clientWidth)||320, chh=(par&&par.clientHeight)||300, full=cv.dataset.full==='1', wide=cw>760;
  let W,H,G;
  let cssW=0;
  if(full&&wide){ const u=Math.max(cw/660, chh/232); W=Math.max(300,Math.round(cw/u)); H=Math.max(150,Math.round(chh*W/cw)); G=Math.round(H*0.55); if(G<104) G=Math.min(H-40,104); }
  else if(full){ H=Math.max(170,Math.min(236,Math.round(chh/1.9))); const u=chh/H; W=Math.max(340,Math.ceil(cw/u)); G=Math.round(H*0.63); cssW=Math.round(W*u); }
  else { const sc= cw>=700?2:1; W=Math.max(300,Math.min(660,Math.round(cw/sc))); H=150; G=106; }
  if(full){ const want= cssW? cssW+'px' : ''; if(cv.style.width!==want) cv.style.width=want; }
  const upx= cssW? cssW/W : cw/W, visW= cssW? cw/upx : W;      // screen pixels per unit; how many units are visible
  const deep=(H-G)/44, tall=G/106;
  const K=2; if(cv.width!==W*K) cv.width=W*K; if(cv.height!==H*K) cv.height=H*K;
  const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.setTransform(K,0,0,K,0,0); c.fillStyle='#000'; c.fillRect(0,0,W,H);
  { const qk=t&&FX.find(e=>e.type==='quake'&&t>=e.t0&&t<e.t0+e.dur); if(qk){ const a=1-(t-qk.t0)/qk.dur; c.translate(Math.round((hsh(Math.floor(t/50),1)-0.5)*7*a),Math.round((hsh(Math.floor(t/50),2)-0.5)*5*a)); } }
  const main= cv.id==='cv'; const GH= main&&S&&GHOST&&chooser? GHOST : null; if(main){ HITS=[]; HITS.W=W; MAPUI.show=false; }
  const hit=(x,y,w,h,o)=>{ if(main) HITS.push(Object.assign({x,y,w,h},o)); };
  const f=S? (GH? Object.assign({},S.f,GH.flags) : S.f) : {}; const site=f.site||'rim'; const dark= site==='floor';
  const night= !!S && !!S.nightNow;
  const lit=!dark&&!night;
  const q=v=>Math.round(v*2)/2; const R=(x,y,w,h,col)=>{ w=q(w); h=q(h); if(w<=0||h<=0) return; c.fillStyle=col; c.fillRect(q(x),q(y),w,h); };
  const line=(x0,y0,x1,y1,col,th)=>{ th=th||1; x0=q(x0);y0=q(y0);x1=q(x1);y1=q(y1); const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2||1; c.fillStyle=col; for(let i=0;i<=n;i++) c.fillRect(q(x0+(x1-x0)*i/n),q(y0+(y1-y0)*i/n),th,th); };
  const disc=(cx,cy,r,col)=>{ c.fillStyle=col; cx=q(cx); cy=q(cy); for(let j=-r;j<=r;j+=0.5){ const hw=q(Math.sqrt(Math.max(0,r*r-j*j))); c.fillRect(cx-hw,cy+j,hw*2+0.5,0.5); } };
  const dome=(cx,by,rx,ry,base,light,shade)=>{ for(let j=0;j<ry;j+=0.5){ const tt=(ry-j)/ry; const hw=Math.max(0.5,q(rx*Math.sqrt(1-tt*tt))); const y=by-ry+j; R(cx-hw,y,hw*2,0.5,base); R(cx-hw,y,Math.max(0.5,q(hw*0.4)),0.5,light); const sw=q(hw*0.35); if(sw) R(cx+hw-sw,y,sw,0.5,shade); R(cx-hw,y,0.5,0.5,light); } };
  const tank=(cx,by,w,h,base,light,shade)=>{ const x=cx-w/2;
    for(let j=0;j<3;j+=0.5){ const ins=q((3-j)*(3-j)/4.2); R(x+ins,by-h+j,w-ins*2,0.5,base); R(x+ins,by-h+j,Math.min(2,w/4),0.5,light); R(x+w-ins-1.5,by-h+j,1.5,0.5,shade); }
    R(x,by-h+3,w,h-3,base); R(x,by-h+3,1.5,h-3,light); R(x+1.5,by-h+3,0.5,h-3,'#ffffff'); R(x+w-2,by-h+3,2,h-3,shade);
    for(let yy=by-h+7;yy<by-3;yy+=5){ R(x,yy,w,0.5,shade); R(x+2.5,yy+0.5,w-5,0.5,light); }
    R(x+w/2-1,by-h-1.5,2,1.5,C.g); R(x+w/2-2,by-h-2,4,0.5,C.lg);                          // valve on top
    R(x-0.5,by-1.5,w+1,1.5,C.dk); R(x-0.5,by-1.5,w+1,0.5,C.g); R(x+w-4,by-7,2,2,C.dd); R(x+w-3.5,by-6.5,1,1,C.gr); };
  const C={w:'#eceff2',lg:'#c8ccd2',g:'#9197a0',dk:'#5a606a',dd:'#2e333b',gold:'#d9b24a',goldL:'#f3d985',goldD:'#a5802a',blue:'#213f72',blueL:'#6f9bd6',brick:'#a8643f',brickD:'#7a4930',brickL:'#c88560',gr:'#7fcf7a',grD:'#2f8a55',grL:'#b9ecb3',cy:'#9fd3ff',fire:'#ff9a3a',fireL:'#ffe08a',red:'#ff5a4a'};
  if(Math.floor(t/500)%2) C.red='#8a2f2a'; if(Math.floor(t/170)%3===0) C.fire='#ffb45a';
  const lights=[]; const L=(x,y,w,h,col)=>lights.push([x,y,w,h,col]);
  if(main&&S&&S.mapMode&&chooser){
    const F= typeof full!=='undefined'&&full, Wd= F? wide : true, vW= F? visW : W, N= F? !Wd : W<440;
    R(0,0,W,H,'#000'); for(let i=0;i<W*1.4;i++){ const x=q(hsh(i,2)*W), y=q(hsh(i,4)*H), b=hsh(i,6); if(b<0.6&&hsh(i,Math.floor(t/700)+50)>0.84) continue; if(b>0.97){ R(x-1,y,2.5,0.5,'#cfd6e6'); R(x,y-1,0.5,2.5,'#cfd6e6'); R(x,y,0.5,0.5,'#ffffff'); } else R(x,y,b>0.9?1:0.5,b>0.9?1:0.5,b>0.9?'#ffffff':b>0.5?'#c3cbdc':'#5d667c'); }
    const mx=Math.round(W/2), my= F? Math.round(Wd? H*0.31 : H*0.53) : (N?72:76), mr= F? Math.round(Wd? Math.min(W*0.15,H*0.19) : Math.min(vW*0.3,H*0.27)) : (N?46:62);
    // the Moon, shaded pixel by pixel once and then reused
    if(!MOONC[mr]){ const n=mr*4, oc=document.createElement('canvas'); oc.width=oc.height=n; const o=oc.getContext('2d'), Rr=n/2-1, cx=n/2-0.5, cy=n/2-0.5, BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
      const maria=[[-0.36,-0.42,0.33],[0.22,-0.32,0.21],[0.39,-0.06,0.19],[-0.55,0.07,0.26],[-0.13,0.16,0.16],[0.48,0.26,0.13],[-0.32,-0.07,0.15],[0.1,-0.62,0.13],[-0.05,-0.2,0.12]];
      const cr=[]; for(let i=0;i<46;i++){ const a=hsh(i,301)*6.283, d=Math.sqrt(hsh(i,303))*0.93; cr.push([Math.cos(a)*d,Math.sin(a)*d,0.018+hsh(i,305)*hsh(i,307)*0.075]); } cr.push([0.05,0.93,0.05],[-0.2,0.8,0.045],[0.3,0.82,0.04],[-0.62,-0.5,0.06],[0.62,-0.45,0.05]);
      for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const dx=(x-cx)/Rr, dy=(y-cy)/Rr, d=Math.hypot(dx,dy); if(d>1) continue; const bay=BAY[(x&3)+(y&3)*4]/16;
        let v=202+ (hsh(x>>1,y>>1)-0.5)*10; let mm=0; for(const m of maria){ const e=Math.hypot(dx-m[0],dy-m[1])/m[2]; if(e<1.12) mm=Math.max(mm,(1.12-e)/0.24); } if(mm>bay) v=150+(hsh(x>>2,y>>2)-0.5)*14;
        for(const k of cr){ const e=Math.hypot(dx-k[0],dy-k[1])/k[2]; if(e<1.25){ const side=((dx-k[0])*0.9+(dy-k[1])*0.35)/k[2]; if(e>0.85) v+= side<0? 26 : -22; else v+= side<0? -34 : 16; } }
        v*=1-0.2*Math.pow(d,3);
        const lit=dx*0.92+dy*0.3, f=Math.max(0,Math.min(1,(lit-0.12)/0.62)), lvl=Math.floor(f*4+bay); v*=[1,0.8,0.58,0.4,0.26][Math.min(4,lvl)];
        if(d>1-3/Rr) v*=0.62; v=Math.max(12,Math.min(250,Math.round(v)));
        o.fillStyle='rgb('+v+','+(v+3)+','+(v+10)+')'; o.fillRect(x,y,1,1); }
      MOONC[mr]=oc; }
    disc(mx,my,mr+2,'rgba(150,170,210,0.10)'); disc(mx,my,mr+1,'#1d2129'); c.drawImage(MOONC[mr],mx-mr,my-mr,mr*2,mr*2);
    // orbit and lander
    for(let a=0;a<6.283;a+=0.09){ const ox=mx+Math.cos(a)*(mr+15), oy=my-7+Math.sin(a)*mr*0.36; if(Math.hypot(ox-mx,oy-my)<mr+2) continue; R(ox,oy,0.5,0.5,'#3d4b6b'); }
    { const a=t/2600, ox=mx+Math.cos(a)*(mr+15), oy=my-7+Math.sin(a)*mr*0.36; if(!(Math.sin(a)<0&&Math.abs(ox-mx)<mr*0.98)){ R(ox-3,oy-2.5,6,3.5,C.lg); R(ox-3,oy-2.5,6,0.5,C.w); R(ox-2.5,oy+1,5,1.5,C.gold); R(ox-1,oy-2,2,1,C.blueL); R(ox-3.5,oy+2.5,1,1,C.g); R(ox+2.5,oy+2.5,1,1,C.g); } }
    // three landing sites
    const pins= [[-0.145,0.855],[0.05,0.935],[0.355,-0.1]].map(p=>({x:mx+p[0]*mr,y:my+p[1]*mr}));
    const anchors= N? [{x:mx-2,y:Math.min(H-9,my+mr+13),al:'right'},{x:mx+2,y:Math.min(H-9,my+mr+13),al:'left'},{x:Math.round(mx+vW/2-3),y:my-mr+3,al:'right'}]
                    : [{x:mx-mr-20,y:my+mr*0.56,al:'right'},{x:mx+mr+20,y:my+mr*0.74,al:'left'},{x:mx+mr+20,y:my-mr*0.36,al:'left'}];
    MAPUI.show=true; MAPUI.W=W; MAPUI.items=[]; MAPUI.hint={x:mx,y: !F? 7 : N? Math.min(H-5,my+mr+27) : my+mr+13};
    pins.forEach((pn,i)=>{ const on=(GH&&GH.idx===i)||sel===i, a=anchors[i], col= on? C.gold : '#ff5a4a';
      line(pn.x,pn.y-6,a.x,a.y, on?C.gold:'#55617d',0.5);
      if(on){ const rr=4+((t/260)%4); c.strokeStyle='rgba(245,197,66,'+(0.85-((t/260)%4)/5)+')'; c.lineWidth=0.5; c.beginPath(); c.arc(pn.x,pn.y,rr,0,6.283); c.stroke(); }
      R(pn.x-2,pn.y,4,1,'rgba(0,0,0,0.45)');                                                        // marker shadow
      disc(pn.x,pn.y-6.5,4,'#10141c'); for(let j=0;j<5;j+=0.5){ const hw=q(3.4*(1-j/5)); R(pn.x-hw-0.5,pn.y-4+j,hw*2+1,0.5,'#10141c'); }
      disc(pn.x,pn.y-6.5,3,col); for(let j=0;j<4.5;j+=0.5){ const hw=q(2.4*(1-j/4.5)); R(pn.x-hw,pn.y-4.5+j,hw*2+0.5,0.5,col); }
      disc(pn.x,pn.y-6.5,1.2,'#ffffff'); R(pn.x-2,pn.y-8.5,1,0.5,'rgba(255,255,255,0.6)');
      MAPUI.items.push({idx:i,label:chooser.labels[i],on,x:a.x,y:a.y,al:a.al}); hit(pn.x-6,pn.y-12,12,14,{kind:'opt',idx:i}); });
    return; }
  // ground profile
  const crC= site!=='mare'? 0.675*W : -9999, crR=0.075*W;
  const gy=x=>{ let y=G; const d=Math.abs(x-crC); if(d<crR) y+=Math.round(8*Math.cos(d/crR*Math.PI/2)); if(site==='rim'&&x>0.82*W){ const t=Math.min(1,(x-0.82*W)/(0.09*W)); y-=Math.round(13*t*t*(3-2*t)); } return y; };
  // sky
  R(0,0,W,H,'#000');
  for(let i=0;i<W*1.1*tall;i++){ const x=q(hsh(i,2)*W), y=q(hsh(i,4)*(G-8)); const b=hsh(i,6); if(b<0.6&&hsh(i,Math.floor(t/700)+50)>0.84) continue;
    if(b>0.97){ R(x-1,y,2.5,0.5,'#cfd6e6'); R(x,y-1,0.5,2.5,'#cfd6e6'); R(x-0.5,y-0.5,1.5,1.5,'#e9eefc'); R(x,y,0.5,0.5,'#ffffff'); }
    else if(b>0.88) R(x,y,1,1,'#ffffff'); else R(x,y,0.5,0.5, b>0.55?'#c3cbdc': b>0.25?'#7e879c':'#4b5367'); }
  // Earth
  { const ex= site==='mare'? W*0.78 : W*0.47, ey= site==='mare'? Math.round(G*0.3) : G-58; disc(ex,ey,8,'#2c6fb8'); disc(ex-2,ey-2,5,'#4a8fd6'); R(ex-5,ey-3,4,1,'#e8f3ff'); R(ex-1,ey+1,5,1,'#e8f3ff'); R(ex-4,ey+3,3,1,'#cfe6ff'); R(ex+1,ey-5,3,1,'#3fa06a'); R(ex-6,ey,2,2,'#3fa06a'); R(ex+2,ey+3,3,2,'#3fa06a');
    c.fillStyle='rgba(0,0,0,0.55)'; for(let j=-8;j<=8;j+=0.5){ const hw=q(Math.sqrt(64-j*j)); const cut=q(hw*0.35); c.fillRect(q(ex)+hw-cut*2,q(ey)+j,cut*2+0.5,0.5); } R(ex-6.5,ey-2.5,1,0.5,'#e8f3ff'); R(ex-2,ey-6,2.5,0.5,'#e8f3ff'); R(ex-3,ey+5,2,0.5,'#3fa06a'); hit(ex-10,ey-10,20,20,{kind:'info',id:'earth'}); }
  // Sun, low on the horizon
  let sunX=W*(0.06+0.3*(S&&S.queue? Math.min(1,S.qi/S.queue.length):0)), sunY= site==='mare'? Math.round(G*0.24) : G-50;
  if(lit){ disc(sunX,sunY,16,'rgba(255,214,120,0.10)');
    disc(sunX,sunY,11,'rgba(255,224,150,0.22)');
    disc(sunX,sunY,7,'#ffe9a8'); disc(sunX,sunY,5.5,'#fff3c4'); disc(sunX,sunY,4,'#fffdf2'); hit(sunX-11,sunY-11,22,22,{kind:'info',id:'sun'}); }
  // far and near mountains
  const m1= dark?'#12151b':'#3b4048', m1l= dark?'#1a1e26':'#565b64', m2= dark?'#1b1f27':'#62676f', m2l= dark?'#252a33':'#8a8f97';
  const m0= dark?'#0c0e13':'#262a31';
  for(let x=0;x<W;x+=0.5){ const h=q(30+10*Math.sin(x*0.013+4)+6*Math.sin(x*0.047+2)+2*Math.sin(x*0.19)+(site!=='mare'? 20*Math.max(0,(x-W*0.5)/(W*0.5)) : 0)); R(x,G-h,0.5,h,m0); }
  for(let x=0;x<W;x+=0.5){ const h=q(20+9*Math.sin(x*0.021+1)+5*Math.sin(x*0.063)+3*Math.sin(x*0.151+2)+0.8*Math.sin(x*0.9)+(site!=='mare'? 16*Math.max(0,(x-W*0.55)/(W*0.45)) : 0)); R(x,G-h,0.5,h,m1);
    if(lit){ R(x,G-h,0.5,0.5,m1l); if(Math.sin(x*0.063)>0.3) R(x,G-h,0.5,2+2*Math.sin(x*0.063),m1l); if(hsh(Math.floor(x*2),11)>0.8) R(x,G-h+2+hsh(Math.floor(x*2),12)*h*0.6,0.5,1.5,m0); } }
  for(let x=0;x<W;x+=0.5){ const h=q(8+4*Math.sin(x*0.034+3)+3*Math.sin(x*0.09+1)+2*Math.sin(x*0.21)+0.6*Math.sin(x*1.1)); R(x,G-h,0.5,h,m2); if(lit){ R(x,G-h,0.5,0.5,m2l); if(hsh(Math.floor(x*2),15)>0.86) R(x,G-h+1+hsh(Math.floor(x*2),16)*h*0.7,1,0.5,m1); } }
  // ground
  const g0= dark?'#262b34':'#9499a1', g1= dark?'#2d323c':'#a5aab1', g2= dark?'#1e222a':'#7e838b', g3= dark?'#333944':'#b9bdc3';
  hit(0,G+9,W,H-G-9,{kind:'info',id:'regolith'});
  for(let x=0;x<W;x+=0.5){ const y=gy(x); const inC=Math.abs(x-crC)<crR; R(x,y,0.5,H-y,g0); if(inC){ R(x,G,0.5,y-G+1, dark?'#0b0d12':'#14171d'); R(x,y,0.5,3, dark?'#151920':'#2b2f37'); }
    const hx2=Math.floor(x*2);
    if(!inC){ R(x,y,0.5,0.5,g3); if(hsh(hx2,21)>0.5) R(x,y+0.5,0.5,0.5,g1); if(hsh(hx2,22)>0.7) R(x,y+1,0.5,0.5,g2); } else { if(hsh(hx2,9)>0.8) R(x,y+1+q(hsh(hx2,5)*3),0.5,0.5,C.cy); if(hsh(hx2,13)>0.95) R(x,y+2,1,0.5,'#e6f6ff'); } }
  for(let i=0;i<W*6*deep;i++){ const x=q(hsh(i,31)*W), y=gy(x)+2+q(hsh(i,33)*(H-G-2)); if(Math.abs(x-crC)<crR&&y<gy(x)+4) continue; const k=hsh(i,37); R(x,y,hsh(i,35)>0.75?1:0.5,0.5, k>0.66? g2 : k>0.33? g1 : g3); }
  // small craters and rocks in the foreground
  for(let i=0;i<Math.round(W/70*deep);i++){ const x=Math.floor((hsh(i,41)*0.9+0.05)*W), y=G+18+Math.floor(hsh(i,43)*Math.max(18,H-G-30)), rx=Math.round((5+Math.floor(hsh(i,45)*6))*(1+(y-G)/90));
    for(let j=-2;j<=2;j++){ const hw=Math.round(rx*Math.sqrt(1-j*j/6.5)); R(x-hw,y+j,hw*2,1,g2); } R(x-rx+1,y+2,rx*2-2,1,g3); R(x-rx+2,y-2,rx*2-4,1, dark?'#14171d':'#5d626a'); }
  for(let i=0;i<Math.round(W/40*deep);i++){ const x=Math.floor(hsh(i,51)*W), y=gy(x)+6+Math.floor(hsh(i,53)*Math.max(30,H-G-12)); R(x,y,3,2,g2); R(x,y,2,1,g3); }
  // lived-in ground: rover tracks, footprints and boulders
  { const settled= !S || !!f.site; const built= S? ['power','water','air','home','food','ind'].filter(k=>f[k]).length : 6;
    if(settled&&built>0){ const x1=Math.round(W*(0.2+0.12*built)); for(let x=Math.round(W*0.13);x<x1;x+=2){ if(Math.abs(x-crC)<crR+2) continue; const y=gy(x)+5+Math.sin(x*0.05)*1.2; R(x,y,1.5,0.5,g2); R(x,y+2.5,1.5,0.5,g2); if(hsh(x,81)>0.6) R(x,y+0.5,1,0.5,g3); } }
    if(settled) for(let i=0;i<46;i++){ const x=W*0.1+(hsh(i,83)-0.3)*W*0.3, y=gy(x)+3+hsh(i,85)*9; if(x<2||Math.abs(x-crC)<crR) continue; R(x,y,1,0.5,g2); R(x+1.5,y+0.5,1,0.5,g2); }
    const nb=Math.round(W/55*Math.max(1,(H-G)/44)); for(let i=0;i<nb;i++){ const x=Math.round((hsh(i,91)*0.96+0.02)*W), y=Math.round(G+13+hsh(i,93)*Math.max(8,H-G-20)), sz=Math.round(2+hsh(i,95)*4+(y-G)/22);
      if(Math.abs(x-crC)<crR+sz&&y<G+16) continue;
      if(lit) R(x+sz*0.5,y,sz*1.6,1,'rgba(0,0,0,0.26)');
      for(let j=0;j<sz;j+=0.5){ const hw=q(sz*0.9*Math.sqrt(Math.max(0,1-Math.pow((sz-j)/sz,2.2)))+0.5); R(x-hw,y-sz+j,hw*2,0.5, dark?'#3a404b':'#7f858e'); R(x-hw,y-sz+j,Math.max(0.5,q(hw*0.7)),0.5, dark?'#4a515d':'#b4b9c0'); R(x+hw-Math.max(0.5,q(hw*0.5)),y-sz+j,Math.max(0.5,q(hw*0.5)),0.5, dark?'#23272f':'#565b64'); }
      R(x-sz*0.3,y-sz*0.45,sz*0.5,0.5, dark?'#23272f':'#565b64'); } }
  // helpers for placing things
  const X=fr=>Math.round(fr*W);
  const shadow=(x,w,h)=>{ if(!lit) return; const y=gy(x); c.fillStyle='rgba(0,0,0,0.28)'; const len=Math.round(h*1.6); for(let j=0;j<3;j++) c.fillRect(Math.round(x+w/2-2+j*3),y+1+j,len-j*4,1); };

  // construction: a new building stays hidden until its parts land, then rises behind scaffolding
  let buildSite=null;
  const B=(key,cx,w,h,fn)=>{
    if(GH&&GH.key===key){ c.save(); c.globalAlpha=0.5+0.18*Math.sin(t/260); fn(); c.restore(); return; }
    const e=t&&FX.find(z=>z.type==='build'&&z.key===key&&t<z.t0+z.dur); if(!e){ fn(); if(S&&S.builtTech&&S.builtTech[key]) hit(cx-w/2,gy(cx)-h,w,h+4,{kind:'build',key}); return; } if(t<e.t0) return;
    const p=(t-e.t0)/e.dur, by=gy(cx), hh=Math.round(h*p); buildSite={x:cx-w/2-7};
    c.save(); c.beginPath(); c.rect(cx-w/2-6,by-hh-1,w+12,hh+14); c.clip(); fn(); c.restore();
    for(let xx=cx-w/2;xx<=cx+w/2;xx+=Math.max(7,Math.round(w/4))) R(xx,by-h,1,h,'rgba(200,204,210,0.45)'); for(let yy=by-h;yy<by;yy+=7) R(cx-w/2,yy,w,1,'rgba(200,204,210,0.3)');
    const sp=Math.floor(t/90); for(let i=0;i<5;i++){ const sx=cx-w/2+hsh(sp,i)*w, sy=by-hh-hsh(sp,i+9)*5; R(sx,sy,1,1,i%2?C.fireL:'#ffffff'); L(sx,sy,1,1,C.fireL); } };

  // landing pad
  if(f.ind==='pad'){ const x=X(0.1); R(x-24,G,48,3,C.brick); for(let i=-24;i<24;i+=6){ R(x+i,G,1,3,C.brickD); } R(x-24,G,48,1,C.brickL); for(let i=-21;i<24;i+=6) R(x+i,G+1,1,1,C.brickD); }
  // lander: in orbit before the landing, then a powered descent
  const landFx=t&&FX.find(e=>e.type==='landing'&&t<e.t0+e.dur); const landed=(!S||!!f.site)&&!(landFx&&t<landFx.t0); let landOff=0;
  if(landed&&landFx){ const q=(t-landFx.t0)/landFx.dur; landOff=-Math.round(Math.pow(1-q,2)*96); }
  if(!landed){ const ox=((t*0.03)%(W+60))-30, oy=20+Math.round(Math.sin(t/800)*2); R(ox-4,oy-3,9,5,C.lg); R(ox-4,oy-3,9,1,C.w); R(ox-3,oy+2,7,2,C.gold); R(ox-1,oy-2,3,2,C.blueL); L(ox-1,oy-2,3,2,C.blueL); }
  if(landed){ const x=X(0.1), by=gy(x)+landOff; if(!landOff) shadow(x,20,18);
    if(landOff){ const fl=Math.floor(t/70)%2; R(x-2,by-1,4,6+fl*3,C.fire); R(x-1,by+1,2,7+fl*4,C.fireL); L(x-2,by-1,4,9,C.fire); if(landOff>-26){ for(let i=0;i<12;i++){ const d=hsh(Math.floor(t/80),i); R(x+(d-0.5)*76,gy(x)-1-hsh(i,Math.floor(t/80))*5,2,1,'#c2c6cc'); } } }
    line(x-9,by-6,x-14,by-1,C.g); line(x+9,by-6,x+14,by-1,C.g); R(x-16,by-1,5,1,C.lg); R(x+12,by-1,5,1,C.lg); line(x-4,by-5,x-6,by-1,C.dk); line(x+4,by-5,x+6,by-1,C.dk);
    R(x-10,by-12,20,7,C.gold); R(x-10,by-12,20,1,C.goldL); R(x-10,by-6,20,1,C.goldD); for(let i=-7;i<10;i+=5) R(x+i,by-11,1,5,C.goldD); R(x-9,by-11,2,3,C.goldL);
    R(x-2,by-5,4,3,C.dd); R(x-3,by-2,6,1,C.dk);
    R(x-6,by-21,12,9,C.lg); R(x-6,by-21,12,1,C.w); R(x-6,by-21,2,9,C.w); R(x+4,by-20,2,8,C.g); R(x-3,by-18,4,3,C.blue); R(x-3,by-18,2,1,C.blueL); L(x-3,by-18,4,3,'#ffd36b');
    R(x+2,by-26,1,5,C.g); R(x,by-27,5,1,C.w); R(x-8,by-17,2,2,C.dk); R(x+6,by-17,3,2,C.dk); }
  if(landed&&!landOff&&S){ hit(X(0.1)-16,gy(X(0.1))-28,34,30,{kind:'lander'}); if(crC>0) hit(crC-crR,G-2,crR*2,14,{kind:'crater'});
    const x=X(0.1), by=gy(x); R(x-9.5,by-11.5,0.5,6,C.goldL); R(x+3,by-11,0.5,5,C.goldD); R(x-4,by-10,6,0.5,C.goldL); R(x-1,by-8,7,0.5,C.goldD);
    R(x+9.5,by-12,0.5,11,C.lg); for(let k=0;k<5;k++) R(x+9,by-10+k*2,1.5,0.5,C.lg);                                    // ladder
    R(x-7,by-19,1,1,C.dd); R(x+6.5,by-19,1,1,C.dd); R(x-5.5,by-21.5,11,0.5,'#ffffff'); R(x-2.5,by-17.5,3,0.5,C.blueL);     // thrusters and trim
    const fx2=x+19; R(fx2,by-15,0.5,15,C.lg); const wv=Math.floor(t/400)%2; R(fx2+0.5,by-15,6,4,C.blueL); R(fx2+0.5,by-13.5,6,1,C.w); R(fx2+5.5+wv*0.5,by-15,1,4,C.blueL); L(fx2+0.5,by-15,6,4,'#6f9bd6'); }
  // end-of-mission extras
  B('end',X(0.185),26,30,()=>{
  if(f.end==='fuel'){ const x=X(0.185), by=gy(x); shadow(x,8,24); R(x-4,by-20,8,18,C.w); R(x-4,by-20,2,18,'#ffffff'); R(x+2,by-20,2,18,C.lg); R(x-3,by-22,6,2,C.w); R(x-2,by-24,4,2,C.w); R(x-1,by-26,2,2,C.lg); R(x-2,by-16,4,3,C.blue); R(x-2,by-16,2,1,C.blueL); R(x-7,by-7,3,7,C.gold); R(x+4,by-7,3,7,C.goldD); R(x-3,by-2,6,2,C.dd); R(x-4,by-10,8,1,C.red); }
  if(f.end==='science'){ const x=X(0.185), by=gy(x); shadow(x,10,20); R(x-1,by-11,2,11,C.g); R(x-6,by-1,12,1,C.dk); line(x-5,by-1,x-1,by-6,C.dk); line(x+5,by-1,x+1,by-6,C.dk); const cx=x-1, cy=by-21, rot=-0.5; let p0=null,p1=null; for(let i=0;i<=28;i++){ const a=Math.PI+ i/28*Math.PI + rot; const px=cx+10*Math.cos(a), py=cy-10*Math.sin(a)*-1; R(px,py,2,2,C.w); R(cx+8.5*Math.cos(a),cy+8.5*Math.sin(a),1,1,C.lg); if(i===0) p0=[px,py]; if(i===28) p1=[px,py]; } const fx=cx+7*Math.cos(rot-Math.PI/2), fy=cy+7*Math.sin(rot-Math.PI/2); line(p0[0],p0[1],fx,fy,C.g); line(p1[0],p1[1],fx,fy,C.g); R(fx-1,fy-1,3,3,C.gold); L(fx,fy,1,1,C.red); }
  });
  // habitat
  B('home',X(0.31),66,22,()=>{
  if(f.home){ const x=X(0.31), by=gy(x);
    if(f.home==='cave'){ for(let j=0;j<16;j++){ const hw=13+Math.round(j*1.0)+Math.round(2*Math.sin(j*1.7)); R(x-hw,by-16+j,hw*2,1, j<3? (dark?'#3a3f49':'#8a8f97') : (dark?'#20242c':'#5f646c')); } for(let j=0;j<11;j++){ const hw=Math.round(13*Math.sqrt(1-Math.pow((10-j)/11,2))); R(x-hw,by-11+j,hw*2,1,'#0c0e12'); } R(x-7,by-5,5,3,'#ffd36b'); R(x+2,by-5,5,3,'#ffd36b'); L(x-7,by-5,5,3,'#ffd36b'); L(x+2,by-5,5,3,'#ffd36b'); R(x-9,by-1,18,1,C.dk); }
    else {
      shadow(x,40,16);
      if(f.home==='buried'){ dome(x,by,30,19, dark?'#333944':'#a5aab1', dark?'#3f4652':'#c2c6cc', dark?'#232831':'#7b8088'); for(let i=0;i<40;i++){ const a=hsh(i,61)*Math.PI, r=hsh(i,63); const px=x-Math.cos(a)*28*r, py=by-Math.sin(a)*17*r; R(px,py,1,1, dark?'#1e222a':'#6f747c'); }
        R(x-9,by-11,18,11,C.lg); R(x-9,by-11,18,1,C.w); R(x-9,by-11,1,11,C.w); R(x+8,by-11,1,11,C.g); R(x-3,by-8,6,8,C.dd); R(x-2,by-7,4,3,'#6d7480'); L(x-2,by-7,4,3,'#ffd36b'); R(x-8,by-9,3,2,C.blue); R(x+5,by-9,3,2,C.blue); L(x-8,by-9,3,2,'#ffd36b'); L(x+5,by-9,3,2,'#ffd36b'); }
      else if(f.home==='brick'){ dome(x,by,22,15,C.brick,C.brickL,C.brickD); for(let j=1;j<15;j+=3){ const t=(15-j)/15; const hw=Math.round(22*Math.sqrt(1-t*t)); R(x-hw,by-15+j,hw*2,1,C.brickD); for(let i=-hw+((j%2)*3);i<hw;i+=6) R(x+i,by-15+j+1,1,2,C.brickD); }
        R(x-3,by-9,6,9,C.dd); R(x-2,by-8,4,3,'#6d7480'); L(x-2,by-8,4,3,'#ffd36b'); R(x-12,by-8,4,3,C.blue); R(x+8,by-8,4,3,C.blue); L(x-12,by-8,4,3,'#ffd36b'); L(x+8,by-8,4,3,'#ffd36b'); }
      else { dome(x,by,22,15,C.w,'#ffffff',C.lg); for(let j=3;j<15;j+=4){ const t=(15-j)/15; const hw=Math.round(22*Math.sqrt(1-t*t)); R(x-hw,by-15+j,hw*2,1,C.lg); } for(let i=-14;i<=14;i+=7) for(let j=0;j<15;j++){ const t=(15-j)/15; const hw=Math.round(22*Math.sqrt(1-t*t)); if(Math.abs(i)<hw&&j%2===0) R(x+i,by-15+j,1,1,C.g); }
        R(x-3,by-9,6,9,C.dk); R(x-2,by-8,4,3,'#6d7480'); L(x-2,by-8,4,3,'#ffd36b'); R(x-13,by-8,4,3,C.blue); R(x+9,by-8,4,3,C.blue); R(x-13,by-8,2,1,C.blueL); L(x-13,by-8,4,3,'#ffd36b'); L(x+9,by-8,4,3,'#ffd36b'); R(x-23,by-1,46,1,C.g); }
    } }
  });
  // food
  B('food',X(0.445),46,14,()=>{
  if(f.food==='farm'||f.food==='garden'){ const big=f.food==='farm'; const x=X(big?0.445:0.44), by=gy(x), rx=big?19:10, ry=big?11:7; shadow(x,rx*2,ry);
    for(let j=0;j<ry;j++){ const t=(ry-j)/ry; const hw=Math.max(1,Math.round(rx*Math.sqrt(1-t*t))); const y=by-ry+j; R(x-hw,y,hw*2,1, j<3? C.grL : C.gr); R(x-hw,y,1,1,C.w); R(x+hw-1,y,1,1,C.lg); L(x-hw+1,y,hw*2-2,1,'#d27ad8'); }
    for(let i=-rx+5;i<rx;i+=6) for(let j=0;j<ry;j++){ const t=(ry-j)/ry; const hw=Math.round(rx*Math.sqrt(1-t*t)); if(Math.abs(i)<hw) R(x+i,by-ry+j,1,1,C.w); }
    for(let i=-rx+3;i<rx-2;i+=3){ const h=2+Math.floor(hsh(i,71)*3); R(x+i,by-1-h,2,h,C.grD); R(x+i,by-2-h,1,1,'#4fb36e'); } R(x-rx-1,by-1,rx*2+2,1,C.g); }
  else if(f.food==='import'){ const x=X(0.44), by=gy(x); crate(x,by); crate(x+9,by); crate(x+4,by-7); }
  });
  // water
  B('water',X(f.water==='ice'||f.water==='soil'?0.675:0.615),34,36,()=>{
  if(f.water==='ice'){ const x=X(0.675), by=gy(x); line(x,by-30,x-9,by-1,C.lg); line(x,by-30,x+9,by-1,C.g); for(let j=6;j<28;j+=6){ const hw=Math.round(j*0.3); R(x-hw,by-30+j,hw*2+1,1,C.g); line(x-hw,by-30+j,x+hw+1,by-24+j,C.dk); } R(x,by-28,1,24,C.w); R(x-6,by-6,12,5,C.gold); R(x-6,by-6,12,1,C.goldL); R(x-6,by-2,12,1,C.goldD); R(x-1,by-4,2,2,C.dd); R(x-1,by-33,3,3,C.red); L(x-1,by-33,3,3,C.red); L(x-3,by-10,7,1,'#cfe9ff');
    for(let i=0;i<7;i++) R(x+12+i-(i>3?2:0),by-1-(i%3),2,1,C.cy); R(x+11,by,9,1,'#e6f6ff'); }
  else if(f.water==='soil'){ const x=X(0.675), by=gy(x); kiln(x,by); }
  else if(f.water==='recycle'){ const x=X(0.615), by=gy(x); shadow(x,12,12); tank(x,by,11,13,'#7fb8d8','#bfe4f7','#4f86a6'); R(x-2,by-8,4,3,C.w); R(x+6,by-10,4,1,C.g); R(x+9,by-10,1,10,C.g); R(x-9,by-5,4,1,C.g); R(x-9,by-5,1,5,C.g); }
  else if(f.water==='import'){ const x=X(0.615), by=gy(x); crate(x,by); }
  });
  // air
  B('air',X(0.55),40,30,()=>{
  if(f.air==='split'){ const x=X(0.55), by=gy(x); shadow(x,26,18); tank(x-8,by,11,19,C.w,'#ffffff',C.lg); R(x-13,by-11,11,2,C.fire); tank(x+6,by,11,14,C.lg,C.w,C.g); R(x+1,by-8,11,2,C.blueL); R(x-3,by-4,5,1,C.dk); R(x+12,by-5,4,5,C.dk); R(x+12,by-5,4,1,C.g); }
  else if(f.air==='dust'){ furnace(X(0.55),gy(X(0.55))); }
  else if(f.air==='import'){ const x=X(0.55), by=gy(x); crate(x,by); crate(x+10,by); }
  });
  // industry
  B('ind',X(0.785),48,30,()=>{
  if(f.ind==='smelter') furnace(X(0.785),gy(X(0.785)));
  else if(f.ind==='pad') { kiln(X(0.785),gy(X(0.785))); const x=X(0.785)+15, by=gy(x); for(let j=0;j<3;j++) for(let i=0;i<3-j;i++){ R(x+i*5+j*2,by-3-j*3,4,2,C.brick); R(x+i*5+j*2,by-3-j*3,4,1,C.brickL); } }
  else if(f.ind==='import'){ const x=X(0.785), by=gy(x); crate(x,by); crate(x+10,by); crate(x+5,by-7); }
  });
  B('end',X(0.74),40,22,()=>{
  if(f.end==='he3'){ const x=X(0.74)+Math.round(Math.sin(t/1400)*5), by=gy(x)+ (site!=='mare'?0:0); shadow(x,30,14); R(x-15,by-10,30,6,C.w); R(x-15,by-10,30,1,'#ffffff'); R(x-15,by-5,30,1,C.lg); R(x-12,by-8,4,2,C.dd); R(x+7,by-8,5,2,C.dd);
    for(const wx of [-10,0,10]){ disc(x+wx,by-2,3,C.dd); R(x+wx-1,by-3,2,2,C.g); } R(x-2,by-17,1,7,C.g);
    for(let i=0;i<16;i++){ const a=i/15; R(x-12+i*1.5,by-16-Math.round(9*Math.sin(a*Math.PI)*0.9)+Math.round(a*4),2,1,C.gold); R(x-12+i*1.5,by-17-Math.round(9*Math.sin(a*Math.PI)*0.9)+Math.round(a*4),2,1,C.goldL); } }
  });
  // power
  B('power',X(dark?0.9:0.9),96,36,()=>{
  const solarAt=(fr)=>{ const x=X(fr), by=gy(x); shadow(x,14,26); R(x-1,by-14,2,14,C.g); R(x-4,by-1,8,1,C.dk); R(x-8,by-32,16,20,C.g); R(x-7,by-31,14,18,C.blue); for(let i=-7;i<7;i+=2) R(x+i+1.5,by-31,0.5,18,'#3b5f9c'); for(let j=0;j<18;j+=3) R(x-7,by-28.5+j,14,0.5,'#3b5f9c'); R(x-8,by-32,16,0.5,C.w); R(x-8,by-32,0.5,20,C.lg); R(x-1.5,by-12,3,1,C.dk); if(lit){ line(x-6,by-20,x+1,by-31,C.blueL); line(x-6,by-16,x+4,by-31,'#4f7dc0'); } };
  if(f.solar&&dark){ const mh=x=>Math.round(20+9*Math.sin(x*0.021+1)+5*Math.sin(x*0.063)+3*Math.sin(x*0.151+2)+16*Math.max(0,(x-W*0.55)/(W*0.45)));
    for(let x=Math.round(W*0.8);x<W;x++) L(x,G-mh(x),1,1,'#c9cdd3');
    const xs=[0.87,0.92,0.97].concat(f.ind==='smelter'?[0.82]:[]); for(const fr of xs){ const x=X(fr), ty=G-mh(x); L(x,ty-6,1,6,'#9197a0'); L(x-4,ty-15,9,10,'#2f5fae'); L(x-4,ty-15,9,1,'#a9c8f2'); L(x-4,ty-15,1,10,'#a9c8f2'); L(x-1,ty-15,1,10,'#234a8c'); L(x-4,ty-10,9,1,'#234a8c'); }
    const cx0=X(0.87), cy0=G-mh(cx0), cx1=X(0.9), cy1=gy(cx1); line(cx0,cy0,cx1,cy1,'#6b5a1f'); R(cx1-4,cy1-5,8,5,C.lg); R(cx1-4,cy1-5,8,1,C.w); R(cx1-2,cy1-3,4,2,C.gold); L(cx1-2,cy1-3,4,2,'#ffd36b'); }
  else if(f.solar){ solarAt(0.885); solarAt(0.945); if(f.ind==='smelter') solarAt(0.83); }
  if(f.power==='nuclear'){ const x=X(site==='mare'? 0.92 : (f.solar? 0.985 : 0.92)), by=gy(Math.min(W-1,x)); shadow(x,10,22); R(x-4,by-20,8,20,C.lg); R(x-4,by-20,2,20,C.w); R(x+2,by-20,2,20,C.g); R(x-3,by-22,6,2,C.g); R(x-5,by-1,10,1,C.dk);
    for(const s of [-1,1]){ const px= s<0? x-15 : x+6; R(px,by-22,9,13,C.w); for(let j=2;j<13;j+=3) R(px,by-22+j,9,1,C.lg); R(px+(s<0?8:0),by-22,1,13,C.g); R(s<0?x-6:x+4,by-16,2,1,C.g); } R(x-1,by-25,2,3,C.red); L(x-1,by-25,2,2,C.red); R(x-1,by-12,2,4,C.cy); L(x-1,by-12,2,4,C.cy); }
  if(f.power==='weak'&&!f.solar){ const x=X(0.9), by=gy(x); shadow(x,14,8); R(x-8,by-9,16,9,C.lg); R(x-8,by-9,16,0.5,C.w); R(x-8,by-9,0.5,9,C.w); R(x+6,by-9,2,9,C.g); R(x-6.5,by-6.5,12,3.5,C.gold); R(x-6.5,by-6.5,12,0.5,C.goldL); for(let i=-5;i<5;i+=2.5) R(x+i,by-6,0.5,3,C.goldD);
    R(x-3,by-11,2,2,C.dk); R(x+2,by-11,2,2,C.dk); R(x-3,by-11,2,0.5,C.g); R(x+2,by-11,2,0.5,C.g); R(x-7,by-2,1,1,C.gr); L(x-7,by-2,1,1,C.gr); R(x-5,by-2,1,1,C.red); R(x-8,by-0.5,16,0.5,C.dk); tank(x+13,by,7,10,C.w,'#ffffff',C.lg); R(x+8,by-4,2,0.5,C.g); }
  });
  // crew
  const JC={pilot:'#6f9bd6',geo:'#f08a4b',doc:'#ff5a4a',eng:'#e0b13a'}; const cl= S&&S.crew? S.crew.filter(m=>m.here) : [{job:'pilot'},{job:'geo'},{job:'doc'},{job:'eng'}]; if(S&&(!landed||landOff)) cl.length=0;
  // places where there is something to do
  const sites=[{x:X(0.1)+19,type:'lander'},{x:X(0.215),type:f.end&&f.end!=='he3'?'fix':'survey'},{x:X(0.255),type:'survey'}];
  if(f.home) sites.push({x:X(0.31),type:'home'});
  if(f.food==='farm'||f.food==='garden') sites.push({x:X(0.445)-(f.food==='farm'?25:16),type:'tend'}); else if(f.food) sites.push({x:X(0.44)-10,type:'stack'});
  if(f.air==='import') sites.push({x:X(0.55)-10,type:'stack'}); else if(f.air) sites.push({x:X(0.55)-(f.air==='dust'?20:19),type:'check'});
  if(f.water==='ice') sites.push({x:X(0.675)-14,type:'drill'}); else if(f.water==='soil') sites.push({x:X(0.675)-14,type:'build'}); else if(f.water) sites.push({x:X(0.615)-10,type:f.water==='import'?'stack':'check'});
  if(f.ind==='import') sites.push({x:X(0.785)-10,type:'stack'}); else if(f.ind) sites.push({x:X(0.785)-(f.ind==='smelter'?20:14),type:'build'});
  if(f.end==='he3') sites.push({x:X(0.74)-22,type:'fix'});
  if(f.solar&&!dark) sites.push({x:X(0.885)-11,type:'fix'}); else if(f.power) sites.push({x:X(0.9)-12,type:'fix'});
  const PREF={pilot:['lander','stack'],geo:['survey','drill'],doc:['tend','home'],eng:['build','fix','check']};
  const astro=(x,by,col,pose,dir,i)=>{ const fr=Math.floor(t/230+i)%2; let y=by; const kneel= pose==='tend'||pose==='survey'; const moving= pose==='walk'||pose==='carry';
    if(moving) y-=q(Math.abs(Math.sin(t/300+i*2))*3);
    const P=(dx,dy,w,h,cl)=>R(dir>0? x+dx : x-dx-w, y+dy, w, h, cl); const u= kneel? 3 : 0;      // u lowers the upper body when kneeling
    if(lit) R(x-3.5,by,8,0.5,'rgba(0,0,0,0.28)');
    // legs and boots
    if(kneel){ P(-2.5,-3,5,2,C.lg); P(-2.5,-3,5,0.5,C.w); P(1.5,-1.5,2,1.5,C.w); P(-3.5,-1,1.5,1,C.dd); P(2.5,-0.5,1.5,0.5,C.dd); }
    else { const a=moving&&fr, b=moving&&!fr; P(a?-3:-2.5,-4.5,2,a?3.5:4,C.w); P(a?-3.5:-2.5,a?-1.5:-1,2.5,1,C.dd); P(b?1:0.5,-4.5,2,b?3.5:4,C.lg); P(b?1.5:0.5,b?-1.5:-1,2.5,1,C.dd); P(-2.5,-3,2,0.5,C.lg); }
    // backpack
    P(-4.5,-10+u,2,5.5,C.g); P(-4.5,-10+u,2,0.5,C.lg); P(-4.5,-5+u,2,0.5,C.dk); P(-4,-8+u,0.5,1.5,C.dk);
    // torso, chest pack, job colours
    P(-2.5,-9+u,5.5,4.5,C.w); P(2.5,-9+u,0.5,4.5,C.lg); P(-2.5,-5+u,5.5,0.5,col); P(-2.5,-9+u,1.5,1,col); P(0,-8+u,2,2,C.lg); P(0,-8+u,2,0.5,C.g); P(0.5,-7+u,0.5,0.5,col); P(1.5,-7+u,0.5,0.5,C.red);
    // helmet and visor
    P(-1.5,-13.5+u,4.5,0.5,C.w); P(-2,-13+u,5.5,3.5,C.w); P(-1.5,-9.5+u,4.5,0.5,C.lg); P(-2,-13+u,0.5,3.5,C.lg);
    P(0,-12.5+u,3.5,2.5,C.gold); P(0,-12.5+u,3.5,0.5,C.goldL); P(0,-10.5+u,3.5,0.5,C.goldD); P(2.5,-12+u,0.5,1,'#ffffff');
    // arms, tools, cargo
    if(pose==='carry'){ P(1.5,-8,2.5,1,C.w); P(3.5,-9,4,3.5,C.gold); P(3.5,-9,4,0.5,C.goldL); P(3.5,-6,4,0.5,C.goldD); P(5,-9,0.5,3.5,C.dk); }
    else if(kneel){ P(2,-5.5,1,2.5+fr*0.5,C.w); P(2,-3+fr*0.5,1,0.5,C.g); if(pose==='survey'){ P(3.5,-1.5,2,1.5,fr?C.dk:C.g); P(3.5,-1.5,2,0.5,C.lg); P(6.5,-1,1,1,C.dk); } else { P(3.5,-2.5-fr,0.5,2.5,C.grD); P(3,-3.5-fr,1.5,1,'#4fb36e'); } }
    else if(moving||pose==='idle'){ P(1,-8,1.5,3,C.w); P(1,-5,1.5,0.5,C.g); }
    else { P(1.5,fr?-10.5:-8,1.5,3,C.w); P(1.5,fr?-11:-5,1.5,0.5,C.g); P(3,fr?-11.5:-6,2.5,0.5,C.g); P(5,fr?-12:-6.5,1,1.5,C.dk);
      if((pose==='build'||pose==='fix'||pose==='drill')&&fr){ P(6.5,-13,0.5,0.5,C.fireL); P(7.5,-12,0.5,0.5,'#ffffff'); P(6,-11,0.5,0.5,C.fire); L(dir>0?x+6.5:x-7,y-13,0.5,0.5,C.fireL); }
      if(pose==='stack'){ P(3.5,-4,4.5,4,C.gold); P(3.5,-4,4.5,0.5,C.goldL); P(5.5,-4,0.5,4,C.dk); } }
    L(dir>0?x+2.5:x-3,y-12+u,0.5,1,'#fff6c8'); if(curM) hit(x-5,y-14,10,15,{kind:'crew',m:curM,pose}); };
  let curM=null;
  const hiding= S&&(S.nightNow||S.stormNow);
  const sitNow= S? S.sitNow : null; const rvX= site==='mare'? X(0.62) : Math.round(crC-crR*0.5), pkX=X(0.39);
  const patient= sitNow==='ill'&&S.sticky? S.sticky.m : null;
  cl.forEach((m,i)=>{ curM=m;
    if(patient&&!hiding){ const bx=X(0.1)+30, gby=gy(bx)+2;
      if(m===patient){ if(lit) R(bx-7,gby,15,0.5,'rgba(0,0,0,0.28)'); R(bx-6,gby-3.5,9,3.5,C.w); R(bx-6,gby-3.5,9,0.5,'#ffffff'); R(bx-2,gby-3,1,3,JC[m.job]); R(bx+3,gby-4.5,4.5,4.5,C.w); R(bx+4.5,gby-4,3,2.5,C.gold); R(bx-8,gby-2.5,2,2.5,C.dd); R(bx-6,gby-0.5,9,0.5,C.lg);
        const bl=Math.floor(t/420)%2; R(bx-1.5,gby-13,3,7,bl?C.red:'#8a2f2a'); R(bx-3.5,gby-11,7,3,bl?C.red:'#8a2f2a'); L(bx-1.5,gby-13,3,7,C.red); L(bx-3.5,gby-11,7,3,C.red); hit(bx-8,gby-8,16,9,{kind:'crew',m,pose:'idle'}); return; }
      const k=cl.filter(z=>z!==patient).indexOf(m); astro(bx+13+k*8,gy(bx)+2+(k%2),JC[m.job], m.job==='doc'||k===0?'tend':'idle',-1,i); return; }
    if(sitNow==='stuck'&&i<2&&!hiding){ const x=rvX-13-i*8; astro(x,gy(x)+2,JC[m.job],'build',1,i); return; }
    if(buildSite&&i<2&&!hiding){ const x=Math.round(buildSite.x-i*8); astro(x,gy(x)+2,JC[m.job],'build',1,i); return; }
    if(hiding){ // night and storms: everyone heads for cover, except two finishing an experiment in a storm
      if(S.stormNow&&i<2){ const x=X(0.225)+i*12; if(i===0){ R(x+8,gy(x)-9,1,9,C.g); R(x+6,gy(x)-11,5,3,C.lg); R(x+7,gy(x)-10,3,1,C.red); } astro(x,gy(x)+2,JC[m.job],'survey',1,i); return; }
      if(f.home) return; astro(X(0.1)+17+i*7,gy(X(0.1))+2+(i%2),JC[m.job],'idle',-1,i); return; }
    const P=10500+i*1900, T=t+i*4700+3000, k=Math.floor(T/P), u=(T%P)/P;
    const pick=n=>{ const pr=sites.filter(z=>PREF[m.job]&&PREF[m.job].includes(z.type)); const pool= pr.length&&hsh(i*7+2,n*11+3)<0.6? pr : sites; return pool[Math.floor(hsh(i*7+1,n*13+5)*pool.length)]; };
    const a=pick(k), b=pick(k+1), off=(i-1.5)*5; const WF=0.4;
    if(u<WF&&a!==b){ const w=u/WF, e=w*w*(3-2*w), x=Math.round(a.x+(b.x-a.x)*e+off); astro(x,gy(x)+2,JC[m.job],a.type==='lander'||a.type==='stack'?'carry':'walk',b.x>=a.x?1:-1,i); }
    else if(b.type==='home'){ if(u<WF+0.04||u>0.97) astro(Math.round(b.x+off),gy(b.x)+2,JC[m.job],'idle',1,i); }   // inside the habitat
    else { const x=Math.round(b.x+off); astro(x,gy(x)+2,JC[m.job],b.type,1,i); }
  });
  // the cargo rover: parked by the base, or bogged down when it gets stuck
  if(S&&f.power&&landed&&!landOff){ const stuck= sitNow==='stuck'; const x= stuck? rvX : pkX, by= stuck? gy(rvX)+3.5 : gy(pkX)+9, tl= stuck? 1 : 0;
    if(lit&&!stuck) R(x-8,by,20,1,'rgba(0,0,0,0.26)');
    const row=(dx,dy,w,h,col)=>R(x+dx,by+dy+(tl? dx*0.14 : 0),w,h,col);
    row(-8,-7,16,4,C.w); row(-8,-7,16,0.5,'#ffffff'); row(-8,-3.5,16,0.5,C.lg); row(-7,-10,7,3,C.gold); row(-7,-10,7,0.5,C.goldL); row(-4,-10,0.5,3,C.goldD); row(1,-9.5,6,2.5,C.blue); row(1,-9.5,6,0.5,C.blueL); row(3.5,-9.5,0.5,2.5,C.blueL);
    row(6,-13,0.5,4,C.g); row(5,-14.5,2.5,1.5,C.dd); row(5.5,-14,1,0.5,C.cy);
    for(const wx of [-6,0,6]){ const wy=by-1.5+(tl? wx*0.14 : 0); disc(x+wx,wy,2.5,C.dd); disc(x+wx,wy,1,C.g); }
    if(stuck){ for(let k=-10;k<=10;k+=0.5){ const d=1.6-Math.abs(k)/7; if(d>0) R(x+k,gy(rvX)+0.5-d*0.4,0.5,d+1.6, dark?'#2d323c':'#a5aab1'); }
      for(let k=0;k<7;k++){ const ph=((t/600)+k/7)%1; R(x-9-ph*9,by-2-Math.sin(ph*Math.PI)*5,ph<0.5?1:0.5,0.5, dark?'#4a505b':'#c2c6cc'); }
      const bl=Math.floor(t/400)%2; if(bl){ R(x-0.5,by-23,1.5,5,C.gold); R(x-0.5,by-17,1.5,1.5,C.gold); L(x-0.5,by-23,1.5,5,C.gold); L(x-0.5,by-17,1.5,1.5,C.gold); } }
    hit(x-9,by-15,19,16,{kind:'info',id:'regolith'}); }
  // dusty panels: a film of dust over the power system, with grains still settling
  if(sitNow==='dust'&&f.power){ const spots= f.solar&&!dark? [X(0.885),X(0.945)].concat(f.ind==='smelter'?[X(0.83)]:[]).map(x=>[x-8,gy(x)-32,16,20]) : f.power==='nuclear'? (()=>{ const x=X(site==='mare'? 0.92 : (f.solar? 0.985 : 0.92)), by=gy(Math.min(W-1,x)); return [[x-15,by-22,9,13],[x+6,by-22,9,13]]; })() : [[X(0.9)-8,gy(X(0.9))-9,16,9]];
    for(const [sx,sy,sw,sh] of spots){ R(sx,sy,sw,sh,'rgba(138,128,108,0.62)'); for(let k=0;k<sw*sh*0.5;k++){ R(sx+hsh(k,101+sx)*sw,sy+hsh(k,103+sx)*sh,hsh(k,105)>0.6?1:0.5,0.5, hsh(k,107)>0.5?'rgba(196,186,164,0.9)':'rgba(96,90,78,0.85)'); }
      for(let k=0;k<5;k++){ const ph=((t/1400)+hsh(k,109+sx))%1; R(sx+hsh(k,111+sx)*sw+Math.sin(ph*6+k)*1.5,sy-8+ph*(sh+8),0.5,0.5,'rgba(214,204,182,0.95)'); } R(sx,sy+sh,sw,1,'rgba(160,150,128,0.7)'); } }
  // cargo lander inbound: it hovers above its landing zone while you decide
  if(sitNow==='blast'&&t){ const x=X(0.235), g0=gy(x), y=20+Math.round(Math.sin(t/500)*1.5); for(let yy=y+10;yy<g0-2;yy+=4) R(x,yy,0.5,2,C.gold); R(x-9,g0,18,0.5,C.gold); R(x-9,g0-1.5,0.5,1.5,C.gold); R(x+8.5,g0-1.5,0.5,1.5,C.gold);
    R(x-6,y-9,12,7,C.lg); R(x-6,y-9,12,1,C.w); R(x-6,y-9,2,7,C.w); R(x-4,y-7,8,2,C.gold); R(x-1,y-12,2,3,C.g); line(x-5,y-2,x-8,y,C.g); line(x+5,y-2,x+8,y,C.g); R(x-2,y-2,4,2,C.dd); const fl=Math.floor(t/70)%2; R(x-2,y,4,4+fl*2,C.fire); R(x-1,y+1,2,5+fl*3,C.fireL); L(x-2,y,4,6,C.fire); }
  // live broadcast: a camera on a tripod by the lander
  if(sitNow==='tv'){ const x=X(0.1)+34, by=gy(x); line(x,by-8,x-3,by,C.g,0.5); line(x,by-8,x+3,by,C.g,0.5); R(x-0.25,by-8,0.5,8,C.g); R(x-3,by-12,6,4,C.dd); R(x-3,by-12,6,0.5,C.g); R(x+3,by-11,2,2,C.dk); const bl=Math.floor(t/500)%2; R(x-2,by-11,1,1,bl?C.red:'#8a2f2a'); L(x-2,by-11,1,1,C.red); }
  // meteorite hit: gas venting from the holed tank
  if(sitNow==='leak'&&t){ const x=X(0.55), by=gy(x)-12; for(let k=0;k<14;k++){ const ph=((t/700)+k/14)%1; R(x+2+ph*16+Math.sin(k)*2,by-ph*14-Math.sin(ph*3+k)*2,ph<0.4?1:0.5,ph<0.4?1:0.5,'rgba(230,240,255,'+(0.9*(1-ph))+')'); } }
  // visiting ships and other effects
  const ship=(x,y,flame)=>{ R(x-6,y-9,12,7,C.lg); R(x-6,y-9,12,1,C.w); R(x-6,y-9,2,7,C.w); R(x-4,y-7,8,2,C.gold); R(x-1,y-12,2,3,C.g); line(x-5,y-2,x-8,y,C.g); line(x+5,y-2,x+8,y,C.g); R(x-2,y-2,4,2,C.dd);
    if(flame){ const fl=Math.floor(t/70)%2; R(x-2,y,4,4+fl*2,C.fire); R(x-1,y+1,2,5+fl*3,C.fireL); L(x-2,y,4,6,C.fire); } };
  if(t) for(const e of FX){ if(t<e.t0||t>=e.t0+e.dur) continue; const p=(t-e.t0)/e.dur;
    if(e.type==='cargo'){ const x=X(0.235), g0=gy(x); let y=g0, fl=false; if(p<0.34){ const q=p/0.34; y=g0-Math.round(Math.pow(1-q,2)*104); fl=true; } else if(p>0.66){ const q=(p-0.66)/0.34; y=g0-Math.round(q*q*112); fl=true; }
      if(fl&&g0-y<26){ for(let i=0;i<9;i++){ const d=hsh(Math.floor(t/80),i+3); R(x+(d-0.5)*60,g0-1-hsh(i,Math.floor(t/80)+2)*4,2,1,'#c2c6cc'); } } else if(!fl&&lit) R(x+6,g0+1,14,2,'rgba(0,0,0,0.25)');
      ship(x,y,fl); if(!fl){ const n=Math.min(3,Math.floor((p-0.34)/0.08)); for(let i=0;i<n;i++){ R(x+11+i*6,g0-4,5,4,C.gold); R(x+11+i*6,g0-4,5,1,C.goldL); } } }
    else if(e.type==='launch'){ const x=X(0.1)+(e.dx||0), g0=gy(x), y=g0-22-Math.round(p*p*135), fl=Math.floor(t/70)%2; R(x-4,y-8,8,8,C.lg); R(x-4,y-8,8,1,C.w); R(x-2,y-6,3,2,C.blue); R(x-1,y-11,2,3,C.w); R(x-2,y,4,5+fl*3,C.fire); R(x-1,y+2,2,6+fl*3,C.fireL); L(x-2,y,4,8,C.fire); }
    else if(e.type==='meteor'){ const tx=X(e.fx||0.55), ty=gy(tx)-10; if(p<0.45){ const q=p/0.45, mx=tx+(1-q)*130, my=ty-(1-q)*95; line(mx,my,mx+16,my-12,'#fff6c8'); R(mx-1,my-1,3,3,'#ffffff'); L(mx-1,my-1,3,3,'#ffffff'); }
      else { const q=(p-0.45)/0.55, rr=Math.round(3+q*10); c.fillStyle='rgba(255,230,170,'+(0.85*(1-q))+')'; for(let j=-rr;j<=rr;j++){ const hw=Math.round(Math.sqrt(rr*rr-j*j)); c.fillRect(tx-hw,ty+j,hw*2+1,1); } for(let i=0;i<7;i++){ const a=i*0.9; R(tx+Math.cos(a)*q*20,ty-Math.abs(Math.sin(a))*q*15,1,1,'#c2c6cc'); } } }
    else if(e.type==='signal'){ const x=X(0.1)+2, y=gy(X(0.1))-27; for(let k=0;k<3;k++){ const q=(p*5+k/3)%1, rr=Math.round(4+q*28); c.strokeStyle='rgba(110,198,255,'+(0.85*(1-q))+')'; c.lineWidth=1; c.beginPath(); c.arc(x,y,rr,-Math.PI*0.92,-Math.PI*0.08); c.stroke(); } }
  }
  if(S&&S.stormNow&&t){ for(let i=0;i<28;i++){ const q=((t/850)+hsh(i,91))%1; R(q*W*1.2-20,hsh(i,93)*(G-8)+q*12,5,1,'rgba(255,170,90,0.75)'); } R(0,0,W,H,'rgba(255,90,40,'+(0.05+0.04*Math.sin(t/200))+')'); }
  // night tint and lights
  if(!lit){ R(0,0,W,H,'rgba(5,9,28,'+(night?0.5:0.14)+')'); for(const l of lights){ R(l[0],l[1],l[2],l[3],l[4]); } c.fillStyle='rgba(255,211,107,0.12)'; for(const l of lights){ if(l[4]==='#ffd36b') c.fillRect(Math.round(l[0])-2,Math.round(l[1])-2,Math.round(l[2])+4,Math.round(l[3])+4); } }
  { const ec=t&&FX.find(e=>e.type==='dark'&&t>=e.t0&&t<e.t0+e.dur); if(ec){ const a=Math.sin((t-ec.t0)/ec.dur*Math.PI); R(0,0,W,H,'rgba(3,5,18,'+(0.62*a)+')'); if(a>0.3) for(const l of lights) R(l[0],l[1],l[2],l[3],l[4]); } }
  // the three options, as tabs above the spot where the choice will be built
  if(main&&S&&chooser&&chooser.key!=='site'&&SLOT[chooser.key]){ const sl=SLOT[chooser.key], cx=X(sl[0]), by=gy(cx), w=sl[1], h=sl[2];
    if(!GH){ const dsh=(x0,y0,x1,y1)=>{ const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)); for(let k=0;k<n;k+=3) R(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n,x1!==x0?1.5:0.5,y1!==y0?1.5:0.5,C.gold); }; dsh(cx-w/2,by-h,cx+w/2,by-h); dsh(cx-w/2,by,cx+w/2,by); dsh(cx-w/2,by-h,cx-w/2,by); dsh(cx+w/2,by-h,cx+w/2,by); }
    const tx0=Math.max(2,Math.min(W-44,cx-21)), ty=Math.max(2,by-h-17); c.font=(full? Math.max(6,Math.round((wide?20:17)/upx)) : 9)+'px "Jersey 15", monospace'; c.textBaseline='middle'; c.textAlign='center';
    for(let k=0;k<3;k++){ const on=(GH&&GH.idx===k)||sel===k, bx=tx0+k*14; R(bx,ty,12,11,on?C.gold:'#0f1420'); R(bx,ty,12,0.5,C.gold); R(bx,ty+10.5,12,0.5,C.gold); R(bx,ty,0.5,11,C.gold); R(bx+11.5,ty,0.5,11,C.gold); c.fillStyle= on?'#1a1405':C.gold; c.fillText(String(k+1),bx+6,ty+6); L(bx,ty,12,11,on?C.gold:'#3a3112'); hit(bx-1,ty-1,14,13,{kind:'opt',idx:k}); }
    line(tx0+20,ty+11,cx,by-h,C.gold,0.5); }
  function crate(x,by){ shadow(x,9,7); R(x-5,by-7,10,7,C.gold); R(x-5,by-7,10,0.5,C.goldL); R(x-5,by-7,0.5,7,C.goldL); R(x+4.5,by-7,0.5,7,C.goldD); R(x-5,by-0.5,10,0.5,C.goldD);
    R(x-5,by-4.5,10,0.5,C.goldD); R(x-5,by-2.5,10,0.5,C.goldD); R(x-3.5,by-7,1,7,C.dk); R(x+2.5,by-7,1,7,C.dk); R(x-1,by-6,2,2,C.w); R(x-0.5,by-5.5,1,1,C.red); }
  function kiln(x,by){ shadow(x,18,14);
    R(x-9,by-12,18,12,C.brick); for(let j=0;j<12;j+=2){ R(x-9,by-12+j,18,0.5,C.brickD); for(let i=-9+((j/2)%2)*2;i<9;i+=4) R(x+i,by-12+j,0.5,2,C.brickD); }
    R(x-9,by-12,0.5,12,C.brickL); R(x+8.5,by-12,0.5,12,C.brickD); R(x-10,by-13.5,20,1.5,C.brickD); R(x-10,by-13.5,20,0.5,C.brickL);
    R(x+3,by-22,5,8.5,C.brick); for(let j=0;j<8;j+=2) R(x+3,by-22+j,5,0.5,C.brickD); R(x+3,by-22,0.5,8.5,C.brickL); R(x+2.5,by-23.5,6,1.5,C.dk); R(x+2.5,by-23.5,6,0.5,C.g);
    R(x-6.5,by-7,8,7,C.dd); R(x-5.5,by-8,6,1,C.dd); R(x-5.5,by-6.5,6,6.5,C.fire); R(x-4.5,by-7.5,4,1,C.fire); R(x-4.5,by-5,4,5,C.fireL); R(x-3.5,by-3.5,2,3.5,'#fff6c8');
    L(x-5.5,by-6.5,6,6.5,C.fire); L(x-4.5,by-5,4,5,C.fireL); L(x-3.5,by-3.5,2,3.5,'#fff6c8'); R(x+3.5,by-6,3,0.5,C.brickL); R(x+3.5,by-6,0.5,3,C.dd); R(x+6,by-6,0.5,3,C.dd); }
  function furnace(x,by){ shadow(x,30,18);
    R(x-15,by-12,30,12,'#8a919b'); R(x-15,by-12,30,0.5,C.w); R(x-15,by-12,1.5,12,C.lg); R(x+13,by-12,2,12,C.dk);
    for(let i=-10;i<=10;i+=5) R(x+i,by-12,0.5,12,'#6f7682'); for(let i=-13.5;i<14;i+=2.5){ R(x+i,by-11,0.5,0.5,C.dd); R(x+i,by-2.5,0.5,0.5,C.dd); }
    for(let j=0;j<6;j+=0.5){ const hw=10+j*0.9; R(x-hw,by-18+j,hw*2,0.5, j<0.5? C.w : '#a3a9b2'); R(x+hw-2,by-18+j,2,0.5,'#7d8490'); } for(let i=-6;i<=4;i+=5) R(x+i,by-15.5,3,1,C.dd);          // roof and vents
    R(x+8,by-28,4,11,C.dd); R(x+8,by-28,1,11,C.dk); R(x+8,by-25,4,0.5,C.g); R(x+8,by-21,4,0.5,C.g); R(x+7.5,by-29.5,5,1.5,C.g); R(x+9.5,by-31,1,1.5,C.red); L(x+9.5,by-31,1,1.5,C.red);   // stack
    R(x-13,by-9.5,5,2.5,C.dd); R(x-12.5,by-9,4,1.5,C.fire); L(x-12.5,by-9,4,1.5,C.fire); R(x+8,by-9.5,5,2.5,C.dd); R(x+8.5,by-9,4,1.5,'#ffd36b'); L(x+8.5,by-9,4,1.5,'#ffd36b');           // lit windows
    R(x-6.5,by-7,13,6,C.dd); R(x-5.5,by-6,11,5,C.fire); R(x-4.5,by-5.5,9,4,'#ffb45a'); R(x-3,by-4.5,6,2.5,C.fireL); R(x-1.5,by-4,3,1.5,'#fff6c8'); L(x-5.5,by-6,11,5,C.fire); L(x-3,by-4.5,6,2.5,C.fireL); L(x-1.5,by-4,3,1.5,'#fff6c8');
    R(x-15,by-6,-0,0,C.dd); R(x-17,by-8,2,0.5,C.cy); R(x-17,by-8,0.5,8,C.cy); R(x+15,by-5,2.5,0.5,C.g); R(x+17,by-5,0.5,5,C.g);                                                              // pipes
    for(let i=0;i<30;i+=1.5) R(x-15+i,by-1,1.5,1,(i/1.5)%2?C.gold:C.dd); }
}



// ---------- wiring
$('go-setup').addEventListener('click',()=>{ sfx('confirm'); show('scr-setup'); $('in-init').focus(); });
$('back-title').addEventListener('click',()=>{ sfx('click'); show('scr-title'); });
$('in-init').addEventListener('input',checkSetup);
$('go-crew').addEventListener('click',()=>{ const init=$('in-init').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3); if(!init||!setup.bg) return; setup.init=init; setup.name=($('in-name').value.trim()||'Moon Base One').slice(0,24); sfx('click'); show('scr-crew'); });
$('back-setup').addEventListener('click',()=>{ sfx('click'); show('scr-setup'); });
$('go-cargo').addEventListener('click',()=>{ sfx('click'); buildCargo(); show('scr-cargo'); });
$('back-crew').addEventListener('click',()=>{ sfx('click'); show('scr-crew'); });
$('go-game').addEventListener('click',()=>{ newGame(); sel=-1; mode='choose'; last=null; sfx('launch'); show('scr-game'); renderGame(); });
$('again').addEventListener('click',()=>{ sfx('click'); setup.cargo={}; show('scr-setup'); });
$('go-scores').addEventListener('click',()=>{ sfx('click'); renderBoards(); $('scores-modal').classList.add('on'); if(DB) loadShared(); });
$('close-scores').addEventListener('click',()=>$('scores-modal').classList.remove('on'));
$('scores-modal').addEventListener('click',e=>{ if(e.target===$('scores-modal')) $('scores-modal').classList.remove('on'); });
// settings: language and sound
function buildLangMenu(){ const sel=$('set-lang'); const saved=langSaved(); sel.innerHTML='';
  const auto=document.createElement('option'); auto.value=''; auto.textContent=tr('Browser language')+' ('+LANGS[langFromBrowser()]+')'; sel.appendChild(auto);
  for(const [code,name] of Object.entries(LANGS)){ const o=document.createElement('option'); o.value=code; o.textContent=name; o.lang=code; sel.appendChild(o); }
  sel.value=saved; $('set-note').hidden= I18N.lang==='en'; }
function openSettings(){ sfx('click'); buildLangMenu(); $('settings-modal').classList.add('on'); $('set-lang').focus({preventScroll:true}); }
for(const id of ['go-settings','set-game']) $(id).addEventListener('click',openSettings);
$('close-settings').addEventListener('click',()=>$('settings-modal').classList.remove('on'));
$('settings-modal').addEventListener('click',e=>{ if(e.target===$('settings-modal')) $('settings-modal').classList.remove('on'); });
$('set-sound').addEventListener('click',()=>{ setSound(!soundOn); sfx('click'); });
$('set-lang').addEventListener('change',e=>{ setLang(e.target.value,()=>{ buildLangMenu(); if(lastResult) $('share-note').textContent='\u00a0'; }); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&$('settings-modal').classList.contains('on')) $('settings-modal').classList.remove('on'); });
setSound(soundOn);
{ const drawer=$('drawer'), deck=$('sit'), tg=$('deck-toggle'), con=$('console'), lb=$('log-btn');
  const openLog=on=>{ drawer.hidden= on===undefined? !drawer.hidden : !on; lb.setAttribute('aria-expanded',String(!drawer.hidden)); };
  lb.addEventListener('click',()=>{ sfx('click'); openLog(); }); $('drawer-close').addEventListener('click',()=>{ sfx('click'); openLog(false); });
  $('crewbar').addEventListener('click',()=>{ sfx('click'); openLog(true); }); $('cargobar').addEventListener('click',()=>{ sfx('click'); openLog(true); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!drawer.hidden) openLog(false); });
  const syncT=()=>{ const min=con.classList.contains('min'); tg.textContent= min?'SHOW':'HIDE'; tg.setAttribute('aria-expanded',String(!min)); };
  tg.addEventListener('click',()=>{ sfx('click'); con.classList.toggle('min'); syncT(); });
  new MutationObserver(()=>{ if(con.classList.contains('min')){ con.classList.remove('min'); syncT(); } deck.scrollTop=0; }).observe(deck,{childList:true});
  document.addEventListener('keydown',e=>{ if(!$('scr-game').classList.contains('on')||e.target.tagName==='INPUT'||document.querySelector('.modal.on')) return;
    if(deck.hidden) return; if(['1','2','3'].includes(e.key)){ const b=deck.querySelectorAll('.choice')[Number(e.key)-1]; if(b){ b.click(); e.preventDefault(); } }
    else if(e.key==='Enter'){ const b=$('confirm')&&!$('confirm').disabled? $('confirm') : ($('next')||$('pc-skip')||$('rk-skip')); if(b&&document.activeElement!==b){ b.click(); e.preventDefault(); } } }); }
{ const cvm=$('cv'), tip=$('scenetip'); let tipT=null;
  const find=e=>{ const rc=cvm.getBoundingClientRect(); const k=(HITS.W||rc.width)/rc.width; const x=(e.clientX-rc.left)*k, y=(e.clientY-rc.top)*k; let h=null; for(const z of HITS) if(x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h) h=z; return {h,px:e.clientX-rc.left,py:e.clientY-rc.top,rw:rc.width}; };
  const DOING={walk:'walking across the base',carry:'carrying a crate',build:'working on a machine',fix:'making repairs',check:'checking the tanks',drill:'running the ice drill',tend:'tending the plants',survey:'collecting rock samples',stack:'sorting supplies from Earth',lander:'unloading the lander',idle:'taking a break',home:'heading inside'};
  const INFO={earth:'Earth, about 384,400 km away. Tap to learn more.',sun:'The Sun, about 150 million km away. Tap to learn more.',regolith:'Lunar soil, called regolith. Tap to see what it can be used for.'};
  const text=h=> h.kind==='opt'&&S&&S.mapMode? '' : h.kind==='info'? INFO[h.id].replace('Tap to learn more.','Tap for a closer look.').replace('Tap to see what it can be used for.','Tap for a closer look.') : h.kind==='crew'? h.m.name+', '+h.m.title.toLowerCase()+'. Tap for a closer look.' : h.kind==='build'? TECH[S.builtTech[h.key][0]].name+'. Tap for a closer look.' : h.kind==='lander'? 'Your lander. Tap for a closer look.' : h.kind==='crater'? 'Permanently shadowed crater. Tap for a closer look.' : h.kind==='opt'&&chooser? chooser.labels[h.idx] : '';
  const showTip=(o,hold)=>{ const tx=text(o.h); if(!tx){ tip.style.display='none'; return; } tip.textContent=tx; tip.style.display='block'; const lf= o.px>o.rw/2? o.px-tip.offsetWidth-14 : o.px+14; tip.style.left=Math.max(4,Math.min(o.rw-tip.offsetWidth-4,lf))+'px'; tip.style.top=Math.max(4,o.py-14)+'px'; clearTimeout(tipT); if(hold) tipT=setTimeout(()=>{ tip.style.display='none'; },2600); };
  // ----- close-up: tap something and the picture zooms in on it, with a short card about it
  const card=$('zoomcard'), view=cvm.parentElement;
  let camX=0, drag=null, dragged=false, focusFrac=null, lastCW=0;
  const edgeL=$('edge-l'), edgeR=$('edge-r');
  const camMin=()=>Math.min(0,view.clientWidth-cvm.offsetWidth);
  const applyCam=anim=>{ camX=Math.max(camMin(),Math.min(0,camX)); const noPan=!!ZOOM||!!(S&&S.mapMode); edgeL.hidden= noPan||camX>-4; edgeR.hidden= noPan||camX<camMin()+4; if(ZOOM) return; cvm.style.transition= anim?'':'none'; const tr= camX? 'translate('+Math.round(camX)+'px,0)' : ''; if(cvm.style.transform!==tr) cvm.style.transform=tr; };
  sceneFocus=frac=>{ if(typeof frac!=='number') return; focusFrac=frac; camX=view.clientWidth/2-frac*cvm.offsetWidth; applyCam(true); };
  const place=(ux,uy,uw,uh,Z)=>{ const vw=view.clientWidth, vh=view.clientHeight, cw=cvm.offsetWidth, ch=cvm.offsetHeight, k=cw/(HITS.W||cw); const cx=(ux+uw/2)*k, cy=(uy+uh/2)*k;
    const fx= vw>760? (ZOOM&&ZOOM.side==='right'? 0.4 : 0.6) : 0.5; const tx=Math.max(vw-cw*Z,Math.min(0,vw*fx-cx*Z)), ty=Math.max(vh-ch*Z,Math.min(0,vh*(vw>760? 0.34 : 0.36)-cy*Z)); cvm.style.transition=''; cvm.style.transform='translate('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px) scale('+Z+')'; };
  const SITE={rim:'It stands on a sunlit ridge near the Moon’s south pole.',floor:'It stands on the floor of a crater that never sees the Sun.',mare:'It stands on a lava plain near the Moon’s equator.'};
  const describe=h=>{ if(h.kind==='crew'){ const d=CREWDEF.find(c=>c.job===h.m.job); return {t:h.m.name,p:h.m.title+', '+(DOING[h.pose]||'at work')+'. '+bonusOf(h.m.job),tech:null}; }
    if(h.kind==='build'){ const ids=S.builtTech[h.key]; return S.kids? {t:KTECH[ids[0]][0],p:kfirst(KTECH[ids[0]][1]),tech:ids} : {t:TECH[ids[0]].name,p:TECH[ids[0]].line+'.',tech:ids}; }
    if(h.kind==='lander'){ return S.kids? {t:'Your lander',p:(KUI.site[S.f.site]||'')+' It brought the crew down from space, and it is their ride home.',tech:S.builtTech.lander||['psr']} : {t:'Your lander',p:(SITE[S.f.site]||'')+' It carried the crew down from orbit, and it is their way home.',tech:S.builtTech.lander||['psr']}; }
    if(h.kind==='crater'){ return {t:S.kids?'Dark crater':'Shadowed crater',p:S.kids?'The Sun never shines down here, so it is super cold and ice stays frozen.':'Sunlight never reaches the floor, so it stays below −200 °C and ice survives there.',tech:['psr']}; }
    return S&&S.kids? {t:KTECH[h.id][0],p:kfirst(KTECH[h.id][1]),tech:[h.id],unlock:true} : {t:TECH[h.id].name,p:TECH[h.id].line+'.',tech:[h.id],unlock:true}; };
  const showCard=d=>{ card.innerHTML='<b class="px"></b><p></p><div class="zc-btns">'+(d.tech?'<button type="button" class="btn small" id="zc-tech">'+(kidsOn()?'SCIENCE CARD':'TECH FILE')+'</button>':'')+'<button type="button" class="btn ghost small" id="zc-close">BACK</button></div>';
    card.querySelector('b').textContent=d.t; card.querySelector('p').textContent=d.p; card.hidden=false;
    $('zc-close').addEventListener('click',e=>{ e.stopPropagation(); sfx('click'); zoomOut(); });
    if(d.tech) $('zc-tech').addEventListener('click',e=>{ e.stopPropagation(); sfx('click'); if(d.unlock) unlockTech(d.tech); openTech(d.tech); }); };
  const zoomTo=(h,o)=>{ const k=o.rw/(HITS.W||o.rw); let box=[h.x,h.y,h.w,h.h];
    if(h.kind==='info'&&h.id==='regolith') box=[o.px/k-22,Math.max(h.y,o.py/k-10),44,22];
    const vh=cvm.clientHeight; const Z=Math.max(1.8,Math.min(h.kind==='crew'?4:3.2,(vh*0.3)/(box[3]*k)));
    ZOOM={h,box,Z,m:h.kind==='crew'?h.m:null,side:(box[0]+box[2]/2)*k+camX<view.clientWidth*0.42?'right':'left'}; edgeL.hidden=edgeR.hidden=true; card.classList.toggle('right',ZOOM.side==='right'); tip.style.display='none'; cvm.style.cursor='zoom-out'; view.classList.add('zoomed'); place(box[0],box[1],box[2],box[3],Z); showCard(describe(h)); sfx('pick'); };
  zoomOut=()=>{ if(!ZOOM) return; ZOOM=null; cvm.style.cursor='default'; view.classList.remove('zoomed'); card.hidden=true; applyCam(true); };
  zoomTrack=()=>{ const cwN=cvm.offsetWidth; if(cwN!==lastCW){ lastCW=cwN; if(focusFrac!==null&&!drag&&!ZOOM){ camX=view.clientWidth/2-focusFrac*cwN; applyCam(false); } }
    if(!ZOOM){ const want= camX? 'translate('+Math.round(Math.max(camMin(),Math.min(0,camX)))+'px,0)' : ''; if(cvm.style.transform!==want||edgeR.hidden!==(!!(S&&S.mapMode)||camX<camMin()+4)) applyCam(false); return; } if(!ZOOM.m) return; const z=HITS.filter(q=>q.kind==='crew'&&q.m===ZOOM.m).pop(); if(!z) return; place(z.x,z.y,z.w,z.h,ZOOM.Z);
    const pz=card.querySelector('p'), d=describe(z); if(pz&&pz.textContent!==d.p) pz.textContent=d.p; };
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') zoomOut(); }); window.addEventListener('resize',()=>{ zoomOut(); lastCW=0; applyCam(false); });
  cvm.addEventListener('pointerdown',e=>{ dragged=false; drag=null; if(ZOOM||camMin()>=0||(S&&S.mapMode)) return; drag={x:e.clientX,c:camX,id:e.pointerId}; });
  const endDrag=e=>{ if(drag&&e.pointerId===drag.id) drag=null; };
  cvm.addEventListener('pointerup',endDrag); cvm.addEventListener('pointercancel',endDrag);
  cvm.addEventListener('pointermove',e=>{ if(ZOOM) return;
    if(drag&&e.pointerId===drag.id){ const dx=e.clientX-drag.x; if(!dragged&&Math.abs(dx)>7){ dragged=true; try{ cvm.setPointerCapture(e.pointerId); }catch(_){} } if(dragged){ focusFrac=null; camX=drag.c+dx; applyCam(false); tip.style.display='none'; return; } }
    if(e.pointerType==='touch') return; const o=find(e); cvm.style.cursor=o.h?'pointer':'default'; if(o.h){ showTip(o); if(o.h.kind==='opt') setGhost(o.h.idx); } else { tip.style.display='none'; if(chooser) setGhost(sel); } });
  cvm.addEventListener('pointerleave',()=>{ tip.style.display='none'; if(chooser) setGhost(sel); });
  cvm.addEventListener('click',e=>{ if(dragged){ dragged=false; return; } if(ZOOM){ zoomOut(); return; } const o=find(e); if(!o.h) return; const h=o.h;
    if(h.kind==='opt'){ if(chooser){ chooser.pick(h.idx); showTip(o,true); } }
    else zoomTo(h,o); }); }
$('share').addEventListener('click',()=>{ sfx('click'); doShare(); });
$('saveimg').addEventListener('click',()=>{ sfx('click'); saveImage(); });
if(window.claude) $('saveimg').hidden=true;
$('go-notebook').addEventListener('click',()=>{ sfx('click'); openNotebook(); });
$('tech-close').addEventListener('click',()=>$('tech-modal').classList.remove('on'));
$('tech-back').addEventListener('click',()=>{ sfx('click'); openNotebook(); });
$('tech-modal').addEventListener('click',e=>{ if(e.target===$('tech-modal')) $('tech-modal').classList.remove('on'); });
updateNbBtn();
buildSetup(); renderBoards(); initShared(); drawLogos(0);
const still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
setInterval(()=>{ if(document.hidden) return; const t=still?0:performance.now(); if($('scr-title').classList.contains('on')) drawLogos(t); if($('scr-game').classList.contains('on')){ drawBase($('cv'),t); zoomTrack(); syncMap(); } else if($('scr-end').classList.contains('on')) drawBase($('cv2'),t); }, still?1000:140);

})();
