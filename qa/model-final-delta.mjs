import {chromium} from 'playwright';
import fs from 'node:fs';
const r=JSON.parse(fs.readFileSync('qa/model-final-delta-request.json','utf8'));
for(const o of [r.previous,r.current])if(!/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/.test(o))throw Error('unsafe origin');
if(!r.public_safe)throw Error('unsafe');
const browser=await chromium.launch(),ctx=await browser.newContext({viewport:{width:320,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
await ctx.route('**/*',route=>[r.previous,r.current].includes(new URL(route.request().url()).origin)&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
const page=await ctx.newPage();await page.goto(r.current+'/model-pilot-test');
const paths=await page.locator('a[href^="/model/"]').evaluateAll(xs=>[...new Set(xs.map(a=>new URL(a.href).pathname))]);
if(paths.length!==20)throw Error('unexpected model count');
const out=[];
for(const p of paths){try{
 const [old,newer]=await Promise.all([ctx.request.get(r.previous+p),ctx.request.get(r.current+p)]);
 const [before,after]=await Promise.all([old.text(),newer.text()]);
 const part=(h,re)=>h.match(re)?.[0];
 const checks={http:old.status()===200&&newer.status()===200,robots:/noindex/i.test(newer.headers()['x-robots-tag']||'')&&/noindex/i.test(part(after,/<meta[^>]*name="robots"[^>]*>/)||''),price:!!part(before,/<section class="price">[\s\S]*?<\/section>/)&&part(before,/<section class="price">[\s\S]*?<\/section>/)===part(after,/<section class="price">[\s\S]*?<\/section>/),cta:part(before,/<div class="early-cta">[\s\S]*?<\/div><\/div>/)===part(after,/<div class="early-cta">[\s\S]*?<\/div><\/div>/),photos:JSON.stringify(before.match(/<img[^>]*>/g)||[])===JSON.stringify(after.match(/<img[^>]*>/g)||[]),canonical:part(before,/<link rel="canonical"[^>]*>/)===part(after,/<link rel="canonical"[^>]*>/),title:/買取(?:参考価格|査定)・製品仕様/.test(part(after,/<title>[^<]*<\/title>/)||''),no_internal_copy:!/(この試作では|画像は今回新規使用していません|図表目視と独立検収は保留)/.test(after)};
 if(/nr-b1[68]c3|na-lx129[de]l|ay-p(?:22h|56h2)-w|r-v32tv/.test(p)){
 await page.goto(r.current+p,{waitUntil:'load'});checks.layout=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);checks.priceVisible=await page.locator('.price').evaluate(e=>e.getBoundingClientRect().top<844);
 if(/nr-b1[68]c3/.test(p)){const other=p.endsWith('nr-b16c3')?p.replace('nr-b16c3','nr-b18c3'):p.replace('nr-b18c3','nr-b16c3');const link=page.locator('a[href="'+other+'"]');checks.relatedLink=await link.count()===1;await link.click();await page.waitForURL(r.current+other);checks.relatedDestination=(await page.locator('h1').innerText()).toLowerCase().includes(other.split('/').at(-1));}
 }
 out.push({path:p,checks,pass:Object.values(checks).every(Boolean)});
 }catch(e){out.push({path:p,pass:false,error:String(e)})}}
await browser.close();fs.mkdirSync('delta-evidence',{recursive:true});fs.writeFileSync('delta-evidence/report.json',JSON.stringify(out,null,2));console.log('DELTA_SUMMARY '+JSON.stringify({pass:out.filter(x=>x.pass).length,total:out.length,checks:out.reduce((n,x)=>n+Object.keys(x.checks||{}).length,0)}));for(const x of out.filter(x=>!x.pass))console.log('DELTA_FAIL '+JSON.stringify(x));if(out.some(x=>!x.pass))process.exitCode=1;
