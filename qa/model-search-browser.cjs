const {chromium,webkit}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const request=require('./model-search-request.json');
assert.equal(request.public_safe,true);assert.match(request.origin,/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/);
const prod='https://kitakyushu-kaden.jp',preview=request.origin;
const engine=process.env.QA_ENGINE;assert(['chromium','webkit'].includes(engine));
const output=[];
const isSpec=p=>/\/assets\/kdc-(fridge|washer)-(verified-specs|price-)[^/]+\.js$/.test(p);
async function session(browser,origin,width,query='',block=false){
 const ctx=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const requests=[],errors=[];let blocked=false;
 await ctx.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin!==origin||!['GET','HEAD'].includes(route.request().method()))return route.abort();if(isSpec(u.pathname)){requests.push(u.pathname);if(block&&!blocked&&u.pathname.includes('fridge-verified-specs-p02')){blocked=true;return route.abort()}}return route.continue()});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e.message).slice(0,150)));
 const resp=await page.goto(origin+'/models'+query,{waitUntil:'load',timeout:45000});
 assert.equal(resp.status(),200);if(origin===preview)assert.match(resp.headers()['x-robots-tag']||'',/noindex/i);
 await page.waitForFunction(()=>window.KITAKYUSHU_MODELS?.length===9323);
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),prod+'/models');
 return {ctx,page,requests,errors};
}
async function result(page,q){
 await page.locator('#model-query').fill(q);
 await page.waitForFunction(()=>!document.querySelector('#model-status').textContent.includes('読み込んでいます'),{},{timeout:45000});
 return await page.evaluate(()=>({status:document.querySelector('#model-status').textContent,rows:[...document.querySelectorAll('#model-results .model-result-item')].map(e=>({model:e.querySelector('.model-result-primary strong')?.textContent,href:e.querySelector('.model-result-primary')?.getAttribute('href'),facts:[...e.querySelectorAll('.kdc-fridge-p07-capacity,.kdc-fridge-p07-weight,.kdc-fridge-p07-more,.kdc-w04-spec,.kdc-w04-dims,.kdc-w04-yearlist,.kdc-w04-missing,.kdc-fridge-p07-case')].map(x=>x.textContent),priceBtn:!!e.querySelector('button[aria-label*="参考価格を容量"]')})),overflow:document.documentElement.scrollWidth-innerWidth}));
}
async function price(page,category){
 if(category==='fridge'){
  const btn=page.locator('#model-results button[aria-label*="参考価格を容量"]').first();assert(await btn.count());await btn.click();
  const box=page.locator('.kdc-fridge-p01').first();await box.locator('select').nth(0).selectOption('2026');await box.locator('select').nth(1).selectOption('normal');
  const normal=await box.locator('.kdc-fridge-p01-result').textContent();
  await box.locator('select').nth(1).selectOption('unknown');const bad=await box.locator('.kdc-fridge-p01-result').textContent();
  return {normal,bad,cap:await box.locator('input[type=number]').inputValue()};
 }
 const box=page.locator('.kdc-w04-card').first();assert(await box.count());await box.locator('select').nth(0).selectOption('2026');await box.locator('select').nth(1).selectOption('normal');const normal=await box.locator('.kdc-w04-result').textContent();await box.locator('select').nth(1).selectOption('unknown');return {normal,bad:await box.locator('.kdc-w04-result').textContent()};
}
(async()=>{const browser=await ({chromium,webkit})[engine].launch({headless:true});
try{
 for(const width of [320,390,430]){
  let a,b;const tests=[];
  try{
   a=await session(browser,prod,width);b=await session(browser,preview,width);
   assert.equal(b.requests.length,0,'initial specification requests');tests.push('initial_zero');
   for(const q of ['AS-X225S-W','4T-C50CH1','NR-B16C3','ES-GE5K','R-V32TV','NR','ZZZ-NOT-FOUND-987','A','']){
    const x=await result(a.page,q),y=await result(b.page,q);assert.deepEqual(y.rows,x.rows,'result rows '+q);assert.equal(y.status,x.status,'status '+q);assert(y.overflow<=1,'overflow '+q+' '+y.overflow);tests.push(q||'clear');
    if(q==='AS-X225S-W'||q==='4T-C50CH1')assert.equal(b.requests.length,0,'non-spec query downloaded specs');
    if(q==='NR-B16C3'||q==='ES-GE5K'){const category=q==='NR-B16C3'?'fridge':'washer';assert.deepEqual(await price(b.page,category),await price(a.page,category),'price behavior '+q);tests.push('price:'+q);}
   }
   assert.equal(new Set(b.requests).size,b.requests.length,'duplicate script fetch');
   assert.equal(b.requests.filter(x=>x.includes('kdc-fridge-')).length,44);assert.equal(b.requests.filter(x=>x.includes('kdc-washer-')).length,6);
   assert.deepEqual(b.errors,[]);output.push({width,pass:true,tests,requests:b.requests.length});
  }catch(e){output.push({width,pass:false,tests,error:String(e.message).slice(0,700)})}finally{await a?.ctx.close();await b?.ctx.close();}
 }
 let c;try{c=await session(browser,preview,390,'?q=NR-B16C3');await c.page.waitForFunction(()=>document.querySelector('.kdc-fridge-p07-capacity'),{},{timeout:45000});assert.equal(c.requests.filter(x=>x.includes('kdc-washer-')).length,0);assert.equal(c.requests.length,44);output.push({case:'initial-query',pass:true})}catch(e){output.push({case:'initial-query',pass:false,error:e.message})}finally{await c?.ctx.close()}
 let d;try{d=await session(browser,preview,390,'',true);await d.page.locator('#model-query').fill('NR-B16C3');await d.page.waitForFunction(()=>document.querySelector('#model-status').textContent.includes('一部の仕様を読み込めませんでした'),{},{timeout:45000});assert.equal(await d.page.locator('#model-results .kdc-fridge-p01').count(),0);assert(await d.page.locator('#model-results a[href="/refrigerator#appliance-estimate"]').count());await d.page.getByRole('button',{name:'仕様を再読み込み'}).click();await d.page.waitForFunction(()=>document.querySelector('.kdc-fridge-p07-capacity'),{},{timeout:45000});assert(!await d.page.getByRole('button',{name:'仕様を再読み込み'}).count());output.push({case:'failure-retry',pass:true})}catch(e){output.push({case:'failure-retry',pass:false,error:e.message})}finally{await d?.ctx.close()}
 let e;try{e=await session(browser,preview,390);await e.page.locator('#model-query').fill('NR-B16C3');await e.page.locator('#model-query').fill('AS-X225S-W');await e.page.waitForTimeout(1600);assert((await e.page.locator('#model-results .model-result-primary strong').first().textContent()).includes('AS-X225S'));await e.page.locator('#model-query').fill('');await e.page.waitForTimeout(200);assert.equal(await e.page.locator('#model-results .model-result-item').count(),0);output.push({case:'rapid-input',pass:true})}catch(err){output.push({case:'rapid-input',pass:false,error:err.message})}finally{await e?.ctx.close()}
}finally{await browser.close()}
const summary={engine,passed:output.filter(x=>x.pass).length,total:output.length,output};fs.mkdirSync('model-evidence',{recursive:true});fs.writeFileSync('model-evidence/browser.json',JSON.stringify(summary,null,2));console.log('MODEL_BROWSER_SUMMARY '+JSON.stringify(summary));if(summary.passed!==summary.total)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
