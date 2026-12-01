/* QA Android (Pixel 7): el gesto táctil debe llevar al final de cada pantalla. Regresión: html y body con overflow-x:hidden a la vez atascaban el scroll. */
const { chromium, devices } = require('playwright');
const URL='http://localhost:3100/';
const {drag}=require('./_touch.cjs');const swipe=(cdp,d)=>drag(cdp,d);
const state=p=>p.evaluate(()=>({y:Math.round(scrollY),max:document.documentElement.scrollHeight-innerHeight,ov:document.documentElement.style.overflow,dlg:document.querySelectorAll('dialog[open]').length}));
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({...devices['Pixel 7'],colorScheme:'dark'});const p=await ctx.newPage();const cdp=await ctx.newCDPSession(p);
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('derio-cup-onboarded','1');localStorage.setItem('derio-cup-lang','es');});
await p.route('**/derio_cup_results*',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
await p.route('**/derio_cup_fans*',r=>r.fulfill({status:200,contentType:'application/json',body:'[]'}));
await p.goto(URL,{waitUntil:'networkidle'});await p.waitForTimeout(3700);
await p.locator('.tourney-card',{hasText:'2018'}).first().tap();await p.waitForTimeout(500);
await p.locator('.team-pick').first().tap();await p.waitForTimeout(400);await p.locator('.continue-btn').tap();await p.waitForTimeout(500);
if(await p.locator('.fairplay .btn').count()){await p.locator('.fairplay .btn').tap();await p.waitForTimeout(1200);}
console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight]));
for(const tab of ['','#partidos','#clasificacion','#fases','#mas']){
  await p.goto(URL+tab,{waitUntil:'networkidle'});await p.waitForTimeout(2500);
  const s0=await state(p);for(let i=0;i<8;i++)await swipe(cdp,700);await p.waitForTimeout(400);
  const s1=await state(p);if(!(s1.y>=s1.max-2))process.exitCode=1;console.log(tab||'inicio','antes',JSON.stringify(s0),'tras scroll',JSON.stringify(s1),s1.y>=s1.max-2?'OK llega al final':'NO LLEGA');
}
console.log('errs',errs);await b.close()})();
