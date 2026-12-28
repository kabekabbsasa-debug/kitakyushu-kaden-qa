import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const production=process.env.KDC_QA_MODE==='production';
const r=JSON.parse(fs.readFileSync(production?'qa/first-release-production-request.json':'qa/first-release-request.json','utf8'));
assert.equal(r.public_safe,true);if(production)assert.equal(r.origin,'https://kitakyushu-kaden.jp');else assert.match(r.origin,/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/);
const engine=process.env.QA_ENGINE;assert(['chromium','webkit'].includes(engine));
const b=await ({chromium,webkit})[engine].launch();
const dir='first-release-evidence';fs.mkdirSync(dir,{recursive:true});
const paths=['/','/aircon','/refrigerator','/washing-machine','/drum-washing-machine','/television','/blu-ray-recorder','/models','/contact','/estimate-prep','/model/aircon/mitsubishi/msz-gv2223','/model/aircon/hitachi/ras-xc2226s','/model/refrigerator/panasonic/nr-e41ex1','/model/washing-machine/sharp/es-ge5k','/model/drum-washing-machine/panasonic/na-lx129el','/model/television/sharp/4t-c50ch1','/model/blu-ray-recorder/sharp/2b-c10gw1'];
const restored=r.expected_models===6981;
if(restored)paths.push(...["/model/aircon/corona/csh-b22cr","/model/aircon/mitsubishi-heavy/srk2223r","/model/aircon/haier/jaa-cs224a","/model/aircon/hisense/ha-s40g2-w","/model/television/hisense/75u98s","/model/microwave/hitachi/mro-s7ca","/model/blu-ray-recorder/panasonic/dmr-4x410","/model/drum-washing-machine/hisense/hwf-b90ss-w","/case-aqua-aqw-s7e4-yahatanishi","/case-hitachi-ras-wm40k2e8-yahatanishi","/case-toshiba-ras-e221e1d-yahatanishi"]);
const out=[];
try{
 for(const width of [320,390,430,1280]){
  const ctx=await b.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,locale:'ja-JP',serviceWorkers:'block'});
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
  const p=await ctx.newPage();
  for(const path of width===390?paths:['/','/television','/blu-ray-recorder','/models','/contact','/model/aircon/mitsubishi/msz-gv2223']){
   const row={engine,width,path,errors:[]},errors=[],failed=[];
   const err=e=>errors.push(String(e.message).slice(0,160)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)failed.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',err);p.on('response',resp);
   try{
    const response=await p.goto(r.origin+path,{waitUntil:'load',timeout:45000});
    assert.equal(response.status(),200);if(production)assert.doesNotMatch(response.headers()['x-robots-tag']||'',/noindex/i);else assert.match(response.headers()['x-robots-tag']||'',/noindex/i);
    assert(await p.title());assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
    if(path==='/'&&width<600){const m=p.locator('details.ref-mobile-menu').first();await m.locator('summary').click();assert(await m.evaluate(e=>e.open));await m.locator('summary').click();assert(!(await m.evaluate(e=>e.open)));}
    if(['/television','/blu-ray-recorder'].includes(path)){
     const prices=p.locator('.kdc-public-price .kdc-price-year');assert.equal(await prices.count(),6);
     for(let i=0;i<6;i++){const d=prices.nth(i),s=d.locator('summary');if(!(await d.evaluate(e=>e.open)))await s.click();assert(await d.evaluate(e=>e.open));assert.equal(await d.locator('tbody tr').count(),path==='/television'?9:5);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await s.click();assert(!(await d.evaluate(e=>e.open)));}
    }
    if(path==='/models'){
     const input=p.locator('#model-query');for(const [q,expected] of [['MSZ-GV2223','/model/aircon/mitsubishi/msz-gv2223'],['4T-C50CH1','/model/television/sharp/4t-c50ch1'],['2B-C10GW1','/model/blu-ray-recorder/sharp/2b-c10gw1'],['NR-E41EX1','/model/refrigerator/panasonic/nr-e41ex1'],['ES-GE5K','/model/washing-machine/sharp/es-ge5k'],...(restored&&width===390?[["CSH-B22CR","/model/aircon/corona/csh-b22cr"],["SRK2223R","/model/aircon/mitsubishi-heavy/srk2223r"],["JAA-CS224A","/model/aircon/haier/jaa-cs224a"],["HA-S40G2-W","/model/aircon/hisense/ha-s40g2-w"],["75U98S","/model/television/hisense/75u98s"],["MRO-S7CA","/model/microwave/hitachi/mro-s7ca"],["DMR-4X410","/model/blu-ray-recorder/panasonic/dmr-4x410"],["HWF-B90SS-W","/model/drum-washing-machine/hisense/hwf-b90ss-w"]]:[])]){
      await input.fill(q);await p.locator('.model-result-primary[href="'+expected+'"]').first().waitFor({timeout:45000});
     }
     await input.fill('ZZZ-NONEXISTENT-TEST');await p.waitForFunction(()=>document.querySelector('#model-status').textContent.includes('一致する掲載型番はありません'));
     await input.fill('');await p.waitForFunction(()=>!document.querySelector('.model-result-item'));
    }
    if(path==='/contact'){
     const f=p.locator('#kdc-inquiry-form');assert.equal(await f.count(),1);assert(!(await f.evaluate(e=>e.checkValidity())));assert.equal(await p.locator('#mail-form').count(),1);
    }
    if(path.startsWith('/model/')){
     assert.equal(await p.locator('meta[name="robots"]').getAttribute('content'),'index,follow');
     const x=p.locator('[data-kdc-check]');assert(await x.locator('button[type=submit]').isEnabled());
     if(restored&&width===390&&/mro-s7ca|75u98s|dmr-4x410|csh-b22cr/.test(path)){
       await x.locator('button[type=submit]').click();assert((await x.locator('textarea').inputValue()).includes(path.split('/').pop().toUpperCase()));await x.getByRole('button',{name:'1件目を削除'}).click();assert.equal(await x.locator('textarea').inputValue(),'');
     }
     if(path.endsWith('/msz-gv2223')){
      for(const [k,v] of Object.entries({year:'2026',state:'good',parts:'yes',access:'normal',region:'yahatanishi'}))await x.locator('select[name="'+k+'"]').selectOption(v);
      assert((await x.locator('[data-result]').innerText()).includes('14,000円'));
      await x.locator('select[name=access]').selectOption('high');assert((await x.locator('[data-result]').innerText()).includes('高所の取り外しは対応不可'));
      await x.locator('button[type=submit]').click();assert((await x.locator('textarea').inputValue()).includes('MSZ-GV2223'));await x.getByRole('button',{name:'1件目を削除'}).click();assert.equal(await x.locator('textarea').inputValue(),'');
     }
    }
    if(width===390&&['/','/models','/television','/blu-ray-recorder','/contact'].includes(path))await p.screenshot({path:dir+'/'+engine+'-'+(path.slice(1)||'home')+'.png'});
   }catch(e){row.errors.push(String(e.message).slice(0,400))}
   p.off('pageerror',err);p.off('response',resp);
   row.errors.push(...errors);row.failedLocal=failed;row.pass=!row.errors.length&&!failed.length;out.push(row);
   console.log('BROWSER_CASE '+JSON.stringify(row));
  }
  await ctx.close();
 }
}finally{await b.close();fs.writeFileSync(dir+'/browser-'+engine+'.json',JSON.stringify({engine,total:out.length,pass:out.filter(x=>x.pass).length,rows:out},null,2));}
if(!out.length||out.some(x=>!x.pass))process.exitCode=1;
