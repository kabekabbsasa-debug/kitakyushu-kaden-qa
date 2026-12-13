import { chromium, webkit } from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const narrow=process.env.QA_NARROW_RECHECK==='1';
const req=JSON.parse(fs.readFileSync(narrow?'qa/appliance-narrow-recheck-request.json':'qa/appliance-speed-request.json','utf8'));
assert.equal(req.public_safe,true);
assert.match(req.origin,/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/);
const live='https://kitakyushu-kaden.jp';
const paths=['/television','/washing-machine','/blu-ray-recorder'];
const normalize=s=>s.replace(/\s+/g,' ').trim();
const results=[];
async function inspect(browser,origin,path,width,baselineOnly=false){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const page=await ctx.newPage();
 page.setDefaultTimeout(10000);
 const failed=[],errors=[],assets=[];
 await page.route('**/*',async route=>{
   const r=route.request(),u=new URL(r.url());
   if(u.origin===origin&&['GET','HEAD'].includes(r.method()))await route.continue();
   else await route.abort();
 });
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(new URL(r.url()).origin===origin&&r.status()>=400&&['stylesheet','script','image','document'].includes(r.request().resourceType()))assets.push([r.status(),new URL(r.url()).pathname]);});
 const checks=[];
 async function check(name,fn){try{await fn();checks.push(name)}catch(e){failed.push({name,error:String(e.message).slice(0,350)})}}
 let snapshot=null;
 try{
  const response=await page.goto(origin+path,{waitUntil:'load',timeout:25000});
  assert.equal(response?.status(),200);
  if(origin!==live)assert.match(response.headers()['x-robots-tag']??'',/noindex/i);
  snapshot=await page.evaluate(()=>({
    prices:[...document.querySelectorAll('table')].map(t=>t.textContent.replace(/\s+/g,' ').trim()),
    ctas:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(x=>/^(tel:|https:\/\/lin\.ee\/|\/contact)/.test(x)),
    h1:document.querySelector('h1')?.textContent.replace(/\s+/g,' ').trim()
  }));
  assert.ok(snapshot.prices.length>0&&snapshot.ctas.length>0&&snapshot.h1);
  if(baselineOnly)return snapshot;
  await check('viewport and page width',async()=>{const x=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert.ok(x[0]<=width+2&&x[1]<=width+2,JSON.stringify(x));});
  await check('hero image decoded',async()=>{const image=page.locator('img[loading=eager]').first();await image.waitFor({state:'visible'});assert.ok(await image.evaluate(async el=>{await el.decode();return el.naturalWidth>0;}));});
  await check('mobile menu open and close',async()=>{const menu=page.locator('details.mobile-menu'),summary=menu.locator('summary');await summary.click();try{assert.ok(await menu.evaluate(x=>x.open));const r=await menu.locator('nav').boundingBox();assert.ok(r&&r.x>=-2&&r.x+r.width<=width+2,JSON.stringify(r));}finally{if(await menu.evaluate(x=>x.open))await summary.click();}assert.ok(!(await menu.evaluate(x=>x.open)));});
  await check('price table reachable and visible',async()=>{const table=page.locator('table').first();await table.scrollIntoViewIfNeeded();assert.ok(await table.isVisible());assert.match(normalize(await table.innerText()),/円|個別査定/);if(path!='/washing-machine'){const d=page.locator('details.kdc-price-year').nth(1);await d.locator('summary').click();assert.ok(await d.evaluate(x=>x.open));assert.ok(await d.locator('table').isVisible());}});
  await check('phone and LINE buttons present',async()=>{assert.ok(await page.locator('main a[href^="tel:"]').first().isVisible());assert.ok(await page.locator('main a[href^="https://lin.ee/"]').first().isVisible());});
  if(path!='/washing-machine'){
    await check('model maker/year selector',async()=>{const maker=page.locator('[data-r62-maker]'),year=page.locator('[data-r62-year]'),submit=page.locator('[data-r62-submit]');const m=await maker.locator('option').nth(1).getAttribute('value');assert.ok(m);await maker.selectOption(m);assert.ok(await year.isEnabled());const y=await year.locator('option').nth(1).getAttribute('value');assert.ok(y);await year.selectOption(y);assert.ok(await submit.isEnabled());});
    await check('model-specific inquiry memo, no external submit',async()=>{const premium=page.locator('.r66-premium details').first();await premium.locator('summary').click();const btn=premium.locator('[data-r67-model]').first(),model=await btn.getAttribute('data-r67-model');assert.ok(model);await btn.click();const block=page.locator('[data-r61-pair]');assert.ok(await block.locator('details').evaluate(x=>x.open));assert.equal(await block.locator(path==='/television'?'[name=tv_model]':'[name=rec_model]').inputValue(),model);assert.ok((await block.locator('[data-r61-memo]').inputValue()).includes(model));});
  }
  await check('same-origin resources and JS',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(assets,[]);});
 }catch(e){failed.push({name:'navigation/snapshot',error:String(e.message).slice(0,350)});}
 finally{await ctx.close();}
 if(!baselineOnly)return {path,width,checks,failed,snapshot};
 throw new Error('baseline failed '+path+' '+JSON.stringify(failed));
}
for(const [name,type] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await type.launch({headless:true});
 try{
  for(const path of paths){
   const baseline=await inspect(browser,live,path,390,true);
   for(const width of (narrow?[320]:[320,390,430])){
    const row=await inspect(browser,req.origin,path,width);
    if(row.snapshot){try{assert.deepEqual(row.snapshot,baseline);row.checks.push('public price, contact and H1 text match')}catch(e){row.failed.push({name:'public content equality',error:String(e.message).slice(0,300)});}}
    delete row.snapshot;
    results.push({engine:name,...row});
    console.log('APPLIANCE_BROWSER '+JSON.stringify(results.at(-1)));
   }
  }
 }finally{await browser.close();}
}
const summary={origin:req.origin,cases:results.length,passed:results.filter(x=>!x.failed.length).length,checks:results.reduce((n,x)=>n+x.checks.length,0),failures:results.flatMap(x=>x.failed.map(f=>({engine:x.engine,path:x.path,width:x.width,...f})))};
fs.mkdirSync('evidence',{recursive:true});
fs.writeFileSync('evidence/start543e-appliance-browser.json',JSON.stringify({summary,results},null,2));
console.log('APPLIANCE_BROWSER_SUMMARY '+JSON.stringify(summary));
if(summary.passed!==(narrow?6:18))process.exitCode=1;
