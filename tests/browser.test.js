// Plays complete games in a real (headless) browser and fails on any page error.
// Run: node tests/browser.test.js   (needs Playwright with Chromium; CI installs it)
'use strict';
const path=require('path');
const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..');

async function playOnce(browser,{kids,bg,pick,label}){
  const page=await browser.newPage({viewport:{width:1280,height:900}});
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
  await page.close();
  if(!/^[\d,]+$/.test(score.trim())) errors.push('score is not a number: '+score);
  if(!sawForecast) errors.push('no supply or schedule forecast was shown on the stat tiles');
  console.log((errors.length?'FAIL ':'ok   ')+label+': '+decisions+' decisions, '+title.trim()+', score '+score.trim()+(warnings.size?', warnings seen: '+[...warnings].join(' | '):''));
  return errors.map(e=>label+': '+e);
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
  let errs=[];
  for(const r of runs) errs=errs.concat(await playOnce(browser,r));
  await browser.close();
  if(errs.length){ console.error('\n'+errs.join('\n')); process.exit(1); }
  console.log('browser test passed');
})().catch(e=>{ console.error(e); process.exit(1); });
