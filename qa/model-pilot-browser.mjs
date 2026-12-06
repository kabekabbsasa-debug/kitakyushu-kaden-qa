import fs from 'node:fs';
import {chromium,webkit} from 'playwright';
const r=JSON.parse(fs.readFileSync('qa/model-pilot-request.json','utf8'));
if(!r.public_safe||!/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/.test(r.origin)||!/^[-\w]{12,80}$/.test(r.request_id))throw Error('unsafe target');
const origin=r.origin, engine=process.env.ENGINE;
if(!['chromium','webkit'].includes(engine))throw Error('invalid engine');
const browser=await ({chromium,webkit}[engine]).launch({headless:true});
const results=[],linkResults=[],screens=new Set(),cache=new Map();
fs.mkdirSync('pilot-evidence',{recursive:true});
const guard=async route=>{const req=route.request();if(new URL(req.url()).origin!==origin||!['GET','HEAD'].includes(req.method()))return route.abort();return route.continue()};
const target=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
await target.route('**/*',guard);
const list=await target.newPage(), lr=await list.goto(origin+'/model-pilot-test',{waitUntil:'domcontentloaded'});
if(!lr||lr.status()!==200||!/noindex/i.test(lr.headers()['x-robots-tag']||''))throw Error('pilot list HTTP/noindex');
const paths=await list.locator('a[href^="/model/"]').evaluateAll(as=>[...new Set(as.map(a=>new URL(a.href).pathname))]);
if(paths.length!==20||paths.some(x=>!/^\/model\/[a-z0-9/-]+$/.test(x)))throw Error('unexpected pilot list');
await list.close();
for(const width of [320,390,430]){
 const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await context.route('**/*',guard);
 for(const path of paths){
  const page=await context.newPage(), errors=[],failed=[],checks={};
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',res=>{if(res.url().startsWith(origin+'/')&&res.status()>=400)failed.push({url:res.url(),status:res.status()})});
  try{
   const resp=await page.goto(origin+path,{waitUntil:'load',timeout:30000});
   checks.http=resp?.status()===200;
   checks.robots=/noindex/i.test(resp?.headers()['x-robots-tag']||'')&&/noindex/i.test(await page.locator('meta[name=robots]').getAttribute('content')||'');
   checks.canonical=await page.locator('link[rel=canonical]').getAttribute('href')==='https://kitakyushu-kaden.jp'+path;
   checks.h1=await page.locator('h1').count()===1;
   checks.css=await page.evaluate(()=>[...document.styleSheets].some(x=>/\/assets\/model-pilot-v0[46]\.css$/.test(x.href||'')&&x.cssRules.length>0));
   const imgs=page.locator('main img');
   for(let i=0;i<await imgs.count();i++){await imgs.nth(i).scrollIntoViewIfNeeded();await imgs.nth(i).evaluate(async im=>{await im.decode()});}
   checks.images=await imgs.evaluateAll(xs=>xs.every(x=>x.complete&&x.naturalWidth>0&&x.getBoundingClientRect().width<=document.documentElement.clientWidth+1));
   await page.evaluate(()=>window.scrollTo(0,0));
   const geometry=await page.evaluate(()=>{
    const ct=[...document.querySelectorAll('.early-cta a')], price=document.querySelector('.price'), table=price?.querySelector('table');
    return {viewport:document.documentElement.clientWidth,doc:document.documentElement.scrollWidth,buttons:ct.map(a=>{const b=a.getBoundingClientRect();return {w:b.width,h:b.height,x:b.x,right:b.right,y:b.y}}),priceTop:price?.getBoundingClientRect().top??null,priceTableBottom:table?.getBoundingClientRect().bottom??null,images:document.querySelectorAll('main img').length};
   });
   checks.noOverflow=geometry.doc<=geometry.viewport+1;
   checks.cta=geometry.buttons.length>=3&&geometry.buttons.every(x=>x.h>=44&&x.w>=44&&x.x>=-1&&x.right<=geometry.viewport+1);
   checks.price=geometry.priceTop!==null&&geometry.priceTop<844;
   checks.console=errors.length===0&&failed.length===0;
   const cta=page.locator('.early-cta a[href^="/estimate-prep?"]').first();
   const href=await cta.getAttribute('href'), u=new URL(href,origin);
   const type=u.searchParams.get('type'),brand=u.searchParams.get('brand'),model=u.searchParams.get('model');
   checks.ctaModel=!!type&&!!brand&&!!model&&(await page.locator('h1').innerText()).includes(model)&&u.hash==='#photo-guide';
   if(width===390){
    const category=path.split('/')[2];
    if(!screens.has(category)){await page.screenshot({path:'pilot-evidence/'+engine+'-'+category+'.png',fullPage:true});screens.add(category);}
    if(engine==='chromium'){
     const hrefs=await page.locator('main a[href],header a[href]').evaluateAll(xs=>xs.map(x=>x.href));
     for(const dest of [...new Set(hrefs)]){
      const v=new URL(dest);
      if(v.origin!==origin)continue;
      const key=v.pathname+v.search+v.hash;
      if(!cache.has(key)){
       try{
        const base=v.pathname+v.search;let data=cache.get('body:'+base);
        if(!data){const res=await target.request.get(origin+base,{timeout:15000,maxRedirects:0});const html=await res.text();data={status:res.status(),html};cache.set('body:'+base,data);}
        const anchor=!v.hash||await page.evaluate(({html,id})=>!!new DOMParser().parseFromString(html,'text/html').getElementById(id),{html:data.html,id:decodeURIComponent(v.hash.slice(1))});
        cache.set(key,{status:data.status,anchor,pass:data.status===200&&anchor});
       }catch(e){cache.set(key,{pass:false,error:String(e)})}
      }
      linkResults.push({path,target:key,...cache.get(key)});
     }
    }
    await cta.click();
    await page.waitForURL(url=>url.origin===origin&&url.pathname==='/estimate-prep',{timeout:10000});
    await page.waitForFunction(({type,brand,model})=>document.querySelector('#prep61-type')?.value===type&&document.querySelector('#prep61-brand')?.value===brand&&document.querySelector('#prep61-model')?.value===model,{type,brand,model},{timeout:10000});
    checks.prefill=true;
   }
   results.push({path,width,checks,geometry,errors,failed,pass:Object.values(checks).every(Boolean)});
  }catch(e){results.push({path,width,checks,errors,failed,error:String(e),pass:false});}
  finally{await page.close();}
 }
 await context.close();
}
await target.close();await browser.close();
const report={engine,origin,request_id:r.request_id,expected:60,results,linkResults,passed:results.filter(x=>x.pass).length,failed:results.filter(x=>!x.pass).length,linkPassed:linkResults.filter(x=>x.pass).length,linkFailed:linkResults.filter(x=>!x.pass).length,prefillPassed:results.filter(x=>x.width===390&&x.checks.prefill).length};
fs.writeFileSync('pilot-evidence/browser.json',JSON.stringify(report,null,2));
console.log('PILOT_BROWSER_SUMMARY '+JSON.stringify({engine,passed:report.passed,failed:report.failed,prefillPassed:report.prefillPassed,linkPassed:report.linkPassed,linkFailed:report.linkFailed}));
for(const x of results.filter(x=>!x.pass))console.log('PILOT_BROWSER_FAILURE '+JSON.stringify(x));
for(const x of linkResults.filter(x=>!x.pass))console.log('PILOT_LINK_FAILURE '+JSON.stringify(x));
if(report.passed!==60||report.linkFailed||report.prefillPassed!==20)process.exitCode=1;
