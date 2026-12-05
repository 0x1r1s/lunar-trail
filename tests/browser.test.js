// Plays complete games in a real (headless) browser and fails on any page error.
// Run: node tests/browser.test.js   (needs Playwright with Chromium; CI installs it)
'use strict';
const path=require('path');
const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..');

async function playOnce(browser,{kids,bg,pick,label,locale}){
  const context=await browser.newContext({viewport:{width:1280,height:900},locale:locale||'en-US'});
  // the same random numbers every run, so a run that passes keeps passing until the game changes
  await context.addInitScript(seed=>{ let a=seed>>>0; Math.random=()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; },[...label].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261));
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{ if(m.type()==='error'&&!/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text()); });
  // keep the test offline: block fonts, analytics and any shared leaderboard
  await page.route(/^https?:/,r=>r.abort());
  await page.goto('file://'+path.join(ROOT,'index.html'));
  await page.click('#go-setup');
  await page.locator('#ages .card').nth(kids?0:1).click();
  await page.locator('#roles .card').nth(bg).click();
  await page.locator('#modes .card').nth(1).click();   // free play
  await page.fill('#in-init','TST');
  await page.click('#go-crew'); await page.click('#go-cargo'); await page.click('#go-game');
  let decisions=0, sawForecast=false, warnings=new Set();
  for(let guard=0;guard<400;guard++){
    if(await page.locator('#scr-quiz.on, #scr-end.on').count()) break;
    const vis=async sel=>{ const l=page.locator(sel); return (await l.count())&&await l.first().isVisible(); };
    if(await vis('#pc-skip')){ await page.click('#pc-skip'); continue; }
    if(await vis('#rk-skip')){ await page.click('#rk-skip'); continue; }
    if(await vis('#choices .choice')){
      if(await page.locator('.stat .fc').count()) sawForecast=true;
      for(const t of await page.locator('#choices .chip.c-bad').allTextContents()) if(/LAUNCH|ROCKET|SUPPLIES RUN OUT|LATE/.test(t)) warnings.add(t.replace(/\d+/g,'N'));
      const n=await page.locator('#choices .choice').count();
      await page.locator('#choices .choice').nth(pick(decisions++,n)).click();
      await page.click('#confirm'); continue;
    }
    if(await vis('#next')){ await page.click('#next'); continue; }
    await page.waitForTimeout(50);
  }
  if(await page.locator('#scr-quiz.on').count()){
    for(let i=0;i<3;i++){ await page.locator('#qopts .choice').first().click(); await page.click('#qnext'); }
  }
  await page.waitForSelector('#scr-end.on',{timeout:5000});
  const score=await page.textContent('#e-score'), title=await page.textContent('#e-title');
  if(locale){
    // open every screen that only appears on demand, then check nothing was left in English
    const lang=await page.evaluate(()=>I18N.lang);
    if(lang!==locale.slice(0,2)) errors.push('browser language '+locale+' was not picked up (got '+lang+')');
    const misses=await page.evaluate(()=>[...I18N.misses]);
    if(misses.length) errors.push(misses.length+' texts had no translation: '+misses.slice(0,15).map(m=>JSON.stringify(m)).join(', '));
  }
  await context.close();
  if(!/^[\d,]+$/.test(score.trim())) errors.push('score is not a number: '+score);
  if(!sawForecast) errors.push('no supply or schedule forecast was shown on the stat tiles');
  console.log((errors.length?'FAIL ':'ok   ')+label+': '+decisions+' decisions, '+title.trim()+', score '+score.trim()+(warnings.size?', warnings seen: '+[...warnings].join(' | '):''));
  return errors.map(e=>label+': '+e);
}

// the settings window: language (saved, and back to the browser's), and sound
async function settings(browser){
  const errors=[], context=await browser.newContext({locale:'de-DE'}), page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route(/^https?:/,r=>r.abort());
  await page.goto('file://'+path.join(ROOT,'index.html'));
  const label=()=>page.textContent('#go-settings');
  if((await label()).trim()!=='EINSTELLUNGEN') errors.push('German browser: settings button reads '+await label());
  await page.click('#go-settings');
  await page.selectOption('#set-lang','fr');
  await page.waitForFunction(()=>I18N.lang==='fr');
  const before=await page.getAttribute('#set-sound','aria-pressed');
  await page.click('#set-sound');
  const after=await page.getAttribute('#set-sound','aria-pressed');
  if(before===after) errors.push('sound button did not toggle (aria-pressed stayed '+before+')');
  await page.click('#close-settings');
  if((await label()).trim()!=='RÉGLAGES') errors.push('after choosing French, settings button reads '+await label());
  await page.reload();
  await page.waitForFunction(()=>!document.documentElement.classList.contains('i18n-wait'));
  if((await label()).trim()!=='RÉGLAGES') errors.push('French was not remembered after reload: '+await label());
  if(await page.getAttribute('#set-sound','aria-pressed')!==after) errors.push('sound setting was not remembered after reload');
  await page.click('#go-settings');
  await page.selectOption('#set-lang','');
  await page.waitForFunction(()=>I18N.lang==='de');
  await page.selectOption('#set-lang','en');
  await page.waitForFunction(()=>I18N.lang==='en');
  await page.click('#close-settings');
  if((await label()).trim()!=='SETTINGS') errors.push('back to English, settings button reads '+await label());
  await context.close();
  console.log((errors.length?'FAIL ':'ok   ')+'settings: language and sound');
  return errors.map(e=>'settings: '+e);
}

(async()=>{
  const browser=await chromium.launch();
  const runs=[
    {label:'adult, first choices',kids:false,bg:0,pick:()=>0},
    {label:'adult, last choices',kids:false,bg:2,pick:(i,n)=>n-1},
    {label:'adult, mixed choices',kids:false,bg:1,pick:(i,n)=>(i*7+3)%n},
    {label:'kids, first choices',kids:true,bg:0,pick:()=>0},
    {label:'kids, mixed choices',kids:true,bg:2,pick:(i,n)=>(i*5+1)%n},
  ];
  for(const locale of ['es-ES','fr-FR','de-DE']){
    runs.push({label:locale+' adult',kids:false,bg:1,pick:(i,n)=>(i*3+1)%n,locale});
    runs.push({label:locale+' kids',kids:true,bg:0,pick:(i,n)=>(i*2)%n,locale});
  }
  let errs=[];
  for(const r of runs) errs=errs.concat(await playOnce(browser,r));
  errs=errs.concat(await settings(browser));
  await browser.close();
  if(errs.length){ console.error('\n'+errs.join('\n')); process.exit(1); }
  console.log('browser test passed');
})().catch(e=>{ console.error(e); process.exit(1); });
