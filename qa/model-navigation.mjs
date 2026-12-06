import {chromium,webkit} from 'playwright';
import fs from 'node:fs';
const r=JSON.parse(fs.readFileSync('qa/model-navigation-request.json','utf8'));
if(!r.public_safe||!/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/.test(r.origin))throw Error('unsafe');
const rows=[{"model":"AS-X225S-W","path":"/model/aircon/fujitsu-general/as-x225s-w","legacy":"/aircon-fujitsu#model-AS-X225S-W"},{"model":"CS-225DFL","path":"/model/aircon/panasonic/cs-225dfl","legacy":"/aircon-panasonic#model-CS-225DFL"},{"model":"RAS-H221M","path":"/model/aircon/toshiba/ras-h221m","legacy":"/aircon-toshiba#model-RAS-H221M"},{"model":"NA-LX129EL","path":"/model/drum-washing-machine/panasonic/na-lx129el","legacy":"/drum-washing-machine-panasonic#model-NA-LX129EL"},{"model":"NR-B16C3","path":"/model/refrigerator/panasonic/nr-b16c3","legacy":"/refrigerator-panasonic#model-NR-B16C3"},{"model":"NR-B18C3","path":"/model/refrigerator/panasonic/nr-b18c3","legacy":"/refrigerator-panasonic#model-NR-B18C3"},{"model":"NR-E41EX1","path":"/model/refrigerator/panasonic/nr-e41ex1","legacy":"/refrigerator-panasonic#model-NR-E41EX1"},{"model":"ES-GE5K","path":"/model/washing-machine/sharp/es-ge5k","legacy":"/washing-machine-sharp#model-ES-GE5K"},{"model":"ES-GE6K","path":"/model/washing-machine/sharp/es-ge6k","legacy":"/washing-machine-sharp#model-ES-GE6K"},{"model":"ES-GE7K","path":"/model/washing-machine/sharp/es-ge7k","legacy":"/washing-machine-sharp#model-ES-GE7K"},{"model":"AY-P22H-W","path":"/model/aircon/sharp/ay-p22h-w","legacy":"/aircon-sharp#model-AY-P22H-W"},{"model":"AY-P56H2-W","path":"/model/aircon/sharp/ay-p56h2-w","legacy":"/aircon-sharp#model-AY-P56H2-W"},{"model":"AN225AHS-W","path":"/model/aircon/daikin/an225ahs-w","legacy":"/aircon-daikin#model-AN225AHS-W"},{"model":"R-V32TV","path":"/model/refrigerator/hitachi/r-v32tv","legacy":"/refrigerator-hitachi#model-R-V32TV"},{"model":"AQR-S36R","path":"/model/refrigerator/aqua/aqr-s36r","legacy":"/refrigerator-aqua#model-AQR-S36R"},{"model":"NA-LX129DL","path":"/model/drum-washing-machine/panasonic/na-lx129dl","legacy":"/drum-washing-machine-panasonic#model-NA-LX129DL"},{"model":"4T-C50CH1","path":"/model/television/sharp/4t-c50ch1","legacy":"/television-sharp#model-4T-C50CH1"},{"model":"XRJ-65X90K","path":"/model/television/sony/xrj-65x90k","legacy":"/television-sony#model-XRJ-65X90K"},{"model":"55U8S","path":"/model/television/hisense/55u8s","legacy":"/television-hisense#model-55U8S"},{"model":"2B-C10GW1","path":"/model/blu-ray-recorder/sharp/2b-c10gw1","legacy":"/blu-ray-recorder-sharp#model-2B-C10GW1"}];
const engine=process.env.ENGINE, browser=await ({chromium,webkit}[engine]).launch();
const out=[];const origin=r.origin;
for(const width of [320,390,430]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
 const page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(origin+'/models',{waitUntil:'load'});
 for(const row of rows){let checks={};try{
  await page.locator('#model-query').fill(row.model);
  await page.waitForFunction(({m,p})=>[...document.querySelectorAll('.model-result-primary')].some(a=>a.querySelector('strong')?.textContent===m&&a.getAttribute('href')===p),{m:row.model,p:row.path},{timeout:15000});
  const a=page.locator('.model-result-primary').filter({has:page.locator('strong',{hasText:new RegExp('^'+row.model+'$')})}).first();
  checks.search=await a.getAttribute('href')===row.path;
  checks.legacy=await a.locator('..').locator('a[href='+JSON.stringify(row.legacy)+']').count()>0;
  checks.searchOverflow=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  const tab=await ctx.newPage();try{
   const resp=await tab.goto(origin+row.legacy,{waitUntil:'domcontentloaded'});const link=tab.locator('[id='+JSON.stringify(row.legacy.split('#')[1])+'] a');
   checks.list=resp.status()===200&&await link.getAttribute('href')===row.path;
   await link.scrollIntoViewIfNeeded();const box=await link.boundingBox();checks.tap=!!box&&box.height>=44;
   await link.click();await tab.waitForURL(origin+row.path);
   checks.destination=(await tab.locator('h1').innerText()).includes(row.model);
   checks.detailOverflow=await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
   checks.price=await tab.locator('.price').evaluate(el=>el.getBoundingClientRect().top+scrollY<844);
   checks.noindex=/noindex/i.test(await tab.locator('meta[name=robots]').getAttribute('content')||'');
  }finally{await tab.close()}
  out.push({width,model:row.model,checks,pass:Object.values(checks).every(Boolean)});
 }catch(e){out.push({width,model:row.model,checks,pass:false,error:String(e).slice(0,500)})}}
 await page.locator('#model-query').fill('NR');await page.waitForFunction(()=>document.querySelectorAll('.model-result-primary').length>0&&!document.querySelector('#model-status').textContent.includes('読み込んでいます'));
 const fallback=await page.locator('.model-result-primary').evaluateAll(xs=>xs.filter(x=>!x.getAttribute('href').startsWith('/model/')).length);out.push({width,test:'nonpilot fallback',pass:fallback>0,count:fallback});
 await page.locator('#model-query').fill('');await page.waitForFunction(()=>document.querySelectorAll('.model-result-primary').length===0);out.push({width,test:'clear and errors',pass:errors.length===0,errors});await ctx.close();}
await browser.close();fs.mkdirSync('navigation-evidence',{recursive:true});fs.writeFileSync('navigation-evidence/report.json',JSON.stringify(out,null,2));console.log('NAV_SUMMARY '+JSON.stringify({engine,pass:out.filter(x=>x.pass).length,total:out.length}));for(const x of out.filter(x=>!x.pass))console.log('NAV_FAIL '+JSON.stringify(x));if(out.some(x=>!x.pass))process.exitCode=1;
