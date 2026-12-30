const {chromium,webkit}=require('playwright');
const fs=require('node:fs');
const production='https://kitakyushu-kaden.jp';
const base=process.env.QA_BASE||production;
const preview=base!==production;
if(preview&&!/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/.test(base))throw Error('Invalid preview deployment origin');
const mode=process.env.QA_MODE;
if(!['smoke','full','gate'].includes(mode)||(mode==='gate'&&!preview))throw Error('Invalid mode');
if (mode==='smoke' && !preview && process.env.GITHUB_EVENT_NAME==='push' && require('./request.json').scope==='navigation-and-contact-visibility') {
 if (require('./request.json').followup==='comparison-659') require('./compare-659.cjs');
 else if (require('./request.json').followup==='illustrated-positions-658') require('./illustrated-positions-658.cjs');
 else if (require('./request.json').followup==='webkit-position') require('./webkit-position.cjs');
 else require('./visibility.cjs');
 return;
}
const core=['/','/aircon','/refrigerator','/washing-machine','/drum-washing-machine','/television','/blu-ray-recorder','/models','/contact','/estimate-prep'];
const engines=[['chromium',chromium],['webkit',webkit]];
const report={mode,environment:preview?'preview':'production',pages:[],functions:[],resources:[],errors:[]};
const assets=new Set(),deadline=Date.now()+15*60*1000;
function safe(u){try{const x=new URL(u);return x.origin===base&&!x.username&&!x.password&&!/\/(?:api|cdn-cgi)(?:\/|$)/i.test(x.pathname)}catch{return false}}
function publicLoc(u){try{const x=new URL(u);return x.origin===production&&!x.username&&!x.password&&!x.search&&!x.hash&&!/\/(?:api|cdn-cgi)(?:\/|$)/i.test(x.pathname)}catch{return false}}
function norm(u){try{const x=new URL(u);return x.origin+x.pathname.replace(/\/$/,'')}catch{return ''}}
async function get(url,method='GET'){if(!safe(url))throw Error('Invalid target');return fetch(url,{method,redirect:'manual',signal:AbortSignal.timeout(10000)})}
function collect(u){if(safe(u)){const x=new URL(u);x.search='';x.hash='';assets.add(x.href)}}
async function ctx(b,width){const c=await b.newContext({viewport:{width,height:844},deviceScaleFactor:2,isMobile:width<600,hasTouch:width<600,locale:'ja-JP',timezoneId:'Asia/Tokyo',serviceWorkers:'block'});await c.route('**/*',r=>safe(r.request().url())&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());return c}
async function pageAudit(p,path,engine,width){
 const row={path,engine,width,issues:[]};let js=0,res=0;
 const err=()=>js++;const response=r=>{if(safe(r.url())&&r.status()>=400)res++};
 p.on('pageerror',err);p.on('response',response);
 try{
 const r=await p.goto(base+path,{waitUntil:'domcontentloaded',timeout:15000});row.http=r?.status();
 await p.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1000))]));await p.waitForTimeout(100);
 const d=await p.evaluate(()=>{
 let json=0;for(const e of document.querySelectorAll('script[type="application/ld+json"]'))try{JSON.parse(e.textContent)}catch{json++}
 const imgs=[...document.images];
 return {overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),canonical:document.querySelector('link[rel=canonical]')?.href,robots:[...document.querySelectorAll('meta[name=robots],meta[name=googlebot]')].map(e=>e.content).join(','),title:!!document.title.trim(),h1:!!document.querySelector('h1'),json,broken:imgs.filter(i=>i.complete&&i.currentSrc&&!i.naturalWidth).length,missingAlt:imgs.filter(i=>!i.hasAttribute('alt')).length,links:[...document.querySelectorAll('a[href],script[src],link[rel=stylesheet],img[src],source[srcset],img[srcset]')].flatMap(e=>{const a=[e.href,e.src];const ss=e.getAttribute('srcset');if(ss)a.push(...ss.split(',').map(x=>x.trim().split(/\s+/)[0]));return a.filter(Boolean).map(x=>{try{return new URL(x,location.href).href}catch{return ''}})})}
 });
 row.overflow=d.overflow;row.missingAlt=d.missingAlt;
 for(const [flag,bad] of Object.entries({http:row.http!==200,overflow:d.overflow>1,canonical:!d.canonical||norm(d.canonical)!==norm(production+path),noindex:/\bnoindex\b/i.test(d.robots)||(!preview&&/\bnoindex\b/i.test(r?.headers()['x-robots-tag']||'')),previewIndexable:preview&&!/\bnoindex\b/i.test(r?.headers()['x-robots-tag']||''),title:!d.title,h1:!d.h1,jsonld:d.json,images:d.broken,javascript:js,resource:res,alt:d.missingAlt}))if(bad)row.issues.push(flag);
 if(mode==='gate'&&path==='/'&&width<600){
  const menu=p.locator('details.ref-mobile-menu').first(),summary=menu.locator('summary');
  const closed=await p.evaluate(()=>['.ref-brand','.ref-header-actions','.ref-mobile-menu>summary'].map(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {within:r.left>=-1&&r.right<=innerWidth+1,width:r.width,height:r.height}}));
  await summary.click({timeout:5000});
  const open=await menu.evaluate(e=>{const n=e.querySelector('nav');if(!n)return null;const r=n.getBoundingClientRect();return {open:e.open,within:r.left>=-1&&r.right<=innerWidth+1,links:n.querySelectorAll('a[href]').length,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)}});
  await summary.click({timeout:5000});const reclosed=!(await menu.evaluate(e=>e.open));
  row.menu={closed,open,reclosed};
  if(!closed.every(x=>x&&x.within)||closed[2].width<47||closed[2].height<47||!open||!open.open||!open.within||open.links!==9||open.overflow>1||!reclosed)row.issues.push('menu-layout-or-interaction');
 }
 if(engine==='chromium'&&width===390)d.links.forEach(collect);
 }catch{row.issues.push('navigation-error')}finally{p.off('pageerror',err);p.off('response',response)}
 report.pages.push(row);
}
async function audit(name,type,paths,width){const b=await type.launch();try{const c=await ctx(b,width);let i=0;await Promise.all(Array.from({length:2},async()=>{const p=await c.newPage();while(i<paths.length){if(Date.now()>deadline)throw Error('Deadline');await pageAudit(p,paths[i++],name,width)}await p.close()}));await c.close()}finally{await b.close()}}
async function functions(name,type){
 const b=await type.launch();try{
 const c=await ctx(b,390),p=await c.newPage();
 const nav=x=>p.goto(base+x,{waitUntil:'domcontentloaded',timeout:15000});
 async function check(label,fn){try{report.functions.push({engine:name,label,pass:!!await fn()})}catch{report.functions.push({engine:name,label,pass:false})}}
 await check('home menu toggle',async()=>{await nav('/');const m=p.locator('details.ref-mobile-menu').first();await m.locator('summary').click({timeout:5000});const open=await m.evaluate(e=>e.open);await m.locator('summary').click({timeout:5000});return open&&!await m.evaluate(e=>e.open)});
 await check('contact links present',async()=>{await nav('/');return await p.locator('a[href^="tel:"]').count()>0&&await p.locator('a[href*="line.me"],a[href*="lin.ee"]').count()>0&&await p.locator('a[href*="/contact"]').count()>0});
 await check('contact form present, no submit',async()=>{await nav('/contact');return await p.locator('form').count()>0&&await p.locator('input,textarea').count()>0});
 await check('model search and price guard',async()=>{await nav('/models');await p.locator('#model-query').fill('AW-12DPB6');const card=p.locator('.kdc-w04-card').filter({hasText:'12kg'}).first();await card.waitFor({timeout:6000});const specs=await card.innerText();await card.getByLabel('本体銘板で確認した製造年').selectOption('2026');await card.getByLabel('正常動作の確認').selectOption('normal');const price=await card.locator('.kdc-w04-result').innerText();await card.getByLabel('正常動作の確認').selectOption('unknown');const unknown=await card.locator('.kdc-w04-result').innerText();await p.locator('#model-query').fill('ZZZZ-TEST-NO-MODEL-999999');await p.waitForTimeout(400);return ['12kg','52kg','637','649','1098'].every(v=>specs.includes(v))&&price.includes('16,000円〜30,000円')&&!unknown.includes('2026年製の一般買取参考帯')&&!(await p.locator('body').innerText()).includes('16,000円〜30,000円')});
 if(mode==='full')for(const path of core.slice(1,7))await check(path+' FAQ toggle',async()=>{await nav(path);const d=p.locator('main details').filter({has:p.locator('summary')}).first();if(!await d.count())return false;const before=await d.evaluate(e=>e.open);await d.locator('summary').first().click({timeout:5000});return await d.evaluate(e=>e.open)!==before});
 await c.close();const nctx=await ctx(b,320),n=await nctx.newPage();
 await check('320px open menu overflow',async()=>{await n.goto(base,{waitUntil:'domcontentloaded',timeout:15000});const m=n.locator('details.ref-mobile-menu').first();await m.locator('summary').click({timeout:5000});return await m.evaluate(e=>e.open&&document.documentElement.scrollWidth-innerWidth<=1&&e.querySelectorAll('a[href]').length>=9)});
 await nctx.close();
 }finally{await b.close()}
}
(async()=>{
 try{
 const s=await get(base+'/sitemap.xml');if(!s.ok)throw Error('sitemap HTTP');const xml=await s.text();const locs=[...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m=>m[1].trim());if(!locs.length||locs.length>500||!locs.every(publicLoc))throw Error('sitemap scope');const paths=[...new Set(locs.map(u=>new URL(u).pathname))];report.sitemapCount=paths.length;
 const robots=await get(base+'/robots.txt');const txt=await robots.text();report.robotsOk=robots.ok&&/^Sitemap:\s*https:\/\/kitakyushu-kaden\.jp\/sitemap\.xml\s*$/im.test(txt)&&!/^\s*Disallow:\s*\/\s*$/im.test(txt);
 report.notFound=(await get(base+'/qa-nonexistent-check-20261205')).status;
 const selected=mode==='full'?paths:mode==='gate'?core:['/','/aircon','/models','/contact'],edges=mode==='full'?core:['/'];report.expected=selected.length*2+edges.length*(mode==='full'?4:mode==='gate'?8:2);
 for(const [name,type] of engines){await audit(name,type,selected,390);await audit(name,type,edges,320);if(mode==='full'||mode==='gate')await audit(name,type,edges,430);if(mode==='gate'){await audit(name,type,edges,340);await audit(name,type,edges,1280)}await functions(name,type)}
 if(mode==='full'){const visited=new Set(report.pages.filter(r=>r.http===200).map(r=>base+r.path));const target=[...assets].filter(u=>!visited.has(u));report.resourceExpected=target.length;if(target.length>1200)throw Error('resource limit');let i=0;await Promise.all(Array.from({length:4},async()=>{while(i<target.length){if(Date.now()>deadline)throw Error('resource deadline');const url=target[i++];let status;try{status=(await get(url,'HEAD')).status;if(status===405)status=(await get(url)).status}catch{}report.resources.push({pass:status>=200&&status<400})}}))}
 }catch(e){report.errors.push(String(e.message).replace(/https?:\/\/\S+/g,'[url]').slice(0,120))}
 const flags=report.pages.filter(r=>r.issues.length),failed=report.functions.filter(r=>!r.pass);
 const summary={mode,environment:report.environment,sitemapCount:report.sitemapCount,robotsOk:report.robotsOk,notFound:report.notFound,expectedPages:report.expected,actualPages:report.pages.length,pageFailures:flags.length,functionalPass:report.functions.length-failed.length,functionalFail:failed.length,resourceExpected:report.resourceExpected??0,resourceChecked:report.resources.length,resourceFailures:report.resources.filter(r=>!r.pass).length,errors:report.errors};
 summary.pass=!summary.errors.length&&summary.robotsOk===true&&summary.notFound===404&&summary.expectedPages===summary.actualPages&&report.functions.length===(mode==='full'?22:10)&&!summary.pageFailures&&!summary.functionalFail&&!summary.resourceFailures&&summary.resourceExpected===summary.resourceChecked;
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify({summary,flags,failed},null,2));console.log('QA_SUMMARY '+JSON.stringify(summary));console.log('QA_FLAGS '+JSON.stringify(flags.slice(0,40)));console.log('QA_FAILED_FUNCTIONS '+JSON.stringify(failed));if(!summary.pass)process.exitCode=1;
})().catch(()=>{console.error('QA fatal');process.exitCode=1});
