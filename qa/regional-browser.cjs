const {chromium,webkit}=require('playwright');
const fs=require('node:fs');const assert=require('node:assert/strict');
const request=require('./regional-browser-request.json');
assert.equal(request.public_safe,true);assert.match(request.origin,/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/);
const production='https://kitakyushu-kaden.jp',preview=request.origin;
const paths=['/aircon','/yahatanishi-aircon','/nakama-aircon','/nogata-aircon'];
const widths=[320,390,430],name=process.env.QA_ENGINE;
assert(['chromium','webkit'].includes(name));
const results=[];
const norm=s=>s.replace(/\s+/g,' ').trim();
async function snapshot(browser,origin,path,width){
 const ctx=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 // Read only: deny all non-GET/HEAD requests and external hosts (no analytics, forms, or external CTA activation).
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==origin||!['GET','HEAD'].includes(r.request().method()))return r.abort();return r.continue()});
 const page=await ctx.newPage(),errors=[],bad=[];
 page.on('pageerror',e=>errors.push(String(e.message).slice(0,120)));
 page.on('response',r=>{if(r.url().startsWith(origin+'/')&&r.status()>=400)bad.push([r.status(),new URL(r.url()).pathname])});
 try{
 const response=await page.goto(origin+path,{waitUntil:'load',timeout:35000});
 assert.equal(response.status(),200);assert.equal(new URL(page.url()).origin,origin);
 if(origin===preview)assert.match(response.headers()['x-robots-tag']||'',/noindex/i);
 const basics=await page.evaluate(()=>({canonical:document.querySelector('link[rel=canonical]')?.href,overflow:document.documentElement.scrollWidth-innerWidth,title:document.title,phone:!!document.querySelector('a[href^="tel:"]'),line:!!document.querySelector('a[href*="lin.ee"]'),ids:[...document.querySelectorAll('[id]')].map(e=>e.id).sort(),initialPhoto:[...document.querySelectorAll('main img')].filter(e=>e.getAttribute('loading')==='eager').map(e=>({src:e.currentSrc,objectFit:getComputedStyle(e).objectFit,box:e.getBoundingClientRect().toJSON(),naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight})),priceLink:[...document.querySelectorAll('main a[href]')].filter(e=>e.getAttribute('href')==='#r08-price-preview'||e.getAttribute('href')==='/aircon#r08-price-preview').map(e=>({y:Math.round(e.getBoundingClientRect().top+scrollY),text:e.textContent.trim()})).sort((a,b)=>a.y-b.y),cta:[...document.querySelectorAll('main a[href*="lin.ee"]')].map(e=>Math.round(e.getBoundingClientRect().top+scrollY)).sort((a,b)=>a-b)}));
 assert.equal(basics.canonical,production+path);assert(basics.overflow<=1,'horizontal overflow '+basics.overflow);assert(basics.phone&&basics.line);
 const menu=page.locator('header details').first();if(await menu.count()){await menu.locator('summary').click({timeout:5000});assert(await menu.evaluate(e=>e.open));assert((await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=1,'menu overflow');await menu.locator('summary').click({timeout:5000});assert(!await menu.evaluate(e=>e.open))}
 const data={};
 if(path==='/aircon'){
  const price=page.locator('main nav.pro-air-links a[href="#r08-price-preview"]');
  await price.click({timeout:5000});assert.equal(new URL(page.url()).hash,'#r08-price-preview');
  data.domestic={};for(const cap of ['6','8','10','12','14','18','20']){await page.locator('button[data-cap="'+cap+'"]').evaluate(e=>e.click());assert.equal(await page.locator('button[data-cap="'+cap+'"]').getAttribute('aria-pressed'),'true');const rows=await page.locator('#r08-price-rows tr').allTextContents();assert.equal(rows.length,7);assert(rows.every(t=>t.includes('円')));data.domestic[cap]=rows.map(norm)}
  data.other={};for(const cap of ['6','8','10','14']){await page.locator('button[data-overseas-size="'+cap+'"]').evaluate(e=>e.click());assert.equal(await page.locator('button[data-overseas-size="'+cap+'"]').getAttribute('aria-pressed'),'true');const rows=await page.locator('#overseas-prices-body tr').allTextContents();assert.equal(rows.length,4);assert(rows.every(t=>t.includes('円')));data.other[cap]=rows.map(norm)}
  await page.locator('#kdc-lookup-brand').selectOption('domestic');await page.locator('#kdc-lookup-year').selectOption('2026');await page.locator('#kdc-lookup-cap').selectOption('6');data.lookup=norm(await page.locator('#kdc-lookup-result').innerText());assert(data.lookup.includes('14,000')&&data.lookup.includes('18,000'));
  const faq=page.locator('main details').first();if(await faq.count()){const before=await faq.evaluate(e=>e.open);await faq.locator('summary').click({timeout:5000});assert.notEqual(await faq.evaluate(e=>e.open),before);}
 }else if(path==='/yahatanishi-aircon'){
  data.filters={};for(const k of ['all','included','removed','older','special']){await page.locator('button[data-kdc-y-r1-shortcut="'+k+'"]').evaluate(e=>e.click());data.filters[k]=norm(await page.locator('#kdc-y-r1-result-count').innerText())}
  await page.locator('#kdc-y-r1-reset').evaluate(e=>e.click());assert((await page.locator('#kdc-y-r1-result-count').innerText()).includes('15件'));await page.locator('#kdc-y-r1-word').fill('ZZZZ_NO_SUCH_MODEL');assert(await page.locator('#kdc-y-r1-noresult').isVisible());await page.locator('#kdc-y-r1-reset').evaluate(e=>e.click());
 }else if(path==='/nogata-aircon'){
  await page.locator('#r59-brand').fill('TEST-MODEL-ONLY');await page.locator('#r59-year').fill('2022年製');data.memo=await page.locator('#r59-message').inputValue();assert(data.memo.includes('TEST-MODEL-ONLY')&&data.memo.includes('2022年製'));
  const count=page.locator('#r59-count');const opts=await count.locator('option').allTextContents();const vals=await count.locator('option').evaluateAll(es=>es.map(e=>e.value));const multi=vals.find(v=>v!=='1台');if(multi){await count.selectOption(multi);assert(await page.locator('#r130-extra-details').isVisible());await page.locator('#r130-extra-details').fill('TEST-SECOND');assert((await page.locator('#r59-message').inputValue()).includes('TEST-SECOND'));await count.selectOption('1台');assert(!(await page.locator('#r59-message').inputValue()).includes('TEST-SECOND'))}
 }else{assert((await page.locator('main').innerText()).includes('中間市'))}
 // Check rendered proof assets without navigating to external sites or sending data.
 const proof=page.locator('main img[src*="/assets/proof/"],main img.kdc-media--pair');
 const images=[];for(let i=0;i<await proof.count();i++){const el=proof.nth(i);await el.scrollIntoViewIfNeeded({timeout:7000});await el.evaluate(e=>e.decode());const v=await el.evaluate(e=>({src:e.getAttribute('src'),current:new URL(e.currentSrc).pathname,loaded:e.complete&&e.naturalWidth>0,alt:e.alt}));assert(v.loaded&&v.alt,'broken proof');images.push(v)}
 if(origin===preview&&path!=='/aircon'){const link=page.locator('main a[href="/aircon#r08-price-preview"]').first();assert(await link.count());await link.click({timeout:7000});await page.waitForURL(origin+'/aircon#r08-price-preview',{timeout:15000});assert(await page.locator('#r08-price-preview').count())}
 assert(!errors.length,'page errors '+errors.join(';'));assert(!bad.length,'HTTP errors '+JSON.stringify(bad));
 return {basics,data,images};
 }finally{await ctx.close()}
}
(async()=>{const browser=await (name==='chromium'?chromium:webkit).launch();try{for(const path of paths){for(const width of widths){try{const before=await snapshot(browser,production,path,width),after=await snapshot(browser,preview,path,width);assert.deepEqual(after.data,before.data,'functional result changed');assert.deepEqual(after.basics.ids,before.basics.ids,'anchor IDs changed');assert.deepEqual(after.images.map(x=>[x.src,x.alt]),before.images.map(x=>[x.src,x.alt]),'original proof identity changed');if(path==='/aircon')assert(after.basics.priceLink[0].y<=before.basics.priceLink[0].y,'price link moved down');if(path==='/aircon')assert(after.basics.cta[0]<=before.basics.cta[0],'CTA moved down');results.push({path,width,pass:true,priceY:[before.basics.priceLink[0]?.y,after.basics.priceLink[0]?.y],ctaY:[before.basics.cta[0],after.basics.cta[0]],hero:after.basics.initialPhoto,images:after.images.map(x=>x.current),priceCells:path==='/aircon'?65:0})}catch(e){results.push({path,width,pass:false,error:String(e.message).slice(0,300)})}}}}finally{await browser.close()}const summary={engine:name,expected:12,actual:results.length,pass:results.filter(x=>x.pass).length,fail:results.filter(x=>!x.pass).length,results};fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/regional-browser.json',JSON.stringify(summary,null,2));console.log('REGIONAL_BROWSER_SUMMARY '+JSON.stringify(summary));if(summary.fail||summary.actual!==summary.expected)process.exitCode=1})().catch(e=>{console.error(e);process.exitCode=1});
