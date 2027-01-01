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
if(restored)paths.push('/results','/yahatanishi-aircon','/yahatanishi-washing-machine','/yahatanishi-kaden');
const ac=['/aircon','/yahatanishi-aircon','/nakama-aircon','/nogata-aircon','/aircon-multiple','/aircon-removal','/broken-aircon'];
const filterPath='/results?category=aircon#verified-purchase-prices';
const direct='/model/aircon/toshiba/ras-h221m';
if(restored)paths.push(...ac.slice(2),direct,'/model/aircon/hitachi/ras-jt22ne3','/model/washing-machine/aqua/aqw-p7a','/model/washing-machine/aqua/aqw-s7r',filterPath);
const is634=/^r(634|635|636|637|638|639|640|641|642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id);
const is631=is634||r.request_id.startsWith('r631-');
const is630=is631||r.request_id.startsWith('r630-');
const is629=is630||r.request_id.startsWith('r629-');
const integrated=is629||r.request_id.startsWith('r622-');
const changed=(integrated||r.request_id.startsWith('r611-'))?['/','/aircon','/yahatanishi-aircon','/refrigerator','/washing-machine','/drum-washing-machine','/television']:[];
const out=[];
try{
if(/^r(670|671|672|673)-/.test(r.request_id)){
 for(const [width,path] of [[320,'/aircon'],[390,'/aircon'],[430,'/aircon'],[390,'/yahatanishi-aircon#visit-note']]){
  const row={engine,path,width,js:true,local670:true,errors:[],failedLocal:[]};
  const ctx=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort()});
  const p=await ctx.newPage(),q=s=>p.locator(s),open=route=>p.goto(r.origin+route,{waitUntil:'load',timeout:30000});
  p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(30000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0]);});
  const tap=async s=>{let a=typeof s==='string'?q(s):s;await a.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await p.waitForTimeout(140);await a.tap();};
  let step='start';
  try{
   assert.equal((await open(path)).status(),200);
   if(path==='/aircon'){
    step='direct';
    await tap('main .ag-area[data-guide="yahata"]');await p.waitForURL('**/yahatanishi-aircon#kdc-ac-yahatanishi-table');await p.waitForLoadState('load');await p.waitForTimeout(950);
    const y=(await q('#kdc-ac-yahatanishi-table').boundingBox()).y;
    row.y=y;assert(y>45&&y<300,'table landing');
    const rows=q('#kdc-y-r1-table tbody tr:visible');assert.equal(await rows.count(),17);
    assert(await rows.evaluateAll(rs=>rs.every(r=>{let [y,n,s,v,a]=r.cells,fit=e=>{let range=document.createRange();range.selectNodeContents(e.firstChild);return range.getBoundingClientRect().height<37&&e.scrollWidth<=e.clientWidth+2};return fit(y)&&fit(v)&&a.querySelector('a').getBoundingClientRect().height>=43&&r.getBoundingClientRect().right<=innerWidth+1})),'amount/year');
    step='filter';await tap(q('a[href="#kdc-y-r1-search"]:not([data-kdc-y-r1-category])').last());await q('#kdc-y-r1-word').fill('R22YEF');assert.equal(await rows.count(),1);assert.match(await rows.first().innerText(),/6,000円/);await tap('#kdc-y-r1-reset');assert.equal(await rows.count(),17);
    step='free';await tap('a.same670');await tap('a.more651[href="/aircon-removal#r03-purchase-removal"]');await p.waitForURL('**/aircon-removal#r03-purchase-removal');await p.waitForLoadState('load');await p.waitForTimeout(950);
    const yy=(await q('#r40-price-title').boundingBox()).y;row.freeY=yy;assert(yy>45&&yy<370,'free landing');
    step='photos';await open('/estimate-prep?type=aircon#photo-guide');assert.match(await q('#two670').innerText(),/室外機と足元/);for(const [val,want] of [['2台','2台目の型番ラベル'],['3台以上','2台目の型番ラベル'],['1台のみ','室外機と足元が分かる全体']]){await q('#r124-aircon-count').selectOption(val,{force:true});assert.equal(await q('#shotB670').innerText(),want);}await q('#prep61-removed').check();assert.match(await q('#shotB670').innerText(),/接続部/);
    step='appointment';await open('/about#r07-visit-process');await tap('#appointment664 summary');assert(await q('#before670 button').isVisible()&&await q('#cancel670 button').isVisible());
   }else{
    step='west';
    await q('#west-state-1').waitFor();await tap(q('.ac-pair button').nth(1));
    for(const [s,index] of [['#west-state-1',1],['#west-state-2',2],['#visit-power',2],['#visit-district',5],['#v-time',2]])await q(s).selectOption({index});
    for(let i=0;i<2;i++)await q('.ac-positions select').nth(i).selectOption({index:i+1});
    const date=i=>new Date(Date.now()+i*86400000).toISOString().slice(0,10);
    for(const [s,d] of [['#v-stop',17],['#v-exit',18],['#v-visit',16]])await q(s).fill(date(d));
    assert(!await q('#use-visit670').isChecked());await tap('#use-visit670');await tap('.continue670');
    step='pair';await p.waitForURL('**/aircon-multiple#multi-estimate');await p.waitForLoadState('load');
    assert.equal(await q('#mq-district670').inputValue(),'折尾');assert.equal(await q('#v-exit').inputValue(),date(18));
    await tap('#review657 summary');await q('#where670').selectOption('2');await tap('#revise670');
    await q('.mq-cards [data-key=state]').nth(1).selectOption({index:3});await tap('.return670');
    assert.match(await q('#review657 textarea').inputValue(),/油やヤニ汚れあり/);
    step='contact';await tap('#ac-mail-go');await p.waitForURL('**/contact?type=aircon#mail-form');await q('.ac-mail-review').waitFor();
    assert.match(await q('#kdc-area').inputValue(),/折尾/);let text=await q('#kdc-condition').inputValue();
    assert(text.includes(date(18))&&text.includes('油やヤニ汚れあり')&&!text.includes('故障・冷えない'));
    assert(!await p.evaluate(()=>JSON.stringify([location.href,localStorage,sessionStorage,window.dataLayer]).includes('折尾')));
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));row.checked=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,270));}
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
 }
{
 const width=320,path='/contact?type=aircon#mail-form';
 const row={engine,path,width,js:true,mail670:true,errors:[],failedLocal:[]};
 const ctx=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:true,hasTouch:true,reducedMotion:'no-preference',serviceWorkers:'block'});
 await ctx.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&req.method()==='GET'&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort()});
 const p=await ctx.newPage(),q=s=>p.locator(s);
 p.setDefaultTimeout(11000);
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
 p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0]);});
 let step='mail';
 try{
  const res=await p.goto(r.origin+path,{waitUntil:'load',timeout:30000});
  assert.equal(res.status(),200);
  assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');
  const condition=q('#kdc-condition'),detail=q('#kdc-detail'),ask=q('#ac-mail-intent button').nth(1);
  await condition.fill('はしご・高所');
  assert.match(await ask.innerText(),/高所/);
  step='first tap';
  await detail.fill('午前希望');await ask.tap();
  const text=await detail.inputValue();
  assert.match(text,/^午前希望\n高所での取り外しは依頼しません/);
  row.firstTap=true;
  await ask.press('Enter');assert.equal(await detail.inputValue(),text);
  step='remove prior question';
  await condition.fill('取り外し済み');assert.equal(await detail.inputValue(),'午前希望');
  await ask.tap();assert.match(await detail.inputValue(),/取り外し済みの機器の買取条件/);
  await q('#kdc-type').selectOption({label:'冷蔵庫'});assert.equal(await detail.inputValue(),'午前希望');
  row.correction=true;
  step='photo labels';
  const labels=()=>q('[data-shot670]').allTextContents();
  assert.deepEqual(await labels(),['型番ラベル','扉を閉じた本体全体']);
  await q('#kdc-type').selectOption({label:'エアコン'});
  assert.deepEqual(await labels(),['室内機の型番ラベル','室外機と足元']);
  await q('#kdc-count').fill('２台');assert.deepEqual(await labels(),['1台目の型番ラベル','2台目の型番ラベル']);
  await q('#kdc-count').fill('1台');assert.equal((await labels())[1],'室外機と足元');
  assert.equal(await q('#mail-form input[type=file]').count(),2);
  assert.match(await q('#limits670').innerText(),/各5MB以内・2枚合計10MB以内/);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  row.checked=true;
 }catch(e){row.errors.push(step+' '+e.message.slice(0,250));}
 row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;
 out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
}
{
  const width=390,path='/refrigerator',row={engine,path,width,js:true,white670:true,errors:[],failedLocal:[]};
  const ctx=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort()});
  const p=await ctx.newPage(),q=s=>p.locator(s),open=route=>p.goto(r.origin+route,{waitUntil:'load',timeout:25000});
  p.setDefaultTimeout(11000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0]);});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width');
  let step='condition';
  try{
   await open(path);
   const field=n=>q('#visit-check select[data-to]').nth(n);
   const select=(n,index)=>field(n).selectOption({index});
   const input=q('#fridge670 input'),output=q('#v-result');
   await q('#v-code').fill('R-V32Y');
   await q('#v-found button').first().click();await q('#v-pick strong').waitFor();
   await q('#v-year').selectOption('2026');
   await select(0,1);await select(1,1);await select(3,1);
   step='weight';
   assert.match(await field(2).locator('option').first().textContent(),/61kg.*現物未確認/);
   assert.match(await q('#weight670').innerText(),/動かさず/);
   await select(2,2);assert.equal(await q('#weight670[data-conflict]').count(),1);
   await select(2,0);assert.equal(await q('#weight670[data-conflict]').count(),0);
   step='observations';
   await select(1,2);await input.nth(0).check();await input.nth(1).check();
   assert.match(await output.innerText(),/欠品.*水漏れ.*異音.*個別査定/);
   assert(!/円/.test(await output.innerText()));
   assert.match(await q('#spoken661').textContent(),/水漏れ.*異音/);await fit();
   await input.nth(1).uncheck();
   assert(!/異音/.test(await output.innerText()));assert.match(await output.innerText(),/水漏れ/);
   step='cold corrections';
   for(let i=1;i<6;i++)await input.nth(i).check();
   await q('#v-next').click();await p.waitForURL('**/estimate-prep?*#line-memo');
   await q('.v-received a[href="#fr13-fridge-check"]').click();
   const cold=q('#fault-transfer670 input'),draft=()=>q('#prep61-output').inputValue();
   assert.equal(await q('#fault-transfer670 input:checked').count(),6);
   assert.match(await draft(),/水漏れ、異音・振動、製氷不良、強いにおい、カビ・傷み、虫の痕跡/);
   assert.match(await draft(),/棚や付属品に欠品あり/);await fit();
   for(const i of [1,3,5])await cold.nth(i).uncheck();
   await q('#r86-ref-inner').selectOption({index:1});
   await q('#fr13-fridge-check .coldBack671').click();
   assert.doesNotMatch(await draft(),/異音|強いにおい|虫の痕跡|欠品あり/);
   assert.match(await draft(),/水漏れ、製氷不良、カビ・傷み/);
   assert.match(await draft(),/R-V32Y/);
   await q('#review656 .coldBack671').click();
   for(const i of [0,2,4])await cold.nth(i).uncheck();
   assert.doesNotMatch(await draft(),/気になる点：/);
   assert(await q('#fr13-ref-warning').isHidden());
   await cold.nth(2).check();await q('#prep61-area').fill('水巻町');
   await q('#prep61-model').fill('QA671');
   assert.doesNotMatch(await draft(),/製氷不良/);assert.match(await draft(),/水巻町/);
   row.cold671=true;
   step='drum';
   await open('/drum-washing-machine');
   await q('#v-code').fill('TW-127XE4L');await q('#v-found button').first().click();
   await q('#v-pick strong').waitFor();
   assert.match(await field(2).locator('option').first().textContent(),/89kg.*現物未確認/);
   await select(2,1);assert.match(await output.innerText(),/異なります/);
   assert(!/円/.test(await output.innerText()));await fit();
   row.checked=true;

  }catch(e){row.errors.push(step+' '+e.message.slice(0,300))}
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
 }
 assert.equal(out.length,6);if(out.some(x=>!x.pass))throw Error('R670 check failed');
}
const extra670=out.splice(0);
if(/^r(669|670|671|672|673)-/.test(r.request_id)){
 for(const width of [320,390,430]){
  const path='/yahatanishi-aircon#by-unit',row={engine,path,width,js:true,photo669:true,errors:[],failedLocal:[]};
  const ctx=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort()});
  const p=await ctx.newPage(),q=s=>p.locator(s),open=route=>p.goto(r.origin+route,{waitUntil:'load',timeout:25000});
  p.setDefaultTimeout(11000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0]);});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width');
  let step='unit';
  try{
   await open(path);
   const a=q('#unit-key'),note=q('#unit-note');
   for(const [code,capacity,slug] of [['RAS-WM40K2E8(W)','4.0kW','hitachi-ras-wm40k2e8-yahatanishi'],['RAS-E221E1D','2.2kW','toshiba-ras-e221e1d-yahatanishi']]){
    await a.fill(code);
    await q('#unit-note a[href="/case-'+slug+'"]').waitFor();
    assert((await note.innerText()).includes(capacity));
    assert(!/円/.test(await note.innerText()));assert.equal(await p.evaluate(()=>window.byUnit('aircon')),null);
    await fit();
   }
   await a.fill('RAS-WM40K2E8(S)');assert.equal(await q('#unit-note a[href^="/case-"]').count(),0);
   step='photo';await open('/estimate-prep?type=aircon#photo-guide');
   await q('#prep61-model[placeholder*="室内機"]').waitFor({state:'attached'});assert.equal(await q('#prep61-model').inputValue(),'');
   step='appointment';await open('/about#payout-check');
   {
    const text=await q('#payout-check').innerText();
    assert.match(text,/本人確認[\s\S]*書類の写真は送らない[\s\S]*お断り[\s\S]*その場で現金/);
    assert.doesNotMatch(text,/キャンセル料|費用の有無は別に|訪問担当者と支払い|代表が直接/);
   }await fit();
   step='questions';await open('/yahatanishi-aircon#visit-note');
   await q('#visit-note textarea').waitFor();{
    const text=await q('#visit-note textarea').inputValue();
    assert.match(text,/受取額[\s\S]*立ち会い[\s\S]*当日までに準備/);
    assert.doesNotMatch(text,/どなたが担当|支払いの方法と時期|キャンセル料/);
   }await fit();
   row.checked=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,300))}
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
 }
 assert.equal(out.length,3);if(out.some(x=>!x.pass))throw Error('R669 check failed');
}
const extra669=out.splice(0);
if(/^r(668|669|670|671|672|673)-/.test(r.request_id)){
// Focused R668: do not submit requests, follow external links or touch real data.
{
 const scenes668=[
 ['year',320,'/aircon-hitachi#model-RAS-JT2226SE6'],
 ['mix',390,'/aircon-multiple#multi-estimate'],
 ['handoff',430,'/model/aircon/hitachi/ras-gt5626d#visit660']
 ];
 for (const [key,width,path] of scenes668){
  const row={engine,key,path,width,height:844,conditions668:true,js:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   return u.origin===r.origin&&['HEAD','GET'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0]);});
  const measure=async()=>p.evaluate(()=>{const d=document.documentElement,w=d.clientWidth;return {url:location.pathname,ready:document.readyState,css:document.styleSheets.length,inner:innerWidth,screen:w,scroll:d.scrollWidth,over:[...document.body.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>w+1).slice(0,6).map(e=>[e.tagName,e.id,e.className.toString().slice(0,60),Math.ceil(e.getBoundingClientRect().right)])}});
  const fit=async()=>{
    const initial=await measure();
    await p.waitForLoadState('load');
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res(true))))});
    const settled=await measure();
    (row.widths??=[]).push([initial,settled]);
    assert(settled.scroll<=settled.screen+1&&settled.scroll<=width+1,'horizontal overflow '+settled.url+' '+settled.scroll+' / '+settled.screen);
  };
  const tap=async a=>{await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(150);await a.tap()};
  const checkState=async s=>{
    const visible=await s.evaluate(el=>[...el.options].filter(o=>!o.disabled&&!o.hidden).map(o=>o.value));
    assert.equal(visible.filter(t=>t.includes('故障')).length,1);
    assert(visible.includes('故障・冷えない')&&visible.includes('汚れ・傷・欠品あり')&&visible.includes('動作や付属品が不明'));
  };
  try{
   assert.equal((await p.goto(r.origin+path,{waitUntil:'domcontentloaded',timeout:25000})).status(),200);
   await fit();
   if(key==='year'){
    await q('.r26-model-year-context').waitFor();assert.match(await q('.r26-model-year-context').innerText(),/2026年モデル/);
    assert.equal(await q('#year-2026 .model-entry').count(),137);
    assert.equal(await q('#year-2025 .model-entry').count(),59);
    assert.equal(await q('.model-entry').count(),447);
    await q('#filter-hitachi').fill('rasjt2226se6');
    assert.equal(await q('.model-entry:visible').count(),1);
    assert.equal(await q('.brand-filter-direct').getAttribute('href'),'/model/aircon/hitachi/ras-jt2226se6');
    assert(await q('#year-2026').isVisible());assert(!await q('#year-2025').isVisible());
    await fit();
    await q('#filter-hitachi').fill('RAS-MJ2225S');
    assert(!await q('#year-2026').isVisible());assert(await q('#year-2025').isVisible());
    assert(!await q('.r26-model-year-context').isVisible());
    await q('#filter-hitachi').press('Escape');assert.equal(await q('.model-entry:visible').count(),447);
    row.models=447;
   }else if(key==='mix'){
    const rows=q('.mq-cards fieldset'),state=i=>rows.nth(i).locator('[data-key=state]'),memo=()=>q('#review657 textarea').inputValue(),summary=()=>q('#mq-result').innerText();
    await q('#mq-power').selectOption('available');
    await q('#multi-estimate [data-town]').selectOption('八幡西区');
    const fill=async(i,picks)=>{
     await checkState(state(i));
     for(const [j,v] of picks.entries())await rows.nth(i).locator('select').nth(j).selectOption({index:v});
    };
    await fill(0,[2,3,1,1,1]);await fill(1,[6,5,3,2,2]);
    assert.match(await summary(),/12,000円/);
    assert.match(await memo(),/故障のため個別査定/);
    assert.match(await memo(),/個別査定の分も同じ日に/);
    for(const i of [3,4,5,6]){
     await state(1).selectOption({index:i});assert.match(await summary(),/12,000円/);
     assert.doesNotMatch(await memo(),/故障のため個別査定/);
     assert.match(await memo(),/計算外/);
    }
    await state(1).selectOption({index:1});assert.match(await summary(),/25,000円/);
    await rows.nth(1).locator('[data-key=setup]').selectOption({index:4});
    assert.match(await summary(),/12,000円/);assert.match(await memo(),/高所の取り外しは対象外/);
    await q('#mq-power').selectOption('stopped');assert.doesNotMatch(await summary(),/[0-9,]+円/);
    await q('#mq-power').selectOption('available');
    await rows.nth(1).locator('[data-key=setup]').selectOption({index:2});
    await state(1).selectOption({index:2});
    await fit();
    await tap(q('#ac-mail-go'));await p.waitForURL('**/contact?type=aircon#mail-form');
    await q('#kdc-condition').waitFor(); assert.match(await q('#kdc-condition').inputValue(),/故障・冷えない/);
    assert.doesNotMatch(await q('#kdc-condition').inputValue(),/12,000|25,000/);
    row.mixed=true;
   }else{
    await q('#kdc-region').selectOption('tobata');await q('#kdc-year').selectOption('2026');await q('#kdc-state').selectOption('bad');await q('[data-kdc-check] select[name=access]').selectOption('special');
    await tap(q('a[href^="/aircon?"][href$="#kdc-aircon-price-lookup"]').first());
    await p.waitForURL('**/aircon?**#kdc-aircon-price-lookup');
    const state=q('#kdc-lookup-state');
    await q('#unit-note strong').waitFor();await checkState(state);
    assert.equal(await state.inputValue(),'故障・汚れ・不具合あり');
    assert.doesNotMatch(await q('#kdc-lookup-result').innerText(),/[0-9,]+円/);
    await tap(q('#ag-multi'));await p.waitForURL('**/aircon-multiple#multi-estimate');
    const next=q('.mq-cards [data-key=state]').first();await next.waitFor();
    await checkState(next);assert.equal(await next.inputValue(),'故障・汚れ・不具合あり');
    assert.doesNotMatch(await q('#review657 textarea').inputValue(),/故障のため個別査定|[0-9,]+円/);
    await next.selectOption('故障・冷えない');
    assert.match(await q('#review657 textarea').inputValue(),/故障のため個別査定/);
    assert.equal(await next.locator('option').count(),7);await fit();
    row.corrected=true;
   }
   row.checked=true;
  }catch(e){row.errors.push(e.message.slice(0,480));}
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;
  out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

{
 for(const [mode,width] of [['fixed',320],['inline',390],['multiple',430]]){
  const path='/yahatanishi-aircon#visit-note';
  const row={engine,width,height:844,js:true,path,mode,west668:true,failedLocal:[],errors:[]};
  const ctx=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort()});
  const p=await ctx.newPage(),q=s=>p.locator(s),val=s=>q(s).inputValue();
  p.setDefaultTimeout(9300);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,180)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0]);});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  const tap=async a=>{await a.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(150);await a.tap()};
  let step='open';
  try{
   await p.goto(r.origin+path,{waitUntil:'load',timeout:25000});
   const first=q('#west-state-1'),second=q('#west-state-2'),pair=q('#visit-note .ac-pair button').nth(1),single=q('#visit-note .ac-pair button').first();
   const msg=()=>val('#visit-note textarea'),status=q('#aq-status');
   await first.waitFor();assert(!await second.isVisible());await fit();
   assert.equal(await first.locator('option').count(),7);
   assert.equal(await second.locator('option').count(),7);
   assert(await q('#visit-note textarea').evaluate(n=>n.readOnly));
   step='selection';
   await tap(pair);await second.waitFor();
   await first.selectOption({index:1});assert.equal(await status.inputValue(),'正常／付属品有・清掃不要');
   await second.selectOption({index:5});assert.match(await msg(),/2台目[\s\S]*動作や付属品が不明/);assert.doesNotMatch(await msg(),/故障・冷えない/);
   await second.selectOption({index:2});assert.match(await msg(),/1台目[\s\S]*正常[\s\S]*2台目[\s\S]*故障・冷えない/);
   await tap(single);assert(!await second.isVisible());assert.doesNotMatch(await msg(),/2台目|故障・冷えない/);
   await tap(pair);assert.equal(await second.inputValue(),'故障・冷えない');await fit();
   step='clear';
   await tap(q('#visit-note [data-new-quote]'));await tap(pair);
   assert.equal(await first.inputValue(),'');assert.equal(await second.inputValue(),'');
   await q('#area-price').evaluate(el=>el.open=true);
   await status.selectOption({index:4});assert.equal(await first.inputValue(),'汚れ・傷・欠品あり');
   await first.selectOption({index:1});await second.selectOption({index:2});
   await q('#visit-district').selectOption('黒崎');await q('#visit-power').selectOption('planned');
   const day=q('#v-stop');
   if(await day.isVisible())await day.fill('2027-02-15');
   const places=q('#visit-note .ac-positions select');
   await places.first().selectOption({index:1});await places.nth(1).selectOption({index:2});
   assert.match(await msg(),/黒崎[\s\S]*1台目[\s\S]*地面置き[\s\S]*正常[\s\S]*2台目[\s\S]*ベランダ床置き[\s\S]*故障・冷えない/);
   step='navigate';
   if(mode==='multiple'){
    await tap(q('#area-price a[href^="/aircon-multiple"]'));
    await p.waitForURL('**/aircon-multiple#multi-estimate');
    const states=q('.mq-cards [data-key=state]');
    assert.match(await states.first().inputValue(),/正常/);assert.equal(await states.nth(1).inputValue(),'故障・冷えない');
    assert.match(await val('#review657 textarea'),/故障のため個別査定/);
    assert.doesNotMatch(await val('#review657 textarea'),/黒崎|2027-02-15|[0-9]円/);
   }else{
    await tap(q(mode==='fixed'?'.fixed-mail':'#ac-mail-go'));await p.waitForURL('**/contact?type=aircon#mail-form');await q('.ac-mail-review').waitFor();
    step='review';
    assert.match(await q('.ac-mail-review').innerText(),/地区・日付[\s\S]*追記/);
    const body=await val('#kdc-condition');
    assert.equal(await val('#kdc-count'),'2台');
    assert.match(body,/1台目[\s\S]*正常[\s\S]*2台目の室外機：ベランダ床置き[\s\S]*2台目の状態：故障・冷えない/);
    assert.doesNotMatch(body,/黒崎|2027-02-15|[0-9]円/);
    assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:ac-mail:1')&&!/黒崎|2027-02-15|故障・冷えない/.test(JSON.stringify([sessionStorage,localStorage,location.href,window.dataLayer]))));
    await q('#kdc-condition').fill(body+'\n追記は保持');await tap(q('.ac-mail-review button'));
    assert.equal(await val('#kdc-condition'),'追記は保持');
   }
   await fit();row.checked=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,475));}
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
 }
}

assert.equal(out.filter(x=>x.conditions668).length,3);
assert.equal(out.filter(x=>x.west668).length,3);
assert.equal(out.length,6);
if(out.some(x=>!x.pass))throw Error('R668 targeted check failed');
}
const extra668=out.splice(0);
if(/^r(667|668|669|670|671|672|673)-/.test(r.request_id)){
const tasks667=[async()=>{
// R667: inspect actual records, no messaging or external requests.
{
 const examples=[
  ['makers',390,'/results'],
  ['fault',320,'/results?q=Daikin#verified-purchase-prices'],
  ['combined',430,'/results?q=2B-C10GW1&source=models&type=recorder&brand=SHARP#verified-purchase-prices'],
  ['series',390,'/results']
 ];
 async function verifySearch([key,width,path]){
  const height=844,row={engine,key,path,width,height,case667:true,js:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(7200);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0])});
  try{
   assert.equal((await p.goto(r.origin+path,{waitUntil:'domcontentloaded',timeout:25000})).status(),200);
   await q('#verified-purchase-prices.ready652').waitFor({state:'attached'});
   const choose=q('#case-brand-filter'),word=q('#case-word-filter'),count=q('#case-result-count');
   const shown=q('#verified-purchase-prices article.case-card:visible');
   const ids=()=>shown.evaluateAll(ls=>ls.map(el=>el.id).sort());
   const match=async expected=>{assert.equal((await ids()).join('|'),[...expected].sort().join('|'));assert((await count.innerText()).startsWith(expected.length+'件'))};
   const sharp='wakamatsu-seven-bd',daikin='case-yahatanishi-daikin-f22dtes';
   let focus=count;
   if(key==='makers'){
    const aliases={'ダイキン':'daikin','日立':'HITACHI','パナソニック':'Panasonic','シャープ':'SHARP','ソニー':'SONY','ハイセンス':'Hisense','東芝':'Toshiba','三菱（記録表記）':'三菱','AQUA':'アクア','REGZA':'レグザ','DMM.make':'DMM make','Grand Line':'グランドライン','ハイアール':'Haier'};
    row.totals=await p.evaluate(other=>{
     const select=document.querySelector('#case-brand-filter'),input=document.querySelector('#case-word-filter');
     const cards=Array.from(document.querySelectorAll('#verified-purchase-prices article.case-card'));
     const trigger=(e,v,action)=>{e.value=v;e.dispatchEvent(new Event(action,{bubbles:true}))};
     const expect=(records,label)=>{
      const seen=cards.filter(el=>!el.hidden&&!el.closest('.case-data-group').hidden);
      if(seen.length!==records.length||!records.every(el=>seen.includes(el)))throw Error('Mismatch '+label);
     };
     const makers=Array.from(select.options).map(el=>el.value).filter(Boolean);
     let total=0;
     for(const name of makers){
      const records=cards.filter(el=>(el.dataset.caseBrand==='SHARP'?'シャープ':el.dataset.caseBrand)===name);
      if(!records.length)throw Error('Empty maker '+name);
      total+=records.length;
      trigger(input,'','input');trigger(select,name,'change');expect(records,name);
      trigger(select,'','change');
      const named=name==='REGZA'?[...records,document.getElementById('yn-regza-32v34')]:records;
      for(const term of [name,other[name]].filter(Boolean)){trigger(input,term,'input');expect(named,term);}
     }
     return [makers.length,total];
    },aliases);
    assert.equal(row.totals.join(','),'27,90');
    await word.fill('パナソニック');row.panasonic=await shown.count();assert.equal(row.panasonic,11);
    const first=await ids();await word.fill('PANASONIC');await match(first);await word.fill('パナソニック');await match(first);
   }else if(key==='fault'){
    assert.equal(await shown.count(),7);await word.fill('ダイキン');assert.equal(await shown.count(),7);
    await q('#case-area-filter').selectOption('八幡西区');
    await q('#case-type-filter').selectOption('エアコン');
    await q('#case-condition-filter').selectOption('故障');
    await q('#case-photo-filter').selectOption('with');await match([daikin]);
    await word.fill('だいきん');await match([daikin]);row.kana=true;
    await word.fill('ダイキン Ｆ２２ＤＴＥＳ－Ｗ７');await match([daikin]);
    await word.fill('ダイキン');await match([daikin]);focus=q('#'+daikin);
    const text=(await focus.innerText()).replace(/\s/g,'');
    assert.match(text,/F22DTES-W7/);assert.match(text,/500円/);assert.match(text,/故障/);
    const img=focus.locator('img[data-media-role="proof"]').first();
    await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());assert(await img.evaluate(el=>el.naturalWidth>0));
    row.samePhoto=true;
   }else if(key==='combined'){
    await match([sharp]);assert.match(await q('#r210-handoff-estimate').getAttribute('href'),/2B-C10GW1/);
    for(const t of ['シャープ 2B-C10GW1','２Ｂ－Ｃ１０ＧＷ１ ＳＨＡＲＰ','sharp2bc10gw1']){
     await word.fill(t);await match([sharp]);
    }
    await q('#'+sharp+' .case-compare-toggle').click();
    for(const t of ['ダイキン F22DTES-W8','Sony 2B-C10GW1','シャープ SJ-MF43K','三菱電機']){
     await word.fill(t);await match([]);assert(await q('#case-empty').isVisible());
    }
    await word.fill('SJ-MF43K');await match(['km-sjmf43k']);
    await word.fill('パナソニック CS-222DJR');await match(['yahatanishi-panasonic-ac']);
    await q('#yahatanishi-panasonic-ac .case-compare-toggle').click();
    focus=q('#case-compare-table-scroll');
    const text=(await focus.innerText()).replace(/\s/g,'');
    for(const part of ['2B-C10GW1','8,000円','CS-222DJR','9,500円'])assert(text.includes(part),part);
    assert.match(await q('#r210-handoff-estimate').getAttribute('href'),/2B-C10GW1/);row.original=true;
   }else{
    const one='yahatanishi-regza40',two='yn-regza-32v34',note=q('#case-series-note');
    await choose.selectOption('REGZA');await match([one]);
    await choose.selectOption('');await word.fill('レグザ');await match([one,two]);
    await word.fill('REGZA');await match([one,two]);assert(await note.isVisible());
    await choose.selectOption('東芝');await match([two]);
    await q('#case-filter-clear').click();assert(await note.isHidden());assert.match(await count.innerText(),/^全90件/);
    await word.fill('REGZA');await match([one,two]);assert(await note.isVisible());row.series=true;
   }
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   await focus.evaluate(e=>{document.activeElement?.blur();window.scrollBy({top:e.getBoundingClientRect().top-104,behavior:'instant'})});
   await p.waitForTimeout(320);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
   row.top=await focus.evaluate(el=>Math.round(el.getBoundingClientRect().top));
   assert(row.top>=54&&row.top<(await p.evaluate(()=>window.innerHeight))-110,'search focal area');
   row.image=engine+'-'+width+'-'+key+'-case667.png';
   await p.screenshot({path:dir+'/'+row.image,caret:'initial',timeout:8500});
   row.after=await focus.evaluate(el=>Math.round(el.getBoundingClientRect().top));row.checked=true;
  }catch(e){
   row.errors.push(e.message.slice(0,330));
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-case667.png',timeout:5000}).catch(()=>{});
  }
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;
  out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
 await Promise.all([0,1].map(async i=>{for(let n=i;n<examples.length;n+=2)await verifySearch(examples[n])}));
}

},
async()=>{
// Dated model-price tests. Navigation and reading only. No form submission or external request.
{
 const tests=[
 ['last-day','R-HW48R',390,2026,'2021',478,/8,000円〜15,000円/],
 ['new-year','R-HW48R',320,2027,'2021',478,/製造5年を超えるため個別査定/],
 ['carry','R-HW48R',430,2027,'2022',478,/10,000円〜20,000円/],
 ['not-listed','NR-F557HPX',390,2027,'2027',550,/対象外.*個別査定/],
 ['standard','R-V32TV',320,2027,'2024',315,/8,000円〜16,000円/],
 ['manual','GR-361SVS',390,2027,'2026',356,/個別査定.*銘板/]
 ];
 async function price667([key,model,width,current,year,liters,pattern]){
  const height=844,path='/models?q='+model,row={engine,key,path,width,height,price667:true,js:true,errors:[],failedLocal:[],current,year};
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   return u.origin===r.origin&&['HEAD','GET'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort();
  });
  const p=await c.newPage();
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0]);});
  try{
   const date=new Date(current===2026?'2026-12-31T14:59:59Z':'2026-12-31T15:00:00Z');
   if(p.clock?.setFixedTime)await p.clock.setFixedTime(date);
   else await p.addInitScript(t=>{Date.now=()=>t},date.getTime());
   assert.equal((await p.goto(r.origin+path,{waitUntil:'domcontentloaded',timeout:25000})).status(),200);
   const item=p.locator('#model-results .model-result-item').filter({has:p.locator('.model-result-primary strong',{hasText:new RegExp('^'+model+'$')})}).first();
   const button=item.locator('button',{hasText:'製造年から査定条件と目安を確認'});
   await button.waitFor({timeout:24000});
   assert.equal(await p.evaluate(()=>window.KDC_FRIDGE_PRICE_P01.currentYear()),current);
   assert.match(await item.locator('a.model-result-primary').innerText(),/査定条件・製品仕様/);
   await button.click();
   const panel=item.locator('.kdc-fridge-p01'),field=s=>panel.locator('[aria-label="'+s+'"]');
   const result=panel.locator('.kdc-fridge-p01-result'),link=panel.locator('.kdc-fridge-p01-contact');
   const read=async()=>(await result.innerText()).replace(/\s/g,'');
   const params=async()=>new URL(await link.getAttribute('href'),r.origin).searchParams;
   assert.equal(await field('定格内容積 リットル').inputValue(),String(liters));
   assert(await field('定格内容積 リットル').evaluate(e=>e.readOnly));
   if(model==='R-HW48R'){
    assert.equal(await panel.locator('a[target="_blank"]').getAttribute('href'),'https://kadenfan.hitachi.co.jp/rei/lineup/rhw48r/');
    assert.match(await item.innerText(),/478L/);assert.doesNotMatch(await item.innerText(),/475L/);
   }
   await field('冷却状態').selectOption('normal');
   await field('現物の製造年').selectOption('unknown');
   assert.match(await read(),/未確認/);assert(!(await params()).has('year'));
   await field('現物の製造年').selectOption(year);
   const amount=await read();assert.match(amount,pattern);
   if(['not-listed','new-year'].includes(key))assert.doesNotMatch(amount,/円/);
   if(['last-day','carry'].includes(key))assert.match(amount,/個別査定.*受取額.*費用を引く前/);
   assert.equal((await params()).get('capacity'),String(liters));
   assert.equal((await params()).get('model'),model);
   assert.equal((await params()).get('year'),key==='manual'?null:year);
   await field('冷却状態').selectOption('unknown');assert.doesNotMatch(await read(),/円/);
   await field('冷却状態').selectOption('normal');assert.equal(await read(),amount);
   const note=await panel.locator('.kdc-fridge-p01-warning').innerText();
   if(amount.includes('円'))assert.match(note,/参考価格/);
   else {assert.doesNotMatch(note,/参考価格|下限保証/);assert.match(note,/搬出経路/);}
   const fits=await field('冷却状態').evaluate(el=>{
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),style=getComputedStyle(el);
      ctx.font=style.fontSize+' '+style.fontFamily;
      return ctx.measureText(el.selectedOptions[0].label).width+42<=el.clientWidth;
   });
   assert(fits);row.noteChecked=true;
   row.result=amount;
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   await result.evaluate(e=>{document.activeElement?.blur();window.scrollBy({top:e.getBoundingClientRect().top-395,behavior:'instant'})});
   await p.waitForTimeout(300);
   assert(await result.evaluate(e=>{const a=e.getBoundingClientRect();return a.top>40&&a.bottom<innerHeight-60&&e.scrollWidth<=e.clientWidth+2}),'price visibility');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
   row.image=engine+'-'+width+'-'+key+'-price667.png';
   row.visible=await result.evaluate(e=>{
     const a=e.getBoundingClientRect(),list=document.querySelector('#model-results');
     return list.scrollHeight<=list.clientHeight+2&&[a.top+6,(a.top+a.bottom)/2,a.bottom-6].every(y=>e.contains(document.elementFromPoint(a.left+a.width/2,y)));
   });
   assert(row.visible,'price clipped');
   await p.screenshot({path:dir+'/'+row.image,caret:'initial',timeout:8500});
   await panel.locator('.back667').click();
   assert.equal(await panel.count(),0);assert.equal(await button.getAttribute('aria-expanded'),'false');
   assert(await button.evaluate(e=>document.activeElement===e&&e.contains(document.elementFromPoint(e.getBoundingClientRect().left+20,e.getBoundingClientRect().top+18))));
   if(key==='carry'){
    const list=p.locator('#model-results .model-result-item');
    await p.locator('#model-query').fill('R-HW');
    await list.nth(1).waitFor({state:'attached'});
    const total=await list.count();
    const prices=p.locator('#model-results .model-result-item button',{hasText:'製造年から査定条件と目安を確認'});
    const choice=prices.nth(1);
    const initial=await choice.getAttribute('aria-label');
    await choice.click();
    assert.equal(await p.locator('#model-results .model-result-item:visible').count(),1);
    await p.locator('.kdc-fridge-p01 .back667').click();
    assert.equal(await p.locator('#model-results .model-result-item:visible').count(),total);
    assert.equal(await choice.getAttribute('aria-label'),initial);
    assert.equal(await p.locator('#model-query').inputValue(),'R-HW');
    assert(await choice.evaluate(e=>document.activeElement===e));
    row.listRestored=total;
   }
   row.restored=true;row.checked=true;
  }catch(e){
   row.errors.push(e.message.slice(0,330));
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-price667.png',timeout:5000}).catch(()=>{});
  }
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;
  out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
 await Promise.all([0,1].map(async i=>{for(let n=i;n<tests.length;n+=2)await price667(tests[n])}));
}

},
async()=>{
// R667. Single-item photo worksheet. Local interactions only, no messages sent.
{
 const ac='/model/aircon/mitsubishi/msz-gv2223';
 const tests=[
  ['removed',ac,390],['noarea',ac,320],['cancel',ac,430],
  ['cold','/model/refrigerator/hitachi/r-hw48r',390],['local','/model/aircon/sharp/ay-l40de8',390],
  ['suffix','/model/refrigerator/haier/jr-sy15ar',320],
  ['washer','/model/washing-machine/sharp/es-gv9f',430],
  ['drum','/model/drum-washing-machine/haier/jw-td90sa',390],
  ['screen','/model/television/sony/kj-50x75wl',320],
  ['disc','/model/blu-ray-recorder/sharp/4b-c40gt3',390],
  ['oven','/model/microwave/sharp/re-td186',320]
 ];
 async function photo667([key,path,width]){
  const height=844,row={engine,key,path,width,height,photo667:true,js:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s),v=id=>q('#prep61-'+id).inputValue();
  async function choose(id,index){
   const field=q('#'+id);
   await field.evaluate(e=>{for(let a=e.parentElement;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;});
   await field.selectOption({index});
  }
  p.setDefaultTimeout(8500);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0])});
  let step='open';
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);
   const year=key==='cold'?'2021':'2024',area=key==='noarea'?'':['local','suffix'].includes(key)?'mizumaki':'yahatanishi';
   const state=key==='removed'?'dirty':'good',access=path===ac?'removed':key==='washer'?'special':'normal';
   const slug=key==='suffix'?'JR-SY15AL':path.split('/').at(-1).toUpperCase();
   step='choose';
   if(area)await q('#kdc-region').selectOption(area);
   if(key==='suffix')await q('#suffix666').selectOption(slug);
   if(key==='removed'){
    await q('#kdc-access').selectOption('high');
    assert.equal(await q('main a[href^="/estimate-prep"]:visible').count(),0);
   }
   for(const [field,val]of Object.entries({year,state,parts:'yes',access}))await q('#kdc-'+field).selectOption(val);
   const dest=area&&key!=='local'?q('.ask662 a[href*="/estimate-prep?"]').first():q('.early-cta a[href^="/estimate-prep"]').first();
   step='navigate';
   const target=new URL(await dest.getAttribute('href'),r.origin);
   assert.equal(target.origin,r.origin);assert.equal(target.pathname,'/estimate-prep');assert.equal(target.searchParams.get('model'),slug);
   await dest.tap();
   await p.waitForURL(/\/estimate-prep\?/,{timeout:12000});await p.waitForLoadState('load');
   const u=new URL(p.url());assert(!u.searchParams.has('year')&&!u.searchParams.has('access')&&!u.searchParams.has('region'));
   step='preselection';
   assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:next-photo-area')));
   assert.equal(await v('model'),slug);
   assert.equal(await v('area'),!area?'':area==='mizumaki'?'遠賀郡水巻町':'北九州市八幡西区');
   assert.equal(await v('year'),year+'年製');
   const text=await v('output');assert(text.includes(year+'年製')&&text.includes(slug));
   assert(text.includes('付属品：')&&text.includes('動作・汚れ：'));
   if(path===ac){
    assert(await q('#prep61-removed').isChecked());assert.match(text,/取り外し済み/);
    if(key==='removed')assert.match(text,/清掃が必要/);
   }else assert(text.includes(key==='washer'?'特殊搬出':key==='local'?'現在設置中':'階段なし'));
   row.inherited=true;
   step='image';
   const focus=q(key==='removed'?'#review656':key==='cancel'?'#r27-received':'#modelChoices667');
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   await focus.evaluate((el,top)=>{document.activeElement?.blur();window.scrollBy({top:el.getBoundingClientRect().top-top,behavior:'instant'});},key==='cancel'?115:key==='removed'?160:320);
   await p.waitForTimeout(330);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
   assert(await focus.evaluate(e=>e.getBoundingClientRect().width>0&&e.scrollWidth<=e.clientWidth+2),'content overflow');
   row.image=engine+'-'+width+'-'+key+'-photo667.png';
   row.noCaptureStart=await focus.evaluate(e=>Math.round(e.getBoundingClientRect().top));
   await p.waitForTimeout(850);
   row.before=await focus.evaluate(e=>Math.round(e.getBoundingClientRect().top));
   row.noCaptureDelta=row.before-row.noCaptureStart;
   await p.screenshot({path:dir+'/'+row.image,caret:'initial',timeout:8500});
   row.after=await focus.evaluate(e=>Math.round(e.getBoundingClientRect().top));
   step='edit';
   await q('#prep61-memo').fill('午前希望');
   if(key==='cancel'||key==='cold'){
    await q('#prep61-year').fill('2023年製');
    await q('#prep61-area').fill('地名を訂正');
   }
   if(key==='cancel'){
    await q('#modelActions667 button').tap();assert.equal(await v('model'),slug);
   }else if(key==='drum'){
    await q('#r86-drum-bolts').evaluate(e=>{e.closest('details').open=true;});
    await q('#r86-drum-bolts').selectOption({index:2});
    assert.doesNotMatch(await v('output'),/主要部品あり/);
    assert.match(await v('output'),/ボルトがない/);
    await q('#prep61-type').selectOption('refrigerator');
    assert.equal(await v('model'),'');assert.equal(await v('memo'),'');
   }else{
    if(key==='removed'){
     await choose('r88-aircon-cooling',1);
     assert.match(await v('output'),/清掃が必要/);
     await choose('r88-aircon-cooling',3);
     await q('#prep61-fault').check();
     assert.match(await v('output'),/清掃が必要/);
     await q('#model667-state').uncheck();
     assert.doesNotMatch(await v('output'),/清掃が必要/);
     await choose('r88-aircon-removal',1);
     assert.equal(await q('#prep61-removed').isChecked(),false);
     assert.doesNotMatch(await v('output'),/すでに取り外し・取り外し済み/);
    }
    if(key==='local'){
     await choose('r88-aircon-cooling',5);
     assert.match(await v('output'),/取り外し済みで動作未確認/);
     assert.doesNotMatch(await v('output'),/現在設置中|正常・清掃/);
     await choose('r88-aircon-removal',1);
     assert(await q('#mixed-air667').isVisible());
     assert.match(await v('output'),/取り外し状況は回答が異なるため要確認/);
     assert.doesNotMatch(await v('output'),/取り外し済みで動作未確認|設置中・取り外しも相談したい|取り外し済み：室内機/);
     await choose('r88-aircon-cooling',1);
     assert(await q('#mixed-air667').isHidden());
     assert.match(await v('output'),/設置中・取り外しも相談したい/);
     assert.doesNotMatch(await v('output'),/取り外し状況は回答が異なるため要確認/);
     assert.match(await v('output'),/主要部品あり/);
    }
    if(key==='cold'||key==='suffix'){
     await q('#r86-appliance-condition > details').evaluate(e=>e.open=true);
     await q('#fault-transfer670 input[value="カビ・傷み"]').check();
     assert.match(await v('output'),/気になる点：カビ・傷み/);
     assert.doesNotMatch(await v('output'),/動作・汚れ：/);
     assert.match(await v('output'),/付属品：/);
     await choose('r86-ref-inner',2);
     await q('#fault-transfer670 input[value="カビ・傷み"]').uncheck();
     assert.doesNotMatch(await v('output'),/カビ・傷み/);
     assert.match(await v('output'),/棚や付属品に欠品あり/);
     assert.doesNotMatch(await v('output'),/付属品：必要な部品/);
     await choose('r115-ref-year',2);
     assert.equal(await v('year'),key==='cold'?'2023年製':'');
     await choose('r86-ref-carry',2);
     assert.doesNotMatch(await v('output'),/階段なし/);
    }
    if(key==='screen'||key==='disc'){
     await choose(key==='screen'?'r118-tv-screen':'r118-rec-disc',3);
     assert.doesNotMatch(await v('output'),/動作・汚れ：/);
     assert.match(await v('output'),/主要部品あり/);
     await choose(key==='screen'?'r118-tv-accessories':'r118-rec-remote',2);
     assert.doesNotMatch(await v('output'),/主要部品あり/);
    }
    if(key==='washer'){
     await q('#model667-state').uncheck();
     assert.doesNotMatch(await v('output'),/すべて正常/);
     await choose('r86-wash-hoses',2);
     assert.doesNotMatch(await v('output'),/必要な部品が揃っている/);
     assert.match(await v('output'),/特殊搬出/);
    }
    await q('#prep61-model').fill('訂正後');
   }
   assert.equal(await v('year'),key==='cancel'||key==='cold'?'2023年製':'');
   assert.equal(await v('area'),key==='cancel'||key==='cold'?'地名を訂正':'');
   assert.equal(await q('#modelChoices667').count(),0);
   assert.equal(await q('#prep61-removed').isChecked(),false);
   if(key!=='drum')assert((await v('output')).includes('午前希望'));
   row.correction=true;row.checked=true;
  }catch(e){
   row.errors.push(step+' '+e.message.slice(0,320));
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-photo667.png',timeout:5000}).catch(()=>{});
  }
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;
  out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
 await Promise.all([0,1].map(async i=>{for(let n=i;n<tests.length;n+=2)await photo667(tests[n])}));
}

}];
const finish667=await Promise.allSettled(tasks667.map(f=>f()));
for(const t of finish667)if(t.status==='rejected')throw t.reason;
assert.equal(out.filter(x=>x.case667).length,4);
assert.equal(out.filter(x=>x.price667).length,6);
assert.equal(out.filter(x=>x.photo667).length,11);

if(out.some(x=>!x.pass))throw Error('R667 targeted check failed');
}
const extra667=out.splice(0);
if(/^r(666|667|668|669|670|671|672|673)-/.test(r.request_id)){
const tasks666=[async()=>{
// Mail preparation only. Never submit forms or allow third-party and write requests.
{
 const cases=[['high',390],['removed',320],['normal',430],['swap',390],['cancel',320],['correct',390],['prepend',320],['untouched',430]];
 async function exercise666([key,width]){
  const height=844,cold=['correct','prepend','untouched'].includes(key);
  const path=cold?'/refrigerator':'/model/aircon/mitsubishi/msz-gv2223';
  const row={engine,key,path,width,height,mail666:true,js:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion:key==='removed'?'reduce':'no-preference'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(req.isNavigationRequest()&&req.method()!=='GET')row.errors.push('unexpected navigation');
   return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s),f=n=>q('#kdc-'+n),val=n=>f(n).inputValue(),btn=q('#ac-mail-intent button').nth(1);
  p.setDefaultTimeout(8500);p.setDefaultNavigationTimeout(29000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,175)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0])});
  const capture=async target=>{
   await target.evaluate(e=>{document.activeElement?.blur();window.scrollBy({top:e.getBoundingClientRect().top-145,behavior:'instant'});});
   await p.waitForTimeout(300);
   row.image=engine+'-'+width+'-'+key+'-mail666.png';
   const measure=()=>target.evaluate(e=>Math.round(e.getBoundingClientRect().top));
   row.before=await measure();
   await p.screenshot({path:dir+'/'+row.image});row.after=await measure();
  };
  let step='start';
  try{
   assert.equal((await p.goto(r.origin+path,{waitUntil:'domcontentloaded'})).status(),200);
   if(cold){
    step='select fridge';
    await q('#v-code').fill('R-V32Y');
    await q('#v-found button').first().click({timeout:15000});
    assert.equal(await q('#v-code').inputValue(),'R-V32Y');
    await q('#v-year').selectOption('2026');
    await q('#v-area').selectOption({index:1});
    for(const i of [0,1,3])await q('#visit-check [data-to]').nth(i).selectOption({index:1});
    await q('#v-mail662').click();await p.waitForURL('**/contact?type=refrigerator#mail-form');
    await q('#rc-review').waitFor({timeout:16000});
    step='before correction';
    assert.equal(await val('model'),'日立 R-V32Y');assert.equal(await val('area'),'北九州市八幡西区');
    const original=await val('condition');
    assert.match(original,/315L.*61kg.*540mm/);
    if(key==='correct'){
     await f('condition').fill(original+'\n午前希望');
     await f('area').fill('水巻町');
    }else if(key==='prepend')await f('condition').fill('午前希望\n'+original);
    step='different model';
    await f('model').fill('シャープ SJ-FA46R');
    assert.equal(await val('model'),'シャープ SJ-FA46R');
    assert.equal(await val('condition'),key==='untouched'?'':'午前希望');
    assert.equal(await val('area'),key==='correct'?'水巻町':'');
    assert.equal(await val('year'),'');
    assert.equal(await q('#rc-review').count(),0);
    if(key!=='untouched')assert.match(await q('.review666').textContent(),/前の機器/);
    if(key==='correct')await capture(f('model'));
   }else{
    step='choose setup';
    const setup=['normal','removed'].includes(key)?key:'high';
    for(const [n,v] of Object.entries({year:'2024',state:'good',parts:'yes',access:setup,region:'yahatanishi'}))await f(n).selectOption(v);
    await q('a[href="/contact#mail-form"]:visible').first().click();await p.waitForURL('**/contact#mail-form');
    await q('#catalog-review').waitFor();
    step='review question';
    assert.match(await val('model'),/MSZ-GV2223/);assert.equal(await val('area'),'北九州市八幡西区');
    const original=await val('condition');
    if(setup==='high')assert.match(original,/高所.*対象外/);
    if(setup==='removed')assert.match(original,/取り外し済/);
    assert.equal(await val('detail'),'');
    await btn.evaluate(b=>{
     window.events666=[];
     for(const action of ['pointerdown','pointerup','click'])document.addEventListener(action,e=>{
      const box=b.getBoundingClientRect();
      window.events666.push({action,expected:b.contains(e.target),node:e.target.localName,y:Math.round(e.clientY),buttonTop:Math.round(box.top)});
     },true);
    });
    await f('detail').fill('午前希望');
    await btn.click();const text=await val('detail');
    row.trace=await p.evaluate(()=>window.events666);
    row.typed=text.startsWith('午前希望');row.matchedFirstTap=row.trace.some(e=>e.action==='click'&&e.expected);
    assert(text.startsWith('午前希望\n'),JSON.stringify(row.trace));assert(row.matchedFirstTap);
    if(key==='normal'){
     row.stable=[];
     for(const m of ['tap','click','Enter']){
      await f('detail').fill('午前希望');
      await btn.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
      await p.waitForTimeout(300);
      const usable=await btn.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))});
      assert(usable);
      if(m==='tap')await btn.tap();else if(m==='Enter')await btn.press(m);else await btn.click();
      assert.equal(await val('detail'),text);row.stable.push(m);
     }
    }
    assert.doesNotMatch(text,/取り外しもお願い/);
    assert.match(text,setup==='high'?/高所での取り外しは依頼しません/:setup==='removed'?/取り外し済みの機器の買取条件/:/取り外しが必要な場合/);
    await btn.click();assert.equal(await val('detail'),text);
    if(key==='high'||key==='removed')await capture(q('#ac-mail-intent'));
    if(key==='normal'){
     step='re-evaluate';
     await f('condition').fill('はしご・高所での作業が必要です');
     assert.equal(await val('detail'),'午前希望');await btn.click();
     assert.match(await val('detail'),/高所での取り外しは依頼しません/);
    }
    if(key==='swap'||key==='cancel'){
     step='invalidate and preserve';
     await f('area').fill('水巻町');
     await f('condition').fill(original+'\n室外機は別に保管');
     if(key==='swap')await f('model').fill('別の型番');else await q('#catalog-review button').click();
     assert.equal(await val('model'),key==='swap'?'別の型番':'');
     assert.equal(await val('condition'),'室外機は別に保管');assert.equal(await val('area'),'水巻町');
     assert.equal(await val('year'),'');assert.equal(await val('detail'),'午前希望');
    }
   }
   step='privacy and width';
   assert.equal(await q('#kdc-inquiry-form input[type=checkbox]:checked').count(),0);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&!/午前希望|別の型番|室外機は別に保管/.test(JSON.stringify([window.dataLayer,location.href,localStorage,sessionStorage]))));
   row.checked=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,300));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-mail666.png',timeout:5000}).catch(()=>{});}
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
 await Promise.all([0,1].map(async i=>{for(let n=i;n<cases.length;n+=2)await exercise666(cases[n]);}));
}

},
async()=>{
// Independent checks on cost wording, evidence retrieval and titles. No contact actions.
{
 const ac='/model/aircon/mitsubishi/msz-gv2223',drum='/model/drum-washing-machine/haier/jw-td90sa';
 const cases=[
  ['cost-income',ac,320,['１２，５００','2,500','４０００','1,500']],
  ['cost-outlay',drum,390,['500','１，５００','0','600']],
  ['cost-zero',ac,320,['０','0','０','0']],
  ['cost-pending',drum,430,['12,500','2,500','','']],
  ['sharp-all','/results',390],['sharp-photo','/results',320],
  ['title-drum',drum,320],['title-bd','/model/blu-ray-recorder/sharp/4b-c40gt3',430]
 ];
 async function audit([key,path,width,values]){
  const height=844,row={engine,key,path,width,height,audit666:true,js:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0])});
  try{
   assert.equal((await p.goto(r.origin+path,{waitUntil:'domcontentloaded',timeout:25000})).status(),200);
   let focus=q('h1').first(),top=100;
   if(values){
    const fields=['buy','work','recycle','transport'].map(n=>q('#kdc-cost-'+n));
    const result=q('[data-cost-result]'),read=async()=>(await result.innerText()).replace(/\s/g,'');
    const start=await read();assert.match(start,/手取り未確定/);assert.match(start,/処分時の支払額未確定/);
    assert.doesNotMatch(start,/金額がすべて分かって/);row.initial=true;
    for(const [i,v] of values.entries()){await fields[i].fill(v);assert.equal(await fields[i].inputValue(),v);}
    await fields[1].press('Enter');
    const text=await read();row.result=text;
    if(key==='cost-income'){
     assert.match(text,/受取額10,000円/);assert.match(text,/支払額5,500円/);assert.match(text,/買取が15,500円有利/);
    }else if(key==='cost-outlay'){
     assert.match(text,/買取時の支払額1,000円/);assert.match(text,/処分が400円有利/);assert.doesNotMatch(text,/受取額|[-−]1,000円/);
    }else if(key==='cost-zero'){
     assert.match(text,/受取額0円/);assert.match(text,/支払額0円/);assert.match(text,/差なし/);assert.doesNotMatch(text,/未確定|有利/);
    }else{
     assert.match(text,/受取額10,000円/);assert.match(text,/処分時の支払額未確定/);
     for(const invalid of ['2,50','-250','1.50','12345678','99,999,999']){
      await fields[1].fill(invalid);assert.equal(await fields[1].getAttribute('aria-invalid'),'true');assert.match(await read(),/手取り未確定/);
     }
     await fields[1].fill('');row.cleared=await read();
     assert.match(row.cleared,/手取り未確定/);assert.doesNotMatch(row.cleared,/支払額[0-9]|受取額[0-9]|有利|差なし/);
     await fields[1].fill(values[1]);assert.equal(await read(),text);
    }
    focus=result;top=493;
   }else if(path==='/results'){
    const brand=q('#case-brand-filter'),count=q('#case-result-count'),proof=q('#wakamatsu-seven-bd');
    const shown=q('#verified-purchase-prices article.case-card:visible');
    await brand.selectOption('シャープ');
    row.matched=await shown.count();assert.equal(row.matched,11);assert.match(await count.innerText(),/^11件/);
    assert(await proof.isVisible());assert.match(await proof.innerText(),/2B-C10GW1/);
    focus=count;
    if(key==='sharp-photo'){
     await q('#case-area-filter').selectOption('若松区');
     row.regional=await shown.count();assert.equal(row.regional,1);assert.match(await count.innerText(),/^1件/);
     assert(await proof.isVisible());assert.match((await proof.innerText()).replace(/\s/g,''),/8,000円/);
     const img=proof.locator('img[data-media-role="proof"]').first();
     await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());
     assert(await img.evaluate(el=>el.naturalWidth>0));focus=proof;
    }
   }else{
    const model=path.split('/').at(-1).toUpperCase();
    row.title=await p.title();assert(row.title.includes(model));assert.doesNotMatch(row.title,/買取参考価格/);
    assert((await focus.innerText()).includes(model));
    assert.equal(await q('link[rel="canonical"]').getAttribute('href'),'https://kitakyushu-kaden.jp'+path);
   }
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   await focus.evaluate((e,y)=>{document.activeElement?.blur();window.scrollBy({top:e.getBoundingClientRect().top-y,behavior:'instant'});},top);
   await p.waitForTimeout(320);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
   assert(await focus.evaluate(e=>{const a=e.getBoundingClientRect();return a.top>=56&&a.top<innerHeight-110&&e.scrollWidth<=e.clientWidth+2}),'target not readable');
   row.image=engine+'-'+width+'-'+key+'-audit666.png';
   await p.screenshot({path:dir+'/'+row.image,caret:'initial',timeout:8500});row.checked=true;
  }catch(e){
   row.errors.push(e.message.slice(0,330));
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-audit666.png',timeout:5000}).catch(()=>{});
  }
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;
  out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
 await Promise.all([0,1].map(async i=>{for(let n=i;n<cases.length;n+=2)await audit(cases[n])}));
}

},
async()=>{
{
 const ac='/model/aircon/mitsubishi/msz-gv2223',dr='/model/drum-washing-machine/hisense/hwf-d120xl-w',ref='/model/refrigerator/haier/jr-sy15ar';
 const cases=[['entry',ac,390],['none',dr,320],['single',ac,390],['west','/yahatanishi-aircon',390],['variant',ref,320],['drum',dr,390],['ten',ac,430],['singleac',ac,320],['air','/aircon',390],['unknown',ref,390]];
 for(const [key,path,width] of cases){
 const row={key,path,width,height:844,engine,catalog666:true,js:true,errors:[],failedLocal:[]};
 const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ja-JP',serviceWorkers:'block',deviceScaleFactor:1,reducedMotion:'reduce'});
 await c.route('**/*',rt=>{const request=rt.request();return new URL(request.url()).origin===r.origin&&['GET','HEAD'].includes(request.method())&&!/\/api\//.test(request.url())?rt.continue():rt.abort()});
 const p=await c.newPage(),q=s=>p.locator(s),dlg=q('#visit665'),cards=dlg.locator('details'),preview=dlg.locator('footer button'),add=i=>dlg.locator('.grid665 button').nth(i).tap();
 p.setDefaultTimeout(7000);
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,180)));
 p.on('response',resp=>{if(resp.url().startsWith(r.origin+'/')&&resp.status()>=400)row.failedLocal.push(resp.status())});
 const open=async u=>{assert.equal((await p.goto(r.origin+u,{waitUntil:'domcontentloaded',timeout:24000})).status(),200)};
 const fill=async y=>{for(const [k,v] of Object.entries({year:y,region:'yahatanishi',state:{index:1},parts:{index:1},access:{index:1}}))await q('#kdc-'+k).selectOption(v)};
 const clickSave=()=>q('[data-kdc-check] form button[type=submit]').tap();
 const center=async (x,pos)=>x.evaluate((el,y)=>scrollBy({top:el.getBoundingClientRect().top-y,behavior:'instant'}),pos);
 const snap=async()=>{
  await p.waitForTimeout(320);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  row.image=engine+'-'+width+'-'+key+'-catalog666.png';
  await p.screenshot({path:dir+'/'+row.image,timeout:9000});
 };
 const checkIntro=async()=>{
  assert.equal(await q('p[data-repeat666]').count(),1);assert(await q('p[data-repeat666]').isHidden());
  assert(await q('p[data-repeat666] + p').isVisible());
  const copies=await q('p[data-repeat666]').evaluate(target=>[...document.querySelectorAll('main p')].filter(p=>p.textContent.trim()===target.textContent.trim()&&p.getClientRects().length&&getComputedStyle(p).visibility==='visible').length);
  assert.equal(copies,1);row.repeatHidden=true;
 };
 let step='start';
 try{
  if(key==='none'){
   await open('/model/drum-washing-machine/haier/jw-td90sa');await fill('2020');await checkIntro();await clickSave();
  }
  await open(path);
  if(key==='west'||key==='air'){
   step='case to estimate';const e=q('.next666');assert.match(await e.innerText(),/故障の疑い/);
   await center(e,421);await snap();
   await e.locator('a').tap();await p.waitForURL('**/aircon-multiple#multi-estimate',{timeout:19000});assert(await q('#multi-estimate').isVisible());
  }else{
   step='catalog';await fill(key==='drum'?'2020':key==='entry'?'2026':'2024');
   if(key==='entry'){
    assert(await q('[data-kdc-check] .save666').isVisible());
    await checkIntro();
    const extra=q('[data-kdc-check] .return666 a');assert.equal(await extra.count(),1);assert(!(await extra.isVisible()));
    assert(!(await q('[data-kdc-check] textarea').first().isVisible()));
    await center(q('#add665'),440);await snap();
    await clickSave();assert(await q('[data-kdc-check] textarea').first().isVisible());assert(await extra.isVisible());row.mailToggle=true;
   }else if(key==='drum'){
    const x=q('[data-kdc-check] [data-result]');assert.match(await x.innerText(),/製造3年超.*対象外/);
    assert.doesNotMatch(await x.innerText(),/年製の金額|搬出費/);row.noPrice=true;
    await center(x,300);await snap();
    await q('#kdc-year').selectOption('2025');assert.match(await x.innerText(),/固定ボルト/);assert.doesNotMatch(await x.innerText(),/製造3年超/);
   }else if(['variant','unknown'].includes(key)){
    step='suffix';const item=q('#suffix666');
    if(key==='variant')await item.selectOption('JR-SY15AL');
    await clickSave();const copy=await q('[data-kdc-check] textarea').first().inputValue();
    if(key==='variant'){
     assert.match(copy,/JR-SY15AL/);assert.doesNotMatch(copy,/JR-SY15AR/);
     await center(item,170);await snap();
     await q('#add665').tap();assert.match(await cards.first().innerText(),/JR-SY15AL/);
     await dlg.locator('header button').tap();
     await item.selectOption('JR-SY15AR');await q('#add665').tap();
     await dlg.locator('.known665').tap();await preview.tap();
     const combined=await q('#full666').inputValue();assert.match(combined,/JR-SY15AL/);assert.match(combined,/JR-SY15AR/);
     row.twoSuffixes=true;await dlg.locator('header button').tap();await item.selectOption('JR-SY15AL');
     await q('.ask662 a').first().tap();await q('#catalog-choice').waitFor({timeout:17000});assert.match(await q('#kdc-model').inputValue(),/JR-SY15AL$/);
    }else{assert.match(copy,/末尾未確認/);await center(item,170);await snap()}
   }else{
    step='visit';await q('#add665').tap();
    if(key==='none'){
     await cards.first().locator('summary').tap();await cards.first().locator('[data-menu="5"]').selectOption({index:2});
     await dlg.locator('.known665').tap();
    }else{
     if(key==='singleac'){await cards.first().locator('summary').tap();await cards.first().locator('[data-menu="2"]').selectOption({index:4})}
     await add(1);
     if(key==='ten')for(let i=0;i<8;i++)await add(i%7);
     if(key.startsWith('single')){
      const drop=key==='single'?cards.first():cards.last();
      if(!(await drop.evaluate(e=>e.open)))await drop.locator('summary').tap();
      await drop.locator('.remove665').tap();assert.equal(await cards.count(),1);assert(await preview.isEnabled());
     }
    }
    step='check';await preview.tap();await q('#full666').waitFor();const text=await q('#full666').inputValue();
    if(key==='none'){
     assert.match(text,/今回はどの機器も対象外/);assert.doesNotMatch(text.split('2台目')[0],/付属品：主要部品あり/);row.bolt=true;
    }
    if(key==='ten')assert.match(text,/10台目/);
    if(key==='single')assert(!/エアコン|三菱|2台目/.test(text)&&/冷蔵庫/.test(text));
    const contrast=async()=>q('.past666 a').evaluate(e=>{
     const css=getComputedStyle(e);
     function lum(rgb){const v=rgb.match(/[0-9]+/g).slice(0,3).map(x=>Number(x)/255).map(y=>y<=.04045?y/12.92:((y+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
     const light=lum(css.color),dark=lum(css.backgroundColor);
     return (Math.max(light,dark)+.05)/(Math.min(light,dark)+.05);
    });
    const coords=await dlg.locator('.send666 :is(a,button,.foot666)').evaluateAll(els=>els.map(n=>{const b=n.getBoundingClientRect();return [b.top,b.bottom,b.left,b.right,n.scrollWidth-n.clientWidth]}));
    assert.equal(coords.length,4);
    assert(coords.every(a=>a[0]>=0&&a[1]<=844&&a[2]>=0&&a[3]<=width+1&&a[4]<=1),JSON.stringify(coords));
    row.dock=coords;await snap();
    if(key==='ten'){
     await q('.past666 summary').tap();row.contrast=await contrast();assert(row.contrast>=4.5);assert.match(await q('.past666').innerText(),/若松区[\s\S]*47,500円/);
     assert.equal(await q('.past666 a').getAttribute('href'),'/wakamatsu-seven-appliances');
     assert.equal(await q('#full666').inputValue(),text);
     assert.doesNotMatch(text,/若松区|47,500円/);row.proofSeparate=true;
     await q('.past666').evaluate(x=>x.scrollIntoView({block:'center'}));await p.waitForTimeout(320);
     await p.screenshot({path:dir+'/'+engine+'-430-evidence-catalog666.png',timeout:8500});
    }
    if(key.startsWith('single')){
     if(key==='singleac'){
      step='one to two and back';
      await dlg.locator('.review666 button').tap();await add(0);await preview.tap();
      await q('.past666 summary').tap();row.contrast=await contrast();assert(row.contrast>=4.5);
      assert.match(await q('.past666').innerText(),/八幡西区[\s\S]*12,500円/);
      assert.match(await q('#full666').inputValue(),/2台目/);assert.doesNotMatch(await q('#full666').inputValue(),/12,500円/);
      await dlg.locator('.review666 button').tap();const last=cards.last();if(!(await last.evaluate(e=>e.open)))await last.locator('summary').tap();
      await last.locator('.remove665').tap();await preview.tap();assert.equal(await q('#full666').inputValue(),text);row.restore=true;
     }
     step='one remaining';await dlg.locator('.send666 button').first().tap();
     await q('#receipt665').waitFor({timeout:18000});
     assert.equal(await q('#kdc-count').inputValue(),'1台');
     assert.equal(await q('#kdc-type').inputValue(),key==='single'?'冷蔵庫':'エアコン');
     assert.doesNotMatch(await q('#kdc-detail').inputValue(),/2台目/);
     if(key==='single'){
      const detail=q('#kdc-detail'),m=q('#kdc-model'),before=await detail.inputValue();
      assert.match(before,/型番未確認/);await detail.fill(before+'\n午前希望');
      await m.fill('日立 R-V32Y');
      assert.equal(await detail.inputValue(),before.replace('型番未確認','型番は上の欄に記入')+'\n午前希望');
      await m.fill('');assert.equal(await detail.inputValue(),before+'\n午前希望');
      row.manual=true;
     }
     if(key==='singleac'){
      assert.match(await q('#kdc-detail').inputValue(),/高所/);
      assert.match(await q('#kdc-model').inputValue(),/MSZ-GV2223/);
      const detail=q('#kdc-detail');assert.match(await detail.inputValue(),/^家電1台/);
      await detail.fill((await detail.inputValue())+'\n午前希望');
      await q('#kdc-model').fill('日立 RAS-AJ22M');
      assert.equal(await detail.inputValue(),'午前希望');assert.equal(await q('#kdc-condition').inputValue(),'');
      assert(await q('#mv663-warning').isVisible());assert.equal(await q('#kdc-area').inputValue(),'八幡西区');
      row.corrected=true;
      step='fridge model replacement';
      await open('/model/refrigerator/toshiba/gr-a460fz');await fill('2024');await q('#add665').tap();
      await add(0);await cards.last().locator('.remove665').tap();await preview.tap();
      await dlg.locator('.send666 button').first().tap();await q('#receipt665').waitFor({timeout:17000});
      assert.match(await q('#kdc-model').inputValue(),/GR-A460FZ/);
      assert.match(await detail.inputValue(),/80kg超/);
      await detail.fill('午前希望\n'+await detail.inputValue());await q('#kdc-area').fill('水巻町');
      await q('#kdc-model').fill('日立 R-V32Y');
      assert.equal(await detail.inputValue(),'午前希望');assert.equal(await q('#kdc-area').inputValue(),'水巻町');
      assert(await q('#mv663-warning').isVisible());row.fridgeReplacement=true;
     }
    }
   }
  }
  row.checked=true;
 }catch(e){row.errors.push(step+' '+e.message.slice(0,360));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-catalog666.png',timeout:5500}).catch(()=>{});}
 row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}
}];
const finish666=await Promise.allSettled(tasks666.map(f=>f()));
for(const t of finish666)if(t.status==='rejected')throw t.reason;
assert.equal(out.filter(x=>x.catalog666).length,10);
assert.equal(out.filter(x=>x.mail666).length,8);
assert.equal(out.filter(x=>x.audit666).length,8);
if(out.some(x=>!x.pass))throw Error('R666 focus failed');
}
const extra666=out.splice(0);
if(/^r(665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const sets665=[async()=>{
// Distinguish exact names from nearby variants without auto-selection.
{
 for(const [key,width,mode] of [
  ['cold',320,'click'],['suffix',320,'tap'],['repeat',390,'tap'],
  ['paired',390,'keyboard'],['compose',430,'click'],['delay',320,'click']
 ]){
  const height=844,path='/refrigerator';
  const row={engine,key,path,width,height,mode,search665:true,js:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'ja-JP',reducedMotion:key==='paired'?'reduce':'no-preference',serviceWorkers:'block'});
  let release;
  const hold=new Promise(yes=>{release=yes;});
  await c.route('**/*',async rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(u.origin!==r.origin||!['GET','HEAD'].includes(req.method())||/^\/(api|cdn-cgi)\//.test(u.pathname))return rt.abort();
   if(key==='delay'&&u.pathname==='/assets/match-refrigerator.json')await hold;
   return rt.continue();
  });
  const p=await c.newPage(),q=s=>p.locator(s),code=q('#v-code'),items=q('#v-found button');
  p.setDefaultTimeout(10000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,146)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname]);});
  await p.addInitScript(()=>{
   window.diag665=[];
   for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>{
    const b=e.target.closest('#v-found button'),box=b?.getBoundingClientRect();
    window.diag665.push([type,b?.querySelector('.code665')?.textContent||e.target.id,e.clientY,Math.round(box?.top||0),Math.round(scrollY)]);
   },true);
  });
  let step='anchor';
  try{
   await p.goto(r.origin+path,{waitUntil:'domcontentloaded'});
   await q('.kk-choices [href="#visit-check"]').click();
   step='input';
   if(key==='delay'){
    const request=p.waitForRequest(req=>new URL(req.url()).pathname==='/assets/match-refrigerator.json');
    await code.fill('JR-SY15A');await request;
    await code.fill('R-V32YL');await code.fill('Ｒ－Ｖ３２Ｙ');release();
   }else await code.fill(key==='paired'?'ＪＲ－ＳＹ１５Ａ':'Ｒ－Ｖ３２Ｙ');
   const first=items.first();
   if(key==='cold'){
    // Same sequence as the original 320px failure. No wait, recenter, or screenshot.
    step='cold click';await first.click({timeout:15000});
   }else{
    step='variants';await items.nth(1).waitFor({timeout:15000});
    assert.equal(await items.count(),2);
    assert.equal(await q('#v-pick').isVisible(),false);
    assert.equal(await q('#v-next').evaluate(a=>new URL(a.href).searchParams.has('model')),false);
    const pair=key==='paired';
    assert.deepEqual(await q('#v-found .code665').allTextContents(),pair?['JR-SY15AR','JR-SY15AL']:['R-V32Y','R-V32YL']);
    assert.deepEqual(await q('#v-found mark').allTextContents(),pair?['R','L']:['L']);
    assert.equal(await q('#v-found .same665').count(),pair?0:1);
    const fit=await items.evaluateAll(btns=>btns.every(b=>b.getBoundingClientRect().height>=44&&b.scrollWidth<=b.clientWidth+1));
    assert(fit);
    if(key==='repeat'){
     step='refocus';
     const same=await first.elementHandle();
     await first.focus();await code.focus();
     assert(await same.evaluate(el=>el===document.querySelector('#v-found button')));
    }
    if(key==='compose'){
     step='composition';
     const old=await first.elementHandle();
     await code.evaluate(el=>{
      el.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
      el.value='Ｒ－Ｖ３２ＹＬ';el.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));
     });
     assert.equal(await items.count(),0);
     await code.evaluate(el=>el.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})));
     await first.waitFor();
     await old.evaluate(el=>el.click());
     assert.equal(await q('#v-pick').isVisible(),false);
     assert.equal(await first.locator('.code665').textContent(),'R-V32YL');
    }
    const target=items.nth(pair||key==='suffix'?1:0);
    step='selection';
    if(mode==='keyboard'){await target.focus();await p.keyboard.press('Enter');}
    else if(mode==='tap')await target.tap();
    else await target.click();
   }
   step='selected model';
   const expect=key==='paired'?'JR-SY15AL':['suffix','compose'].includes(key)?'R-V32YL':'R-V32Y';
   row.selected=await code.inputValue();
   assert.equal(row.selected,expect);
   assert.equal(await q('#v-next').evaluate(a=>new URL(a.href).searchParams.get('model')),expect);
   assert.equal(await q('#v-detail').getAttribute('href'),key==='paired'?'/model/refrigerator/haier/jr-sy15ar':'/model/refrigerator/hitachi/'+expect.toLowerCase());
   assert.match(await q('#v-pick strong').textContent(),key==='paired'?/幅 440mm/:/幅 540mm/);
   assert.equal(await items.count(),0);
   assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');
   await q('#v-year').selectOption('2026');
   step='clear';
   await code.fill('');assert.equal(await items.count(),0);
   assert.equal(await q('#v-pick').isVisible(),false);
   assert.equal(await q('#v-year').inputValue(),'');
   assert.equal(await q('#v-next').evaluate(a=>new URL(a.href).searchParams.has('model')),false);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(key==='paired'||key==='suffix'){
    step='capture';
    await code.fill(key==='paired'?'ＪＲ－ＳＹ１５Ａ':'Ｒ－Ｖ３２Ｙ');
    await items.nth(1).waitFor();
    await code.evaluate(el=>{window.scrollBy({top:el.getBoundingClientRect().top-145,behavior:'instant'});el.blur();});
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    row.image=engine+'-'+width+'-'+key+'-search665.png';
    await p.screenshot({path:dir+'/'+row.image});
    row.inView=await items.evaluateAll(btns=>btns.every(el=>el.getBoundingClientRect().top>70&&el.getBoundingClientRect().bottom<innerHeight-70));
   }
   row.checked=true;
  }catch(e){
   row.errors.push(step+' '+e.message.slice(0,245));release();
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-search665.png'}).catch(()=>{});
  }
  row.events=await p.evaluate(()=>window.diag665?.slice(-4)).catch(()=>null);
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

},async()=>{
{
 const ac='/model/aircon/mitsubishi/msz-gv2223',ref='/model/refrigerator/toshiba/gr-a460fz';
 const cases=[
 ['none','/model/drum-washing-machine/hisense/hwf-d120xl-w',320],
 ['outside',ac,390],['some',ac,430],['west',ac,390],['two',ac,320],['memory',ref,430],['other',ref,390],['variant','/model/refrigerator/haier/jr-sy15ar',320],
 ['direct','/model/aircon/daikin/s564atcv-w',390],['outdoor','/model/aircon/daikin/s36xtev-w',390],
 ['bolts','/model/drum-washing-machine/sharp/es-w114',390],['fallback',ac,320],['expire',ref,390],['manual',ref,390],['limit',ac,430],['exception','/model/drum-washing-machine/haier/jw-td90sa',320],['older','/model/drum-washing-machine/hisense/hwf-d120xl-w',390]
 ];
 async function exercise([key,path,width]){
  const height=844,row={engine,key,path,width,height,house665:true,js:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion:key==='direct'?'reduce':'no-preference'});
  await c.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort()});
  const p=await c.newPage(),q=s=>p.locator(s),dialog=q('#visit665'),cards=q('#visit665 details'),texts=q('#visit665 textarea');
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(r.origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0])});
  const go=async url=>{await p.goto(r.origin+url,{waitUntil:'domcontentloaded',timeout:20000});await q('#add665').waitFor({state:'attached'})};
  const sel=(id,v)=>q('#kdc-'+id).selectOption(typeof v==='number'?{index:v}:v);
  const button=t=>dialog.getByRole('button',{name:t,exact:true}), choose=i=>q('#visit665 .grid665 button').nth(i).tap();
  const pick=(i,j,n)=>cards.nth(i).locator('[data-menu="'+j+'"]').selectOption({index:n});
  const open=async()=>{await q('#add665').tap();await dialog.waitFor()};
  const check=async()=>{
   const dims=await dialog.evaluate(d=>[d.scrollWidth-d.clientWidth,d.querySelector('.sheet665').scrollWidth-d.querySelector('.sheet665').clientWidth,document.documentElement.scrollWidth-innerWidth]);
   assert(Math.max(...dims)<=1,'overflow '+dims+' '+await dialog.evaluate(d=>[...d.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>d.getBoundingClientRect().right+1||x.scrollWidth>x.clientWidth+2&&x.clientWidth).slice(0,5).map(x=>[x.tagName,x.className,x.clientWidth,x.scrollWidth])));
  };
  const snap=async n=>{step='capture '+n;await p.waitForTimeout(330);await check();await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-'+n+'-house665.png',timeout:8000});};
  const see=async()=>{await button('相談文を確認').tap();await texts.waitFor();await check();const s=await texts.inputValue();assert.doesNotMatch(s,/円|undefined|null|NaN/);return s;};
  let step='load';
  try{
   if(key==='fallback')await c.addInitScript(()=>{Object.defineProperty(Storage.prototype,'setItem',{value:()=>{throw Error('disabled')}});Object.defineProperty(navigator,'clipboard',{value:undefined})});
   const more=['none','outside','some'].includes(key);
   if(more){
    await go('/model/drum-washing-machine/haier/jw-td90sa');
    await sel('region','yahatanishi');await sel('year','2020');await sel('parts',1);await sel('access',1);
    await q('[data-kdc-check] form button[type=submit]').tap();
   }
   if(['memory','other','expire','manual'].includes(key)){
    await go(ac);await sel('region','nakama');await sel('access','high');
    const save=q('[data-kdc-check] form button[type=submit]');await save.tap();await save.tap();
    if(key==='manual'){
     await q('[data-list] li').first().getByRole('button',{name:/編集/}).tap();
     await q('#kdc-edit-0').fill('TEST ONLY');await q('[data-list]').getByText('変更を保存').tap();
     await q('[data-list] li').last().getByRole('button',{name:/削除/}).tap();
    }
    if(key==='expire')await p.evaluate(()=>{const k='kdc-model-check-v1',a=JSON.parse(sessionStorage.getItem(k));a.forEach(x=>x.unit665.t-=1801000);sessionStorage.setItem(k,JSON.stringify(a))});
   }
   await go(path);step='settings';
   await sel('region',key==='other'?'nogata':['memory','expire','manual'].includes(key)?'nakama':key==='direct'?'ashiya':'yahatanishi');
   await sel('year',key==='older'?'2020':'2024');await sel('parts',1);await sel('state',1);
   await sel('access',['west','outside','some'].includes(key)?'high':key==='two'?'removed':1);
   if(key==='west'){
    await q('#add665').evaluate(b=>window.scrollBy({top:b.getBoundingClientRect().top-390,behavior:'instant'}));
    await p.waitForTimeout(300);await p.screenshot({path:dir+'/'+engine+'-390-west-entry-house665.png'});
   }
   step='open';await open();assert.equal(await cards.count(),1);await check();
   assert(await button('相談文を確認').isDisabled());
   const known=q('#visit665 .known665');assert.equal(await known.count(),key==='memory'||more?1:0);
   if(key==='west')await snap('start');
   if(key==='none'){
    await cards.first().locator('summary').tap();await pick(0,5,2);
   }
   if(key==='exception'||key==='older'){
    await cards.first().locator('summary').tap();
    await pick(0,5,1);
    if(key==='exception'){
     assert.match(await cards.first().innerText(),/例外査定を検討/);
     await pick(0,5,2);
    }
    assert.match(await cards.first().innerText(),/例外査定の対象外/);
   }
   if(key==='direct')await dialog.evaluate(d=>d.style.fontSize='22px');
   if(key==='outdoor'){
    await cards.first().locator('summary').tap();
    await dialog.getByLabel('銘板の型番').selectOption({index:1});
    assert.match(await cards.first().innerText(),/型番未確認/);
   }
   if(key==='variant'){await cards.first().locator('summary').tap();await pick(0,3,2);await snap('model');}
   step='add';
   if(key==='memory'||more){await known.tap();assert.equal(await known.count(),0);}
   else await choose(key==='bolts'?3:['west','two','limit'].includes(key)?0:1);
   assert.equal(await cards.count(),2);
   if(key==='some')await choose(4);
   if(key==='west'){await pick(1,2,1);await pick(1,8,1);await pick(1,6,2);await pick(1,0,3);await choose(1);await pick(2,4,2);await pick(2,7,2);}
   if(key==='two'){await pick(1,2,4);await pick(1,2,2);}
   if(key==='bolts'){await pick(1,5,2);await pick(1,7,2);await snap('edit');}
   if(key==='limit'){for(let j=0;j<8;j++)await choose(j%7);assert.equal(await cards.count(),10);assert.equal(await q('#visit665 .grid665').count(),0);}
   step='review';const s=await see();
   const labels=await q('#visit665 p.warn665:visible').allTextContents();
   const units=labels.filter(v=>v.includes('国外メーカー製'));
   const expectedUnits={none:[1,2],bolts:[2],outside:[2],some:[2],exception:[1],older:[1],limit:[6]}[key]||[];
   assert.deepEqual(units.flatMap(t=>{assert.match(t,/^ドラム式（[0-9台目・]+）/);return Array.from(t.matchAll(/ドラム式（([0-9台目・]+)）/g),m=>m[1]).flatMap(v=>[...v.matchAll(/(\d+)台目/g)].map(m=>Number(m[1])))}).sort((a,b)=>a-b),expectedUnits);
   row.warningUnits=expectedUnits;
   assert(s.includes(key==='older'?'2020年製':'2024年製'));
   if(key==='exception'||key==='older'){
    assert.match(s,/例外査定の対象外の品を除いて/);assert.match(s,key==='older'?/製造3年超/:/固定ボルトなし/);await snap('limit');
   }assert(s.length<=4000);
   if(key==='variant'){assert.match(s,/JR-SY15AL/);assert.doesNotMatch(s,/JR-SY15AR/);}
   if(key==='direct'){assert.match(s,/直結式/);assert.match(s,/芦屋町/);}
   if(key==='outdoor')assert.match(s,/室外電源型/);
   if(key==='two'){assert.doesNotMatch(s,/高所|電気/);assert.equal(s.match(/取り外し済み/g).length,2);}
   if(key==='bolts'){assert.equal(s.match(/80kg超/g).length,1);assert.equal(s.match(/なし・不足/g).length,1);assert.doesNotMatch(s,/対応品あり/);}
   if(['expire','manual','other'].includes(key))assert.doesNotMatch(s,/MSZ|TEST|高所/);
   if(key==='memory'){assert.match(s,/MSZ-GV2223/);assert.match(s,/GR-A460FZ/);assert.match(s,/高所/);}
   if(key==='west'){
    assert.match(s,/高所での取り外しは依頼しません/);assert.match(s,/地面/);assert.match(s,/停止予定/);assert.match(s,/故障/);assert.match(s,/メゾネット/);assert.match(s,/受取額/);
   }
   if(['memory','west','two','direct','limit'].includes(key))await snap('memo');
   if(key==='west'){
    await texts.evaluate(t=>t.scrollTop=t.scrollHeight);
    await snap('end');
   }
   if(more){
    assert.match(s,/製造3年超/);
    if(key==='some'){assert.match(s,/テレビ/);assert.match(s,/受取額/);assert.doesNotMatch(s,/どの機器も/);}
    else{
     assert.match(s,/今回はどの機器も対象外/);assert.doesNotMatch(s,/1台ずつ|受取額|金額/);
     if(key==='outside')assert.match(s,/高所での取り外しは依頼しません/);
     await texts.evaluate(t=>t.scrollTop=t.scrollHeight);await snap('end');
    }
   }
   step='contact';
   assert.equal(await dialog.locator('a[href^="tel:"]').getAttribute('href'),'tel:07054162140');
   if(key==='fallback'){
    await button('メールに入れて確認').tap();assert(await dialog.getByText('空のメールフォームを開く').isVisible());
    await button('相談文をコピーしてLINEへ').tap();await dialog.getByText('LINEを開く').waitFor();
    assert.equal(await dialog.getByText('LINEを開く').getAttribute('href'),'https://lin.ee/qP5vK4a');assert.equal(await texts.inputValue(),s);
   }else if(more||['west','memory','variant','other'].includes(key)){
    await button('メールに入れて確認').tap();
    await q('#receipt665').waitFor({timeout:15000});assert.equal(p.url(),r.origin+'/contact?type=bundle&source=visit665#mail-form');
    const area=await q('#kdc-area').inputValue(),d=await q('#kdc-detail').inputValue();
    assert.equal(area,key==='other'?'直方市':key==='memory'?'中間市':'八幡西区');
    assert.equal(await q('#kdc-count').inputValue(),key==='west'||key==='some'?'3台':'2台');
    assert.equal(area+'で、'+d,s);assert.equal(await p.evaluate(()=>sessionStorage.getItem('kdc:catalog-visit:1')),null);
    await q('#kdc-area').fill('門司区');assert(!(await q('#kdc-detail').inputValue()).includes(area));
    if(key==='west'){
     await q('#kdc-area').evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-165,behavior:'instant'}));
     await p.waitForTimeout(330);await p.screenshot({path:dir+'/'+engine+'-390-west-mail-house665.png'});
    }
    if(key==='other')await q('#kdc-detail').fill('訂正テスト');
    await q('#kdc-type').selectOption({label:'エアコン'});
    assert.equal(await q('#kdc-detail').inputValue(),key==='other'?'訂正テスト':'');assert.equal(await q('#kdc-count').inputValue(),'');
   }else{
    step='remove';await button('‹ 家電・訪問先を直す').tap();await cards.last().locator('summary').tap();await cards.last().locator('.remove665').tap();
    await button('最初から').tap();assert.equal(await cards.count(),1);
    await button('閉じる').tap();assert(await dialog.isHidden());assert.equal(await q('#kdc-year').inputValue(),key==='older'?'2020':'2024');
   }
   row.checked=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,320));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-house665.png',timeout:5000}).catch(()=>{});}
  row.pass=!!row.checked&&!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
 await Promise.all([0,1,2].map(async i=>{for(let n=i;n<cases.length;n+=3)await exercise(cases[n])}));
}
 }];
 const answers665=await Promise.allSettled(sets665.map(f=>f()));
 for(const x of answers665)if(x.status==='rejected')throw x.reason;
 assert.equal(out.filter(x=>x.house665).length,17);
 assert.equal(out.filter(x=>x.search665).length,6);
 assert.equal(out.length,23);
 if(out.some(x=>!x.pass))throw Error('R665 focus check failed');
}
const extra665=out.splice(0);
if(production||r.request_id!=="r667-preview-20270101-04"){

if(/^r(664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const tasks=[
async()=>{
{
 for(const [key,path,width] of [
  ['westpair','/yahatanishi-aircon',390],['single','/aircon',320],['twoplus','/aircon-multiple',430],
  ['fridge','/refrigerator',390],['drum','/drum-washing-machine',320],['five','/aircon-multiple',1280],
  ['blocked','/refrigerator',320],['correct','/yahatanishi-aircon',390]
 ]){
  const height=width===320?660:860,mobile=width<700;
  const row={engine,key,width,height,path,js:true,mix664:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(!['GET','HEAD'].includes(req.method()))row.errors.push('unexpected method');
   return u.origin===r.origin&&!/^\/(api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s),ui=id=>q('#mv663-'+id),memo=()=>ui('text').textContent();
  p.setDefaultTimeout(6700);p.setDefaultNavigationTimeout(30000);
  p.on('pageerror',err=>row.errors.push(err.message.slice(0,180)));
  p.on('response',res=>{const u=new URL(res.url());if(u.origin===r.origin&&res.status()>=400)row.failedLocal.push([u.pathname,res.status()])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const go=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(150);await l[mobile?'tap':'click']()};
  const pick=(s,index)=>q(s).selectOption({index});
  const item=i=>go(q('.mv663-pick label').nth(i).locator('b'));
  const snap=async(l,name)=>{
   await fit();await l.evaluate(e=>scrollTo({top:scrollY+e.getBoundingClientRect().top-85,behavior:'instant'}));await p.waitForTimeout(250);
   const y=Math.round((await l.boundingBox()).y);assert(y>=-10&&y<height-110,'offscreen '+y);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-'+name+'-mix664.png'});row[name+'Y']=[y,Math.round((await l.boundingBox()).y)];
  };
  let step='source';
  try{
   if(key==='blocked')await p.addInitScript(()=>{Object.defineProperty(Storage.prototype,'setItem',{value:()=>{throw Error('storage unavailable')}})});
   await p.goto(r.origin+path,{waitUntil:'load'});await fit();
   if(key==='westpair'||key==='correct'){
    await go(q('#visit-note>summary'));
    await pick('#west-place',key==='correct'?3:1);await pick('#visit-power',3);
    if(key==='westpair'){
     await go(q('#visit-note .ac-pair button').nth(1));
     await q('#visit-note .ac-positions select').nth(1).selectOption({index:3});
    }
   }else if(key==='single'){
    await go(q('details.ag-opt>summary'));
    await pick('#kdc-lookup-state',2);await pick('#kdc-lookup-setup',3);await pick('#ac-mail-region',4);
   }else if(key==='twoplus'||key==='five'){
    await q('#multi-estimate [data-town]').selectOption(key==='five'?'遠賀郡':'遠賀郡芦屋町');await pick('#mq-power',2);
    if(key==='five'){
     await go(q('#mix657 [data-kind="microwave"]'));assert(await q('.mix664-transfer').isHidden());
     await go(q('#list656 .pieceTop656 button'));assert(await q('.mix664-transfer').isVisible());
     for(let i=0;i<3;i++)await go(q('.mq-tools [data-add]'));
     assert.equal(await q('.mq-cards fieldset').count(),5);
    }else{
     await q('.mq-cards [data-key=state]').nth(1).selectOption({index:2});
     await go(q('#mix657 [data-kind="refrigerator"]'));await pick('#list656 [data-entry=r86-ref-weight]',2);await pick('#list656 [data-entry=r86-ref-carry]',5);
     await q('#list656 [data-entry=memo]').fill('転記しない補足');
    }
    const setups=q('.mq-cards [data-key=setup]');
    for(let i=0;i<await setups.count();i++)await setups.nth(i).selectOption({index:key==='five'?5:i?4:2});
   }else if(key==='drum'){
    await pick('#v-area',3);await pick('[data-to=r86-drum-bolts]',2);await pick('[data-to=r86-drum-carry]',2);
   }else{
    await pick('#v-area',2);await pick('[data-to=r86-ref-weight]',2);await pick('[data-to=r86-ref-carry]',5);
   }
   const link=key==='correct'?q('a[href="/home-appliances#mv663-west"]'):q('.mix664-transfer a');
   if(key==='westpair'||key==='fridge')await snap(link,'entry');
   const url=r.origin+'/home-appliances'+(key==='correct'?'#mv663-west':'#mix664');
   step='follow';await go(link);await p.waitForURL(url);await p.waitForLoadState('load');await fit();
   assert.equal(p.url(),url);assert.equal(await p.evaluate(()=>sessionStorage.getItem('kdc:visit-goods:1')),null);
   const board=q('#mix664-summary');
   assert(await board.isVisible(),'summary');
   if(key!=='blocked'){
    row.goods=await q('#mix664-title>span').evaluateAll(es=>es.map(e=>{
     const r=document.createRange();r.selectNodeContents(e);
     return [e.textContent,r.getClientRects().length,e.scrollWidth<=e.clientWidth+1]
    }));
    assert(row.goods.length&&row.goods.every(([name,lines,fit])=>/台/.test(name)&&lines===1&&fit),JSON.stringify(row.goods));
    if(key==='twoplus')assert.equal(row.goods.length,2);
   }
   if(key==='westpair'||key==='twoplus'){
    await p.waitForTimeout(410);
    const ref=await q('#mix664').boundingBox();row.jump=Math.round(ref.y);
    assert(ref.y>=58&&ref.y<200,'section y '+ref.y);
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-arrival-mix664.png'});
   }
   await snap(board,'arrive');
   step='confirm';
   if(key==='blocked'){
    assert.match(await board.innerText(),/自動で移せません/);assert.equal(await q('.mv663-pick input:checked').count(),0);
    await item(1);assert(await board.isHidden());assert.doesNotMatch(await memo(),/中間市|80kg|室内階段/);
   }else if(key==='westpair'){
    assert.match(await memo(),/八幡西区でエアコン 2台/);assert.match(await memo(),/1台目　室外機：地面/);assert.match(await memo(),/2台目　室外機：高所/);assert.match(await memo(),/電気は停止済み/);
    await item(1);await snap(q('#mix664-units'),'conditions');
    assert.match(await ui('check').innerText(),/高所/);await go(ui('mail'));await p.waitForURL('**/contact?type=bundle&source=house#mail-form');await p.waitForLoadState('load');
    assert.equal(await q('#kdc-area').inputValue(),'八幡西区');assert.equal(await q('#kdc-count').inputValue(),'3台');
    assert.match(await q('#kdc-detail').inputValue(),/2台目　室外機：高所/);
    await q('#kdc-type').selectOption({label:'テレビ・レコーダー'});assert.equal(await q('#kdc-detail').inputValue(),'');
   }else if(key==='single'){
    assert.match(await memo(),/水巻町/);assert.match(await memo(),/配管や足場/);assert.match(await memo(),/故障・冷えない/);
    await q('#mix664-fields select').nth(1).selectOption({index:0});assert.doesNotMatch(await memo(),/故障/);
    await item(3);await item(0);assert.doesNotMatch(await memo(),/室外機|エアコン|電気|故障/);
   }else if(key==='twoplus'){
    assert.match(await memo(),/芦屋町でエアコン 2台、冷蔵庫 1台/);assert.match(await memo(),/2台目　室外機：高所.*故障/);
    assert.match(await memo(),/停止予定/);assert.match(await memo(),/80kg超/);assert.match(await memo(),/室内階段/);assert.doesNotMatch(await memo(),/転記しない補足/);
    await snap(q('.mv663-note'),'memo');
    await ui('0').selectOption({index:0});assert.doesNotMatch(await memo(),/2台目|故障|高所/);
   }else if(key==='fridge'){
    assert.match(await memo(),/中間市/);assert.match(await memo(),/80kg超/);assert.match(await memo(),/室内階段/);
    await ui('weight').selectOption({index:1});assert.match(await memo(),/80kg以下/);
    await item(0);await item(1);assert.doesNotMatch(await memo(),/冷蔵庫|80kg/);
    await go(q('#mix664-reset'));assert(await board.isHidden());assert(await ui('review').isHidden());await item(1);assert.doesNotMatch(await memo(),/80kg|室内階段|中間市/);
   }else if(key==='drum'){
    assert.match(await memo(),/直方市/);assert.match(await memo(),/固定ボルトはなし/);assert.match(await memo(),/階段あり/);
    await ui('area').selectOption({index:4});await ui('bolt').selectOption({index:1});await item(1);
    const edited=await memo();assert.doesNotMatch(edited,/直方市|なし・不足/);
    await go(ui('mail'));await p.waitForURL('**/contact?type=bundle&source=house#mail-form');await p.waitForLoadState('load');
    assert.equal(await q('#kdc-area').inputValue(),'水巻町');step='back';await p.goBack({waitUntil:'load'});await p.waitForTimeout(220);assert.equal(await memo(),edited);
   }else if(key==='five'){
    assert.match(await memo(),/エアコン 5台/);assert.doesNotMatch(await memo(),/遠賀|電気|4台以上/);assert.match(await memo(),/5台目　室外機：取り外し済み/);
    await item(1);assert.match(await ui('total').innerText(),/6台/);
   }else{
    assert.match(await memo(),/高所/);await q('#mix664-fields select').first().selectOption({index:4});
    assert.doesNotMatch(await memo(),/高所|電気/);assert.match(await memo(),/取り外し済み/);await go(q('#mix664-reset'));assert(await ui('review').isHidden());
    await p.goto(r.origin+'/home-appliances',{waitUntil:'load'});assert(await board.isHidden());assert.equal(await q('.mv663-pick input:checked').count(),0);
   }
   await fit();
  }catch(e){row.errors.push(step+' '+e.message.slice(0,220));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-mix664.png',timeout:4000}).catch(()=>{})}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

},
async()=>{
{
 const path='/about';
 for(const [key,width,height,js]of [
  ['pending',320,640,true],['recheck',390,844,true],['separate',430,932,true],
  ['visit',320,640,false],['read',390,844,true],['keys',1280,900,true]
 ]){
  const mobile=width<700;
  const row={engine,key,width,height,path,js,visit664:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,javaScriptEnabled:js,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(u.origin!==r.origin||!['GET','HEAD'].includes(req.method())||/^\/(api|cdn-cgi)\//.test(u.pathname))return rt.abort();
   return rt.continue();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(7200);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',ex=>row.errors.push(ex.message.slice(0,140)));
  p.on('response',res=>{const u=new URL(res.url());if(u.origin===r.origin&&res.status()>=400)row.failedLocal.push([u.pathname,res.status()])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const view=async s=>{await q(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(145)};
  const press=async s=>{await view(s);if(mobile)await q(s).tap();else await q(s).press('Enter');await p.waitForTimeout(145)};
  const focus=async s=>{
   assert(await q(s).evaluate(e=>document.activeElement===e),'focus '+s);
   const rect=await q(s).boundingBox();assert(rect&&rect.y<height-78&&rect.y+rect.height>70,'position '+s);
  };
  const snap=async(s,tag)=>{
   await view(s);await fit();
   if(s==='#ask664'){
    const trace=await q('#questions664 p:visible').evaluateAll(es=>es.map(e=>{
     const values=[...e.querySelectorAll('span.yen663')];
     const input=e.textContent.match(/[0-9][0-9,]*円/g)||[];
     return {text:input,units:values.map(v=>v.textContent),fits:values.every(v=>{
      const r=document.createRange();r.selectNodeContents(v);
      return r.getClientRects().length===1&&v.scrollWidth<=v.clientWidth+1;
     })};
    }));
    assert(trace.length>0);for(const x of trace){assert.deepEqual(x.units,x.text);assert(x.fits)}
    if(tag==='scope'){assert.equal(trace.length,2);assert(trace.every(x=>x.units.length===3))}
    row.amounts=trace;
   }
   const rect=await q(s).boundingBox();
   assert(rect&&rect.y<height-90&&rect.y+rect.height>80,'shot '+s);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'-visit664.png'});
  };
  const fill=async(s,text)=>{await q(s).fill(text);await q(s).blur()};
  const txt=async s=>q(s).textContent();
  const choose=async v=>q('#offer659 [value="'+v+'"]').check();
  const same=async()=>{await q('#items661').check();await q('#scope661').check()};
  let step='open';
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
   if(key==='visit'||key==='read'){
    step='appointment';
    assert.equal(await q('#offer659').isVisible(),js);
    await press('#appointment664 summary');
    {
     const sample=await q('#appointment664').innerText();
     assert.match(sample,/立ち会い[\s\S]*受取額[\s\S]*予約日時[\s\S]*変更[\s\S]*査定後/);
     assert.doesNotMatch(sample,/どなたが|誰が担当|支払いの時期|キャンセル料|費用はかかり/);
     assert.match(await q('#r07-visit-process').innerText(),/その場で現金/);
    }
    assert.equal(await q('.visit660 a').getAttribute('href'),'/contact#talk660');
    await snap('#appointment664','appointment');
    if(!js){
     assert.match(await q('#payout-check').innerText(),/書類の写真は送らない[\s\S]*お断り[\s\S]*見積もりを比べるには/);
    }else{
     step='single';
     await fill('#gross659','１７，３００');await press('#ask664 summary');
     assert.match(await txt('#say659'),/17,300円.*作業費を引いた後ですか/);
     assert(!await q('#to661').isVisible());
     await choose('none');
     assert.match(await txt('#say659'),/かからず、17,300円/);
     await q('#pending659').check();assert.match(await txt('#read659'),/未定/);
     await snap('#extra659','single');
     await press('#clear659');assert(!await q('#pending659').isChecked());
     assert(!await q('#ask664').evaluate(el=>el.open));assert.doesNotMatch(await txt('#say659'),/[0-9]/);
    }
    row.appointment=true;
   }else{
    step='first and second';
    await fill('#gross659','２２，０００');await choose('separate');await fill('#fees659','3,500');
    await press('#compare661 summary');await fill('#gross661','１９，５００');await q('#mode661').selectOption('b-net');
    await same();assert.match(await txt('#diff661'),/1,000円多く/);assert.match(await txt('#note661'),/逆転/);
    await press('#ask664 summary');
    const separate=async()=>{
     assert.doesNotMatch(await txt('#say659'),/19,500/);
     assert.doesNotMatch(await txt('#say661'),/22,000|3,500|18,500/);
    };
    await separate();
    assert.match(await txt('#say659'),/22,000円.*3,500円.*18,500円.*いつ/);
    assert.match(await txt('#say661'),/引いた後の19,500円/);
    if(key==='separate'){
     step='work scope and invalid cost';
     await q('#mode661').selectOption('b-separate');assert.match(await txt('#say661'),/引く費用/);
     await fill('#fees661','20000');assert.match(await txt('#say661'),/20,000円.*負担/);
     await fill('#fees661','-456');assert.doesNotMatch(await txt('#say661'),/20,000|-456/);
     await fill('#fees661','1500');await separate();
     assert.match(await txt('#say661'),/18,000円.*台数.*搬出/);await q('#items661').check();
     assert.doesNotMatch(await txt('#say661'),/台数/);assert.match(await txt('#say661'),/搬出/);
     await snap('#ask664','scope');
     await press('#compare661 summary');assert.equal(await txt('#say661'),'');
     assert(!await q('#to661').isVisible());assert.match(await txt('#say659'),/台数.*搬出/);
     await press('#compare661 summary');assert.match(await txt('#say661'),/18,000円/);
    }else{
     step='pending and recheck';
     const id=key==='pending'?'659':'661',pending='#pending'+id;
     if(mobile)await press(pending);else await q(pending).press('Space');
     assert(await q(pending).isChecked());
     assert(!await q('#items661').isChecked()&&!await q('#scope661').isChecked());
     await same();
     assert.equal(await txt(id==='659'?'#first661':'#second661'),'未確認');
     assert.match(await txt('#parts'+id),/未定/);
     assert.doesNotMatch(await txt('#diff661'),/円|同じです/);
     assert.match(await txt('#say'+id),/ほかの費用/);await separate();
     if(id==='659')assert.doesNotMatch(await txt('#say659'),/18,500円/);
     await snap('#balance661','pending');
     await snap('#ask664','questions');
     await press('#edit'+id);await focus(pending);
     if(mobile)await press(pending);else await p.keyboard.press('Space');
     await press('#back'+id);await focus('#items661');
     assert.match(await txt('#diff661'),/そろうと/);await same();assert.match(await txt('#diff661'),/1,000円多く/);
     assert.doesNotMatch(await txt('#say'+id),/ほかの費用/);
    }
    step='private';
    assert(!p.url().includes('19500'));assert(!(await p.evaluate(()=>/19500|19,500/.test(JSON.stringify([sessionStorage,localStorage])))));
    if(key==='keys')await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));else await press('#reset661');
    assert.doesNotMatch(await txt('#questions664'),/[0-9],|[0-9]円/);
    assert(!await q('#ask664').evaluate(el=>el.open));row.compared=true;
   }
   await fit();
  }catch(ex){
   row.errors.push(step+' '+ex.message.slice(0,220));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-visit664.png'}).catch(()=>{});
  }
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

},
async()=>{
// Read back the closed native selector and the actual specification cells.
{
 const routes664=[
  [390,'aircon/mitsubishi/msz-gv2223','standard',false,'電源直結などの特殊な条件なし'],
  [320,'aircon/toshiba/ras-2211tm','compact',false,'電源直結などの特殊な条件なし'],
  [320,'aircon/daikin/an63zrp-w','legacy',false,'標準の手順で安全に取り外せる'],
  [390,'aircon/daikin/s634atdv-w','wired',true,'直結式のため事前確認'],
  [320,'aircon/daikin/s40xtev-w','outdoor',false,'室外電源型のため事前確認'],
  [390,'refrigerator/toshiba/gr-a460fz','carry',true,'屋内設置・階段なし・搬出経路確認済み']
 ];
 for(const [width,code,via,zoom,required] of routes664){
  const path='/model/'+code,height=width===320?660:844;
  const row={engine,path,width,height,via,js:true,zoom,read664:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   return u.origin===r.origin&&['GET','HEAD'].includes(req.method())&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)?route.continue():route.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s),pick=q('#kdc-access'),face=q('.access664 .choice664');
  const result=q('[data-kdc-check] [data-result]');
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,170)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname])});
  p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(35000);
  const shot=async(target,what)=>{
   await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(170);
   const rect=await target.boundingBox();
   assert(rect&&rect.x>=-1&&rect.x+rect.width<=width+1&&rect.y>=0&&rect.y+rect.height<=height,what+' outside viewport');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+via+'-'+what+'-read664.png'});
  };
  let step='load';
  try{
   const res=await p.goto(r.origin+path,{waitUntil:'load'});
   assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   if(zoom)await p.addStyleTag({content:'html{font-size:125%!important}'});
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   assert.equal(await pick.count(),1);assert.equal(await face.count(),1);
   assert.equal(await face.getAttribute('aria-hidden'),'true');
   assert.equal(await face.isVisible(),false);
   if(via==='legacy')assert.equal(await q('#visit660 #kdc-region').count(),1);
   step='spec';
   const spec=await p.evaluate(html=>{
    const original=document.createElement('template');original.innerHTML=html;
    const cells=root=>Array.from(root.querySelectorAll('main table td')).filter(el=>el.textContent.includes('×')).map(el=>el.textContent);
    const groups=Array.from(document.querySelectorAll('main td .measure664'));
    const broken=groups.filter(el=>{
     const range=document.createRange();range.selectNodeContents(el);
     const lines=Array.from(range.getClientRects());
     return !lines.length||lines.some(x=>x.top>=lines[0].bottom-1)||el.parentElement.scrollWidth>el.parentElement.clientWidth+1;
    });
    return {labels:Array.from(original.content.querySelector('#kdc-access').options,o=>[o.value,o.textContent]),
     before:cells(original.content),after:cells(document),count:groups.length,split:broken.map(el=>el.textContent)};
   },await res.text());
   assert.deepEqual(spec.after,spec.before);assert(spec.count>=3);assert.deepEqual(spec.split,[]);
   row.groups=spec.count;
   if(via==='compact'||via==='carry'){
    const size=via==='compact'?'250×795×230mm':'650×649×1833mm';
    assert(spec.after.includes(size));
    const first=q('main td .measure664').filter({hasText:via==='compact'?'230mm':'1833mm'}).first();
    assert.equal(await first.textContent(),via==='compact'?'230mm':'1833mm');
    await shot(first,'size');
   }
   step='state';
   const state=q('#kdc-state'),live=q('.state664 .choice664');
   assert.equal(await live.count(),1);
   for(const value of ['bad','good']){
    await state.selectOption(value);
    assert.equal(await live.textContent(),await state.evaluate(s=>s.selectedOptions[0].textContent));
    assert(await live.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1));
   }
   if(via==='carry')assert((await live.innerText()).endsWith('臭いなし'));
   step='access';
   if(via!=='carry'){
    await pick.selectOption('high');
    assert.match(await face.textContent(),/はしご・高所/);assert.match(await result.innerText(),/高所の取り外しは対応不可/);
    await pick.selectOption('removed');
    assert.match(await face.textContent(),/取り外し済み.*業者・方法の確認/);
   }
   await pick.selectOption('special');assert.match(await face.textContent(),/階段・狭い通路/);
   await pick.selectOption('unknown');assert.equal(await face.isVisible(),false);
   await pick.selectOption('normal');
   assert((await face.innerText()).includes(required),'missing '+required);
   if(via!=='standard'&&via!=='compact')assert.doesNotMatch(await face.textContent(),/特殊な条件なし/);
   assert.doesNotMatch(await result.innerText(),/高所の取り外しは対応不可/);
   await shot(pick,'normal');
   row.field=await pick.evaluate(el=>{
    const face=el.parentNode.querySelector('.choice664'),a=el.getBoundingClientRect(),f=face.getBoundingClientRect();
    return {target:document.elementFromPoint(f.left+f.width/2,f.top+f.height/2)===el,
     label:el.labels[0]?.htmlFor,inside:f.left>=a.left-1&&f.right<=a.right+1&&f.top>=a.top-1&&f.bottom<=a.bottom+1,
     full:face.scrollWidth<=face.clientWidth+1&&face.scrollHeight<=face.clientHeight+1,height:a.height};
   });
   assert(row.field.target&&row.field.inside&&row.field.full&&row.field.height>=44&&row.field.label==='kdc-access',JSON.stringify(row.field));
   assert.deepEqual(await pick.evaluate(s=>Array.from(s.options,o=>[o.value,o.textContent])),spec.labels);
   step='memo';
   await q('[data-kdc-check] form button[type="submit"]').tap();
   assert((await q('#kdc-memo').inputValue()).includes(spec.labels[1][1]),'original access label missing from local memo');
   await pick.evaluate(el=>el.form.reset());
   await p.waitForFunction(()=>document.getElementById('kdc-access').value==='unknown'&&[...document.querySelectorAll('.choice664')].every(e=>!e.textContent));
   row.checked=true;
  }catch(e){
   row.errors.push(step+' '+e.message.slice(0,245));
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+via+'-error-read664.png'}).catch(()=>{});
  }
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

},
async()=>{
{
 for(const [key,part,width,js] of [
 ['standard','aircon/corona/csh-b22cr',320,false],['west','aircon/daikin/an25zas-w',390,true],
 ['choice','refrigerator/haier/jr-sy15ar',320,false],['choice-js','refrigerator/haier/jr-sy15ar',390,true],
 ['tv','television/regza/40v35n',1280,false],['washer','washing-machine/aqua/aqw-s7r',430,true]
 ]){
  const path='/model/'+part,height=width===320?640:860,mobile=width<700;
  const row={engine,path,width,height,js,key,owner664:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,javaScriptEnabled:js,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());if(u.origin!==r.origin||!['GET','HEAD'].includes(req.method())||/^\/(api|cdn-cgi)\//.test(u.pathname))return rt.abort();return rt.continue()});
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(6700);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',err=>row.errors.push(err.message.slice(0,125)));
  p.on('response',res=>{const u=new URL(res.url());if(u.origin===r.origin&&res.status()>=400)row.failedLocal.push([res.status(),u.pathname])});
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);
   const hero=q('.early-cta.identified651');
   assert.equal(await hero.count(),1);
   assert.equal(await q('.desk651').count(),1);
   const info=await hero.innerText();
   for(const t of ['不用品買取 処分お任せ北九州','070-5416-2140','9:00〜19:30'])assert.equal(info.split(t).length,2,t);
   const link=q('.desk651 a');
   assert.equal(await link.getAttribute('href'),'/about');assert(await link.isVisible());
   assert(await q('.desk651-phone').isVisible());
   assert.equal(await q('.desk651-phone').evaluate(e=>e.closest('a').getAttribute('href')),'tel:07054162140');
   assert(!(await hero.evaluate(e=>getComputedStyle(e,'::after').content)).includes('処分お任せ'));
   const fit=async()=>assert(await hero.evaluate(e=>document.documentElement.scrollWidth<=innerWidth+1&&[...e.querySelectorAll('a')].every(a=>a.getBoundingClientRect().right<=innerWidth+1&&a.getBoundingClientRect().left>=-1)));
   await fit();
   await hero.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(120);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-owner664.png'});
   if(js){await hero.evaluate(e=>{for(const a of e.querySelectorAll('.desk651 a,.desk651 span'))a.style.setProperty('font-size',parseFloat(getComputedStyle(a).fontSize)*2+'px','important')});await fit()}
  }catch(e){row.errors.push(e.message.slice(0,245))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}
}
 ];
 const answers=await Promise.allSettled(tasks.map(f=>f()));
 for(const a of answers)if(a.status==='rejected')throw a.reason;
 for(const [k,n]of [['mix664',8],['visit664',6],['read664',6],['owner664',6]])assert.equal(out.filter(r=>r[k]).length,n,k);
 assert.equal(out.length,26);
 console.log('FOCUSED_664 '+out.length);
 if(out.some(row=>!row.pass))throw Error('R664 focused validation failed');
}
const r664rows=out.splice(0);
if(!production && r.origin==="https://7165e7b9.kitakyushu-kaden.pages.dev" && /^r664-preview-20261231-0[2-9]$/.test(r.request_id)){
 const group=[async()=>{
{
 for(const [key,width] of [['west',390],['mix',320],['hold',390],['single',430],['desktop',1280],['out',320],['out',390],['plain',390],['zoom',320]]){
  const height=width===320?660:860,mobile=width<700,js=key!=='plain';
  const path=key==='west'?'/yahatanishi-aircon':key==='out'?'/kitakyushu-appliance-disposal':'/home-appliances';
  const row={engine,key,width,height,js,path,move663:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',reducedMotion:'reduce',javaScriptEnabled:js,serviceWorkers:'block'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(!['GET','HEAD'].includes(req.method()))row.errors.push('unexpected method');
   return u.origin===r.origin&&!/^\/(api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s),u=id=>q('#mv663-'+id);
  p.setDefaultTimeout(6600);p.setDefaultNavigationTimeout(30000);
  p.on('pageerror',err=>row.errors.push(err.message.slice(0,180)));
  p.on('response',res=>{const url=new URL(res.url());if(url.origin===r.origin&&res.status()>=400)row.failedLocal.push([url.pathname,res.status()])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const go=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);await l[mobile?'tap':'click']()};
  const item=i=>go(q('.mv663-pick label').nth(i).locator('b'));
  const pick=async(id,index)=>u(id).selectOption({index});
  const snap=async(l,name)=>{
    await fit();await l.evaluate(e=>scrollTo({top:scrollY+e.getBoundingClientRect().top-82,behavior:'instant'}));await p.waitForTimeout(290);
    const y=Math.round((await l.boundingBox()).y);assert(y>=-5&&y<height-110,'offscreen '+y);
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+name+'-move663.png'});row[name+'Y']=[y,Math.round((await l.boundingBox()).y)];
  };
  let step='page';
  try{
   if(key==='hold')await p.addInitScript(()=>{Object.defineProperty(Storage.prototype,'setItem',{value:()=>{throw Error('storage unavailable')}})});
   await p.goto(r.origin+path,{waitUntil:'load'});await fit();
   if(key==='out'){
    step='mark';
    const mark=q('.site-header a.brand>.brand-mark'),menu=q('header details[data-nav654]'),toggle=menu.locator(':scope>summary');
    row.logo=await mark.evaluate(e=>[getComputedStyle(e).backgroundImage.includes('data:image/svg+xml'),e.offsetWidth,e.offsetHeight]);
    assert(row.logo[0]&&row.logo[1]>=28&&row.logo[2]>=28);
    assert.equal(await q('header .brand-mark>span:visible').count(),0);
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-logo-move663.png'});
    await toggle.tap();await p.waitForTimeout(220);assert(await menu.evaluate(e=>e.open));await fit();
    await toggle.tap();await p.waitForTimeout(220);assert(!await menu.evaluate(e=>e.open));await fit();
    step='routes';await go(q('.out663-jump a[href="#washer-disposal"]'));await p.waitForTimeout(400);
    assert.equal(new URL(p.url()).hash,'#washer-disposal');
    assert.match(await q('#washer-disposal p a').getAttribute('href'),/city.kitakyushu.lg.jp/);
    await go(q('#washer-disposal summary'));assert.equal(await q('#washer-disposal details a:visible').count(),2);
    await snap(q('#washer-disposal'),'routes');
   }else if(!js){
    assert(await q('#r33-bundle-guide .b49-links a[href="/contact?type=bundle#mail-form"]').isVisible());
    assert(await q('#move663').isHidden());assert(await q('#r33-bundle-guide a[href="/wakamatsu-seven-appliances"]').isVisible());
   }else{
    if(key==='west'){
     step='west';await go(q('a[href="/home-appliances#mv663-west"]'));await p.waitForURL('**/home-appliances#mv663-west');await p.waitForLoadState('load');
     assert.equal(await u('area').inputValue(),'八幡西区');assert(await q('.mv663-pick input').first().isChecked());
    }else{
     await go(q('.b49-quick a[href="#r33-bundle-guide"]'));await p.waitForTimeout(380);
     assert.equal(await q('.mv663-pick input:checked').count(),0);
     if(key==='zoom')await p.addStyleTag({content:'#move663 :is(b,p,label,li,select,button,a){font-size:21px!important}'});
     await item(0);
    }
    step='pick';await item(1);await pick('0',1);await pick('carry',3);await pick('weight',2);
    if(key!=='west')await pick('area',4);
    await pick('ac',2);
    assert.equal(await u('ac').inputValue(),'高所・壁面・屋根は不可');
    assert.match(await u('ac').locator('option').nth(4).textContent(),/台別（高所不可）/);

    assert.match(await u('total').innerText(),/3台/);assert.match(await u('check').innerText(),/高所/);
    assert.match(await u('text').innerText(),/ほかの品/);await fit();
    if(['west','mix','desktop','zoom'].includes(key))await snap(q('#r33-bundle-title'),'items'+key);
    if(['mix','west','zoom'].includes(key)){
     await u('ac').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(320);
     const bounds=await u('ac').boundingBox();row.selectBounds=bounds;
     assert(bounds.y>50&&bounds.y+ bounds.height<height-50&&bounds.x>=0&&bounds.x+bounds.width<=width+1,'select viewport');
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-selection-move663.png',fullPage:true});
     row.yAfterCapture=(await u('ac').boundingBox()).y;
    }
    if(key==='single'){
     await pick('ac',4);await pick('0',0);assert.equal(await u('ac').inputValue(),'未確認');await item(0);assert(await u('power').isHidden());assert.doesNotMatch(await u('text').innerText(),/室外機|高所|電気|エアコン/);
     assert.equal(await u('mail').getAttribute('href'),'/contact?type=refrigerator&source=house#mail-form');
     await go(u('clear'));assert(await u('review').isHidden());assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact');
     await item(0);assert.equal(await u('area').inputValue(),'未定・後で入力');assert.equal(await u('0').inputValue(),'1台');
    }else{
     step='review';await pick('ac',1);await pick('power',2);
     await go(q('#mv663-overview a'));await p.waitForTimeout(340);
     assert.match(await u('check').innerText(),/80kg/);assert.doesNotMatch(await u('text').innerText(),/ほかの品/);
     assert.equal(await q('.fixed-mail').getAttribute('href'),'#mv663-review');
     assert.equal(await q('#r33-bundle-guide a[href="#mv663-review"]').count(),3);
     const memo=await u('text').textContent();
     if(key==='west'||key==='mix')await snap(q('.mv663-note'),'memo');
     if(key==='hold'){
      await go(u('mail'));assert.equal(new URL(p.url()).pathname,'/home-appliances');assert(await u('blank').isVisible());
      assert.match(await u('status').textContent(),/コピー/);assert.equal(await u('text').textContent(),memo);
     }else if(key!=='zoom'){
      step='transfer';await go(u('mail'));await p.waitForURL(r.origin+'/contact?type=bundle&source=house#mail-form');await p.waitForLoadState('load');
      assert.equal(await q('#kdc-detail').inputValue(),memo.replace(/^(八幡西区|水巻町)で/,''));assert.equal(await q('#kdc-count').inputValue(),'3台');assert.equal(await q('#kdc-area').inputValue(),key==='west'?'八幡西区':'水巻町');
      assert(await q('.mv663-receipt').isVisible());if(key==='west')await snap(q('.mv663-receipt'),'receipt');
      await q('#kdc-area').fill('直方市');assert.doesNotMatch(await q('#kdc-detail').inputValue(),/八幡西区|水巻町/);
      await q('#kdc-count').fill('2台');assert(await q('#mv663-warning').isVisible());await q('#kdc-count').fill('3台');assert(await q('#mv663-warning').isHidden());
      await q('#kdc-type').selectOption({label:'冷蔵庫'});assert.equal(await q('#kdc-detail').inputValue(),'');assert.equal(await q('#kdc-count').inputValue(),'');
      await p.goto(r.origin+'/contact?type=bundle#mail-form',{waitUntil:'load'});assert.equal(await q('#kdc-detail').inputValue(),'');assert.equal(await q('#kdc-area').inputValue(),'');
     }
    }
   }
   await fit();
  }catch(e){row.errors.push(step+' '+e.message.slice(0,215));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-move663.png',timeout:4000}).catch(()=>{})}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}
},
async()=>{
{
 const paths={offers:'/about',multi:'/aircon-multiple',wash:'/washing-machine',drum:'/drum-washing-machine',fridge:'/refrigerator',pair:'/refrigerator-washing-machine-set'};
 for(const [key,width,height] of [['offers',320,640],['offers',390,844],['offers',1280,900],['multi',320,640],['multi',390,844],['drum',390,844],['fridge',320,640],['wash',320,640],['pair',390,844]]){
  const path=paths[key],mobile=width<700;
  const row={engine,key,width,height,path,js:true,hand663:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(u.origin!==r.origin||!['GET','HEAD'].includes(req.method())||/^\/(api|cdn-cgi)\//.test(u.pathname))return rt.abort();
   return rt.continue();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(7200);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',ex=>row.errors.push(ex.message.slice(0,140)));
  p.on('response',res=>{const u=new URL(res.url());if(u.origin===r.origin&&res.status()>=400)row.failedLocal.push([u.pathname,res.status()])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const view=async(s,block='center')=>{await q(s).evaluate((e,block)=>e.scrollIntoView({block,behavior:'instant'}),block);await p.waitForTimeout(160)};
  const press=async s=>{await view(s);if(mobile)await q(s).tap();else await q(s).press('Enter');await p.waitForTimeout(145)};
  const focus=async s=>{
   assert(await q(s).evaluate(e=>document.activeElement===e),'focus '+s);
   const rect=await q(s).boundingBox();assert(rect&&rect.y<height-78&&rect.y+rect.height>70,'position '+s);
  };
  const snap=async(s,tag,block='center')=>{
   if(!mobile)return;
   await view(s,block);await fit();
   const rect=await q(s).boundingBox();
   assert(rect&&rect.y<height-90&&rect.y+rect.height>85,'shot '+s);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'-hand663.png'});
  };
  const select=async(s,index)=>q(s).selectOption({index});
  const fill=async(s,text)=>{await q(s).fill(text);await q(s).blur()};
  const txt=async s=>q(s).textContent();
  let step='open';
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
   if(key==='offers'){
    step='missing charge';
    await fill('#gross659','２２，０００');await q('#offer659 [value="separate"]').check();
    await press('#compare661 summary');
    await fill('#gross661','１９，５００');await q('#mode661').selectOption('b-net');
    assert.equal(await txt('#first661'),'未確認');assert.match(await txt('#parts659'),/作業費が未入力/);
    await press('#edit659');await focus('#fees659');assert(await q('#back659').isVisible());
    await fill('#fees659','3,500');await press('#back659');await focus('#items661');
    step='compare net versus extra';
    const same=async()=>{await q('#items661').check();await q('#scope661').check()};
    await same();
    assert.equal(await txt('#first661'),'18,500円');assert.equal(await txt('#second661'),'19,500円');
    assert.match(await txt('#parts659'),/22,000円.*作業費.*3,500円/);assert.match(await txt('#parts661'),/19,500円.*差し引き済み/);
    assert.match(await txt('#diff661'),/もう1件の方が1,000円多く/);
    await snap('#balance661','compare');
    step='changed service; repeat checks';
    await q('#mode661').selectOption('b-unknown');assert(!await q('#items661').isChecked());
    assert.doesNotMatch(await txt('#balance661'),/1,000円|差し引き済み/);
    await press('#edit661');await focus('#mode661');
    await q('#mode661').selectOption('b-separate');await fill('#fees661','1000');
    await press('#back661');await focus('#items661');await same();assert.match(await txt('#diff661'),/同じです/);
    await press('#edit659');await focus('#gross659');await press('#back659');await focus('#balance661');
    step='invalid and large amounts';
    await fill('#fees661','20000');assert.match(await txt('#note661'),/超えて/);await press('#edit661');await focus('#fees661');
    await fill('#fees661','-100');assert.doesNotMatch(await txt('#parts661'),/-100/);
    await q('#mode661').selectOption('b-none');assert.equal(await q('#fees661').inputValue(),'');
    await fill('#gross661','999999999');await same();await fit();
    assert.equal(await txt('#second661'),'999,999,999円');assert.match(await txt('#parts661'),/作業費なし/);
    step='erase';
    await press('#reset661');assert(!(await q('#back661').isVisible()));
    assert.doesNotMatch(await txt('#balance661'),/999,999|22,000|3,500/);
    assert(!p.url().includes('999999999'));assert(!(await p.evaluate(()=>JSON.stringify([sessionStorage,localStorage]).includes('999999999'))));
    row.compared=true;
   }else{
    const multi=key==='multi',voice=multi?'#spoken660':'#spoken661';
    step='choose';
    if(multi){
     await q('#multi-estimate [data-town]').selectOption('八幡西区');
     const choose=async(n,choices)=>{for(const [i,index]of choices.entries())await q('.mq-cards fieldset').nth(n).locator('select').nth(i).selectOption({index})};
     await choose(0,[6,3,1,1,1]);await choose(1,[3,3,1,2,2]);
     await press('#mix657 button[data-kind="refrigerator"]');
     for(const field of ['weight','carry'])await select('[data-entry="r86-ref-'+field+'"]',2);
     assert.equal(await q('#spoken660 .fact663').count(),3);
     assert.match(await txt(voice),/八幡西区[\s\S]*2台目[\s\S]*故障[\s\S]*冷蔵庫[\s\S]*80kg超/);
    }else if(key==='pair'){
     for(const [n,i]of [['type',2],['bolts',2],['weight',2],['area',2]])await select('#pt-'+n,i);
     assert.match(await txt(voice),/中間市[\s\S]*80kg超[\s\S]*ボルトがありません/);
    }else if(key==='wash'){
     await select('#cap661',2);await q('#year661').selectOption({label:'2025年製'});await select('#use661',2);await select('#way661',2);
     assert.match(await txt(voice),/脱水[\s\S]*階段/);
    }else{
     await select('#v-area',2);await q('#visit-check select[data-to]').nth(3).selectOption({index:2});
     assert.match(await txt(voice),/中間市[\s\S]*型番は未確認[\s\S]*階段/);
    }
    step='phone';
    await press(multi?'#phone660 summary':'#carry661 summary');
    const snapshot=await txt(voice);
    assert.match(snapshot,/伝えること[\s\S]*聞くこと[\s\S]*当日までに[\s\S]*準備/);
    assert.doesNotMatch(snapshot,/どなたが担当|支払いの方法|支払いはいつ/);assert.match(await txt(voice+' .requests663:last-child'),/受取額|受け取れますか/);
    for(const sel of ['#lead663 button','#ask663 button'])assert((await q(sel).boundingBox()).height>=44);
    if(multi||key==='drum'||key==='pair')await snap(voice,key,'start');
    step='jump in both directions';
    const url=p.url();await press('#lead663 button');await focus('#ask663');
    if(multi&&width===320)await snap('#ask663','questions','start');
    await press('#ask663 button');await focus('#lead663');assert.equal(p.url(),url);assert.equal(await txt(voice),snapshot);
    if(multi){
     await press('.piece656 button');assert.doesNotMatch(await txt(voice),/冷蔵庫|80kg/);
     await press('#undo656');assert.equal(await txt(voice),snapshot);
    }
    row.readBack=true;
   }
   await fit();
  }catch(ex){
   row.errors.push(step+' '+ex.message.slice(0,220));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-hand663.png'}).catch(()=>{});
  }
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

},
async()=>{
 for(const width of [320,320,320,390]){
  const ctx=await b.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,locale:'ja-JP',serviceWorkers:'block'});
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
  const p=await ctx.newPage();
  for(const path of ['/refrigerator']){
   const row={engine,width,path,errors:[]},errors=[],failed=[];
   const err=e=>errors.push(String(e.message).slice(0,160)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)failed.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',err);p.on('response',resp);
   try{
    const response=await p.goto(r.origin+path+(restored&&path.startsWith('/model/')?'?q=QA_INPUT_SENTINEL#QA_INPUT_SENTINEL':''),{waitUntil:'load',timeout:45000});
    assert.equal(response.status(),200);if(production)assert.doesNotMatch(response.headers()['x-robots-tag']||'',/noindex/i);else assert.match(response.headers()['x-robots-tag']||'',/noindex/i);
    assert(await p.title());assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
    if(restored){
    p.setDefaultTimeout(7500);
    if(changed.includes(path)){
      const hero=p.locator('main > section').first();
      await p.evaluate(()=>document.fonts.ready.then(()=>true));
      const photos={'/refrigerator':['case-yahatanishi-hitachi-r-v32tv-img_5752.webp','11,000円','/case-hitachi-r-v32tv-yahatanishi'],'/television':['case-moji-sharp-4t-c50ch1-img_5754.webp','5,000円','/case-sharp-4t-c50ch1-moji'],'/washing-machine':['aqua-front.webp','5,000円','/case-aqua-aqw-s7e4-yahatanishi']};
      if(photos[path]){
       const [file,price,to]=photos[path];
       const img=hero.locator('.subhero-image img');
       assert(await img.evaluate((el,f)=>el.naturalWidth>0&&el.currentSrc.endsWith('/'+f),file));
       const proof=hero.locator('a.kk-example');
       assert.equal(await proof.getAttribute('href'),to);assert((await proof.innerText()).includes(price));row.photo=true;
      }
      const faq=hero.locator('nav.kk-choices a');
      assert.equal(await faq.count(),path==='/'?4:2);
      const first=await hero.evaluate(el=>{
       const find=s=>el.querySelector(s),pos=e=>Math.round(e.getBoundingClientRect().bottom);
       return {tel:pos(find('a[href^="tel:"]')),line:pos(find('a[href^="https://lin.ee/"]')),nav:pos(find('nav.kk-choices')),body:document.body.scrollHeight,folds:document.querySelectorAll('.kk-extra').length}
      });row.first=first;
      if(width===390||width===320||width===1280)await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+(path.slice(1)||'home')+'.png'});
      for(const el of await hero.locator('nav.kk-choices a,a:not(.visit-open-line)[href^="tel:"],a:not(.visit-open-line)[href^="https://lin.ee/"]').all()){
       const box=await el.boundingBox();assert(box&&box.height>=44,'tap size '+await el.innerText());
       const href=await el.getAttribute('href');
       if(href.startsWith('#'))assert(await p.evaluate(id=>!!document.getElementById(id),href.slice(1)),href);
      }
      if(width===390)assert(Math.max(first.line,first.tel,first.nav)<776,JSON.stringify(first));
      for(const d of await p.locator('main details.kk-extra').all()){
       const sum=d.locator(':scope > summary');assert(await sum.isVisible());await sum.evaluate(el=>el.click());
       assert(await d.evaluate(el=>el.open&&document.documentElement.scrollWidth<=innerWidth+1),'fold overflow '+await sum.innerText());
       await sum.evaluate(el=>el.click());assert(!await d.evaluate(el=>el.open));
      }
      row.quick=true;
    }
    if(ac.includes(path)){
      const panel=p.locator('.ac-start'),editor=is629&&path==='/aircon'?p.locator('#kdc-aircon-price-lookup'):panel;
      assert.equal(await panel.count(),1);assert(await panel.isVisible());
      for(const prefix of ['tel:','https://lin.ee/']){
        const a=panel.locator('.ac-ways a[href^="'+prefix+'"]');assert(await a.isVisible());
        assert((await a.boundingBox()).height>=44);
      }
      if(width===390&&['/aircon','/yahatanishi-aircon'].includes(path)){
       await panel.scrollIntoViewIfNeeded();await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'.png'});
      }
      await editor.locator('details.ac-template > summary').click();
      const box=editor.locator('textarea');assert(await box.isVisible());
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__localCopy=text}}}));
      if(integrated&&path==='/yahatanishi-aircon'){
       await panel.locator('#visit-power').selectOption('planned');
       await panel.locator('#visit-district').selectOption({label:'永犬丸'});
       await panel.locator('.ac-pair button').nth(1).click();
       await panel.locator('.ac-positions select').nth(0).selectOption({index:1});
       await panel.locator('.ac-positions select').nth(1).selectOption({index:3});
       for(const term of ['永犬丸周辺','停止予定あり','停止予定日','1台目　室外機：地面置き','2台目　室外機：高所・屋根・壁面'])assert((await box.inputValue()).includes(term),term);
       const line=panel.locator('.visit-open-line');assert(await line.isVisible()&&(await line.boundingBox()).height>=44);
       assert(await p.evaluate(()=>!JSON.stringify(window.dataLayer||[]).includes('永犬丸')));
       row.visit=true;
      }
      await editor.locator('.ac-copy').click();
      await p.waitForFunction(()=>window.__localCopy?.length>10,undefined,{timeout:3000});
      assert.equal(await p.evaluate(()=>window.__localCopy),await box.inputValue());
      assert(await p.evaluate(()=>!JSON.stringify(window.dataLayer||[]).includes(window.__localCopy)));
      await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')}});
      await editor.locator('.ac-copy').click();
      assert(await box.evaluate(b=>b.selectionStart===0&&b.selectionEnd===b.value.length));
      await editor.locator('details.ac-template > summary').click();row.consult=true;
    }
    if(integrated&&path==='/aircon-multiple'){
      const q=p.locator('#multi-estimate'),totals=q.locator('.mq-totals');
      const choose=async(i,values)=>{for(const [j,index] of values.entries())await q.locator('fieldset').nth(i).locator('select').nth(j).selectOption({index})};
      await choose(0,[6,2,1,1,1]);await choose(1,[3,3,5,1,2]);
      assert.match(await totals.innerText(),/35,000〜37,000円/);assert.match(await totals.innerText(),/概算合計/);
      await choose(1,[3,3,5,1,4]);assert.match(await totals.innerText(),/取り外し対象外 1台/);
      assert.doesNotMatch(await totals.innerText(),/概算合計|35,000/);
      await q.locator('[data-add]').click();await choose(2,[10,3,1,1,2]);
      assert.match(await totals.innerText(),/17,000〜22,000円/);assert.match(await totals.innerText(),/小計/);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));row.multi=true;
    }
    if(integrated&&path==='/contact')assert.match(await p.locator('body').innerText(),/9:00〜19:30/);
    if(is629 && ['/refrigerator','/drum-washing-machine'].includes(path)){
      const fridge=path==='/refrigerator',code=fridge?'R-V32TV':(/^r(653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)?'ES-S7J':'ES-7S1');
      const box=p.locator('#visit-check');
      await p.locator('.kk-choices [href="#visit-check"]').click();
      if(fridge&&/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
        const get=async()=>await box.locator('#v-result').textContent();
        await box.locator('#v-code').fill('Ｒ－Ｖ３２Ｙ');
        await box.locator('#v-found button').first().click({timeout:15000});
        assert.equal(await box.locator('#v-code').inputValue(),'R-V32Y');
        assert.match(await box.locator('#v-pick strong').textContent(),/幅 540mm/);
        for(const [i,index] of [1,1,1,1].entries())await box.locator('select[data-to]').nth(i).selectOption({index});
        for(const year of ['2022','2026','','2022']){
          await box.locator('#v-year').selectOption(year);
          if(year==='2026')assert.match(await get(),/15,000円?〜25,000円/);
          else {assert.doesNotMatch(await get(),/円/);if(year)assert.match(await get(),/個別.*ラベル/);}
        }
        await box.locator('#v-code').fill('');
        assert.equal(await box.locator('#v-year').inputValue(),'');
        assert.doesNotMatch(await get(),/円/);
        assert(!((await box.locator('#v-next').getAttribute('href')).includes('R-V32Y')));
        row.coldYear651=true;
      }
      await box.locator('#v-code').fill(code);
      await box.locator('#v-found button').first().click({timeout:15000});
      await box.locator('#v-year').selectOption('2024');
      await box.locator('#v-area').selectOption({index:1});
      for(const [i,index] of [1,1,0,fridge?1:4].entries())await box.locator('select[data-to]').nth(i).selectOption({index});
      assert.match(await box.locator('#v-result').innerText(),/円/);
      await box.locator('select[data-to]').last().selectOption({index:fridge?5:1});
      assert.doesNotMatch(await box.locator('#v-result').innerText(),/円/);
      assert.match(await box.locator('#v-result').innerText(),fridge?/原則対応できません/:/室内階段/);
      await box.locator('#v-next').click();
      await p.waitForURL('**/estimate-prep?*#line-memo');
      assert.deepEqual([...new URL(p.url()).searchParams.keys()].sort(),['brand','model','type']);
      await p.locator('.v-received').waitFor();
      const memo=await p.locator('#prep61-output').inputValue();
      for(const expected of [code,'北九州市八幡西区','2024年製',fridge?'メゾネット':'室内階段'])assert(memo.includes(expected),expected);
      await p.evaluate(()=>document.fonts.ready.then(()=>true));
      const size=await p.evaluate(()=>({w:innerWidth,doc:document.documentElement.scrollWidth,items:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(el=>[el.id||el.className||el.tagName,Math.round(el.getBoundingClientRect().right)])}));
      assert(size.doc<=size.w+1,JSON.stringify(size));
      row.worksheetWidth=size.doc;
      await p.locator('#prep61-model').fill('OTHER');
      for(const id of ['area','year'])assert.equal(await p.locator('#prep61-'+id).inputValue(),'');
      row.transfer=true;
    }
    if(path===filterPath){assert.match(await p.locator('#case-result-count').textContent(),/^43件/);row.filtered=true;}
    const examples=[
     ['RAS-WM40K2E8(W)','12,000円','case-hitachi-ras-wm40k2e8-yahatanishi'],
     ['RAS-E221E1D(W)','500円','case-toshiba-ras-e221e1d-yahatanishi'],
     ['AQW-S7E4(W)','5,000円','case-aqua-aqw-s7e4-yahatanishi']];
    if(path.startsWith('/model/')){
     await p.waitForFunction(()=>window.__kdcGa4Ready===true,undefined,{timeout:5000});
     const measurement=await p.evaluate(()=>{
      const queue=()=>Array.from(window.dataLayer,x=>Array.from(x));
      const config=queue().filter(x=>x[0]==='config');
      const before=queue().length;
      document.addEventListener('click',e=>{if(e.target.closest('a[href]'))e.preventDefault()},{capture:true});
      for(const prefix of ['tel:','https://lin.ee/','/contact','/estimate-prep']){
       const a=document.querySelector('a[href^="'+prefix+'"]');
       if(a)a.click();
      }
      const events=queue().slice(before).filter(x=>x[0]==='event');
      return {single:config.length===1&&config[0][1]===window.KITAKYUSHU_GA4_MEASUREMENT_ID&&config[0][2].page_location===location.origin+location.pathname,
       tags:document.querySelectorAll('script[src^="https://www.googletagmanager.com/gtag/js?id="]').length,
       types:events.map(e=>e[2].contact_method||e[1]),
       valid:events.every(([cmd,name,payload])=>payload.page_group==='model_detail'&&payload.page_path===location.pathname&&Object.keys(payload).every(k=>['page_group','page_path','contact_method','cta_position'].includes(k))),
       form:!!document.querySelector('a[href^="/contact"]'),prep:!!document.querySelector('a[href^="/estimate-prep"]'),
       clean:!JSON.stringify(queue()).includes('QA_INPUT_SENTINEL')};
     });
     assert(measurement.single&&measurement.tags===1&&measurement.valid&&measurement.clean,JSON.stringify(measurement));
     assert.deepEqual(measurement.types,['phone','line',...(measurement.form?['contact_form_open']:[]),...(measurement.prep?['assessment_prep_click']:[])]);
     row.ga4=measurement.types;
     const block=p.locator('.local-trade,.trade-more');
     assert.equal(await block.count(),1);assert(await block.isVisible());
     const kind=await block.getAttribute('data-relation')||'list';
     const first=p.locator('.trade-row,.trade-more').first();
     if(path===direct){
       assert.equal(kind,'exact');assert.match(await block.innerText(),/4,000円/);
       assert.equal(await first.getAttribute('href'),'/results#km-toshiba-h221m');
     }
     if(path.endsWith('/ras-jt22ne3')){
       assert.equal(kind,'comparable');const s=await block.innerText();
       for(const x of ['2.2kW','12,000円','7,000円','型番未確認','この型番での成約は確認できていません'])assert(s.includes(x));
     }
     if(path.endsWith('/aqw-p7a')){assert.equal(kind,'comparable');assert.match(await block.innerText(),/5,000円/);}
     if(path.endsWith('/aqw-s7r')){assert.equal(kind,'base');assert.match(await block.innerText(),/4,000円/);}
     if(path.endsWith('/msz-gv2223')){assert.equal(kind,'list');assert.equal(await first.getAttribute('href'),filterPath);}
     if(width===390&&[direct,'/model/aircon/hitachi/ras-jt22ne3'].includes(path)){
       await block.scrollIntoViewIfNeeded();await p.screenshot({path:dir+'/'+engine+'-'+path.split('/').pop()+'.png'});
     }
     const event=await first.evaluate(a=>{const n=window.dataLayer.length;a.click();return Array.from(window.dataLayer).slice(n).find(e=>e[1]==='model_case_click')?.[2]});
     assert.equal(event?.case_relation,kind);assert.equal(event.page_path,path);
     row.relation=kind;
    }
    if(path==='/results'){
     assert.equal(await p.locator('a.trade-return[href^="/model/"]').count(),20);
     const cards=p.locator('article.case-card');
     assert.equal(await cards.count(),90);
     const count=p.locator('#case-result-count');
     assert.match(await count.textContent(),/^全90件/);
     const checkCount=async n=>assert((await count.textContent()).startsWith(n+'件'),await count.textContent());
     await p.selectOption('#case-area-filter','八幡西区');await checkCount(33);
     await p.selectOption('#case-type-filter',{label:'エアコン'});await checkCount(17);
     if(/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
       const src='#case-yahatanishi-daikin-f22dtes';
       for(const [kind,n]of [['取り外し込み',11],['故障',1],['取り外し済み',4],['故障・取り外し込み',1],['取り外し込み',11]]){
         await p.selectOption('#case-condition-filter',kind);await checkCount(n);
         assert.equal(await p.locator('article.case-card:visible').count(),n);
         assert.equal(await p.locator(src).isVisible(),kind!=='取り外し済み');
         if(kind==='取り外し込み')assert.match(await count.textContent(),/故障の記録あり1件/);
       }
       assert.equal(await p.locator(src+' .case-price strong').textContent(),'500円');
       await p.selectOption('#case-area-filter','若松区');await checkCount(4);
       assert(await p.locator('#wakamatsu-seven-aircon').isVisible());
       await p.selectOption('#case-condition-filter','故障');await checkCount(0);
       await p.locator('#case-empty-reset').click();assert.match(await count.textContent(),/^全90件/);
       await p.selectOption('#case-area-filter','八幡西区');await checkCount(33);
       row.removal651=true;
     }
     await p.selectOption('#case-type-filter',{label:'洗濯機'});await checkCount(5);
     await p.locator('#case-filter-clear').click();
     await p.selectOption('#case-photo-filter','with');await checkCount(23);
     await p.selectOption('#case-photo-filter','without');await checkCount(67);
     await p.locator('#case-filter-clear').click();
     for(const [q,amount,id] of examples){
      await p.fill('#case-word-filter',q.replaceAll('-','').toLowerCase());await checkCount(1);
      const card=p.locator('#'+id);assert(await card.isVisible(),id);
      assert.equal(await card.locator('.case-price strong').textContent(),amount);
      assert.equal(await card.locator('a.case-link').getAttribute('href'),'/'+id);
      await card.locator('button.case-compare-toggle').click();
     }
     const table=p.locator('#case-compare-table-scroll table');
     assert.equal(await table.locator('thead th').count(),4);
     for(const [q,amt] of examples){assert((await table.innerText()).includes(q));assert((await table.textContent()).includes(amt));}
     await p.locator('#case-compare-clear').click();
     await p.locator('#case-filter-clear').click();assert.match(await count.textContent(),/^全90件/);
     row.compare=true;
    }
    if(path==='/yahatanishi-aircon'){
     const count=p.locator('#kdc-y-r1-result-count');
     for(const [q,price] of examples.slice(0,2)){
      await p.fill('#kdc-y-r1-word',q);
      assert.match(await count.textContent(),/^17件中 1件/);
      assert((await p.locator('#kdc-y-r1-table tbody tr:not([hidden])').textContent()).includes(price));
     }
     await p.locator('#kdc-y-r1-reset').click();assert.match(await count.textContent(),/^17件中 17件/);
    }
    if(path==='/models'&&width===390){
     for(const [q,amount,id] of examples){
      await p.fill('#model-query',q);
      const a=p.locator('#kdc-actual-model-records a[href="/'+id+'"]');
      await a.waitFor({timeout:4000});assert((await p.locator('#kdc-actual-model-records').innerText()).includes(amount));
     }
     for(const [q,id] of [['RAS-H221M','km-toshiba-h221m'],['40V35N','yahatanishi-regza40']]){
       await p.fill('#model-query',q);
       await p.locator('#kdc-actual-model-records a[href="/results#'+id+'"]').first().waitFor({timeout:4000});
       await p.locator('#kdc-actual-model-records a[href^="/model/"]').first().waitFor({timeout:4000});
     }
     await p.fill('#model-query','');
    }
    }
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

}];
 const finished=await Promise.allSettled(group.map(f=>f()));
 for(const a of finished)if(a.status==='rejected')throw a.reason;
 assert.equal(out.length,22);
 out.push(...r664rows);
}else{


if(/^r(663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){

// Additional checks for the four amended specification tables only.
for(const code of ["ras-2211tm","ras-2212tm","ras-2811tm","ras-2812tm"]){
 for(const [width,js,zoom] of [[320,true,false],[390,true,true],[320,false,false],[1280,true,false]]){
  const height=width===320?660:860;
  const path="/model/aircon/toshiba/"+code;
  const row={engine,width,height,path,js,zoom,apf663:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:"ja-JP",reducedMotion:"reduce",javaScriptEnabled:js,serviceWorkers:"block"});
  await c.route("**/*",h=>{const q=h.request(),u=new URL(q.url());return u.origin===r.origin&&["GET","HEAD"].includes(q.method())&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?h.continue():h.abort()});
  const p=await c.newPage(),q=x=>p.locator(x);p.setDefaultTimeout(6000);p.setDefaultNavigationTimeout(30000);
  p.on("pageerror",err=>row.errors.push(err.message.slice(0,180)));
  p.on("response",s=>{if(new URL(s.url()).origin===r.origin&&s.status()>=400)row.failedLocal.push([s.status(),new URL(s.url()).pathname])});
  try{
   const res=await p.goto(r.origin+path,{waitUntil:"load"});assert.equal(res.status(),200);if(!production)assert.match(res.headers()["x-robots-tag"]||"",/noindex/i);
   if(zoom)await p.addStyleTag({content:"html{font-size:125%!important}"});
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   assert((await q('h1').textContent()).includes(code.toUpperCase()));
   assert.equal(await q('link[rel="canonical"]').getAttribute("href"),'https://kitakyushu-kaden.jp'+path);
   const tbl=q('section > table[aria-label="製品仕様・参考資料"]');
   const cell=tbl.locator("tr").filter({hasText:"APF"}).locator("td");
   row.value=await cell.textContent();assert.equal(row.value,"5.7（JIS C 9612:2013）／5.8（JIS C 9612:2005）");
   const body=await q('body').textContent();assert.doesNotMatch(body,/section>/i);assert.equal(body.split(row.value).length,2);
   assert.equal(await tbl.locator("tr").first().locator("td").textContent(),code.toUpperCase());
   assert.equal(await tbl.locator('tr').filter({hasText:"期間消費電力量"}).count(),1);
   assert(await q('main a[href="tel:07054162140"]').count()>0);
   if(js){
    await q('#kdc-access').selectOption("high");
    assert.match(await q('[data-kdc-check] [data-result]').innerText(),/高所の取り外しは対応不可/);
    await q('#kdc-access').selectOption("normal");
    assert.doesNotMatch(await q('[data-kdc-check] [data-result]').innerText(),/高所の取り外しは対応不可/);
   }
   await cell.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(200);
   const pos=await cell.boundingBox();assert(pos&&pos.y>=0&&pos.y+pos.height<=height&&pos.x>=0&&pos.x+pos.width<=width+1);
   row.sizes=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert(row.sizes[1]<=row.sizes[0]+1);
   if(js&&width!==1280)await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+code+'-apf663.png'});
  }catch(e){row.errors.push(e.message.slice(0,320));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+code+'-'+js+'-error-apf663.png'}).catch(()=>{})}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

 assert.equal(out.length,16);
}
const apfRows=out.splice(0);
if(/^r(660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 let timer;try{await Promise.race([new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('R660 timed out '+out.length)),155000)}),Promise.all([
(async()=>{
{
for(const [width,height,js]of [[320,640,true],[390,844,true],[1280,900,true],[390,844,false]]){
 const mobile=width<700,c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'ja-JP',reducedMotion:'reduce',javaScriptEnabled:js,serviceWorkers:'block'});
 await c.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?rt.continue():rt.abort()});
 for(const path of ['/yahatanishi-aircon','/contact','/aircon','/aircon-removal','/about#r16-operator-proof','/#actual-results']){
 const p=await c.newPage(),q=s=>p.locator(s),row={engine,width,height,js,path,service660:true,errors:[],failedLocal:[]};
 p.setDefaultTimeout(6000);p.setDefaultNavigationTimeout(33000);
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,180)));
 p.on('response',s=>{if(new URL(s.url()).origin===r.origin&&s.status()>=400)row.failedLocal.push([s.status(),new URL(s.url()).pathname])});
 const fit=async()=>{let n=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(n<=1,'overflow '+n)};
 const go=async (el,pos='center')=>{await el.evaluate((a,block)=>a.scrollIntoView({behavior:'instant',block}),pos);await p.waitForTimeout(130)};
 const press=async el=>{await go(el);if(mobile)await el.tap();else await el.click();await fit()};
 const snap=async tag=>{if(!js||!mobile)return;await p.evaluate(async()=>{for(const img of document.querySelectorAll('main img')){if(img.closest('details:not([open])')||img.checkVisibility?.()===false)continue;const x=img.getBoundingClientRect();if(x.width>0&&x.y<innerHeight&&x.bottom>0)await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('visible image timeout '+img.getAttribute('src'))),5500))])}});await p.waitForTimeout(180);await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'660.png'})};
 console.log('SCENE '+JSON.stringify(row));let step='load';
 try{
  const resp=await p.goto(r.origin+path);assert.equal(resp.status(),200);if(!production)assert.match(resp.headers()['x-robots-tag']||'',/noindex/i);
  if(js)await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(350);await fit();
  if(path.includes('#')){
   step='visibility';const duo=path.startsWith('/about');
   const target=duo?'.note660':'#actual-results .item659:last-child strong';
   assert(await q(target).isVisible());const last=await q(target).boundingBox();
   if(mobile){const ft=await q('.mobile-fixed').boundingBox();row.clearance=Math.floor(ft.y-last.y-last.height)}
   if(js&&mobile){
    const covers=q(duo?'.duo659 a img':'#actual-results .item659 img');assert.equal(await covers.count(),duo?2:4);
    for(const img of await covers.all()){assert(await img.isVisible());await img.evaluate(e=>Promise.race([e.decode().then(()=>e.naturalWidth>0),new Promise((_,bad)=>setTimeout(()=>bad(Error('record photo timeout')),5500))])).then(ok=>assert(ok))}
    await snap(duo?'note':'records');
    if(duo||width>=390)assert(row.clearance>=12,'clearance '+row.clearance)
   }
   await go(q(target));assert(await q(target).evaluate(e=>{let t=e.getBoundingClientRect();return e.contains(document.elementFromPoint(t.left+4,t.top+t.height/2))}));
  }else{
   const talk=path==='/contact',root=q('[data-view660]'),choices=root.locator('button'),cards=root.locator('[data-panel660]');
   assert.equal(await root.count(),1);assert.equal(await cards.count(),4);
   if(!js){
    assert(!await choices.first().isVisible());for(const article of await cards.all())assert(await article.isVisible());
    if(path==='/yahatanishi-aircon')assert.equal(await cards.first().locator('a').getAttribute('href'),'/aircon#kdc-aircon-price-lookup');
   }else{
    step='alternate';
    for(const i of [1,2,3,0]){
     const choice=choices.nth(i);assert((await choice.boundingBox()).height>=44);
     await press(choice);assert.equal(await choice.getAttribute('aria-pressed'),'true');
     const pane=cards.nth(i);assert(await pane.isVisible());assert.equal(await root.locator('[data-panel660]:visible').count(),1);
     if(talk)assert.match(await pane.innerText(),[ /エアコンが1台/,/エアコンを2台/,/冷蔵庫を1台/,/型番/ ][i]);
     else if(i===1||i===2){
      const a=pane.locator('a.trace660');assert((await a.getAttribute('href')).includes(i===1?'daikin-f22dtes':'hitachi-ras-jt50'));
      assert.match(await a.innerText(),i===1?/500円[\s\S]*取り外し込み/:/4,500円[\s\S]*動作未確認/);
      await go(a);await a.locator('img').evaluate(e=>Promise.race([e.decode().then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject(Error('image timeout '+e.getAttribute('src'))),5500))]));
     }else if(i===3){
      assert.match(await pane.innerText(),/高所[\s\S]*対象外/);assert((await pane.locator('a').first().getAttribute('href')).endsWith('#removal-note'));
     }
     if(i===1&&path==='/yahatanishi-aircon'||i===1&&talk||i===3&&path==='/aircon-removal'||i===2&&path==='/aircon'){
      await go(root,'start');row.guideTop=Math.round((await root.boundingBox()).y);if(!talk)assert(row.guideTop>=62&&row.guideTop<=150,'guide '+row.guideTop);await snap('switch-'+path.slice(1));
     }
    }
    step='local fallback';
    if(path==='/yahatanishi-aircon'){
     const a=cards.first().locator('a');assert.equal(await a.getAttribute('href'),'#area-price');
     for(let i=0;i<2;i++){await press(a);assert(await q('#area-price').evaluate(e=>e.open));assert(await q('#aq-brand').isVisible());if(!i)await press(q('#area-price>summary'))}
    }
    if(mobile){await p.addStyleTag({content:'.sheet660 :is(button,p,h2,h3,a,span,b){font-size:145%!important}'});await fit()}
   }
  }
 }catch(e){row.errors.push(step+' '+String(e.message).slice(0,190));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.replace(/[^a-z]/g,'')+'-fail660.png'}).catch(()=>{})}
 row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await p.close();
 }
 await c.close();
}
}

})(),
(async()=>{
// R660 – compare past work and use a local request, never past customer data.
for(const [width,height,js] of [[390,844,true],[320,640,true],[1280,900,true],[390,844,false]]){
 const mobile=width<700;
 const c=await b.newContext({viewport:{width,height},javaScriptEnabled:js,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
 await c.route('**/*',rt=>{const t=rt.request(),url=new URL(t.url());return url.origin===r.origin&&!/^\/(?:cdn-cgi|api)\//.test(url.pathname)&&['GET','HEAD'].includes(t.method())?rt.continue():rt.abort()});
 for(const [page,id,price,back] of [['nakama-aircon','nakama-cases',['8,000円','500円'],'nakama-ask660'],['nogata-aircon','r59-proof',['15,000円','4,500円'],'r59-form'],['areas','onga-aircon',['11,000円','9,500円'],'']]){
  const p=await c.newPage(),q=s=>p.locator(s);p.setDefaultTimeout(6000);p.setDefaultNavigationTimeout(30000);
  const row={engine,width,height,js,regional660:true,path:'/'+page,errors:[],failedLocal:[]};
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,120)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
  const fit=async()=>{const x=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(x<=1,'overflow '+x)};
  const pause=async()=>{if(js)await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(220);await fit()};
  const tap=async el=>{await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(160);if(mobile)await el.tap();else await el.click()};
  console.log('SCENE '+JSON.stringify(row));let step='open';
  try{
   const go=async()=>{const a=await p.goto(r.origin+'/'+page+(back?'':'#onga-aircon'));if(a)assert.equal(a.status(),200);await pause()};
   await go();const box=q('#'+id),main=back?'.reg-case':'.reg-count a';
   if(back){step='jump';await tap(q('.reg-jump'));await p.waitForURL(r.origin+'/'+page+'#'+id,{timeout:4500});await pause()}
   const cards=box.locator(main);
   assert.equal(await cards.count(),2);row.prices=[];
   for(let i=0;i<2;i++){const el=cards.nth(i);assert((await el.innerText()).includes(price[i]));row.prices.push(price[i]);assert((await el.boundingBox()).height>=44)}
   if(back){
    step='evidence';
    assert((await box.innerText()).includes(page==='nakama-aircon'?'中間市の成約例ではありません':'直方市の実績ではありません'));
    for(const im of await box.locator('img').all()){
     await im.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForFunction(src=>[...document.images].some(el=>el.getAttribute('src')===src&&el.complete&&el.naturalWidth>0),await im.getAttribute('src'),{timeout:5000});
    }
    const dest=box.locator('.reg-after a').first();
    assert.equal(await dest.getAttribute('href'),'#'+back);
    await tap(dest);await p.waitForURL(r.origin+'/'+page+'#'+back,{timeout:4500});await pause();
    assert(await q('#'+back).isVisible());
    if(js){
     if(page==='nakama-aircon'){assert.equal(await q('[data-choice=aircon-location]').inputValue(),'0');assert.equal(await q('#aq-brand').evaluate(e=>e.selectedIndex),0)}
     else{assert.equal(await q('#r59-brand').inputValue(),'');assert.equal(await q('#r59-town').inputValue(),'')}
    }
    await tap(q('.reg-jump'));await p.waitForURL(r.origin+'/'+page+'#'+id,{timeout:4500});await pause();
    const k=await box.locator('.reg-kicker').boundingBox();
    row.kickerY=Math.round(k.y);
    assert(k.y>=48&&k.y<height-110,'heading '+row.kickerY);
   }else if(js){
    step='town';
    const town=q('#town660'),region=q('#rc-area'),kind=q('#rc-kind');
    assert(await town.isVisible());assert(await q('#town-ways660').isHidden());
    await region.selectOption('ashiya');assert.equal(await town.inputValue(),'ashiya');
    await kind.selectOption('drum');assert.equal(await town.inputValue(),'');assert(await q('#town-ways660').isHidden());
    for(const key of ['mizumaki','onga','ashiya','okagaki']){
     await town.selectOption(key);assert.equal(await kind.inputValue(),'aircon');assert.equal(await region.inputValue(),key);
     const content=await q('#town-note660').innerText();assert(content.includes(key==='ashiya'?'芦屋町の2件':'実績は未掲載'));await fit();
    }
    await town.selectOption('');assert.equal(await region.inputValue(),'');assert(await q('#town-ways660').isHidden());
    const mail=width===320,selected=mail?'mizumaki':'okagaki';await town.selectOption(selected);
    step='transfer';
    await tap(q('#town-ways660 a').nth(mail?1:0));await p.waitForURL(mail?'**/contact?type=aircon#mail-form':'**/estimate-prep?type=aircon#line-memo');await pause();
    const area=q(mail?'#kdc-area':'#prep61-area');
    assert((await area.inputValue()).includes(mail?'水巻町':'岡垣町'));
    row.transfer=selected;
    await go();await town.selectOption(selected);await pause();
    await q('#reg-town660').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await pause();
   }else assert(await q('#town660').isHidden());
   step='capture';
   if(width!==1280)await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+page+'-local'+(js?'':'-off')+'660.png'});
   if(width===390&&js){await p.addStyleTag({content:'#main :is(.reg660,#onga-aircon) :is(a,p,strong,small,label,h2,b,span){font-size:22px!important}'});await fit()}
  }catch(e){row.errors.push(step+' '+String(e.message).slice(0,180));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+page+'-error'+(js?'':'-off')+'660.png'}).catch(()=>{})}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await p.close();
 }
 await c.close();
}

})(),
(async()=>{
for(const [width,height] of [[320,640],[390,844],[1280,900]]){
 const mobile=width<700,path='/aircon-multiple';
 const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
 await c.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(api|cdn-cgi)\//.test(u.pathname)&&req.method()==='GET'?rt.continue():rt.abort()});
 const p=await c.newPage(),q=s=>p.locator(s);p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(35000);
 const row={engine,width,height,js:true,mixed660:true,path,errors:[],failedLocal:[]};
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
 p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
 const go=async loc=>{await loc.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(150);if(mobile)await loc.tap();else await loc.click()};
 const fit=async()=>{const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(extra<=1,'width '+extra)};
 const cell=(n,k)=>q('.mq-cards fieldset').nth(n).locator('select').nth(k);
 const choose=async(n,values)=>{for(const [i,index] of values.entries())await cell(n,i).selectOption({index})};
 const memo=()=>q('#review657 textarea').inputValue(),phone=()=>q('#spoken660').textContent();
 const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'660.png'});
 let step='direct';
 try{
  const a=await p.goto(r.origin+path);assert.equal(a.status(),200);
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  await q('#multi-estimate [data-town]').selectOption('八幡西区');
  assert(await q('#others660').isHidden());
  step='dates';
  assert.match(await q('#mq-dates p').textContent(),/電話用メモ.*自動送信はされません/);
  assert.doesNotMatch(await q('#mq-dates p').textContent(),/LINE用の相談文だけ/);
  step='mixed';
  await choose(0,[6,3,1,1,1]);await choose(1,[3,3,1,2,2]);
  await go(q('#mix657 button[data-kind="refrigerator"]'));
  for(const [field,index]of [['weight',2],['carry',2]])await q('[data-entry="r86-ref-'+field+'"]').selectOption({index});
  assert.match(await q('#mq-result').innerText(),/1台の小計[\s\S]*12,000円[\s\S]*含みません/);
  const review=q('#others660 button');
  assert.match(await q('#others660').innerText(),/冷蔵庫[\s\S]*階段あり[\s\S]*80kg超[\s\S]*搬出費/);
  assert((await review.boundingBox()).height>=44);await fit();
  await go(review);await p.waitForTimeout(150);
  assert(await q('.piece656').evaluate(e=>document.activeElement===e));
  step='voice';
  await go(q('#phone660 summary'));assert(await q('#spoken660').isVisible());
  assert.match(await phone(),/八幡西区[\s\S]*2台目[\s\S]*故障[\s\S]*冷蔵庫[\s\S]*搬出費[\s\S]*立ち会い[\s\S]*当日までに準備/);await fit();
  const old=await memo();assert.match(old,/冷蔵庫[\s\S]*80kg超[\s\S]*受取額[\s\S]*立ち会い[\s\S]*当日までに準備/);assert.doesNotMatch(old,/どなたが担当|支払いの方法/);
  await go(q('.piece656 button'));assert(await q('#others660').isHidden());assert.doesNotMatch(await phone(),/冷蔵庫|80kg/);
  await go(q('#undo656'));assert.equal(await memo(),old);
  step='capacity';await cell(1,4).selectOption({index:4});assert.match(await phone(),/高所/);
  await q('#mq-power').selectOption('stopped');assert.doesNotMatch(await memo(),/[0-9,]+円/);assert.match(await phone(),/通電/);
  await q('#mq-power').selectOption({index:0});await cell(1,4).selectOption({index:2});assert.equal(await memo(),old);
  step='capture';
  await p.evaluate(()=>document.activeElement?.blur());await p.waitForTimeout(350);
  for(const [id,tag]of [['#mq-result','ledger'],['#phone660','phone']]){
   const pos=()=>q(id).evaluate(e=>Math.round(e.getBoundingClientRect().y));
   await q(id).evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-110,behavior:'instant'}));
   await p.waitForTimeout(370);
   const before=await pos();
   assert(before>=65&&before<=160,'view '+tag+' '+before);
   await snap(tag);row[tag+'Frame']=[before,await pos()];
  }
  step='contact';await go(q('#mq-consult .ask660[href="#review657"]'));await p.waitForTimeout(230);
  assert(await q('#review657 textarea').isVisible());assert.equal(await memo(),old);assert.match(await q('#mq-consult h3').innerText(),/写真がなくても/);
  assert.equal(await q('#offer660').getAttribute('href'),'/about#payout-check');
  assert.equal(await q('#offer660').getAttribute('target'),'_blank');
  assert.equal(new URL(p.url()).hash,'#review657');await fit();
  await p.waitForTimeout(480);
  row.reviewTop=Math.round((await q('#review657 textarea').boundingBox()).y);
  assert(row.reviewTop>=0&&row.reviewTop<height-60,'review '+row.reviewTop);
  row.conditional=true;
 }catch(e){row.errors.push(step+' '+e.message.slice(0,195));await snap('mixed-error').catch(()=>{})}
 row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
}

})(),
(async()=>{
{
 const cases=[
  [390,true,'aircon/toshiba/ras-h221m','kokuraminami','北九州市小倉南区','mail'],
  [320,true,'aircon/toshiba/ras-h221m','mizumaki','遠賀郡水巻町','photo'],
  [390,true,'refrigerator/hitachi/r-v32tv','wakamatsu','北九州市若松区','photo'],
  [390,true,'refrigerator/hitachi/r-v32tv','kokurakita','北九州市小倉北区','mail'],
  [320,true,'washing-machine/haier/jw-kd85b','yahatanishi','北九州市八幡西区','mail'],
  [1280,true,'television/sony/kj-65x85j','other','','mail'],
  [390,true,'blu-ray-recorder/sharp/2b-c10gw1','tobata','北九州市戸畑区','photo'],
  [390,true,'aircon/sharp/ay-p22h-w','tobata','','high'],
  [390,false,'refrigerator/hitachi/r-v32tv','unknown','','native']
 ];
 for(const [width,js,model,region,area,via]of cases){
  const path='/model/'+model,mobile=width<700,height=width===320?640:844;
  const row={engine,path,width,height,js,model660:true,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},javaScriptEnabled:js,locale:'ja-JP',isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',t=>{const req=t.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?t.continue():t.abort()});
  const p=await c.newPage();p.setDefaultTimeout(7800);p.setDefaultNavigationTimeout(36000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
  console.log('SCENE '+JSON.stringify(row));let step='start';
  const q=s=>p.locator(s),v=s=>q(s).inputValue(),tap=async a=>mobile?a.tap():a.click();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);await fit();
   const reg=q('#kdc-region'),slug=model.split('/').at(-1).toUpperCase();
   assert.equal(await reg.inputValue(),'unknown');assert.equal(await reg.locator('option').count(),20);
   for(const a of await q('.path660 a,.own660 a').all())assert((await a.boundingBox()).height>=44);
   const trade=q('#trade660');
   if(model.endsWith('r-v32tv')){assert.equal(await trade.getAttribute('data-relation'),'base');assert.match(await trade.innerText(),/R-V32TV\(N\)[\s\S]*11,000円/)}
   if(model.endsWith('ras-h221m')){assert.equal(await trade.getAttribute('data-relation'),'exact');assert.match(await trade.innerText(),/4,000円[\s\S]*取り外し費/)}
   if(js){
    step='short660';
    const status=q('[data-kdc-check] [data-result]');
    const start=await status.innerText();
    assert.match(start,/個別に確認する項目/);
    assert.equal((start.match(/個別に確認/g)||[]).length,1);
    for(const detail of ['訪問地域','製造年・掲載価格帯','動作・汚れ・故障状態','主要付属品・部品','設置・階段・通路'])assert(start.includes(detail),detail);
    if(width===320)assert((await status.boundingBox()).height<165,'long status');
    step='visit';
    await tap(q('.path660 a[href="#visit660"]'));await p.waitForURL('**#visit660',{timeout:4500});
    await reg.selectOption('nakama');await reg.selectOption(region);
    if(via==='high')await q('select[name=access]').selectOption('high');
    const changed=await status.innerText();
    assert.equal(changed.includes('訪問地域'),!['yahatanishi','nakama','nogata'].includes(region));
    if(via==='high')assert.match(changed,/高所の取り外しは対応不可[\s\S]*はしご/);
    row.short660=true;
    await fit();step=via;
    if(via==='high'){
     const img=q('.own660 a[href^="/estimate-prep"]');
     assert(await img.isHidden());assert(await q('.own660 a[href^="/contact"]').isVisible());
     assert.match(await q('.own660 small').innerText(),/無理に撮影/);
     await q('select[name=access]').selectOption('normal');assert(await img.isVisible());
     await q('select[name=access]').selectOption('high');assert(await img.isHidden());
     if(/^r(661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
assert.equal(await q('main a[href^="/estimate-prep"]:visible').count(),0);
     assert(await q('.early-cta a[href="/contact#mail-form"]').isVisible());
     assert.match(await q('.early-cta .safety661').innerText(),/高所.*対象外/);
     // Retain the old receiver assertion by opening the original photo URL without a button.
     assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:next-photo-area')));
     const original=new URL(await img.getAttribute('href'),p.url());
     assert.equal(original.origin,r.origin);assert.equal(original.pathname,'/estimate-prep');
     await p.goto(original.href,{referer:p.url()});row.safe=true;
     }else{await tap(q('.early-cta a[href^="/estimate-prep"]'));row.safe=true;}
    }else await tap(q('.own660 a[href^="'+(via==='mail'?'/contact':'/estimate-prep')+'"]'));
    await p.waitForURL(via==='mail'?r.origin+'/contact#mail-form':/\/estimate-prep\?/,{timeout:10000});await p.waitForLoadState('load');
    assert(!decodeURIComponent(p.url()).includes('北九州市'));await fit();
    if(via==='mail'){
     assert((await v('#kdc-model')).endsWith(' '+slug));assert.equal(await v('#kdc-area'),area);
     if(width===390)await q('#kdc-area').fill('手書きの地域');
     await q('#catalog-review button').click();
     assert.equal(await v('#kdc-model'),'');assert.equal(await v('#kdc-area'),width===390?'手書きの地域':'');
    }else{
     assert.equal(await v('#prep61-model'),slug);assert.equal(await v('#prep61-area'),area);
     await q('#prep61-model').fill('OTHER');assert.equal(await v('#prep61-area'),'');
    }
    row.matched=true;
   }
   if(!js||width===320||via==='mail'&&width===390){
    step='capture';
    if(js)await p.goto(r.origin+path);
    const frame=width===320&&via==='mail'?q('#visit660'):q('#trade660');
    await frame.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'start'}));
    if(js)await p.evaluate(()=>document.fonts.ready.then(()=>true));
    const img=frame.locator('img');
    if(!js&&await img.count())assert(await img.first().evaluate(e=>e.complete&&e.naturalWidth>0));if(js&&await img.count())await img.first().evaluate(e=>Promise.race([e.decode().then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject(Error('image timeout '+e.getAttribute('src'))),5500))]));
    await p.waitForTimeout(320);await fit();
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+slug.toLowerCase()+'-'+via+'660.png'});
   }
  }catch(e){row.errors.push(step+' '+e.message.slice(0,240))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

})(),
(async()=>{
{
 const cases=[
  [390,true,'aircon/hitachi/ras-gt5626d','tobata','北九州市戸畑区','mail'],
  [320,true,'refrigerator/toshiba/gr-jta41g','mizumaki','遠賀郡水巻町','photo'],
  [390,true,'aircon/daikin/an63zrp-w','kokuraminami','北九州市小倉南区','high'],
  [390,true,'washing-machine/toshiba/aw-8dp5','wakamatsu','北九州市若松区','photo'],
  [320,true,'refrigerator/sharp/sj-fa46r','yahatanishi','北九州市八幡西区','mail'],
  [1280,true,'washing-machine/toshiba/aw-7dh4','other','','mail'],
  [390,false,'aircon/hitachi/ras-jt5626de6','unknown','','native']
 ];
 for(const [width,js,model,region,area,via]of cases){
  const path='/model/'+model,mobile=width<700,height=width===320?640:844;
  const row={engine,path,width,height,js,guide660:true,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},javaScriptEnabled:js,locale:'ja-JP',isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',t=>{const req=t.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?t.continue():t.abort()});
  const p=await c.newPage();p.setDefaultTimeout(7800);p.setDefaultNavigationTimeout(36000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
  console.log('SCENE '+JSON.stringify(row));let step='start';
  const q=s=>p.locator(s),v=s=>q(s).inputValue(),tap=async a=>mobile?a.tap():a.click();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);await fit();
   const reg=q('#kdc-region'),slug=model.split('/').at(-1).toUpperCase();
   assert.equal(await reg.inputValue(),'unknown');assert.equal(await reg.locator('option').count(),20);
   const jump=q('a.local660[href="#visit660"]'),photo=q('.own660 a[data-area-pass]'),mail=q('.own660 a[href="/contact#mail-form"]');
   const guide=q('.model-local-guide details'),access=q('select[name=access]'),warning=q('[data-blocked]');
   const line=q('[data-kdc-check] [data-result]');
   const choose=async()=>{
    await reg.selectOption(region);
    if(via==='high')await access.selectOption('high');
   };
   for(const a of [jump,photo,mail])assert((await a.boundingBox()).height>=44);
   if(js){
    step='visit';await tap(jump);await p.waitForURL('**#visit660',{timeout:4500});
    const start=await line.innerText();assert.match(start,/個別に確認する項目/);
    assert.equal((start.match(/個別に確認/g)||[]).length,1);
    for(const detail of ['訪問地域','製造年・掲載価格帯','動作・汚れ・故障状態','主要付属品・部品','設置・階段・通路'])assert(start.includes(detail),detail);
    if(model.startsWith('refrigerator/'))assert.match(start,/80kg超のため搬出費・作業可否/);
    step='local';
    for(const city of ['yahatanishi','nogata','nakama']){
     await reg.selectOption(city);
     assert.equal(await q('.model-local-guide [data-area]:not([hidden])').getAttribute('data-area'),city);
     assert(await photo.isVisible());assert(!(await line.innerText()).includes('訪問地域'));
    }
    await choose();await fit();
    const selected=await line.innerText();assert.equal(selected.includes('訪問地域'),region!=='yahatanishi');
    if(via==='high'){
     assert.match(selected,/高所の取り外しは対応不可[\s\S]*はしご/);
     assert(await guide.isHidden());assert(await warning.isVisible());assert(await photo.isHidden());assert(await mail.isVisible());
    }else{
     assert(await warning.isHidden());assert(await photo.isVisible());assert(await mail.isVisible());
     const rowArea=q('.model-local-guide [data-area]:not([hidden])');
     assert.equal(await rowArea.getAttribute('data-area'),region==='yahatanishi'?region:'other');
     assert(await rowArea.isVisible());
     if(area&&region!=='yahatanishi')assert((await guide.locator('summary').innerText()).includes(area.replace('北九州市','')));
    }
    row.regionGuide=true;
    step=via;
    await tap(via==='photo'?photo:mail);
    await p.waitForURL(via==='photo'?/\/estimate-prep\?/:r.origin+'/contact#mail-form',{timeout:10000});await p.waitForLoadState('load');
    assert(!/北九州市|水巻町|訪問地域/.test(decodeURIComponent(p.url())));await fit();
    if(via==='photo'){
     assert.equal(await v('#prep61-model'),slug);assert.equal(await v('#prep61-area'),area);
     if(width===390)await q('#prep61-area').fill('手で直した地域');
     await q('#prep61-model').fill('OTHER');assert.equal(await v('#prep61-area'),width===390?'手で直した地域':'');
    }else{
     assert((await v('#kdc-model')).endsWith(' '+slug));assert.equal(await v('#kdc-area'),area);
     if(via==='high')assert.match(await v('#kdc-condition'),/高所.*対象外/);
     if(width===390)await q('#kdc-area').fill('手で直した地域');
     await q('#catalog-review button').click();assert.equal(await v('#kdc-model'),'');assert.equal(await v('#kdc-area'),width===390?'手で直した地域':'');
    }
    row.matched=true;
   }else{
    assert(await q('.own660 noscript').isVisible());
    assert(await guide.locator('summary').isVisible());row.native=true;
   }
   if(js&&mobile){
    step='capture';await p.goto(r.origin+path);await choose();
    await q('#visit660').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'start'}));
    await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(300);await fit();
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+slug.toLowerCase()+'-'+via+'-guide660.png'});
   }
  }catch(e){row.errors.push(step+' '+e.message.slice(0,240))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

})(),
(async()=>{
{
const samplecases=[
 ['drum-washing-machine','drum',320,true,'固定ボルト'],
 ['refrigerator','fridge',390,true,'搬出できるか'],
 ['washing-machine','vertical',390,true,'脱水'],
 ['television','tv',320,true,'壁掛け'],
 ['blu-ray-recorder','recorder',390,true,'録画できません'],
 ['aircon-multiple','move',390,true,'退去は〇日'],
 ['drum-washing-machine','drum',390,false,'固定ボルト'],
 ['blu-ray-recorder','recorder',320,false,'録画できません']
];
for(const [start,key,width,js,words] of samplecases){
 const height=width===320?640:844,path='/'+start,row={engine,width,height,js,path,phoneExample660:true,key,errors:[],failedLocal:[]};
 const ctx=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,javaScriptEnabled:js,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',route=>{const req=route.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?route.continue():route.abort()});
 const p=await ctx.newPage();p.setDefaultTimeout(6700);p.setDefaultNavigationTimeout(27000);
 const q=s=>p.locator(s),fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const press=async el=>{await el.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(200);await el.tap()};
 p.on('pageerror',e=>row.errors.push(String(e.message).slice(0,155)));
 p.on('response',s=>{if(new URL(s.url()).origin===r.origin&&s.status()>=400)row.failedLocal.push([s.status(),new URL(s.url()).pathname])});
 let step='open';
 try{
  assert.equal((await p.goto(r.origin+path)).status(),200);await fit();
  const details=q('main .trust654 details').first();if(!await details.evaluate(e=>e.open))await press(details.locator('summary').first());
  const link=details.locator('a[href="/contact#say-'+key+'"]');
  await press(link);
  await p.waitForURL('**/contact#say-'+key,{timeout:9500});await p.waitForLoadState('load');await p.waitForTimeout(520);await fit();
  const item=q('#say-'+key),sel=q('#talk660 .say-pick select:visible');
  step='example';
  assert(await item.isVisible());assert((await item.innerText()).includes(words));row.top=Math.round((await item.boundingBox()).y);assert(row.top>=46&&row.top<height-150,'position '+row.top);
  assert.equal(await q('#talk660 .say-item:visible').count(),js?1:7);
  if(js){assert.equal(await q('#fr24-contact-fridge').isVisible(),key==='fridge','fridge message');}
  const fields=()=>q('#mail-form form').first().evaluate(e=>Array.from(e.elements,x=>x.value));
  if(js&&key!=='move'){
   assert.equal(await sel.inputValue(),key);const prior=await fields();
   const options=await sel.locator('option').allTextContents();assert.equal(options.length,3);
   for(const i of [1,2,0]){
    await sel.selectOption({index:i});await fit();
    assert(await q('#say-'+await sel.inputValue()).isVisible());
   }
   await sel.selectOption(key);
   assert.deepEqual(await fields(),prior);row.unchanged=true;
  }
  if(js&&['drum','recorder','move'].includes(key)){
   step='capture';await item.evaluate(n=>window.scrollBy({top:n.getBoundingClientRect().top-163,behavior:'instant'}));await p.waitForTimeout(360);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-say-'+key+'660.png'});
  }
 }catch(e){row.errors.push(step+' '+String(e.message).slice(0,205));await p.screenshot({path:dir+'/'+engine+'-'+width+'-say-'+key+(js?'':'-off')+'-error660.png'}).catch(()=>{})}
 row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
}
}

})(),
(async()=>{
{
 // Drive the live same-tab links, including a second lookup with the same manufacturer.
 for(const [via,width] of [['photo',390],['high',320],['switch',390],['manual',390]]){
  const previous=via==='switch'||via==='manual',manual=via==='manual';
  const height=width===320?640:844,path=previous?'/model/aircon/toshiba/ras-h221m':'/model/aircon/hitachi/ras-gt5626d';
  const brand=previous?'東芝':'日立',slug=previous?'RAS-H221M':'RAS-GT5626D',other=previous?'RAS-G281M':'RAS-X22NBK';
  const year=previous?'2021':'2026',destArea=manual?'北九州市若松区':via==='photo'?'北九州市戸畑区':'';
  const high=via==='high',region='tobata',district='北九州市戸畑区';
  const row={engine,path,width,height,js:true,route660:true,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',t=>{const req=t.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?t.continue():t.abort()});
  const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname])});
  const q=s=>p.locator(s),v=s=>q(s).inputValue();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const tap=async a=>{await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);await a.tap()};
  const linked=async (link,target,hash,model)=>{
   const u=new URL(await link.getAttribute('href'),p.url());
   assert.equal(u.origin,r.origin);assert.equal(u.pathname,target);assert.equal(u.hash,hash);
   assert.deepEqual([...u.searchParams.keys()].sort(),target==='/aircon'?['brand','model']:['brand','model','type']);
   assert.equal(u.searchParams.get('brand'),brand);assert.equal(u.searchParams.get('model'),model);
   if(target==='/estimate-prep')assert.equal(u.searchParams.get('type'),'aircon');
   await tap(link);await p.waitForURL(u.href);await p.waitForLoadState('load');await fit();
  };
  console.log('SCENE '+JSON.stringify(row));let step='model';
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);
   await tap(q('a[href="#visit660"]'));await p.waitForURL('**#visit660');
   const reg=q('#visit660 #kdc-region');assert.equal(await reg.inputValue(),'unknown');
   await reg.selectOption(region);
   await q('[data-kdc-check] select[name=year]').selectOption(year);
   await q('[data-kdc-check] select[name=state]').selectOption('bad');
   await q('[data-kdc-check] select[name=access]').selectOption(high?'high':'special');
   assert.equal(await reg.inputValue(),region);
   step='model to general';
   await linked(q('a[href^="/aircon?"][href$="#kdc-aircon-price-lookup"]'),'/aircon','#kdc-aircon-price-lookup',slug);
   await q('#unit-note strong').waitFor({state:'visible'});
   assert.equal(await v('#unit-key'),slug);assert.equal(await v('#kdc-lookup-brand'),brand);
   assert.equal(await v('#kdc-lookup-year'),year+'年製');assert.match(await v('#kdc-lookup-cap'),previous?/^2\.2kW/:/^5\.6kW/);
   assert.match(await v('#kdc-lookup-state'),/故障/);
   assert.match(await v('#kdc-lookup-setup'),high?/高所/:/特殊/);
   assert.equal(await v('#ac-mail-region'),high?'':region);
   assert.equal(await q('#kdc-lookup-model').textContent(),brand+' '+slug+(high?'':' ／ '+district));
   const memo=()=>v('#ag-memo textarea');
   if(high){
    assert.match(await q('#kdc-lookup-result').innerText(),/高所.*対象外/);
    assert.doesNotMatch(await memo(),/戸畑区/);
   }else assert((await memo()).includes('地域：'+district));
   row.general=true;
   if(via==='photo'){
    step='general capture';
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await q('#kdc-lookup-model').evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-116,behavior:'instant'}));
    await p.waitForTimeout(350);await fit();
    const y=async()=>Math.round((await q('#kdc-lookup-model').boundingBox()).y);
    const measureReading=async()=>{
     const a=[await y()];
     for(const ms of [550,950]){await p.waitForTimeout(ms);a.push(await y())}
     assert(a.every(n=>n>65&&n<height-150)&&Math.max(...a)-Math.min(...a)<4,'model moved before capture '+a);
     return a;
    };
    row.reading=await measureReading();
    const capture=async()=>{
     const file=dir+'/'+engine+'-'+width+'-tobata-general660.png';
     const values=[await y()];
     if(engine==='webkit'){
      // Use the original still-image method FIRST; do not retry or scroll back.
      await p.screenshot({path:file,caret:'initial'});
      row.shot672=[values[0],await y()];
      await p.waitForTimeout(350);row.shot672.push(await y());
      assert(row.shot672.every(n=>n>65&&n<height-150&&Math.abs(n-row.reading[0])<4),'original capture shift '+row.shot672);
      assert.equal(await v('#unit-key'),slug);
      // On WebKit, screenshot() changes the page stylesheet even with caret:initial.
      // Capture real screencast frames instead, preserving the existing position limits.
      const trace=file.replace('.png','-reading.zip');
      await c.tracing.start({screenshots:true,snapshots:true,sources:false});
      let sample;
      try{
       await p.waitForTimeout(500);
       assert((await q('#kdc-lookup-model').ariaSnapshot()).includes(slug));
       sample=await y();await p.waitForTimeout(500);
      }finally{await c.tracing.stop({path:trace});}
      row.frameEvidence={middle:sample,trace:trace.split('/').pop(),jpeg:fs.readFileSync(trace).includes(Buffer.from('.jpeg'))};
      assert(row.frameEvidence.jpeg,'missing screencast frame');
      assert(Math.abs(sample-values[0])<4,'mid-capture shift '+sample);
     }else await p.screenshot({path:file,caret:'initial'});
     values.push(await y());return values;
    };
    row.frame=await capture();
    if(!row.frame.every(n=>n>65&&n<height-150)||Math.abs(row.frame[0]-row.frame[1])>=4){
     row.originalShot=row.frame;
     if(engine==='webkit')throw Error('screencast shift '+row.frame);
     fs.renameSync(dir+'/'+engine+'-'+width+'-tobata-general660.png',dir+'/'+engine+'-'+width+'-tobata-general660-moved.png');
     await q('#kdc-lookup-model').evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-116,behavior:'instant'}));
     await p.waitForTimeout(350);
     row.secondReading=await measureReading();
     row.frame=await capture();
    }
    assert(Math.abs(row.frame[0]-row.frame[1])<4,'capture shift '+row.frame);
    assert(row.frame.every(n=>n>65&&n<height-150),'model frame '+row.frame);
   }else{
    step='replace model on general';
    if(manual){
     await q('#ac-mail-region').selectOption('wakamatsu');
     await q('#kdc-lookup-setup').selectOption('取り外し済み');
     assert.match(await memo(),/若松区[\s\S]*取り外し済み/);
    }
    await q('#unit-key').fill(other);
    await tap(q('#unit-options button').filter({hasText:other}).first());
    assert.equal(await v('#unit-key'),other);assert.equal(await v('#kdc-lookup-brand'),brand);
    assert.match(await v('#kdc-lookup-cap'),previous?/^2\.8kW/:/^2\.2kW/);
    assert.equal(await v('#ac-mail-region'),manual?'wakamatsu':'');
    assert.equal(await v('#kdc-lookup-setup'),manual?'取り外し済み':'');
    for(const id of ['kdc-lookup-year','kdc-lookup-state'])assert.equal(await v('#'+id),'',id);
    assert.equal(await q('#kdc-lookup-model').textContent(),brand+' '+other+(manual?' ／ '+destArea:''));
    assert.doesNotMatch(await memo(),/GT5626D|H221M|戸畑区|高所|特殊|202[16]年製|故障/);
    row.replaced=true;
   }
   step='general to photos';
   const expected=via==='photo'?slug:other;
   await linked(q('#kdc-lookup-estimate'),'/estimate-prep','#photo-guide',expected);
   assert.equal(await v('#prep61-type'),'aircon');assert.equal(await v('#prep61-brand'),brand);
   assert.equal(await v('#prep61-model'),expected);assert.equal(await v('#prep61-area'),destArea);
   const extra=await v('#ac-extra');
   if(via==='photo'){
    assert.equal(await v('#prep61-year'),'2026年製');assert.match(extra,/5\.6kW.*故障.*特殊/);
    await q('#prep61-model').fill(other);assert.equal(await v('#prep61-area'),'');
    assert.equal(await v('#prep61-year'),'');assert.equal(await v('#ac-extra'),'');
   }else{
    assert.equal(await v('#prep61-year'),'');assert.match(extra,previous?/2\.8kW/:/2\.2kW/);
    assert.equal(extra.includes('取り外し済み'),manual);
    assert.doesNotMatch(extra,/GT5626D|H221M|戸畑区|高所|特殊|5\.6kW|故障/);
   }
   row.matched=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,240))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

})()
])])}finally{clearTimeout(timer)};assert.equal(out.length,67);if(out.some(row=>!row.pass))throw Error('R660 focused validation failed');}
const active661=/^r(661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id);
async function together661(groups){
 const settled=await Promise.allSettled(groups.map(group=>group()));
 const failures=settled.filter(item=>item.status==='rejected');
 if(failures.length)throw new AggregateError(failures.map(item=>item.reason),'Browser group failed');
}
const active662=/^r(662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id);
let added663=0;
if(/^r(663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const start=out.length;
 await together661([
async()=>{
{
 for(const [key,width] of [['west',390],['mix',320],['hold',390],['single',430],['desktop',1280],['out',320],['out',390],['plain',390],['zoom',320]]){
  const height=width===320?660:860,mobile=width<700,js=key!=='plain';
  const path=key==='west'?'/yahatanishi-aircon':key==='out'?'/kitakyushu-appliance-disposal':'/home-appliances';
  const row={engine,key,width,height,js,path,move663:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',reducedMotion:'reduce',javaScriptEnabled:js,serviceWorkers:'block'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(!['GET','HEAD'].includes(req.method()))row.errors.push('unexpected method');
   return u.origin===r.origin&&!/^\/(api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s),u=id=>q('#mv663-'+id);
  p.setDefaultTimeout(6600);p.setDefaultNavigationTimeout(30000);
  p.on('pageerror',err=>row.errors.push(err.message.slice(0,180)));
  p.on('response',res=>{const url=new URL(res.url());if(url.origin===r.origin&&res.status()>=400)row.failedLocal.push([url.pathname,res.status()])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const go=async l=>{await l.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);await l[mobile?'tap':'click']()};
  const item=i=>go(q('.mv663-pick label').nth(i).locator('b'));
  const pick=async(id,index)=>u(id).selectOption({index});
  const snap=async(l,name)=>{
    await fit();await l.evaluate(e=>scrollTo({top:scrollY+e.getBoundingClientRect().top-82,behavior:'instant'}));await p.waitForTimeout(290);
    const y=Math.round((await l.boundingBox()).y);assert(y>=-5&&y<height-110,'offscreen '+y);
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+name+'-move663.png'});row[name+'Y']=[y,Math.round((await l.boundingBox()).y)];
  };
  let step='page';
  try{
   if(key==='hold')await p.addInitScript(()=>{Object.defineProperty(Storage.prototype,'setItem',{value:()=>{throw Error('storage unavailable')}})});
   await p.goto(r.origin+path,{waitUntil:'load'});await fit();
   if(key==='out'){
    step='mark';
    const mark=q('.site-header a.brand>.brand-mark'),menu=q('header details[data-nav654]'),toggle=menu.locator(':scope>summary');
    row.logo=await mark.evaluate(e=>[getComputedStyle(e).backgroundImage.includes('data:image/svg+xml'),e.offsetWidth,e.offsetHeight]);
    assert(row.logo[0]&&row.logo[1]>=28&&row.logo[2]>=28);
    assert.equal(await q('header .brand-mark>span:visible').count(),0);
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-logo-move663.png'});
    await toggle.tap();await p.waitForTimeout(220);assert(await menu.evaluate(e=>e.open));await fit();
    await toggle.tap();await p.waitForTimeout(220);assert(!await menu.evaluate(e=>e.open));await fit();
    step='routes';await go(q('.out663-jump a[href="#washer-disposal"]'));await p.waitForTimeout(400);
    assert.equal(new URL(p.url()).hash,'#washer-disposal');
    assert.match(await q('#washer-disposal p a').getAttribute('href'),/city.kitakyushu.lg.jp/);
    await go(q('#washer-disposal summary'));assert.equal(await q('#washer-disposal details a:visible').count(),2);
    await snap(q('#washer-disposal'),'routes');
   }else if(!js){
    assert(await q('#r33-bundle-guide .b49-links a[href="/contact?type=bundle#mail-form"]').isVisible());
    assert(await q('#move663').isHidden());assert(await q('#r33-bundle-guide a[href="/wakamatsu-seven-appliances"]').isVisible());
   }else{
    if(key==='west'){
     step='west';await go(q('a[href="/home-appliances#mv663-west"]'));await p.waitForURL('**/home-appliances#mv663-west');await p.waitForLoadState('load');
     assert.equal(await u('area').inputValue(),'八幡西区');assert(await q('.mv663-pick input').first().isChecked());
    }else{
     await go(q('.b49-quick a[href="#r33-bundle-guide"]'));await p.waitForTimeout(380);
     assert.equal(await q('.mv663-pick input:checked').count(),0);
     if(key==='zoom')await p.addStyleTag({content:'#move663 :is(b,p,label,li,select,button,a){font-size:21px!important}'});
     await item(0);
    }
    step='pick';await item(1);await pick('0',1);await pick('carry',3);await pick('weight',2);
    if(key!=='west')await pick('area',4);
    await pick('ac',2);
    assert.equal(await u('ac').inputValue(),'高所・壁面・屋根は不可');
    assert.match(await u('ac').locator('option').nth(4).textContent(),/台別（高所不可）/);

    assert.match(await u('total').innerText(),/3台/);assert.match(await u('check').innerText(),/高所/);
    assert.match(await u('text').innerText(),/ほかの品/);await fit();
    if(['west','mix','desktop','zoom'].includes(key))await snap(q('#r33-bundle-title'),'items'+key);
    if(['mix','west','zoom'].includes(key)){
     await u('ac').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(320);
     const bounds=await u('ac').boundingBox();row.selectBounds=bounds;
     assert(bounds.y>50&&bounds.y+ bounds.height<height-50&&bounds.x>=0&&bounds.x+bounds.width<=width+1,'select viewport');
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-selection-move663.png',fullPage:true});
     row.yAfterCapture=(await u('ac').boundingBox()).y;
    }
    if(key==='single'){
     await pick('ac',4);await pick('0',0);assert.equal(await u('ac').inputValue(),'未確認');await item(0);assert(await u('power').isHidden());assert.doesNotMatch(await u('text').innerText(),/室外機|高所|電気|エアコン/);
     assert.equal(await u('mail').getAttribute('href'),'/contact?type=refrigerator&source=house#mail-form');
     await go(u('clear'));assert(await u('review').isHidden());assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact');
     await item(0);assert.equal(await u('area').inputValue(),'未定・後で入力');assert.equal(await u('0').inputValue(),'1台');
    }else{
     step='review';await pick('ac',1);await pick('power',2);
     await go(q('#mv663-overview a'));await p.waitForTimeout(340);
     assert.match(await u('check').innerText(),/80kg/);assert.doesNotMatch(await u('text').innerText(),/ほかの品/);
     assert.equal(await q('.fixed-mail').getAttribute('href'),'#mv663-review');
     assert.equal(await q('#r33-bundle-guide a[href="#mv663-review"]').count(),3);
     const memo=await u('text').textContent();
     if(key==='west'||key==='mix')await snap(q('.mv663-note'),'memo');
     if(key==='hold'){
      await go(u('mail'));assert.equal(new URL(p.url()).pathname,'/home-appliances');assert(await u('blank').isVisible());
      assert.match(await u('status').textContent(),/コピー/);assert.equal(await u('text').textContent(),memo);
     }else if(key!=='zoom'){
      step='transfer';await go(u('mail'));await p.waitForURL(r.origin+'/contact?type=bundle&source=house#mail-form');await p.waitForLoadState('load');
      assert.equal(await q('#kdc-detail').inputValue(),memo.replace(/^(八幡西区|水巻町)で/,''));assert.equal(await q('#kdc-count').inputValue(),'3台');assert.equal(await q('#kdc-area').inputValue(),key==='west'?'八幡西区':'水巻町');
      assert(await q('.mv663-receipt').isVisible());if(key==='west')await snap(q('.mv663-receipt'),'receipt');
      await q('#kdc-area').fill('直方市');assert.doesNotMatch(await q('#kdc-detail').inputValue(),/八幡西区|水巻町/);
      await q('#kdc-count').fill('2台');assert(await q('#mv663-warning').isVisible());await q('#kdc-count').fill('3台');assert(await q('#mv663-warning').isHidden());
      await q('#kdc-type').selectOption({label:'冷蔵庫'});assert.equal(await q('#kdc-detail').inputValue(),'');assert.equal(await q('#kdc-count').inputValue(),'');
      await p.goto(r.origin+'/contact?type=bundle#mail-form',{waitUntil:'load'});assert.equal(await q('#kdc-detail').inputValue(),'');assert.equal(await q('#kdc-area').inputValue(),'');
     }
    }
   }
   await fit();
  }catch(e){row.errors.push(step+' '+e.message.slice(0,215));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-move663.png',timeout:4000}).catch(()=>{})}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}
},
async()=>{
{
 const journeys663=[[390,'guide'],[320,'screen'],[390,'power'],[320,'paste'],[390,'quota']];
 for(const [width,key]of journeys663){
  const height=width===320?640:844,path=['power','paste'].includes(key)?'/blu-ray-recorder':'/television';
  const row={engine,key,width,height,path,js:true,tv663:true,errors:[],failedLocal:[]};
  const ctx=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',route=>{
   const req=route.request(),uri=new URL(req.url());
   if(req.url().includes('QA663'))row.errors.push('typed text in URL');
   if(uri.origin!==r.origin||/^\/(api|cdn-cgi)\//.test(uri.pathname))return route.abort();
   if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected method');return route.abort();}
   return route.continue();
  });
  const p=await ctx.newPage(),q=s=>p.locator(s),memo=()=>q('[data-r61-memo]').inputValue(),choose=(name,index)=>q('[name="'+name+'"]').selectOption({index});
  p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(28000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
  p.on('response',v=>{if(new URL(v.url()).origin===r.origin&&v.status()>=400)row.failedLocal.push([v.status(),new URL(v.url()).pathname])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const tap=async s=>{const x=q(s);await x.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(165);await x.tap()};
  const snap=async s=>{
   await p.evaluate(()=>document.activeElement?.blur?.());
   await q(s).evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));await p.waitForTimeout(270);await fit();
   const box=await q(s).boundingBox();assert(box&&box.y<height-100&&box.y+box.height>110);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-tv663.png'});
  };
  let step='open';console.log('SCENE '+JSON.stringify(row));
  try{
   if(key==='quota')await p.addInitScript(()=>{
    const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){
     if(k==='kdc:pair:1')throw new DOMException('Disabled','QuotaExceededError');return set.call(this,k,v);
    };
   });
   assert.equal((await p.goto(r.origin+path)).status(),200);await fit();
   const panel='#tv-recorder-bundle .r61-bundle-inner > details';
   const open=async()=>{if(!await q(panel).evaluate(n=>n.open))await tap(panel+' > summary')};
   if(key==='guide'){
    step='guide';
    await q('#t650-condition').selectOption('guide');
    assert.equal(await q('#t650-result').getAttribute('data-outcome'),'guide');
    assert.equal(await q('#t650-value').textContent(),'');
    await tap('#t650-next');await p.waitForURL('**/television#tv-guide-program');
    await snap('#tv-guide-program');
    await tap('#tv-guide-program a');assert(await q(panel).evaluate(n=>n.open));
    assert.match(await memo(),/番組表だけ不調/);assert(!(await q('[data-r61-copy]').isDisabled()));
    assert.equal(await q('.fixed-mail').getAttribute('href'),'#av-result');
    await choose('tv_parts',2);assert.match(await memo(),/リモコンなし/);
    await choose('tv_state',3);assert(await q('[data-r61-copy]').isDisabled());
    assert.doesNotMatch(await memo(),/番組表だけ不調/);
   }else if(key==='screen'){
    step='screen';await open();await q('[name=sale_mode]').selectOption('both');
    await choose('rec_disc',2);await choose('tv_screen',2);
    assert(await q('[data-r61-copy]').isDisabled());assert(!(await q('#av-mail').isVisible()));
    await snap('[data-r104-screening]');await tap('#av-exclude');
    assert.equal(await q('[name=sale_mode]').inputValue(),'recorder');
    assert.match(await memo(),/読み込めない/);assert.doesNotMatch(await memo(),/テレビ/);
    await q('[name=sale_mode]').selectOption('both');
    assert.equal(await q('[name=tv_screen]').inputValue(),'');assert(!(await q('[data-r61-copy]').isDisabled()));
    await tap('#av-clear');assert.doesNotMatch(await memo(),/読み込めない/);
    assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact');
   }else if(key==='power'){
    step='power';await open();await choose('rec_hdd',1);await choose('rec_disc',2);await choose('rec_remote',3);
    assert.match(await memo(),/録画番組を再生できた/);assert.match(await memo(),/読み込めない/);
    await choose('rec_state',3);assert.match(await memo(),/電源が入らない/);
    assert.doesNotMatch(await memo(),/録画番組を再生できた|読み込めない|写真を送ります/);
    assert.match(await memo(),/リモコンなし/);assert.match(await q('#av-rec-note').innerText(),/部品取り/);
    assert(await q('[name=rec_hdd]').isDisabled());await snap('#av-recorder');
    await choose('rec_state',2);assert.equal(await q('[name=rec_disc]').inputValue(),'');
    assert.match(await memo(),/録画できない/);assert(!(await q('[name=rec_hdd]').isDisabled()));
   }else if(key==='paste'){
    step='paste';await open();await choose('rec_hdd',1);await choose('rec_disc',2);
    await q('[name=area]').fill('QA663');await q('[name=area]').blur();
    assert.equal(await q('.fixed-line').getAttribute('href'),'#av-result');
    assert.equal(await q('.kdc-br-primary[href="#av-result"]').count(),3);
    await tap('.fixed-line');assert(await q('#av-result').isVisible());
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.lastCopy=s}}));
    await tap('[data-r61-copy]');assert.equal(await p.evaluate(()=>window.lastCopy),await memo());
    assert.match(await memo(),/QA663/);assert.match(await memo(),/読み込めない/);
    await q('[name=area]').fill('八幡西区');await q('[name=area]').blur();await snap('#av-result');
    await tap('[data-r61-copy]');assert.equal(await p.evaluate(()=>window.lastCopy),await memo());
    await tap('#av-mail');await p.waitForURL(r.origin+'/contact?type=recorder&memo=paste#mail-form');await p.waitForLoadState('load');
    assert(await q('#pasteNote656').isVisible());assert.equal(await q('#kdc-detail').inputValue(),'');
    assert.match(await q('#kdc-type').inputValue(),/レコーダー/);
   }else{
    step='quota';await q('#t650-brand').selectOption('sharp');
    assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact?type=tv#mail-form');
    await tap('.fixed-mail');await p.waitForTimeout(220);assert.equal(new URL(p.url()).pathname,path);
    assert(await q('#t651-note').isVisible());assert.match(await q('#t651-note').innerText(),/自動で引き継げません/);
    assert.match(await memo(),/シャープ/);await snap('#av-result');
   }
   await fit();
  }catch(e){row.errors.push(step+' '+e.message.slice(0,225));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-tv663.png',timeout:4000}).catch(()=>{});}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);
  console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
 }
}

},
async()=>{
{
 const models663=[
  [320,'blu-ray-recorder/panasonic/dmr-2w101','pending'],
  [390,'refrigerator/toshiba/gr-r41gl','weight'],
  [320,'aircon/toshiba/ras-k221m','limit'],
  [390,'aircon/mitsubishi/msz-gv2223','range'],
  [390,'aircon/daikin/an63zrp-w','legacy'],
  [320,'washing-machine/aqua/aqw-g5rj','denied'],
  [430,'television/hisense/100e70s','back']
 ];
 for(const [width,code,via] of models663){
  const path='/model/'+code,height=width===320?640:844;
  const row={engine,width,height,path,js:true,model663:true,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',t=>{const req=t.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?t.continue():t.abort()});
  const p=await c.newPage(),q=s=>p.locator(s),answer=q('[data-kdc-check] [data-result]'),pick=(n,v)=>q('#kdc-'+n).selectOption(v);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,140)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname])});
  p.setDefaultNavigationTimeout(35000);p.setDefaultTimeout(7500);
  const fit=async()=>{
   const layout=await p.evaluate(()=>{
    const width=document.documentElement.scrollWidth,viewport=innerWidth;
    if(width<=viewport+1)return {width,viewport};
    const protruding=Array.from(document.querySelectorAll('body *')).filter(el=>{
     const rect=el.getBoundingClientRect();return rect.right>viewport+1||rect.left< -1||el.scrollWidth>el.clientWidth+1&&el.clientWidth;
    }).map(el=>[el.tagName,el.id||el.className,Math.round(el.getBoundingClientRect().right),el.scrollWidth,el.clientWidth]);
    return {width,viewport,protruding};
   });
   if(via==='range'){row.widthChecks??=[];row.widthChecks.push(layout)}
   if(layout.width>layout.viewport+1)row.overflow=layout;
   assert(layout.width<=layout.viewport+1,'width '+JSON.stringify(layout).slice(0,170));
  };
  const snap=async (name,target=answer)=>{
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await p.waitForTimeout(160);await fit();
   const box=await target.boundingBox();assert(box&&box.y>=0&&box.y+box.height<=height,'target');
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+name+'-model663.png'});
  };
  console.log('SCENE '+JSON.stringify(row));let step='load';
  try{
   if(via==='denied')await p.addInitScript(()=>{
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
     if(this===sessionStorage)throw new DOMException('Disabled','QuotaExceededError');
     return set.call(this,key,value);
    };
   });
   assert.equal((await p.goto(r.origin+path)).status(),200);
   assert.equal(await answer.count(),1);await fit();
   const first=await answer.innerText();assert((first.match(/個別に確認/g)||[]).length<=1);
   const jump=answer.locator('.edit663');
   step=via;
   if(via==='pending'){
    await pick('region','iizuka');
    const changed=await answer.innerText();
    assert.match(changed,/訪問地域/);assert.match(changed,/未確認.*製造年.*動作.*付属品.*搬出/);
    assert((changed.match(/個別に確認/g)||[]).length<=1);
    assert.equal(await jump.getAttribute('href'),'#kdc-year');
    assert((await jump.boundingBox()).height>=44);await snap('recorder');
    await jump.tap();await p.waitForURL('**#kdc-year');
    await p.waitForFunction(()=>{const b=document.getElementById('kdc-year').getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight});
    await pick('year','2025');assert.equal(await jump.getAttribute('href'),'#kdc-state');
    assert.equal(await q('#kdc-region').inputValue(),'iizuka');
    await pick('state','bad');await pick('parts','no');await pick('access','special');
    const end=await answer.innerText();assert.match(end,/不具合/);assert.match(end,/不足/);
    assert.doesNotMatch(end,/未確認|[0-9]円/);assert.equal(await jump.count(),0);
    await pick('parts','unknown');assert.equal(await jump.getAttribute('href'),'#kdc-parts');
   }else if(via==='weight'){
    await pick('region','mizumaki');await pick('state','bad');
    const line=await answer.innerText();assert.match(line,/^80kg超のため搬出費・作業可否/);
    assert.match(line,/不具合/);assert.match(line,/未確認.*製造年/);assert.doesNotMatch(line,/[0-9]円/);
    await snap('carry');
    await pick('state','good');assert.doesNotMatch(await answer.innerText(),/不具合/);
   }else if(via==='limit'||via==='legacy'){
    await pick('region','nakama');await pick('access','high');
    const line=await answer.innerText();assert.match(line,/^高所の取り外しは対応不可.*はしご/);
    assert.equal((line.match(/対応不可/g)||[]).length,1);
    assert.equal(await q('main a[href^="/estimate-prep"]:visible').count(),0);
    assert.equal(await jump.count(),0);await snap('high-'+via);
    await pick('access','removed');assert.match(await answer.innerText(),/取り外した方法/);
    await pick('access','normal');assert.doesNotMatch(await answer.innerText(),/高所|取り外した方法/);
    assert.equal(await jump.getAttribute('href'),'#kdc-year');assert((await q('main a[href^="/estimate-prep"]:visible').count())>0);
   }else if(via==='range'){
    for(const [n,x] of Object.entries({year:'2026',state:'good',parts:'yes',access:'normal',region:'yahatanishi'}))await pick(n,x);
    const amount=answer.locator('.amount663');assert.equal(await amount.innerText(),'14,000円〜18,000円');
    assert.match(await answer.innerText(),/減額前.*[\s\S]*確約ではありません/);await snap('price');
    step='range-125';await p.addStyleTag({content:'html{font-size:125%!important}'});await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
    await pick('state','dirty');assert.equal(await amount.count(),0);assert.match(await answer.innerText(),/清掃/);
    await pick('state','good');assert.equal(await amount.innerText(),'14,000円〜18,000円');
    await pick('region','tobata');assert.equal(await amount.count(),0);
    assert.equal(await answer.locator('a.visit-reference662').count(),1);
   }else if(via==='denied'){
    await pick('region','wakamatsu');
    const note=q('.unsaved663');
    assert.equal(await note.count(),1);assert.match(await note.innerText(),/保存できません.*地域.*コピー/);
    assert.doesNotMatch(await q('[data-kdc-check]').innerText(),/このブラウザのタブ内で保持します/);
    await snap('storage',note);
    await q('[data-kdc-check] form button[type="submit"]').tap();
    assert((await q('#kdc-memo').inputValue()).includes('AQW-G5RJ'));assert.match(await q('[data-message]').innerText(),/移動前にコピー/);
    assert.equal(await note.count(),1);assert(await q('[data-copy]').isEnabled());
    await q('[data-list] button[aria-label="1件目を削除"]').tap();assert.equal(await q('#kdc-memo').inputValue(),'');
   }else{
    await pick('state','bad');await pick('parts','no');await pick('region','yahatanishi');
    const read=await answer.innerText();assert.match(read,/不具合/);assert.match(read,/不足/);
    await q('.ask662 a').first().tap();await p.waitForURL(r.origin+'/contact#mail-form');await p.waitForLoadState('load');
    assert.equal(await q('#kdc-area').inputValue(),'北九州市八幡西区');
    await p.goBack();await p.waitForURL(r.origin+path);await p.waitForLoadState('load');await p.waitForTimeout(160);
    const restored=await answer.innerText();
    for(const [n,v,text]of [['state','bad','不具合'],['parts','no','不足']]){
     const value=await q('#kdc-'+n).inputValue();assert.equal(restored.includes(text),value===v);
    }
    row.backRetained=restored===read;
    await pick('parts','yes');await pick('state','good');assert.doesNotMatch(await answer.innerText(),/不具合|不足/);
   }
   await fit();row.checked=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,225))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

},
async()=>{
{
 const paths={offers:'/about',multi:'/aircon-multiple',wash:'/washing-machine',drum:'/drum-washing-machine',fridge:'/refrigerator',pair:'/refrigerator-washing-machine-set'};
 for(const [key,width,height] of [['offers',320,640],['offers',390,844],['offers',1280,900],['multi',320,640],['multi',390,844],['drum',390,844],['fridge',320,640],['wash',320,640],['pair',390,844]]){
  const path=paths[key],mobile=width<700;
  const row={engine,key,width,height,path,js:true,hand663:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(u.origin!==r.origin||!['GET','HEAD'].includes(req.method())||/^\/(api|cdn-cgi)\//.test(u.pathname))return rt.abort();
   return rt.continue();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(7200);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',ex=>row.errors.push(ex.message.slice(0,140)));
  p.on('response',res=>{const u=new URL(res.url());if(u.origin===r.origin&&res.status()>=400)row.failedLocal.push([u.pathname,res.status()])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const view=async(s,block='center')=>{await q(s).evaluate((e,block)=>e.scrollIntoView({block,behavior:'instant'}),block);await p.waitForTimeout(160)};
  const press=async s=>{await view(s);if(mobile)await q(s).tap();else await q(s).press('Enter');await p.waitForTimeout(145)};
  const focus=async s=>{
   assert(await q(s).evaluate(e=>document.activeElement===e),'focus '+s);
   const rect=await q(s).boundingBox();assert(rect&&rect.y<height-78&&rect.y+rect.height>70,'position '+s);
  };
  const snap=async(s,tag,block='center')=>{
   if(!mobile)return;
   await view(s,block);await fit();
   const rect=await q(s).boundingBox();
   assert(rect&&rect.y<height-90&&rect.y+rect.height>85,'shot '+s);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'-hand663.png'});
  };
  const select=async(s,index)=>q(s).selectOption({index});
  const fill=async(s,text)=>{await q(s).fill(text);await q(s).blur()};
  const txt=async s=>q(s).textContent();
  let step='open';
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
   if(key==='offers'){
    step='missing charge';
    await fill('#gross659','２２，０００');await q('#offer659 [value="separate"]').check();
    await press('#compare661 summary');
    await fill('#gross661','１９，５００');await q('#mode661').selectOption('b-net');
    assert.equal(await txt('#first661'),'未確認');assert.match(await txt('#parts659'),/作業費が未入力/);
    await press('#edit659');await focus('#fees659');assert(await q('#back659').isVisible());
    await fill('#fees659','3,500');await press('#back659');await focus('#items661');
    step='compare net versus extra';
    const same=async()=>{await q('#items661').check();await q('#scope661').check()};
    await same();
    assert.equal(await txt('#first661'),'18,500円');assert.equal(await txt('#second661'),'19,500円');
    assert.match(await txt('#parts659'),/22,000円.*作業費.*3,500円/);assert.match(await txt('#parts661'),/19,500円.*差し引き済み/);
    assert.match(await txt('#diff661'),/もう1件の方が1,000円多く/);
    await snap('#balance661','compare');
    step='changed service; repeat checks';
    await q('#mode661').selectOption('b-unknown');assert(!await q('#items661').isChecked());
    assert.doesNotMatch(await txt('#balance661'),/1,000円|差し引き済み/);
    await press('#edit661');await focus('#mode661');
    await q('#mode661').selectOption('b-separate');await fill('#fees661','1000');
    await press('#back661');await focus('#items661');await same();assert.match(await txt('#diff661'),/同じです/);
    await press('#edit659');await focus('#gross659');await press('#back659');await focus('#balance661');
    step='invalid and large amounts';
    await fill('#fees661','20000');assert.match(await txt('#note661'),/超えて/);await press('#edit661');await focus('#fees661');
    await fill('#fees661','-100');assert.doesNotMatch(await txt('#parts661'),/-100/);
    await q('#mode661').selectOption('b-none');assert.equal(await q('#fees661').inputValue(),'');
    await fill('#gross661','999999999');await same();await fit();
    assert.equal(await txt('#second661'),'999,999,999円');assert.match(await txt('#parts661'),/作業費なし/);
    step='erase';
    await press('#reset661');assert(!(await q('#back661').isVisible()));
    assert.doesNotMatch(await txt('#balance661'),/999,999|22,000|3,500/);
    assert(!p.url().includes('999999999'));assert(!(await p.evaluate(()=>JSON.stringify([sessionStorage,localStorage]).includes('999999999'))));
    row.compared=true;
   }else{
    const multi=key==='multi',voice=multi?'#spoken660':'#spoken661';
    step='choose';
    if(multi){
     await q('#multi-estimate [data-town]').selectOption('八幡西区');
     const choose=async(n,choices)=>{for(const [i,index]of choices.entries())await q('.mq-cards fieldset').nth(n).locator('select').nth(i).selectOption({index})};
     await choose(0,[6,3,1,1,1]);await choose(1,[3,3,1,2,2]);
     await press('#mix657 button[data-kind="refrigerator"]');
     for(const field of ['weight','carry'])await select('[data-entry="r86-ref-'+field+'"]',2);
     assert.equal(await q('#spoken660 .fact663').count(),3);
     assert.match(await txt(voice),/八幡西区[\s\S]*2台目[\s\S]*故障[\s\S]*冷蔵庫[\s\S]*80kg超/);
    }else if(key==='pair'){
     for(const [n,i]of [['type',2],['bolts',2],['weight',2],['area',2]])await select('#pt-'+n,i);
     assert.match(await txt(voice),/中間市[\s\S]*80kg超[\s\S]*ボルトがありません/);
    }else if(key==='wash'){
     await select('#cap661',2);await q('#year661').selectOption({label:'2025年製'});await select('#use661',2);await select('#way661',2);
     assert.match(await txt(voice),/脱水[\s\S]*階段/);
    }else{
     await select('#v-area',2);await q('#visit-check select[data-to]').nth(3).selectOption({index:2});
     assert.match(await txt(voice),/中間市[\s\S]*型番は未確認[\s\S]*階段/);
    }
    step='phone';
    await press(multi?'#phone660 summary':'#carry661 summary');
    const snapshot=await txt(voice);
    assert.match(snapshot,/伝えること[\s\S]*聞くこと[\s\S]*当日までに[\s\S]*準備/);
    assert.doesNotMatch(snapshot,/どなたが担当|支払いの方法|支払いはいつ/);assert.match(await txt(voice+' .requests663:last-child'),/受取額|受け取れますか/);
    for(const sel of ['#lead663 button','#ask663 button'])assert((await q(sel).boundingBox()).height>=44);
    if(multi||key==='drum'||key==='pair')await snap(voice,key,'start');
    step='jump in both directions';
    const url=p.url();await press('#lead663 button');await focus('#ask663');
    if(multi&&width===320)await snap('#ask663','questions','start');
    await press('#ask663 button');await focus('#lead663');assert.equal(p.url(),url);assert.equal(await txt(voice),snapshot);
    if(multi){
     await press('.piece656 button');assert.doesNotMatch(await txt(voice),/冷蔵庫|80kg/);
     await press('#undo656');assert.equal(await txt(voice),snapshot);
    }
    row.readBack=true;
   }
   await fit();
  }catch(ex){
   row.errors.push(step+' '+ex.message.slice(0,220));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-hand663.png'}).catch(()=>{});
  }
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

}
 ]);
 added663=out.length-start;assert.equal(start,67);assert.equal(added663,30);
 for(const [key,n] of [['move663',9],['tv663',5],['model663',7],['hand663',9]])assert.equal(out.slice(start).filter(row=>row[key]).length,n,key);
 console.log('FOCUSED_663 '+added663);
 if(out.slice(start).some(row=>!row.pass))throw Error('R663 focused validation failed');
}
let added662=0;
if(active662){
 const start=out.length;
 await together661([
async()=>{
{
 for(const [key,path] of [['top','/'],['west','/yahatanishi-aircon'],['ac','/aircon'],['mix','/aircon-multiple']]){
  for(const width of key==='mix'?[320,390]:[320,390,430,1280,375]){
   const js=width!==375,mobile=width<700,height=width===320?660:844;
   const row={engine,key,width,height,js,path,home662:true,errors:[],failedLocal:[]};
   const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'ja-JP',reducedMotion:'reduce',javaScriptEnabled:js,serviceWorkers:'block'});
   await c.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?rt.continue():rt.abort()});
   const p=await c.newPage(),q=s=>p.locator(s);
   p.setDefaultTimeout(6200);p.setDefaultNavigationTimeout(35000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
   p.on('response',s=>{let u=new URL(s.url());if(u.origin===r.origin&&s.status()>=400)row.failedLocal.push([s.status(),u.pathname])});
   const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
   const place=async s=>{await q(s).evaluate(n=>scrollTo({top:scrollY+n.getBoundingClientRect().top-80,behavior:'instant'}));await p.waitForTimeout(225)};
   const snap=async(s,tag)=>{
    await place(s);await fit();
    for(const el of await q(s+' img').all())if(await el.isVisible()){
      await el.evaluate(i=>{i.loading='eager'});await el.evaluate(i=>i.decode());assert(await el.evaluate(i=>i.naturalWidth>0));
    }
    await place(s);
    const y=async()=>Math.round((await q(s).boundingBox()).y);
    const before=await y();assert(before>-1&&before<height-90,'target off frame '+before);
    if(width===320||width===390||width===1280)await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'-home662.png'});
    row[tag+'Read']=[before,await y()];
   };
   const press=async s=>{await place(s);await q(s)[mobile?'tap':'click']()};
   let step='load';
   try{
    await p.goto(r.origin+path,{waitUntil:'load'});await fit();
    if(key==='top'){
     step='jump';await press('.jump662');await p.waitForURL('**/#home-sale');await p.waitForTimeout(570);
     const y=(await q('#home-sale').boundingBox()).y;assert(y>=63&&y<155,'jump '+y);row.landing=y;
     step='amounts';
     assert.equal(await q('.total662 strong').innerText(),'47,500円');
     assert.deepEqual(await q('.sale662 strong').allTextContents(),['15,000円','7,000円','4,000円','3,000円','10,000円','8,000円','500円']);
     const cases=await q('.sale662').evaluateAll(ns=>ns.map(a=>a.getAttribute('href')));
     assert.equal(new Set(cases).size,7);assert(cases.every(x=>x.startsWith('/case-')&&x.endsWith('-wakamatsu')));
     // Check the anchor and the subsequent touch separately from screenshot effects on mobile WebKit.
     await place('.rest662 summary');await q('.rest662 summary')[mobile?'tap':'click']();
     assert(await q('.rest662').evaluate(d=>d.open));
     await q('.rest662 summary')[mobile?'tap':'click']();assert(!await q('.rest662').evaluate(d=>d.open));
     row.jumpAndOpen=true;
     await snap('#home-sale','top');
     if(engine==='webkit'&&mobile){
       await p.goto(r.origin+'/',{waitUntil:'load'});
       assert.equal(new URL(p.url()).hash,'');await fit();
     }
     await snap('.ledger662','bill');
     step='breakdown';await press('.rest662 summary');assert(await q('.rest662').evaluate(d=>d.open));
     await snap('.rest662','more');await press('.rest662 summary');assert(!await q('.rest662').evaluate(d=>d.open));
     await press('.checks662 summary');await snap('.checks662','policy');
     if(js&&width===390){
      step='bundle';await press('.begin662');await p.waitForURL('**/contact?type=bundle#mail-form');
      await p.waitForFunction(()=>document.querySelector('#kdc-type')?.value==='複数の家電・まとめて買取');row.prefill=true;
     }
    }else if(key==='west'){
     step='west separate';await snap('.together662','west');await snap('.apart662','single');
     assert.deepEqual(await q('.together662 a strong').allTextContents(),['12,000円','500円']);
     assert.deepEqual(await q('.apart662 a strong').allTextContents(),['500円','4,500円']);
     assert.match(await q('.apart662 a').first().getAttribute('href'),/daikin/);
     assert.match(await q('.together662').innerText(),/取り外し状況が未記録/);
    }else if(key==='ac'){
     step='fees';await snap('.two662','ac');assert.match(await q('.two662').innerText(),/計12,500円/);
     assert.equal(await q('.cost662').getAttribute('href'),'/aircon-removal#price');
     if(width===390){await press('.cost662');await p.waitForURL('**/aircon-removal#price');assert(await q('#price').isVisible());}
    }else{
     step='mix';assert.equal(await q('#mix657 .extra662').getAttribute('href'),'/wakamatsu-seven-appliances');
     await snap('#mix657','mix');
    }
    await fit();
   }catch(e){row.errors.push(step+' '+e.message.slice(0,244));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-home662.png'}).catch(()=>{})}
   row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
  }
 }
}

},
async()=>{
{
 const scenarios=['washMail','washPrep','coldMail','coldPrep','coldHold','drumYear','pairOnly','multiHigh'];
 for(const width of [320,390]){
 for(const key of scenarios){
  const height=width===320?640:844;
  const path=key.startsWith('wash')?'/washing-machine':key.startsWith('cold')?'/refrigerator':key==='drumYear'?'/drum-washing-machine':key==='pairOnly'?'/refrigerator-washing-machine-set':'/aircon-multiple';
  const row={engine,key,width,height,js:true,path,decision662:true,errors:[],failedLocal:[]};
  const ctx=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await ctx.route('**/*',route=>{
   const req=route.request(),uri=new URL(req.url());
   if(/QA662/.test(req.url()))row.errors.push('typed text in URL');
   if(uri.origin!==r.origin||/^\/(api|cdn-cgi)\//.test(uri.pathname))return route.abort();
   if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected method');return route.abort();}
   return route.continue();
  });
  const p=await ctx.newPage(),q=s=>p.locator(s),read=s=>q(s).inputValue(),href=s=>q(s).getAttribute('href');
  p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
  p.on('response',v=>{if(new URL(v.url()).origin===r.origin&&v.status()>=400)row.failedLocal.push([v.status(),new URL(v.url()).pathname])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const go=async loc=>{await loc.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(170)};
  const press=async loc=>{await go(loc);await loc.tap()};
  const choose=async (s,index)=>q(s).selectOption({index});
  const snap=async s=>{
   await p.evaluate(()=>document.activeElement?.blur?.());await go(q(s));await p.waitForTimeout(330);await fit();
   const frame=async()=>{const rect=await q(s).boundingBox();return [Math.round(rect.y),Math.round(rect.y+rect.height)]};
   row.before=await frame();assert(row.before[0]<height-86&&row.before[1]>98);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-decision662.png'});row.after=await frame();
   if(row.after[0]>=height-86||row.after[1]<=98)await go(q(s));
  };
  const enter=async (s,url)=>{
   assert.equal(await href(s),url);
   if(s==='.fixed-line'){
    assert.equal(await q(s).getAttribute('target'),null);
    assert(!((await q(s).getAttribute('rel'))||'').includes('noreferrer'));
   }
   if(s.startsWith('.fixed'))await q(s).tap();else await press(q(s));
   await p.waitForURL(r.origin+url);await p.waitForLoadState('load');await fit();
   if(s==='.fixed-line'){
    const ref=await p.evaluate(()=>document.referrer);
    assert(ref,"No same-site referrer for "+key);assert.equal(new URL(ref).origin,r.origin);assert.equal(new URL(ref).pathname,path);
    row.validReferrer=true;
   }
  };
  const mail='/contact?type=',end='#mail-form',line='.fixed-line',fixed='.fixed-mail';
  const clean=async()=>assert(await p.evaluate(()=>!JSON.stringify([sessionStorage,localStorage,window.dataLayer,location.href]).includes('QA662')));
  const initialLink=()=>q(line).evaluate(a=>[a.href,a.target,a.rel,a.getAttribute('aria-label'),a.textContent]);
  let step='entry';
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
   const rest=await initialLink();
   const restored=async()=>{assert.deepEqual(await initialLink(),rest);row.lineRestored=true;};
   if(key.startsWith('wash')){
    const email=key==='washMail';
    step='wash reset';const initial=[await href(line),await href(fixed)];
    await choose('#way661',2);await choose('#way661',0);
    await restored();
    assert.deepEqual([await href(line),await href(fixed)],initial);
    for(const [s,label] of [['cap','6〜7kg'],['year','2025年製'],['use','国内主要・屋内で正常に動く'],['way','階段あり']])await q('#'+s+'661').selectOption({label});
    step='wash amount';
    assert.match(await q('#answer661').textContent(),/6,000円〜13,000円/);
    row.lines=await q('#answer661 .amount662').evaluate(e=>Math.round(e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight)));
    assert.equal(row.lines,1);
    await snap('#answer661');
    step='wash transfer';
    await enter(email?fixed:line,email?mail+'washing'+end:'/estimate-prep?type=washing#line-memo');
    assert.equal(await read(email?'#kdc-year':'#prep61-year'),'2025年製');
    const data=await read(email?'#kdc-condition':'#prep61-output');
    for(const fact of ['6〜7kg','階段','屋内'])assert(data.includes(fact));
    assert.doesNotMatch(data,/6,000円|5,000円|13,000円|AQW-S7E4/);
    assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:wash:661')));
    if(email){
     await q('#kdc-condition').fill('QA662');await q('#kdc-type').selectOption('冷蔵庫');
     assert.equal(await read('#kdc-condition'),'QA662');assert.equal(await read('#kdc-year'),'');
    }
   }else if(key==='pairOnly'){
    step='18 towns';
    const cities=['北九州市八幡西区','中間市','直方市','北九州市八幡東区','北九州市若松区','北九州市戸畑区','北九州市小倉北区','北九州市小倉南区','北九州市門司区','遠賀郡水巻町','遠賀郡遠賀町','遠賀郡岡垣町','遠賀郡芦屋町','鞍手郡鞍手町','鞍手郡小竹町','宮若市','宗像市','飯塚市'];
    assert.deepEqual(await q('#pt-area option').evaluateAll(aa=>aa.slice(1).map(a=>a.value)),cities);
    await choose('#pt-area',1);assert.equal(await href(line),'#pt-note-wrap');
    await press(q('#pt-clear'));await restored();
    const area=width===320?'遠賀郡岡垣町':'鞍手郡小竹町';await q('#pt-area').selectOption(area);
    for(const [k,i] of [['size',3],['refYear',2],['cooling',1],['type',2],['dry',6],['bolts',2]])await choose('#pt-'+k,i);
    step='single item';
    const one=async()=>{
      for(const sel of ['#pt-total','#pt-note-wrap h2','#pt-mail','#pt-copy'])assert.match(await q(sel).textContent(),/冷蔵庫/);
      assert.match(await read('#pt-note'),/冷蔵庫だけ/);
      assert.equal(await href(fixed),mail+'refrigerator'+end);
    };
    await one();await choose('#pt-bolts',1);await choose('#pt-washYear',1);
    assert.equal(await href(fixed),mail+'bundle'+end);
    assert.match(await q('#pt-copy').innerText(),/2台/);
    await q('#pt-washYear').selectOption({label:'2022年製'});await one();
    step='selected bundle LINE';
    const note=await read('#pt-note');assert.equal(await href(line),'#pt-note-wrap');
    assert.match(await q(line).getAttribute('aria-label'),/冷蔵庫/);
    await go(q('#pt-total'));await q(line).tap();await p.waitForURL(r.origin+path+'#pt-note-wrap');
    await p.waitForTimeout(380);assert.equal(await read('#pt-note'),note);
    const title=await q('#pt-note-wrap h2').boundingBox();
    assert(title.y>=60&&title.y<height-85,'draft heading outside viewport '+title.y);
    assert.match(await href('#pt-note-wrap .pt-line'),/^https:\/\/lin\.ee\//);
    await snap('#pt-note-wrap h2');
    step='fridge destination';await enter(width===320?fixed:'#pt-mail',mail+'refrigerator'+end);
    assert.equal(await read('#kdc-area'),area);assert.equal(await read('#kdc-type'),'冷蔵庫');
    assert.match(await read('#kdc-condition'),/冷蔵庫だけ/);
    assert.match(await q('#mail-form').textContent(),/冷蔵庫1台の相談内容/);
    assert.doesNotMatch(await q('#mail-form').textContent(),/2台の相談内容を反映/);
   }else if(key==='multiHigh'){
    step='one high unit';
    const cards=q('.mq-cards fieldset'),pick=(n,k,index)=>cards.nth(n).locator('[data-key='+k+']').selectOption({index});
    const photo=q('#multi-estimate .photo660'),initial=await photo.textContent();
    for(const [i,n] of [6,3,1,1,1].entries())await cards.nth(0).locator('select').nth(i).selectOption({index:n});
    await pick(1,'setup',4);
    assert.match(await photo.textContent(),/2台目は高所.*撮影や取り外しをせず/);
    assert.match(await q('#mq-result').innerText(),/小計[\s\S]*12,000円/);
    assert.equal(await href(line),'#review657');await snap('#multi-estimate .photo660');
    await q(line).tap();await p.waitForURL(r.origin+path+'#review657');
    assert(await q('.mq-send textarea').isVisible());
    step='all high and restore';
    await pick(0,'setup',4);assert.doesNotMatch(await q('#mq-result').innerText(),/円/);
    assert.match(await photo.textContent(),/高所.*対象外.*言葉で/);
    await pick(0,'setup',1);await pick(1,'setup',2);assert.equal(await photo.textContent(),initial);
   }else{
    const drum=key==='drumYear',prep=key==='coldPrep',hold=key==='coldHold'||prep&&width===320;
    const variant=key==='coldMail'&&width===320;
    const model=drum?'ES-7S1':variant?'JR-SY15AL':'R-V32TV';
    const field=(n,index)=>q('#visit-check select[data-to]').nth(n).selectOption({index});
    await choose('#v-area',2);assert.equal(await href(line),await href('#v-next'));
    await choose('#v-area',0);await restored();
    step='pick model';
    await q('#v-code').fill(model);await press(q('#v-found button').first());
    assert((await q('#v-pick strong').textContent()).includes(model));
    await choose('#v-area',1);await q('#v-year').selectOption(drum?'2024':hold?'2022':'2025');
    await field(0,1);await field(1,1);await field(3,2);
    const voice=()=>q('#spoken661').textContent();
    if(drum||hold){
     step='year on phone';
     assert.match(await voice(),/製造年はラベルで確認/);assert.doesNotMatch(await voice(),/202[24]年製/);
     await press(q('#carry661 summary'));await snap('#spoken661');
     if(drum){
      await q('#v-year').selectOption('2025');assert.match(await voice(),/2025年製/);
      assert.doesNotMatch(await voice(),/製造年はラベルで確認/);
      step='drum LINE worksheet';
      if(width===320)await q('#v-year').selectOption('2024');
      await go(q('#v-next'));await enter(line,await href('#v-next'));await q('.v-received').waitFor();
      assert.equal(await read('#prep61-area'),'北九州市八幡西区');assert.equal(await read('#prep61-model'),model);
      assert.equal(await read('#prep61-year'),width===320?'':'2025年製');
      assert.equal(await q('#r86-drum-carry').evaluate(e=>e.selectedIndex),2);
     }
    }else await snap('#v-next');
    if(!drum){
     if(prep){
      step='fridge LINE worksheet';const target=await href('#v-next');
      assert.match(target,/^\/estimate-prep\?type=refrigerator.*R-V32TV/);await enter(line,target);
      assert.equal(await read('#prep61-model'),model);
      assert.equal(await read('#prep61-area'),'北九州市八幡西区');
      assert.equal(await read('#prep61-year'),hold?'':'2025年製');
      assert.equal(await q('#r86-ref-carry').evaluate(el=>el.selectedIndex),2);
     }else{
      step='fridge mail';
      await enter(hold?'#v-mail662':fixed,mail+'refrigerator'+end);
      await q('#rc-review').waitFor({timeout:15000});
      assert.equal(await read('#kdc-area'),'北九州市八幡西区');assert((await read('#kdc-model')).endsWith(model));
      const note=await read('#kdc-condition');
      for(const fact of [variant?'148L':'315L',variant?'39kg':'61kg','冷蔵・冷凍','階段','受取額'])assert(note.includes(fact),'missing '+fact);
      assert.doesNotMatch(note,/円/);assert.equal(await read('#kdc-year'),hold?'':'2025年製');
      if(hold)assert.match(note,/ラベルで要確認/);
      assert.equal(await read('#kdc-detail'),'');assert.equal(await q('#kdc-inquiry-form input[type=checkbox]:checked').count(),0);
      await q('#kdc-area').fill('QA662');await q('#kdc-model').fill('QA662MODEL');
      assert.equal(await read('#kdc-area'),'QA662');assert.equal(await read('#kdc-year'),'');
      assert.equal(await read('#kdc-condition'),'');assert.equal(await read('#kdc-model'),'QA662MODEL');
      assert(await p.evaluate(()=>!sessionStorage.getItem('kdc-visit-choice-v1')));
     }
    }
   }
   await clean();await fit();
  }catch(e){
   row.errors.push(step+' '+e.message.slice(0,235));
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-decision662.png',timeout:4500}).catch(()=>{});
  }
  row.pass=!row.errors.length&&!row.failedLocal.length;
  out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
 }
 }
}

},
async()=>{
{
 const routes662=[
  [390,'aircon/toshiba/ras-k221m','yahatanishi','北九州市八幡西区','top'],
  [320,'aircon/hitachi/ras-bj2226s','nakama','中間市','bottom'],
  [390,'aircon/daikin/an223aas-w','nogata','直方市','restore'],
  [320,'aircon/corona/csh-b22cr','mizumaki','遠賀郡水巻町','price'],
  [390,'aircon/toshiba/ras-k221m','tobata','北九州市戸畑区','price'],
  [430,'aircon/fujitsu-general/as-c221l','okagaki','遠賀郡岡垣町','high'],
  [390,'refrigerator/toshiba/gr-r41gl','mizumaki','遠賀郡水巻町','mail'],
  [320,'refrigerator/haier/jr-sy15ar','onga','遠賀郡遠賀町','group'],
  [390,'drum-washing-machine/aqua/aqw-d8a-l','ashiya','遠賀郡芦屋町','photo'],
  [430,'television/hisense/100e70s','wakamatsu','北九州市若松区','photo'],
  [390,'washing-machine/aqua/aqw-g5rj','yahatahigashi','北九州市八幡東区','mail'],
  [320,'microwave/haier/jm-17j','kokurakita','北九州市小倉北区','photo'],
  [1280,'blu-ray-recorder/panasonic/dmr-2w101','kokuraminami','北九州市小倉南区','mail'],
  [390,'aircon/mitsubishi/msz-gv2223','moji','北九州市門司区','restore'],
  [320,'aircon/hitachi/ras-bj2226s','kurate','鞍手郡鞍手町','mail'],
  [390,'refrigerator/toshiba/gr-r41gl','kotake','鞍手郡小竹町','photo'],
  [390,'drum-washing-machine/aqua/aqw-d8a-l','miyawaka','宮若市','mail'],
  [390,'microwave/haier/jm-17j','munakata','宗像市','mail'],
  [320,'blu-ray-recorder/panasonic/dmr-2w101','iizuka','飯塚市','photo'],
  [390,'washing-machine/aqua/aqw-g5rj','other','','mail']
 ];
 for(const [width,code,area,full,via] of routes662){
  const height=width===320?640:844,mobile=width<700,path='/model/'+code;
  const row={engine,width,height,path,js:true,model662:true,area,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',deviceScaleFactor:1,reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'});
  await c.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?rt.continue():rt.abort()});
  const p=await c.newPage(),q=s=>p.locator(s),v=s=>q(s).inputValue();
  p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width');
  const center=async el=>{await el.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180)};
  const act=async el=>{await center(el);if(mobile)await el.tap();else await el.press('Enter')};
  const snap=async (el,name)=>{
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await center(el);await fit();
   assert(await el.isVisible());const box=await el.boundingBox();
   assert(box&&box.y<height&&box.y+box.height>0,'target not in view');
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+name+'-model662.png'});
  };
  const slug=code.split('/')[2].toUpperCase(),reg=q('#kdc-region'),access=q('#kdc-access');
  const photo='main a[href^="/estimate-prep?"]:visible';
  let step='open';console.log('SCENE '+JSON.stringify(row));
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);await fit();
   assert.equal(await reg.locator('option').count(),20);assert.equal(await reg.inputValue(),'unknown');
   assert.equal(await q('.visit662').count(),1);assert(await q('.ask662').isHidden());
   if(area==='mizumaki'&&via==='mail')await snap(q('.early-cta'),'fridge-start');
   await act(q('.visit662'));await p.waitForURL('**#kdc-region');
   await reg.selectOption('nogata');await reg.selectOption(area);
   assert.equal(await reg.inputValue(),area);assert(await q('.ask662').isVisible());
   if(full)assert(full.includes((await q('#kdc-region option:checked').textContent()).trim()));
   else assert.match(await q('#where662').innerText(),/一覧にない/);
   const inline=q('.ask662 a').first(),prepare=q('.ask662 a').last();
   if(area==='mizumaki'&&via==='mail')await snap(q('#kdc-region'),'fridge-area');
   if(area==='iizuka')await snap(q('.ask662'),'recorder-area');
   await fit();
   if(code==='aircon/toshiba/ras-k221m'&&area==='tobata'){
    step='price row and visit';
    const jump=q('a.visit-reference662'),answer=q('[data-result]'),amount=q('#reference662-2024');
    for(const [name,x] of [['year','2024'],['state','good'],['parts','yes'],['access','normal']])await q('#kdc-'+name).selectOption(x);
    await reg.selectOption('yahatanishi');
    assert.match(await answer.innerText(),/12,000円/);assert.equal(await jump.count(),0);
    for(const choice of ['mizumaki','tobata']){
     await reg.selectOption(choice);
     assert.match(await answer.innerText(),/出張.*個別/);assert.doesNotMatch(await answer.innerText(),/12,000円/);
     assert.equal(await jump.getAttribute('href'),'#reference662-2024');
     assert.equal(await amount.locator('td').innerText(),'12,000円');
    }
    await snap(answer,'reference');
    await act(jump);await p.waitForURL('**#reference662-2024');
    await p.waitForFunction(()=>{const box=document.getElementById('reference662-2024')?.getBoundingClientRect();return box&&box.top>=0&&box.bottom<=innerHeight});
    await act(q('a.visit-back662'));await p.waitForURL('**#kdc-region');assert.equal(await reg.inputValue(),area);
    await q('#kdc-state').selectOption('bad');assert.equal(await jump.count(),0);assert.equal(await amount.count(),0);
    await q('#kdc-state').selectOption('good');assert.equal(await jump.count(),1);
    await q('#kdc-year').selectOption('unknown');assert.equal(await jump.count(),0);
    await q('#kdc-year').selectOption('2024');row.reference662=true;
   }
   if(code==='refrigerator/toshiba/gr-r41gl'&&area==='mizumaki'){
    step='no applicable table';
    for(const [name,x] of [['year','2024'],['state','good'],['parts','yes'],['access','normal']])await q('#kdc-'+name).selectOption(x);
    assert.equal(await q('a.visit-reference662').count(),0);row.noReference662=true;
   }
   if(['top','bottom','price','restore','high'].includes(via)){
    step='high';const before=await q(photo).evaluateAll(as=>as.map(a=>a.href));assert(before.length>=3);
    await access.selectOption('high');assert.equal(await q(photo).count(),0);
    assert.equal(await q('a.visit-reference662').count(),0);
    assert.equal(await q('.early-cta a.button').getAttribute('href'),'/contact#mail-form');
    assert(await q('.high662').isVisible());assert.match(await q('[data-result]').innerText(),/高所の取り外しは対応不可/);
    assert.doesNotMatch(await q('main').innerText(),/撮影してください|写真査定を準備|写真と銘板でご相談|写真で対応可否を確認|写真をご用意ください/);
    assert.equal(await reg.inputValue(),area);assert(await prepare.isHidden());await fit();
    if(via==='top')await snap(q('.early-cta'),'high-start');
    if(via==='bottom')await snap(q('.ask662'),'high-area');
    step='restore';await access.selectOption('normal');
    assert.deepEqual(await q(photo).evaluateAll(as=>as.map(a=>a.href)),before);assert(await q('.high662').isHidden());
    assert.equal(await reg.inputValue(),area);row.restored=true;
    if(via!=='restore')await access.selectOption('high');
   }
   step=via;
   if(via==='price'){
    await act(q('main a[href^="/aircon?"][href$="#kdc-aircon-price-lookup"]'));
    await p.waitForURL(/\/aircon\?.*#kdc-aircon-price-lookup/);await p.waitForLoadState('load');
    assert.match(await v('#kdc-lookup-setup'),/高所/);assert.equal(await v('#ac-mail-region'),'');
    assert.match(await q('#kdc-lookup-result').innerText(),/高所.*対象外/);
    assert(await q('#kdc-lookup-estimate').isHidden());assert.equal(await q('.ag-contact a[href^="/estimate-prep"]:visible').count(),0);
   }else if(['photo','restore','group'].includes(via)){
    await act(prepare);
    if(via==='group'){await p.waitForURL('**#choose-code');await act(q('#choose-code a.button').nth(1))}
    await p.waitForURL(/\/estimate-prep\?/);await p.waitForLoadState('load');
    assert.equal(await v('#prep61-model'),via==='group'?'JR-SY15AL':slug);assert.equal(await v('#prep61-area'),full);
    assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:next-photo-area')));
    if(area==='kotake'){
     await q('#prep61-area').fill('手動の訂正');await q('#prep61-model').fill('別の家電');
     assert.equal(await v('#prep61-area'),'手動の訂正');
    }else if(area==='ashiya'){
     await q('#prep61-model').fill('別の家電');assert.equal(await v('#prep61-area'),'');
    }
   }else{
    const action=via==='top'?q('.early-cta a.button'):via==='bottom'?q('main section a[href="/contact#mail-form"]').last():inline;
    await act(action);await p.waitForURL(r.origin+'/contact#mail-form');await p.waitForLoadState('load');
    assert.equal(await v('#kdc-area'),full);assert((await v('#kdc-model')).endsWith(' '+slug));
    if(via!=='mail')assert.match(await v('#kdc-condition'),/高所.*対象外/);
    assert.equal(await v('#kdc-person'),'');assert.equal(await v('#kdc-detail'),'');
    assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:one-product:1')));
    if(area==='mizumaki'){
     await q('#kdc-area').fill('手動の訂正');await q('#kdc-model').fill('別の家電');assert.equal(await v('#kdc-area'),'手動の訂正');
    }else if(area==='miyawaka'){
     await q('#kdc-model').fill('別の家電');assert.equal(await v('#kdc-area'),'');
    }
   }
   if(full)assert(!decodeURIComponent(p.url()).includes(full));
   await fit();row.checked=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,290))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);
  console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

},
async()=>{
{
 const trials=[
  ['steps',320,640,true],['steps',390,844,true],['steps',430,932,false],['steps',1280,900,true],
  ['group',320,640,true],['group',390,844,true],['group',1280,900,true],
  ['source',320,640,true],['source',390,844,true],
  ['monitor',320,640,true],['monitor',390,844,true],['plain',390,844,false]
 ];
 for(const [key,width,height,js] of trials){
  const mobile=width<700,path=key==='steps'?'/about#r07-visit-process':key==='plain'?'/results#wakamatsu-seven-washer':'/results';
  const row={engine,key,width,height,js,path,trust662:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'ja-JP',isMobile:mobile,hasTouch:mobile,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(u.origin!==r.origin||/^\/(api|cdn-cgi)\//.test(u.pathname)||!['GET','HEAD'].includes(req.method()))return rt.abort();
   return rt.continue();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(34500);
  p.on('pageerror',ex=>row.errors.push(ex.message.slice(0,135)));
  p.on('response',res=>{const u=new URL(res.url());if(u.origin===r.origin&&res.status()>=400)row.failedLocal.push([u.pathname,res.status()])});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const scroll=async (s,pos='center')=>{await q(s).evaluate((e,block)=>e.scrollIntoView({block,behavior:'instant'}),pos);await p.waitForTimeout(180)};
  const press=async s=>{await scroll(s);await q(s)[mobile?'tap':'click']()};
  const snap=async (s,name,block='center')=>{
   if(![320,390].includes(width))return;
   await scroll(s,block);await fit();
   const rect=await q(s).boundingBox();assert(rect&&rect.y<height-95&&rect.y+rect.height>85,'in view '+name);
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+name+'-trust662.png'});
  };
  const pick=async(id,txt)=>{await q('#case-'+id+'-filter').selectOption(txt)};
  const amount=async n=>{
   assert((await q('#case-result-count').innerText()).startsWith(n+'件'));
   assert.equal(await q('article.case-card:visible').count(),n);
  };
  const table='#case-compare-table-scroll table',mon='#wakamatsu-seven-display',w='#wakamatsu-seven-washer';
  let step='load';
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(240);await fit();
   if(key==='steps'){
    step='arrival';
    assert.equal(await q('.road662 li').count(),4);
    assert.match(await q('.road662').innerText(),/市区町村[\s\S]*室外機[\s\S]*予約内容[\s\S]*合意/);
    assert.equal(await q('.visit660 a').getAttribute('href'),'/contact#talk660');
    assert.equal(await q('.road662 img[data-media-role="illustration"]').count(),4);
    await snap('#r07-visit-process','steps','start');
    await snap('.visit660','appointment');
    step='before agreement';
    await press('.road662 a[href="#payout-check"]');await p.waitForURL('**/about#payout-check');await p.waitForTimeout(350);
    const h=await q('#payout-title').boundingBox();assert(h&&h.y>=0&&h.y<height-115,'payment title');
    assert.match(await q('#payout-check').innerText(),/別途の作業費[\s\S]*受取額[\s\S]*本人確認[\s\S]*お断り/);
    assert.equal(await q('.go662').isVisible(),js);await snap('#payout-check','amount','start');
    if(js){
     step='offer';await press('.go662');await p.waitForURL('**/about#offer659');await p.waitForTimeout(345);
     const g=await q('#gross659').boundingBox();
     assert(g&&g.y>45&&g.y+g.height<height-68,'first entry in view');
     assert.equal(await q('#gross659').inputValue(),'');
    }else assert.match(await q('#payout-check').innerText(),/見積もりを比べるには/);
    row.visit=true;
   }else if(key==='group'){
    step='two separate households';await pick('condition','同一現場のまとめ買取');await amount(9);
    assert.equal(await q('#visits662 a').count(),2);assert.match(await q('#visits662').innerText(),/別のお宅/);
    await pick('area','八幡西区');await amount(2);assert.equal(await q('#visits662 a').getAttribute('href'),'/about#r16-operator-proof');
    assert.equal(await q('[data-visit662="west"]:visible').count(),2);
    await pick('area','若松区');await amount(7);assert.equal(await q('#visits662 a').getAttribute('href'),'/wakamatsu-seven-appliances');
    assert.equal(await q('[data-visit662="seven"]:visible').count(),7);
    await pick('photo','with');await amount(7);await snap('#visits662','seven');
    step='overlapping conditions';await pick('type','エアコン');await amount(1);
    assert(await q('#wakamatsu-seven-aircon').isVisible());
    await pick('type','');
    for(const [name,n] of [['平屋から搬出',2],['平屋での通常取り外しを含む買取',1],['リモコンあり・同一現場のまとめ買取',2]]){
     await pick('condition',name);await amount(n);assert(!(await q('#visits662').isVisible()));
    }
    await pick('condition','同一現場のまとめ買取');await pick('photo','without');await amount(0);
    assert(!(await q('#visits662').isVisible()));await press('#case-empty-reset');assert.match(await q('#case-result-count').innerText(),/^全90件/);
    row.groupCounts=[9,2,7,1,2,1,2,0];
   }else if(key==='source'){
    step='reported year';await q('#case-word-filter').fill('AQW-S7R');await amount(1);
    assert.match(await q(w+' .case-attrs').innerText(),/2025年製（申告）/);
    await press(w+' .case-compare-toggle');await press(w+' .show652');
    assert.match(await q(table).innerText(),/製造年[\s\S]*2025年製（申告）/);
    await snap('#case-compare-panel','source','start');
    step='two separate 500 yen records';await press('#case-compare-clear');await q('#case-word-filter').fill('');
    await pick('area','八幡西区');await pick('type','エアコン');await pick('photo','with');await amount(4);
    const d='#case-yahatanishi-daikin-f22dtes',t='#case-toshiba-ras-e221e1d-yahatanishi',hit='#case-hitachi-ras-wm40k2e8-yahatanishi';
    for(const id of [t,d]){assert.equal(await q(id+' .case-price strong').textContent(),'500円');await press(id+' .case-compare-toggle')}
    assert.match(await q(table).innerText(),/動作と取り外し状況は未記録[\s\S]*故障の申告あり/);
    assert(!(await q('#next652').textContent()).includes('12,500円'));
    await press(hit+' .case-compare-toggle');assert.match(await q('#next652').textContent(),/日立4.0kWと東芝2.2kW[\s\S]*12,500円/);
    await press(hit+' .show652');await snap('#case-compare-panel','compare','start');row.source=true;
   }else if(key==='monitor'){
    step='display';await q('#case-word-filter').fill('DKS-4K50DG6');await amount(1);
    assert.equal(await q(mon+' .mine652').getAttribute('href'),'/contact#mail-form');
    await press(mon+' .case-compare-toggle');await press(mon+' .show652');
    assert.equal(await q('#next652 a').first().getAttribute('href'),'/contact#mail-form');
    await snap('#next652','display');await press('#next652 a');await p.waitForURL('**/contact#mail-form');
    assert.equal(await q('#mail-form option[value="その他の買取品目・相談"]').count(),1);
    row.destination=true;
   }else{
    step='no script';assert.match(await q(w+' .case-attrs').textContent(),/2025年製（申告）/);
    assert.equal(await q(mon+' .mine652').getAttribute('href'),'/contact#mail-form');
    assert.equal(await q('article.case-card').count(),90);
    row.plain=true;
   }
   await fit();
  }catch(ex){
   row.errors.push(step+' '+ex.message.slice(0,212));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-error-trust662.png'}).catch(()=>{});
  }
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

}
 ]);
 added662=out.length-start;assert.equal(start-added663,67);assert.equal(added662,65);for(const [key,n] of [['home662',17],['decision662',16],['trust662',12],['model662',20]])assert.equal(out.slice(start).filter(row=>row[key]).length,n,key);
 console.log('FOCUSED_662 '+added662);
 if(out.slice(start).some(row=>!row.pass))throw Error('R662 focused validation failed');
}
let added661=0;
if(active661){
 const start=out.length;assert.equal(start-added662-added663,67);
 await together661([
async()=>{
{
 const highCases=[
  [320,'hitachi/ras-gt5626d','top','tobata','北九州市戸畑区'],
  [390,'sharp/ay-p22h-w','top','yahatanishi','北九州市八幡西区'],
  [390,'toshiba/ras-h221m','bottom','kokuraminami','北九州市小倉南区'],
  [1280,'sharp/ay-l40de8','bottom','nakama','中間市'],
  [320,'toshiba/ras-k712e3dr','restore','mizumaki','遠賀郡水巻町'],
  [390,'daikin/an63zrp-w','restore','wakamatsu','北九州市若松区'],
  [390,'hitachi/ras-gt5626d','price','tobata','北九州市戸畑区'],
  [320,'toshiba/ras-h221m','price','tobata','北九州市戸畑区']
 ];
 for(const [width,code,via,area,full] of highCases){
  const path='/model/aircon/'+code,slug=code.split('/')[1].toUpperCase(),mobile=width<700,height=width===320?640:844;
  const row={engine,path,width,height,js:true,high661:true,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',t=>{const x=t.request(),u=new URL(x.url());return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(x.method())?t.continue():t.abort()});
  const p=await c.newPage();p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,170)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname])});
  const q=s=>p.locator(s),v=s=>q(s).inputValue();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const center=async a=>{await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(230)};
  const act=async a=>{await center(a);if(mobile)await a.tap();else await a.press('Enter')};
  const shot=async a=>{
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await center(a);await fit();
   assert(await a.isVisible());
   await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+slug.toLowerCase()+'-'+via+'-high661.png'});
  };
  const photos='main a[href^="/estimate-prep"]';
  let step='open';console.log('SCENE '+JSON.stringify(row));
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);
   const access=q('select[name="access"]'),reg=q('#kdc-region'),top=q('.early-cta a.button');
   const before=await q(photos).evaluateAll(as=>as.map(a=>a.href));
   assert.equal(before.length,slug==='RAS-H221M'?4:3);
   assert.equal(await q(photos+':visible').count(),before.length);
   await reg.selectOption(area);await access.selectOption('high');
   step='blocked';
   assert.match(await q('[data-kdc-check] [data-result]').innerText(),/高所.*対応不可/);
   assert.equal(await q(photos+':visible').count(),0);
   assert.equal(await top.getAttribute('href'),'/contact#mail-form');
   assert.match(await top.innerText(),/写真なし.*メール/);
   assert.match(await q('.early-cta .safety661').innerText(),/高所.*対象外/);
   assert.doesNotMatch(await q('main').innerText(),/撮影してください|写真査定を準備|写真と銘板でご相談|写真で対応可否を確認/);
   assert.equal(await reg.inputValue(),area);assert(await q('.own660 a[href="/contact#mail-form"]').isVisible());
   assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:next-photo-area')));await fit();
   row.blocked=true;
   step='restore';await access.selectOption('normal');
   assert.deepEqual(await q(photos+':visible').evaluateAll(as=>as.map(a=>a.href)),before);
   assert(await q('.early-cta .safety661').isHidden());assert.equal(await reg.inputValue(),area);
   row.restored=true;
   if(via==='restore'){
    await act(top);await p.waitForURL(/\/estimate-prep\?/);await p.waitForLoadState('load');
    assert.equal(await v('#prep61-area'),full);assert.equal(await v('#prep61-model'),slug);
    assert.equal(await v('#prep61-type'),'aircon');
   }else{
    await access.selectOption('high');assert.equal(await q(photos+':visible').count(),0);
    step=via;
    if(via==='price'){
     const next=q('.price a[href$="#kdc-aircon-price-lookup"]');
     await act(next);await p.waitForURL(/\/aircon\?.*#kdc-aircon-price-lookup/);await p.waitForLoadState('load');
     await q('#unit-note strong').waitFor({state:'visible'});
     assert.equal(await v('#unit-key'),slug);assert.equal(await v('#ac-mail-region'),'');
     assert.match(await v('#kdc-lookup-setup'),/高所/);
     assert.match(await q('#kdc-lookup-result').innerText(),/高所.*対象外/);
     assert.match(await v('#ag-memo textarea'),/高所.*対象外/);
     assert(await q('#kdc-lookup-estimate').isHidden());assert(await q('[data-ag-estimate]').isHidden());
     assert.equal(await q('.ag-contact a[href^="/estimate-prep"]:visible').count(),0);
     assert.doesNotMatch(await q('.ag-contact').innerText(),/写真査定/);
     assert.match(await q('#ac-photo-check-heading').innerText(),/高所.*対象外/);
     assert.match(await q('.r22-faq-next strong').textContent(),/高所.*対象外/);
     assert.doesNotMatch(await q('.r22-faq-next p').textContent(),/写真で確認/);
     assert.match(await q('.r20-removal-no .r20-card-foot').textContent(),/近づかない/);
     assert.equal(await q('.sheet660 a[href^="/estimate-prep"]').count(),0);
     assert(await q('#ac-photo-checklist > details').isHidden());
     assert.doesNotMatch(await q('.r20-removal-actions').innerText(),/写真を送る/);
     await shot(q('#kdc-lookup-result'));
     await q('#kdc-lookup-setup').selectOption('取り外し済み');
     assert(await q('#kdc-lookup-estimate').isVisible());assert(!(await q('[data-ag-estimate]').evaluate(a=>a.hidden)));
     assert.equal(new URL(await q('#kdc-lookup-estimate').getAttribute('href'),r.origin).searchParams.get('model'),slug);
     assert.doesNotMatch(await v('#ag-memo textarea'),/高所/);
     assert.match(await q('#ac-photo-check-heading').innerText(),/写真/);
     assert.equal(await q('.sheet660 a[href^="/estimate-prep"]').count(),1);
     assert.match(await q('.r22-faq-next strong').textContent(),/設置写真/);
     assert(!(await q('#ac-photo-checklist > details').evaluate(el=>el.hidden)));
    }else{
     const target=via==='top'?top:q('main section a.button[href="/contact#mail-form"]').last();
     assert((await target.boundingBox()).height>=44);
     await shot(via==='top'?q('.early-cta'):target);
     await act(target);await p.waitForURL(r.origin+'/contact#mail-form');await p.waitForLoadState('load');
     assert((await v('#kdc-model')).endsWith(' '+slug));assert.equal(await v('#kdc-area'),full);
     assert.match(await v('#kdc-condition'),/高所.*対象外/);
     assert.equal(await v('#kdc-person'),'');assert.equal(await v('#kdc-detail'),'');
    }
   }
   assert(!decodeURIComponent(p.url()).includes(full));await fit();row.matched=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,250))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);
  console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

},
async()=>{
{
 const pages661={fridge:'refrigerator',drum:'drum-washing-machine',wash:'washing-machine',pair:'refrigerator-washing-machine-set'};
 for(const [width,height,js] of [[320,640,true],[390,844,true],[390,844,false]]){
  const ctx=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',reducedMotion:'reduce',javaScriptEnabled:js,serviceWorkers:'block'});
  await ctx.route('**/*',route=>{const req=route.request(),url=new URL(req.url());return req.method()==='GET'&&url.origin===r.origin&&!/^\/(api|cdn-cgi)\//.test(url.pathname)?route.continue():route.abort()});
  for(const key of js?['fridge','drum','wash','pair']:['wash','pair']){
   const path='/'+pages661[key],row={engine,width,height,js,path,key,carry661:true,errors:[],failedLocal:[]};
   const p=await ctx.newPage();p.setDefaultTimeout(6800);p.setDefaultNavigationTimeout(35000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,140)));
   p.on('response',res=>{if(new URL(res.url()).origin===r.origin&&res.status()>=400)row.failedLocal.push([res.status(),new URL(res.url()).pathname])});
   const q=s=>p.locator(s),sel=(s,index)=>q(s).selectOption({index});
   const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
   const go=async loc=>{await loc.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(160)};
   const press=async loc=>{await go(loc);await loc.tap();await p.waitForTimeout(110)};
   const card=q('#carry661'),summary=card.locator('summary'),voice=()=>q('#spoken661').textContent();
   let step='open';
   try{
    const resp=await p.goto(r.origin+path);assert.equal(resp.status(),200);
    await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
    if(!js){
     assert(!await card.isVisible());
     if(key==='wash'){assert(!await q('#wash661').isVisible());assert(await q('.proof661 a').isVisible());assert.equal(await q('#appliance-estimate table.ap26-table').count(),4)}
     else assert.equal(await q('#pt-fallback a:visible').count(),3);
    }else{
     step='options';
     assert(await summary.isVisible());assert((await summary.boundingBox()).height>=44);
     if(key==='fridge'||key==='drum'){
      const pick=(n,index)=>q('#visit-check select[data-to]').nth(n).selectOption({index});
      const search=async model=>{await q('#v-code').fill(model);await press(q('#v-found button').first());assert((await q('#v-pick strong').textContent()).includes(model))};
      assert.match(await voice(),/型番は未確認/);
      await press(q('.skip661'));await p.waitForURL('**#carry-fields661',{timeout:4000});
      assert(await q('#carry-fields661').isVisible());
      if(key==='fridge'){
       step='switch fridge';
       await search('NR-C37WS2');await sel('#v-area',1);await pick(3,5);
       assert.match(await voice(),/80kg[\s\S]*メゾネット/);
       await press(q('#v-same-home'));assert.doesNotMatch(await voice(),/NR-C37WS2|80kg/);
       await search('SJ-FA46R');await pick(2,1);assert.match(await voice(),/重さが違う/);
       await pick(2,0);await pick(3,2);assert.match(await voice(),/八幡西区[\s\S]*SJ-FA46R[\s\S]*90kg[\s\S]*階段/);
       assert.match(await q('#v-result').innerText(),/80kg超/);
       assert.match(await q('#v-next').getAttribute('href'),/SJ-FA46R/);
      }else{
       step='drum bolts';
       await search('ES-S7J');await sel('#v-area',2);await pick(1,2);await pick(3,2);
       assert.match(await voice(),/中間市[\s\S]*ES-S7J[\s\S]*73kg[\s\S]*固定ボルトがありません/);
       await pick(1,1);assert.doesNotMatch(await voice(),/ボルトがありません/);
       await pick(1,2);assert.match(await q('#v-result').innerText(),/ボルトなし/);
       assert.match(await q('#v-mail').getAttribute('href'),/^\/contact\?type=drum#mail-form/);
      }
     }else if(key==='wash'){
      step='table';
      await sel('#cap661',2);await q('#year661').selectOption({label:'2025年製'});await sel('#use661',1);
      const answer=()=>q('#answer661').textContent();
      assert.match(await answer(),/6,000円〜13,000円/);
      assert.match(await q('.proof661 a').textContent(),/AQW-S7E4\(W\)[\s\S]*5,000円/);
      for(const v of [0,2,3,4,5]){await sel('#use661',v);assert.doesNotMatch(await answer(),/円/)}
      await sel('#use661',2);await sel('#way661',2);assert.match(await voice(),/脱水[\s\S]*階段/);
      if(width===390)await sel('#use661',1);
     }else{
      step='pair';
      const set=(k,i)=>sel('#pt-'+k,i);
      await set('type',2);await set('bolts',2);await set('dry',6);await set('weight',3);
      assert.match(await voice(),/冷蔵庫だけなら/);
      step='overseas age';
      await set('bolts',1);
      const yr=await q('#pt-washYear').evaluate(el=>parseInt(el.options[1].textContent,10));
      const ageCheck=async(yr,blocked)=>{
       await q('#pt-washYear').selectOption({label:yr+'年製'});
       const tips=await q('#pt-tips').textContent(),text=await voice();
       assert.equal(tips.includes('製造3年を超える'),blocked);
       assert.equal(text.includes('冷蔵庫だけなら'),blocked);
       const shared=await q('#pt-note').inputValue();
       assert.match(shared,blocked?/冷蔵庫だけ/:/例外査定/);
       assert.doesNotMatch(shared,/同じ日に引き取れるか/);
       assert.doesNotMatch(text,/２台とも|１台ずつ/);
       if(!blocked)assert.match(text,/例外査定/);
      };
      await ageCheck(2022,true);await ageCheck(yr-3,false);await ageCheck(yr-4,true);
      await set('washYear',0);assert.match(await voice(),/製造年は未確認[\s\S]*例外査定/);
      await set('dry',1);assert.match(await voice(),/２台とも/);
      step='switch back';assert.match(await q('#pt-note').inputValue(),/同じ日に引き取れるか/);
      await set('type',1);assert.doesNotMatch(await voice(),/ボルト|ドラム式|80kg/);
      await press(q('#pt-clear'));assert.doesNotMatch(await voice(),/縦型|ドラム式/);
      await set('size',4);await q('#pt-refYear').selectOption({label:'2024年製'});await set('cooling',1);
      await set('type',2);await set('bolts',2);await set('route',3);await set('weight',2);await set('area',2);
      for(const fact of ['中間市','冷蔵庫が80kg超','ボルトがありません'])assert((await voice()).includes(fact),'missing '+fact);
      assert.match(await q('#pt-note').inputValue(),/ドラム式[\s\S]*ボルト なし/);assert.doesNotMatch(await q('#pt-total').textContent(),/円/);
     }
     step='conversation';
     const memo=await voice();
     await press(summary);assert(await q('#spoken661').isVisible());assert.equal(await voice(),memo);
     if(key==='drum')assert.equal(new URL(p.url()).hash,'','obsolete input target');
     assert.match(memo,/受け取れますか[\s\S]*当日までに何を準備/);assert.doesNotMatch(memo,/支払いはいつ|どなたが担当/);await fit();
     assert.equal(await q('#carry661 a').getAttribute('href'),'/about#payout-check');
     const shown=key==='wash'&&width===390;
     if(shown)await press(summary);
     const focus=shown?q('.proof661'):card;
     await go(focus);
     const im=focus.locator('img').first();await im.evaluate(el=>Promise.race([el.decode(),new Promise((_,rej)=>setTimeout(()=>rej(Error('decode timeout')),4000))]));await go(focus);
     const frame=async()=>{const t=await focus.boundingBox();return [Math.round(t.y),Math.round(t.y+t.height)]};
     const file=dir+'/'+engine+'-'+width+'-'+key+'-carry661.png';
     const ready=([top,bottom])=>top<height-90&&bottom>100;
     await p.waitForTimeout(500);await go(focus);row.frame=[await frame()];
     assert(ready(row.frame[0]));await p.waitForTimeout(490);assert(ready(await frame()),'reading without screenshot');
     await p.screenshot({path:file});row.frame.push(await frame());
     if(!ready(row.frame[1])){
      row.beforeRecapture=row.frame;
      fs.renameSync(file,file.replace('.png','-moved.png'));
      await p.waitForTimeout(370);await go(focus);await p.waitForTimeout(600);row.frame=[await frame()];
      await p.screenshot({path:file});row.frame.push(await frame());
     }
     assert(row.frame.every(ready),'frame '+row.frame);
     if(key==='drum'){
      assert(!row.beforeRecapture,'drum failed first capture '+row.beforeRecapture);
      assert(row.frame[0].every((y,i)=>Math.abs(row.frame[1][i]-y)<6),'drum moved '+row.frame);
     }
     row.current=true;
     if(key==='pair'){
      step='pair common note';
      await q('#pt-dry').selectOption({index:6});assert.match(await voice(),/冷蔵庫だけなら/);
      const memo=await q('#pt-note').inputValue();
      assert.match(memo,/冷蔵庫だけ/);assert.doesNotMatch(memo,/同じ日に引き取れるか/);
      await press(q('#pt-mail'));await p.waitForURL(r.origin+(active662?'/contact?type=refrigerator#mail-form':'/contact?type=bundle#mail-form'));await p.waitForLoadState('load');if(active662)assert.equal(await q('#kdc-type').inputValue(),'冷蔵庫');
      const kept=await q('#kdc-condition').inputValue();
      assert.match(kept,/冷蔵庫だけ/);assert.doesNotMatch(kept,/同じ日に引き取れるか/);
      assert.equal(await q('#kdc-area').inputValue(),'中間市');row.commonNote=true;
     }
    }
   }catch(e){row.errors.push(step+' '+e.message.slice(0,210));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+(js?'':'-off')+'-error-carry661.png'}).catch(()=>{})}
   row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await p.close();
  }
  await ctx.close();
 }
}

},
async()=>{
{
 const items=[
 [320,640,true,'quote'],[390,844,true,'quote'],[430,932,true,'quote'],[1280,920,true,'quote'],[320,640,false,'quote'],
 [320,640,true,'talk'],[390,844,true,'talk'],[390,844,false,'talk'],[390,844,true,'faq'],[320,640,false,'faq'],
 [320,640,true,'broken-aircon'],[390,844,true,'aircon-removal'],[390,844,true,'yahatanishi-kaden'],[320,640,true,'estimate-prep']
 ];
 for(const [width,height,js,key] of items){
 const mobile=width<700,path=({quote:'/about#payout-check',talk:'/contact#talk660',faq:'/faq#r16-faq-10'})[key]||'/'+key;
 const row={engine,key,width,height,js,path,visit661:true,errors:[],failedLocal:[]};
 const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'ja-JP',reducedMotion:'reduce',javaScriptEnabled:js,serviceWorkers:'block'});
 await c.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&!/^\/(api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?rt.continue():rt.abort()});
 const p=await c.newPage(),q=s=>p.locator(s);
 p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(34000);
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,145)));
 p.on('response',s=>{let u=new URL(s.url());if(u.origin===r.origin&&s.status()>=400)row.failedLocal.push([s.status(),u.pathname])});
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
 const show=async(s,pos='center')=>{await q(s).evaluate((el,block)=>el.scrollIntoView({block,behavior:'instant'}),pos);await p.waitForTimeout(145)};
 const press=async s=>{await show(s);await q(s)[mobile?'tap':'click']()};
 const snap=async (tag,s,block='center')=>{
  if(!js||![320,390].includes(width))return;
  await p.evaluate(()=>document.activeElement?.blur?.());await p.waitForTimeout(245);
  await show(s,block);await fit();
  const box=async()=>{const f=await q(s).boundingBox();return [Math.round(f.y),Math.round(f.y+f.height)]};
  const rect=await box();
  await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'-visit661.png'});
  row[tag]=[rect,await box()];assert(rect[0]<height-86&&rect[1]>96,'in view '+tag);
 };
 let step='load';
 try{
 const resp=await p.goto(r.origin+path);assert.equal(resp.status(),200);
 if(!production)assert.match(resp.headers()['x-robots-tag']||'',/noindex/i);
 await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(250);await fit();
 if(key==='quote'){
   assert.match(await q('#payout-check').innerText(),/受取額[\s\S]*本人確認[\s\S]*お断り/);
   assert.equal(await q('#offer659').isVisible(),js);
   if(!js)assert.match(await q('#payout-check').innerText(),/見積もりを比べるには[\s\S]*別途費用/);
   if(js){
    step='first';await snap('visit','.visit660');
    const field=async(s,val)=>{await q(s).fill(val);await q(s).blur()};
    const same=async()=>{await q('#items661').check();await q('#scope661').check()};
    const test=async re=>assert.match(await q('#diff661').innerText(),re);
    await field('#gross659','２２，０００');await q('#offer659 [value="separate"]').check();await field('#fees659','3,500');
    await press('#compare661 summary');await field('#gross661','１９，５００');await test(/もう1件の見積もりを確認/);
    await q('#mode661').selectOption('b-net');await test(/条件がそろうと/);
    await q('#items661').check();await test(/条件がそろうと/);
    await press('#scope661');await test(/もう1件の方が1,000円多く/);
    assert.equal(await q('#first661').innerText(),'18,500円');
    assert.equal(await q('#second661').innerText(),'19,500円');
    await snap('diff','#balance661');await fit();
    step='second';await q('#mode661').selectOption('b-separate');
    assert(!await q('#scope661').isChecked());await test(/もう1件の見積もりを確認/);
    await field('#fees661','1000');await same();await test(/同じです/);
    await field('#fees661','１，５００');await same();await test(/最初の方が500円多く/);
    await field('#fees661','19500');await same();await test(/最初の方が18,500円多く/);
    await field('#fees661','19501');await test(/もう1件の見積もりを確認/);assert.match(await q('#note661').innerText(),/超えて/);
    await q('#mode661').selectOption('b-none');assert.equal(await q('#fees661').inputValue(),'');
    for(const s of ['-12','0,01','1e3','1.5','9999999999']){await field('#gross661',s);await test(/もう1件の見積もりを確認/);assert.equal(await q('#gross661').getAttribute('aria-invalid'),'true')}
    await field('#gross661','4500');await same();await test(/最初の方が14,000円多く/);
    await field('#gross659','２３，０００');await test(/条件がそろうと/);await q('#offer659 [value="unknown"]').check();await test(/最初の見積もりを確認/);
    step='privacy';assert(!p.url().includes('4500'));assert(!(await p.evaluate(()=>JSON.stringify([sessionStorage,localStorage]).includes('4500'))));
    await press('#reset661');for(const s of ['#gross659','#fees659','#gross661','#fees661'])assert.equal(await q(s).inputValue(),'');
    assert.equal(await q('#mode661').inputValue(),'b-unknown');await field('#gross661','56789');
    await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));assert.equal(await q('#gross661').inputValue(),'');
    assert(!await q('#compare661').evaluate(el=>el.open));row.math661=true;
   }
 }else if(key==='talk'){
    step='phone sample';assert.match(await q('#talk660 .eyebrow660').innerText(),/電話での相談例/);
    if(js){await press('[aria-controls="talk660-1"]');assert.match(await q('#talk660-1').innerText(),/電気/)}
    await snap('talk','#talk660','start');await press('.write661');await p.waitForURL('**/contact#mail-form');
    await p.waitForTimeout(400);assert(await q('#mail-form form').isVisible());await fit();row.jump=true;
 }else if(key==='faq'){
    step='terms';for(const id of ['r16-faq-10','r16-faq-11','r07-faq-3']){
     if(!await q('#'+id).evaluate(el=>el.open))await press('#'+id+' summary');
     {
      const answer=await q('#'+id+' p').innerText();
      if(id==='r16-faq-10'){
       assert.match(answer,/その場で現金/);assert.match(answer,/受取額/);
      }else{
       assert.match(answer,/運転免許証[\s\S]*マイナンバーカード（表面）[\s\S]*本人確認/);assert.match(answer,/送らない/);
       if(id==='r16-faq-11'){
        assert.match(answer,/個人番号は必要ありません/);
       }
      }
      assert.doesNotMatch(answer,/成約前にご確認|支払いの方法と時期をご確認|キャンセル料/);
     }
     if(id.endsWith('10'))await snap('faq','#'+id);
    }
 }else{
    step='guide';assert.match(await q('main .ask661').innerText(),/売却を見送れます/);
    await snap(key,'main .ask661');await press('main .ask661 a');await p.waitForURL('**/about#payout-check');
    await q('#gross659').waitFor();await fit();row.jump=true;
 }
 }catch(e){row.errors.push(step+' '+e.message.slice(0,216));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-'+js+'-error-visit661.png'}).catch(()=>{})}
 row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}
},
async()=>{
// Pin only the calendar in these test contexts. Browser navigation entries and timers must stay native.
const calendarFixture=async (p,iso)=>{
 const time=Date.parse(iso);
 const useDate=value=>{
  const Real=globalThis.Date;
  class Pinned extends Real{
   constructor(...args){super(...(args.length?args:[value]))}
   static now(){return value}
  }
  globalThis.Date=Pinned;
 };
 await p.addInitScript(useDate,time);
};
const measureDate=async p=>p.evaluate(()=>[Date.now(),performance.getEntriesByType('navigation')[0]?.type]);
{
 // Freeze the browser date only. Leave formatters, navigation, input events and application logic intact.
 for(const [when,width,access] of [['2026-12-31T23:59:59+09:00',390,''],['2027-01-01T00:00:00+09:00',320,''],['2027-01-01T00:00:00+09:00',390,'high']]){
  const height=width===320?640:844,path='/model/aircon/hitachi/ras-gt5626d',yr=when.slice(0,4);
  const row={engine,path,width,height,js:true,calendar661:true,when,access,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',t=>{const x=t.request(),u=new URL(x.url());return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(x.method())?t.continue():t.abort()});
  const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,140)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname])});
  const q=s=>p.locator(s),v=s=>q(s).inputValue();
  try{
   await calendarFixture(p,when);
   assert.equal((await p.goto(r.origin+path)).status(),200);
   row.fromDate=await measureDate(p);assert.deepEqual(row.fromDate,[Date.parse(when),'navigate']);
   const year=q('[data-kdc-check] select[name=year]');
   assert.equal(await year.locator('option[value="2028"]').count(),0);
   assert.equal(await year.locator('option[value="2027"]').count(),yr==='2027'?1:0);
   await q('#visit660 #kdc-region').selectOption('tobata');await year.selectOption(yr);
   if(access)await q('[data-kdc-check] select[name=access]').selectOption(access);
   const next=q('.price a[href$="#kdc-aircon-price-lookup"]');
   await next.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(200);await next.tap();
   await p.waitForURL(/\/aircon\?.*#kdc-aircon-price-lookup/);await p.waitForLoadState('load');
   await q('#unit-note strong').waitFor({state:'visible'});
   assert.equal(await v('#unit-key'),'RAS-GT5626D');
   row.toDate=await measureDate(p);assert.deepEqual(row.toDate,[Date.parse(when),'navigate']);
   row.kept=await v('#kdc-lookup-year');assert.equal(row.kept,yr+'年製');
   assert.equal(await v('#ac-mail-region'),access?'':'tobata');
   row.result=await q('#kdc-lookup-result').innerText();
   assert((await v('#ag-memo textarea')).includes(yr+'年製'));
   if(yr==='2027'){
    assert.match(await q('#kdc-lookup-year option:checked').textContent(),/個別査定/);
    assert.doesNotMatch(row.result,/[0-9]円/);
    assert.match(row.result,access?/高所.*対象外/:/計算できません/);
    if(access)assert(await q('#kdc-lookup-estimate').isHidden());
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }catch(e){row.errors.push(e.message.slice(0,210))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}
{
 // Independent check after the 320px screenshot moved in early WebKit tests.
 const path='/about#payout-check',width=320,height=640;
 const row={engine,path,width,height,js:true,read661:true,positions:{},errors:[],failedLocal:[]};
 const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
 await c.route('**/*',t=>{let x=t.request(),u=new URL(x.url());return u.origin===r.origin&&x.method()==='GET'&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?t.continue():t.abort()});
 const p=await c.newPage(),q=s=>p.locator(s);p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(34000);
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,180)));
 p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([u.pathname,x.status()])});
 const open=async name=>{const resp=await p.goto(r.origin+name);assert.equal(resp.status(),200);await p.evaluate(()=>document.fonts.ready.then(()=>true))};
   const center=async s=>{await q(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(240)};
   const tap=async s=>{await center(s);await q(s).tap()};
   const measure=async (s,key)=>{
    await center(s);const arr=row.positions[key]=[];
    for(const ms of [0,420,1050]){
     await p.waitForTimeout(ms);let rect=await q(s).boundingBox();
     arr.push([Math.round(rect.y),Math.round(rect.y+rect.height)]);
     assert(rect.y+rect.height/2>80&&rect.y+rect.height/2<height-86,key+' center');
    }
    assert(Math.abs(arr[0][0]-arr[2][0])<5,key+' changed during reading');
   };
   try{
    await open('/about#payout-check');await measure('.visit660','visit');
    await q('#gross659').fill('22000');await tap('#offer659 [value="separate"]');await q('#fees659').fill('3500');
    await tap('#compare661 summary');await q('#gross661').fill('19500');await q('#mode661').selectOption('b-net');
    await tap('#items661');await tap('#scope661');assert.match(await q('#diff661').innerText(),/1,000円多く/);
    await measure('#balance661','difference');
    await open('/model/aircon/toshiba/ras-h221m');await q('select[name="access"]').selectOption('high');
    await tap('.price a[href$="#kdc-aircon-price-lookup"]');
    await p.waitForURL(/\/aircon\?.*#kdc-aircon-price-lookup/);await p.waitForLoadState('load');
    await q('#unit-note strong').waitFor({state:'visible'});assert.match(await q('#kdc-lookup-result').innerText(),/高所.*対象外/);
    await measure('#kdc-lookup-result','high');
   }catch(e){row.errors.push(e.message.slice(0,190))}
   if(Object.keys(row.positions).length!==3)row.errors.push('incomplete measurements');
   row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
}
{
 const path='/aircon',width=390,height=844,row={engine,path,width,height,js:true,mailYear661:true,errors:[],failedLocal:[]};
 const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 await c.route('**/*',t=>{let x=t.request(),u=new URL(x.url());return u.origin===r.origin&&x.method()==='GET'&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?t.continue():t.abort()});
 const p=await c.newPage(),q=s=>p.locator(s);p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(34000);
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,180)));
 p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([u.pathname,x.status()])});
 try{
  const before='2026-12-31T23:59:50+09:00',after='2027-01-01T00:00:10+09:00';
  await p.addInitScript(({previous,current})=>{
   const Real=globalThis.Date;
   let time=location.pathname==='/aircon'?previous:current;
   window.addEventListener('qa-next-date',()=>{time=current});
   globalThis.Date=class Pinned extends Real{
    constructor(...args){super(...(args.length?args:[time]))}
    static now(){return time}
   };
  },{previous:Date.parse(before),current:Date.parse(after)});
  assert.equal((await p.goto(r.origin+path)).status(),200);
  const year=q('#kdc-lookup-year');
  assert.equal(await year.locator('option[value="2027年製"]').count(),0);
  assert.deepEqual(await measureDate(p),[Date.parse(before),'navigate']);
  await p.evaluate(()=>window.dispatchEvent(new Event('qa-next-date')));
  assert.deepEqual(await measureDate(p),[Date.parse(after),'navigate']);
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await q('#kdc-lookup-brand').selectOption({index:6});await year.selectOption('2027年製');await q('#kdc-lookup-cap').selectOption({index:3});await q('#ac-mail-region').selectOption({index:2});
  assert.match(await q('#kdc-lookup-result').innerText(),/計算できません/);
  const mail=q('#ac-mail-go');await mail.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(240);await mail.tap();
  await p.waitForURL(r.origin+'/contact?type=aircon#mail-form');await p.waitForLoadState('load');
  await q('#kdc-year').waitFor({state:'attached'});
  row.date=await measureDate(p);assert.deepEqual(row.date,[Date.parse(after),'navigate']);
  row.year=await q('#kdc-year').inputValue();assert.equal(row.year,'2027年製');
  assert.equal(await q('#kdc-area').inputValue(),'中間市');
  assert.match(await q('#kdc-condition').inputValue(),/日立[\s\S]*2\.8kW/);
  assert.equal(await q('#kdc-count').inputValue(),'1台');
 }catch(e){row.errors.push(e.message.slice(0,180))}
 row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
}

{
 for(const [when,width,input,expected] of [
  ['2026-12-31T23:59:59+09:00',390,'2027',''],
  ['2027-01-01T00:00:00+09:00',320,'2027','2027年製'],
  ['2027-01-01T00:00:00+09:00',390,'2028年製','']]){
  const height=width===320?640:844,path='/estimate-prep?type=tv#line-memo';
  const row={engine,path,width,height,js:true,photoYear661:true,when,input,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',t=>{let x=t.request(),u=new URL(x.url());return u.origin===r.origin&&x.method()==='GET'&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?t.continue():t.abort()});
  const p=await c.newPage(),q=s=>p.locator(s);p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(34000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,140)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname])});
  let step='prep';
  try{
   await calendarFixture(p,when);assert.equal((await p.goto(r.origin+path)).status(),200);
   assert.deepEqual(await measureDate(p),[Date.parse(when),'navigate']);
   await q('#prep61-type').selectOption('tv');
   await q('#prep61-year').fill(input);
   await q('#prep61-memo').fill('QA_ONLY');
   const go=q('#fr22-to-contact');await go.evaluate(a=>a.scrollIntoView({behavior:'instant',block:'center'}));await p.waitForTimeout(280);
   await go.tap();step='arrival';
   await p.waitForURL(/\/contact\?type=tv[^#]*#mail-form/);await p.waitForLoadState('load');
   assert.deepEqual(await measureDate(p),[Date.parse(when),'navigate']);
   step='fields';
   const u=new URL(p.url());assert.equal(u.searchParams.get('year')||'',expected);
   assert.deepEqual([...u.searchParams.keys()].sort(),expected?['type','year']:['type']);
   row.year=await q('#kdc-year').inputValue();assert.equal(row.year,expected);
   assert.equal(await q('#kdc-type').inputValue(),'テレビ・レコーダー');
   assert.equal(await q('#kdc-detail').inputValue(),'');
   await q('#kdc-type').selectOption({label:'冷蔵庫'});
   assert.equal(await q('#kdc-year').inputValue(),'');
  }catch(e){row.errors.push(step+' '+e.message.slice(0,200))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

{
 // Fresh same-tab visits only. No submit, external requests, real contact data or copied quotes.
 for(const [width,via] of [[320,'mail'],[320,'prep'],[390,'mail'],[390,'prep']]){
  const height=width===320?640:844,mail=via==='mail',correct=width===390;
  const path='/washing-machine',target=mail?'/contact?type=washing#mail-form':'/estimate-prep?type=washing#line-memo';
  const row={engine,path,width,height,js:true,washPass661:true,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',t=>{
   const req=t.request(),url=new URL(req.url());
   if(url.origin!==r.origin||/^\/(?:api|cdn-cgi)(?:\/|$)/.test(url.pathname)||!['GET','HEAD'].includes(req.method()))return t.abort();
   return t.continue();
  });
  const p=await c.newPage(),q=s=>p.locator(s),value=s=>q(s).inputValue();
  p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([u.pathname,x.status()])});
  const year=mail?'#kdc-year':'#prep61-year',memo=mail?'#kdc-condition':'#prep61-memo';
  const item=mail?'#kdc-type':'#prep61-type',type=mail?'洗濯機・ドラム式洗濯機':'washing';
  const emptyTransfer=()=>p.evaluate(()=>sessionStorage.getItem('kdc:wash:661')===null&&localStorage.getItem('kdc:wash:661')===null);
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  let step='source';
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);
   await q('#wash661').waitFor({state:'visible'});
   const use=correct?'国内主要・屋内で正常に動く':'脱水・給排水に不具合あり',cap='6〜7kg',way='階段あり',date='2025年製';
   for(const [id,label] of [['cap661',cap],['year661',date],['use661',use],['way661',way]])await q('#'+id).selectOption({label});
   const offer=await q('#answer661').innerText();
   if(correct)assert.match(offer,/6,000円[〜～]13,000円/);
   else assert.doesNotMatch(offer,/円/);
   await fit();assert.equal(p.url(),r.origin+path);assert(await emptyTransfer(),'stored before explicit tap');
   step='tap';
   const next=q('#wash661 a[data-wash-pass="'+via+'"]');
   assert.equal(await next.getAttribute('href'),target);
   if(mail){
     const group=q('#wash661 .take661');
     await group.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await p.waitForTimeout(480);
     const pos=await group.boundingBox();
     assert(pos.y>70&&pos.y+pos.height<height-70);
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-wash-pass661.png'});
     row.before=Math.round(pos.y);row.after=Math.round((await group.boundingBox()).y);
   }
   await next.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await p.waitForTimeout(200);await next.tap();
   await p.waitForURL(r.origin+target);await p.waitForLoadState('load');
   step='received';
   assert.equal(await value(item),type);assert.equal(await value(year),date);
   const text=await value(memo);
   for(const fact of (mail?['縦型洗濯機',cap,use,way]:['縦型洗濯機',cap,use]))assert(text.includes(fact),'missing '+fact);
   assert.doesNotMatch(text,/円|[￥¥]|5,000|6,000|13,000|AQW-S7E4|八幡西区/);
   if(!mail){
    const message=await value('#prep61-output');
    assert(await q('#prep61-stairs').isChecked());assert.doesNotMatch(message,/特になし／未確認/);for(const fact of [date,cap,use,'階段での搬出がある'])assert(message.includes(fact),'missing in photo memo '+fact);
    assert.doesNotMatch(message,/5,000円|6,000円|13,000円/);
   }
   const blank=mail?['#kdc-person','#kdc-company','#kdc-email','#kdc-phone','#kdc-area','#kdc-model']:['#prep61-area','#prep61-brand','#prep61-model'];
   for(const id of blank)assert((await value(id))==='','unexpected input '+id);
   assert.equal(p.url(),r.origin+target);assert(await emptyTransfer(),'handoff was not consumed');
   await fit();row.received=true;row.privateFieldsBlank=true;row.priceExcluded=true;
   if(correct){
    step='edited';
    // A corrected email field must survive a category change. The preparation page
    // intentionally clears product-specific fields on category changes, so edit in place.
    const revised='2024年製',note='訂正後の確認用メモ';
    await q(year).fill(revised);await q(memo).fill(note);await q(memo).blur();
    if(mail)await q(item).selectOption('冷蔵庫');
    else{
     await q('#prep61-stairs').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(260);
     await q('#prep61-stairs').uncheck();
     await q('#prep61-brand').fill('確認用');await q('#prep61-brand').blur();
     const message=await value('#prep61-output');
     assert(message.includes(revised)&&message.includes(note),'manual corrections missing in prepared memo');
     assert.doesNotMatch(message,/特になし／未確認|階段での搬出がある/);row.correctedRoute=true;
     for(const old of [date,cap,use])assert(!message.includes(old),'old value in prepared memo');
    }
    assert.equal(await value(year),revised);assert.equal(await value(memo),note);
    row.edited=true;
   }else{
    step='switch';
    await q(item).selectOption(mail?'冷蔵庫':'refrigerator');
    assert.equal(await value(year),'');assert.equal(await value(memo),'');
    if(!mail){
     const message=await value('#prep61-output');
     for(const old of [date,cap,use,way])assert(!message.includes(old),'old washer data in refrigerator memo');
    }
    await q(item).selectOption(type);
    assert.equal(await value(year),'');assert.equal(await value(memo),'');
    row.cleared=true;
   }
   await fit();assert(await emptyTransfer(),'handoff persisted after editing or switching');
  }catch(e){row.errors.push(step+' '+e.message.slice(0,195))}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

}
 ]);
 added661=out.length-start;assert.equal(added661,44);
 const focused=out.slice(start);
 for(const [key,n] of [['high661',8],['carry661',10],['visit661',14],['calendar661',3],['read661',1],['mailYear661',1],['photoYear661',3],['washPass661',4]])assert.equal(focused.filter(row=>row[key]===true).length,n,key);
 console.log('FOCUSED_661 '+added661);
 if(out.slice(start).some(row=>!row.pass))throw Error('R661 focused validation failed');
}
const laneA661=async()=>{
if(/^r(659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
for(const [width,height,js] of [[390,844,true],[320,640,true],[1280,900,true],[390,844,false],[430,932,true],[360,740,true]]){
 const mobile=width<700;
 const c=await b.newContext({viewport:{width,height},javaScriptEnabled:js,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
 await c.route('**/*',rt=>{const req=rt.request(),u=new URL(req.url());return u.origin===r.origin&&!u.pathname.startsWith('/cdn-cgi/')&&['GET','HEAD'].includes(req.method())?rt.continue():rt.abort()});
 const p=await c.newPage(),q=s=>p.locator(s);p.setDefaultTimeout(5200);p.setDefaultNavigationTimeout(35000);
 const row={engine,width,height,js,proof659:true,path:'/',errors:[],failedLocal:[]};
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
 p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
 const tap=async el=>mobile?el.tap():el.click();
 const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+(js?'':'-native')+'659.png'});
 const fit=async()=>{const x=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(x<=1,'scroll width '+x)};
 const wait=async()=>{await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(260);await fit()};
 const direct=async path=>{const a=await p.goto(r.origin+path);if(a)assert.equal(a.status(),200);await wait()};
 const show=async loc=>{await loc.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await wait()};
 const below=async s=>{const bb=await q(s).first().boundingBox();assert(bb&&bb.y>39&&bb.y<height-100,s+' '+JSON.stringify(bb))};
 let step='records';
 try{
   await direct('/#actual-results');
   assert.equal(await q('link[href="/round250-home-min.css"][rel="stylesheet"]').count(),1);
   assert.equal(await q('link[href="/round250-home-min.css"][media="print"]').count(),0);
   row.directY=[];
   for(const ms of [0,320,620]){
    if(ms)await p.waitForTimeout(ms);
    await below('#paid659');const y=(await q('#paid659').boundingBox()).y;
    row.directY.push(Math.round(y));if(width===390)assert(y<208,'entry '+y);
   }
   assert(Math.max(...row.directY)-Math.min(...row.directY)<4,JSON.stringify(row.directY));
   assert.equal(await q('#actual-results .item659').count(),4);
   assert.equal(await q('a.record651').getAttribute('href'),'/results#yahatanishi-hitachi-ac');
   await q('.item659 img').first().evaluate(e=>e.decode().then(()=>true));await snap('journal');
   for(const x of await q('.journal659 a').all()){
    await show(x);assert((await x.boundingBox()).height>44);
    assert(await x.locator('img').evaluate(e=>e.complete&&e.naturalWidth>0));
   }
   step='transaction';
   await show(q('.item659').first());await tap(q('.item659').first());await p.waitForURL('**/case-daikin-f22dtes-broken-yahatanishi');await wait();
   assert.equal(await q('.txn-price strong').innerText(),'500円');
   await show(q('.txn-store a'));await tap(q('.txn-store a'));await p.waitForURL('**/about#payout-check');await wait();await below('#payout-title');
   assert.match(await q('#payout-check').innerText(),/作業費[\s\S]*本人確認[\s\S]*お断り/);
   await snap('payout');
   row.viaCase=true;
   if(js){
    step='offer';
    const gross=q('#gross659'),cost=q('#fees659'),res=q('#read659'),choose=async name=>{const opt=q('#offer659 [value="'+name+'"]');await show(opt);await tap(opt);assert(await opt.isChecked())};
    const check=async t=>assert.equal(await res.innerText(),t);
    await gross.fill('１２，０００');await check('受取額はまだ分かりません');
    await choose('separate');await check('作業費の確認が必要です');
    await cost.fill('1,500');await check('受取額の計算結果　10,500円');
    await fit();
    await cost.blur();await p.waitForTimeout(400);await show(res);await snap('math');
    await choose('net');await check('受取額の計算結果　12,000円');assert(!await cost.isVisible());
    await choose('separate');assert.equal(await cost.inputValue(),'');await check('作業費の確認が必要です');
    await cost.fill('１２０００');await check('受取額の計算結果　0円');
    await cost.fill('12001');await check('作業費が買取額を超えています');
    await choose('none');await check('受取額の計算結果　12,000円');
    for(const v of ['-50','1.2','0,00','1e4','9000000000','12,00,0','a']){await gross.fill(v);await check('金額をご確認ください')}
    await gross.fill('12345');await choose('unknown');await check('受取額はまだ分かりません');
    await show(q('#clear659'));await tap(q('#clear659'));assert.equal(await gross.inputValue(),'');assert.equal(await cost.inputValue(),'');assert(!p.url().includes('12345'));row.fees=true;
   }else assert(!await q('#offer659').isVisible());
   step='duo';
   await direct('/about#r16-operator-proof');await below('#r34-operator-heading');if(width===390)assert((await q('#r34-operator-heading').boundingBox()).y<208);
   assert.equal(await q('.duo659 a').count(),2);assert.match(await q('#r34-operator-evidence').innerText(),/12,000円[\s\S]*500円[\s\S]*12,500円[\s\S]*取り外し状況/);
   if(mobile){
    const total=await q('.sum659').boundingBox(),sticky=await q('.mobile-fixed').boundingBox();
    assert(total&&sticky);
    row.totalBottom=Math.ceil(total.y+total.height);row.actionsTop=Math.floor(sticky.y);
    assert(row.totalBottom<=row.actionsTop,'sum under actions '+JSON.stringify([row.totalBottom,row.actionsTop]));
   }
   await snap('duo');
   if(width===390&&js){
    await p.addStyleTag({content:'#main :is(a,span,b,h2,label,legend,p,summary){font-size:150%!important}'});await fit();
    step='west';
    await direct('/yahatanishi-aircon');const a=q('.trust654 summary');await show(a);await tap(a);const pay=q('.trust654 a[href="/about#payout-check"]');await show(pay);await snap('terms');
    await tap(pay);await p.waitForURL('**/about#payout-check');await wait();await below('#payout-title');row.fromWest=true;
   }
 }catch(e){row.errors.push(step+' '+e.message.slice(0,205));await snap('proof-error').catch(()=>{})}
 row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
}

for(const [width,height,js] of [[390,844,true],[320,640,true],[1280,900,true],[390,844,false]]){
 const path='/faq',mobile=width<760;
 const row={engine,path,width,height,js,faq659:true,errors:[],failedLocal:[]};
 const ctx=await b.newContext({viewport:{width,height},javaScriptEnabled:js,deviceScaleFactor:1,locale:'ja-JP',hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',route=>{
  const req=route.request(),u=new URL(req.url());
  return u.origin===r.origin&&!u.pathname.startsWith('/cdn-cgi/')&&['GET','HEAD'].includes(req.method())?route.continue():route.abort();
 });
 const p=await ctx.newPage(),q=s=>p.locator(s);
 p.setDefaultTimeout(5000);p.setDefaultNavigationTimeout(30000);
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
 p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
 const wait=()=>p.waitForTimeout(170);
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
 const tap=async el=>mobile?el.tap():el.click();
 const snap=async tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-faq-'+tag+(js?'':'-native')+'659.png'});
 const check=async id=>{
  await wait();
  const state=await q('#'+id).evaluate(e=>{
   const s=e.querySelector('summary'),a=s.getBoundingClientRect(),foot=document.querySelector('.mobile-fixed').getBoundingClientRect(),head=document.querySelector('header').getBoundingClientRect();
   return {open:e.open,top:Math.round(a.top),visible:a.top>=head.bottom-1&&a.bottom<=(foot.height?foot.top:innerHeight)+1,clear:s.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2))};
  });
  assert(state.open&&state.visible&&state.clear,id+' '+JSON.stringify(state));return state.top;
 };
 const start=async suffix=>{
  const response=await p.goto(r.origin+path+suffix);
  if(response)assert.equal(response.status(),200);
  await p.evaluate(()=>document.fonts.ready.then(()=>true));await wait();await fit();
 };
 let step='start';
 try{
  await start('');
  assert.equal(await q('main details.r16-faq-anchor').count(),23);
  assert.equal(await q('.q659-jump a').count(),6);
  assert.equal(await q('.q659-pay').getAttribute('href'),'/about#payout-check');
  if(mobile){
   assert.equal(await q('.mobile-fixed a:visible').count(),3);
   assert.equal(await q('main a[href^="tel:"]:visible,#contact a[href^="tel:"]:visible,footer a[href^="tel:"]:visible,#contact a[href^="https://lin.ee/"]:visible,footer a[href^="https://lin.ee/"]:visible').count(),0);
  }
  row.first=await q('.q659-jump a').evaluateAll(els=>els.map(e=>Math.round(e.getBoundingClientRect().bottom)));
  assert(Math.max(...row.first)<height-(mobile?72:0),JSON.stringify(row.first));
  await snap('start');
  step='tap fee';
  const fee=q('.q659-jump a[href="#r07-faq-2"]');
  await tap(fee);await p.waitForURL('**/faq#r07-faq-2');await wait();
  if(!js&&!await q('#r07-faq-2').evaluate(e=>e.open))await tap(q('#r07-faq-2 summary'));
  row.fee=await check('r07-faq-2');
  assert(await q('#r07-faq-2 a[href="/about#payout-check"]').isVisible());
  if(js){
   step='same hash';
   await tap(q('#r07-faq-2 summary'));await wait();assert(!await q('#r07-faq-2').evaluate(e=>e.open));
   await p.evaluate(()=>window.scrollTo(0,0));await wait();await tap(fee);
   row.repeat=await check('r07-faq-2');
   step='other and back';
   await p.evaluate(()=>window.scrollTo(0,0));await wait();await tap(q('.q659-jump a[href="#r16-faq-11"]'));
   row.identity=await check('r16-faq-11');
   await p.goBack();await p.waitForURL('**/faq#r07-faq-2');row.back=await check('r07-faq-2');
   step='direct entry';
   const direct=width===390?'r07-faq-2':width===320?'r04-faq-single-item':'r16-faq-3';
   await start('?open=1#'+direct);row.entry=direct;row.direct=await check(direct);
   await snap('answer');
   step='invalid fragment';
   await p.evaluate(()=>{location.hash='%E0%A4%A'});await wait();assert.equal(await q('main details[open]').count(),1);
   if(width===390){
    step='all 23 questions';
    const ids=await q('main details.r16-faq-anchor').evaluateAll(els=>els.map(el=>el.id));
    row.all=0;
    for(const id of ids){
     await p.evaluate(id=>{location.hash=id},id);
     await p.waitForFunction(id=>document.getElementById(id).open,id);
     row.all++;
    }
    await fit();
    await p.addStyleTag({content:'main :is(a,summary,p,h1,h2){font-size:150%!important}'});
    await wait();await fit();row.enlarged=true;
   }
  }
 }catch(e){row.errors.push(step+' '+String(e.message).slice(0,210));await snap('fail').catch(()=>{})}
 row.pass=!row.errors.length&&!row.failedLocal.length;
 out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
}

{
 const receipts=[["case-aqua-aqr-s36r-wakamatsu","AQR-S36R(N)","refrigerator","15,000円","北九州市若松区","7品目をまとめて買い取ったうちの1点です。362L。正常動作、多少の汚れあり。平屋から搬出。","/assets/proof/wakamatsu-2026-seven/fridge-1-6339.webp","/estimate-prep?type=refrigerator#photo-guide","/contact?type=refrigerator#mail-form"],["case-aqua-aqw-s7e4-yahatanishi","AQW-S7E4(W)","washing","5,000円","北九州市八幡西区","7.0kg。動作と搬出条件の記録はありません。","/assets/proof/yahatanishi-three-20261222/aqua-front.webp","/estimate-prep?type=washing#photo-guide","/contact?type=washing#mail-form"],["case-aqua-aqw-s7r-wakamatsu","AQW-S7R(W)","washing","4,000円","北九州市若松区","7品目をまとめて買い取ったうちの1点です。7.0kg。正常動作、使用感あり。平屋から搬出。","/assets/proof/wakamatsu-2026-seven/washer-1-6346.webp","/estimate-prep?type=washing#photo-guide","/contact?type=washing#mail-form"],["case-daikin-f22dtes-broken-yahatanishi","F22DTES-W7","aircon","500円","北九州市八幡西区","故障の申告あり。取り外し作業を含む金額です。","/assets/proof/case-yahatanishi-daikin-f22dtes-img_5749.webp","/estimate-prep?type=aircon#photo-guide","/contact?type=aircon#mail-form"],["case-dmm-dks-4k50dg6-wakamatsu","DKS-4K50DG6","","10,000円","北九州市若松区","7品目をまとめて買い取ったうちの1点です。50型。正常動作、リモコンあり。テレビチューナーの有無は未確認です。","/assets/proof/wakamatsu-2026-seven/display-1-6349.webp","/contact#mail-form","/contact#mail-form"],["case-dyson-pure-humidify-cool-tobata","Pure Humidify+Cool","airpurifier","2,500円","北九州市戸畑区","フィルターが不足。詳しい型式や動作は未確認です。","/assets/cases/dyson-pure-humidify-cool.webp","/estimate-prep?type=airpurifier#photo-guide","/contact#mail-form"],["case-grandline-afr-60l01wh-yahatahigashi","AFR-60L01WH","freezer","3,000円","北九州市八幡東区","60Lの1ドア。冷え具合や搬出経路は未確認です。","/assets/proof/freezer-grandline.webp","/estimate-prep?type=freezer#photo-guide","/contact?type=freezer#mail-form"],["case-hisense-hr-g1501em-kokurakita","HR-G1501EM","refrigerator","3,000円","北九州市小倉北区","154L。冷え具合や搬出経路は未確認です。","/assets/proof/case-kokurakita-hisense-hr-g1501em-20261024.webp","/estimate-prep?type=refrigerator#photo-guide","/contact?type=refrigerator#mail-form"],["case-hisense-ob-ha22bk1-wakamatsu","OB-HA22BK1-W","aircon","7,000円","北九州市若松区","7品目をまとめて買い取ったうちの1点です。2.2kW。正常動作。平屋での通常取り外しを含みます。","/assets/proof/wakamatsu-2026-seven/aircon-1-6335.webp","/estimate-prep?type=aircon#photo-guide","/contact?type=aircon#mail-form"],["case-hitachi-r-v32tv-yahatanishi","R-V32TV(N)","refrigerator","11,000円","北九州市八幡西区","315L、61kg。冷え具合や搬出経路は未確認です。","/assets/proof/case-yahatanishi-hitachi-r-v32tv-img_5752.webp","/estimate-prep?type=refrigerator#photo-guide","/contact?type=refrigerator#mail-form"],["case-hitachi-ras-aj22m-wakamatsu","RAS-AJ22M(W)","aircon","8,000円","北九州市若松区","2.2kW。取り外し作業を含む金額です。","/assets/proof/case-wakamatsu-hitachi-ras-aj22m-img_5756.webp","/estimate-prep?type=aircon#photo-guide","/contact?type=aircon#mail-form"],["case-hitachi-ras-jt50x2e5-yahatanishi","RAS-JT50X2E5","aircon","4,500円","北九州市八幡西区","5.0kW。取り外し済みで引き取り。動作は未確認です。","/assets/proof/case-yahatanishi-hitachi-ras-jt50x2e5-main.webp","/estimate-prep?type=aircon#photo-guide","/contact?type=aircon#mail-form"],["case-hitachi-ras-wm40k2e8-yahatanishi","RAS-WM40K2E8(W)","aircon","12,000円","北九州市八幡西区","同じお宅で買い取ったエアコン2台のうちの1台です。4.0kW、単相200V。動作と取り外し状況の記録はありません。","/assets/proof/yahatanishi-three-20261222/hitachi-indoor.webp","/estimate-prep?type=aircon#photo-guide","/contact?type=aircon#mail-form"],["case-koizumi-kor-2601-wakamatsu","KOR-2601","microwave","3,000円","北九州市若松区","7品目をまとめて買い取ったうちの1点です。正常動作。庫内に焦げ跡と汚れあり。","/assets/proof/wakamatsu-2026-seven/oven-1-6342.webp","/estimate-prep?type=microwave#photo-guide","/contact?type=microwave#mail-form"],["case-panasonic-nr-e41ex1-kokurakita","NR-E41EX1-W","refrigerator","22,000円","北九州市小倉北区","メーカー公表の質量は83kg。設置階や搬出経路は未確認です。","/assets/proof/fridge-panasonic.webp","/estimate-prep?type=refrigerator#photo-guide","/contact?type=refrigerator#mail-form"],["case-sharp-2b-c10gw1-wakamatsu","2B-C10GW1","recorder","8,000円","北九州市若松区","7品目をまとめて買い取ったうちの1点です。正常動作。リモコン付きです。","/assets/proof/wakamatsu-2026-seven/bd-1-6353.webp","/estimate-prep?type=recorder#photo-guide","/contact?type=recorder#mail-form"],["case-sharp-4t-c50ch1-moji","4T-C50CH1","tv","5,000円","北九州市門司区","50V型。映像表示中の写真があります。搬出条件は未確認です。","/assets/proof/case-moji-sharp-4t-c50ch1-img_5754.webp","/estimate-prep?type=tv#photo-guide","/contact?type=tv#mail-form"],["case-tiger-jbh-g102-wakamatsu","JBH-G102","rice","500円","北九州市若松区","7品目をまとめて買い取ったうちの1点です。正常動作。内釜に傷がありました。","/assets/proof/wakamatsu-2026-seven/rice-1-6356.webp","/estimate-prep?type=rice#photo-guide","/contact?type=rice-cooker#mail-form"],["case-toshiba-ras-e221e1d-yahatanishi","RAS-E221E1D(W)","aircon","500円","北九州市八幡西区","同じお宅で買い取ったエアコン2台のうちの1台です。2.2kW、単相100V。動作と取り外し状況の記録はありません。","/assets/proof/yahatanishi-three-20261222/toshiba-indoor.webp","/estimate-prep?type=aircon#photo-guide","/contact?type=aircon#mail-form"],["case-twinbird-mw-fs18-kokurakita","MW-FS18","microwave","500円","北九州市小倉北区","加熱の状態、庫内の汚れ、付属皿の有無は未確認です。","/assets/proof/case-kokurakita-twinbird-mw-fs18-20261024.webp","/estimate-prep?type=microwave#photo-guide","/contact?type=microwave#mail-form"]];
 for (const [width,js,indices] of [[390,true,receipts.map((_,i)=>i)],[320,true,[0,3,4,5,11,12,15]],[1280,true,[3,5,12]],[390,false,[3,11,12]]]){
  const touch=width<700,height=width===320?640:844;
  const context=await b.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',deviceScaleFactor:1,serviceWorkers:'block'});
  await context.route('**/*',t=>new URL(t.request().url()).origin===r.origin&&['GET','HEAD'].includes(t.request().method())?t.continue():t.abort());
  for(const idx of indices){
   const [slug,model,type,amount,area,fact,src,prep,mail]=receipts[idx],path='/'+slug;
   const row={engine,path,width,js,txn659:true,errors:[],failedLocal:[]};
   const p=await context.newPage(),q=s=>p.locator(s);
   p.setDefaultTimeout(6000);p.setDefaultNavigationTimeout(30000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,140)));
   p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
   const snap=label=>p.screenshot({path:dir+'/'+engine+'-'+width+'-txn'+idx+'-'+label+'659.png'});
   let step='load';
   try {
    const response=await p.goto(r.origin+path);
    assert.equal(response.status(),200);if(!production)assert.match(response.headers()['x-robots-tag']||'',/noindex/i);
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    step='facts';assert((await q('.top-note').innerText()).includes('9:00〜19:30'));
    assert.equal(await q('h1').count(),1);assert(await q('header a.home651').isVisible());
    assert.equal(await q('.txn-price strong').textContent(),amount);
    for(const term of [model,area,fact])assert((await q('.txn659').textContent()).includes(term),term);
    assert.equal(await q('.txn-image img').getAttribute('src'),src);
    assert.equal(await q('main img[data-media-role=proof]').nth(1).getAttribute('src'),src);
    assert(await q('.txn-image img').evaluate(i=>i.complete&&i.naturalWidth>0));
    assert.equal(await q('.fixed-mail').getAttribute('href'),mail);
    assert.equal(await q('.txn-ask a').getAttribute('href'),prep);
    assert.equal(await q('.txn-store a').getAttribute('href'),'/about#payout-check');
    step='fit';
    row.fit=await p.evaluate(()=>{const box=s=>document.querySelector(s).getBoundingClientRect(),a=box('.txn-price'),b=box('.txn-image');return {overflow:document.documentElement.scrollWidth-innerWidth,separate:a.left>=b.right-1,amount:Math.round(box('.txn-price strong').bottom),condition:Math.round(box('.txn-condition p').bottom),action:Math.round(box('.txn-ask a').height)}});
    assert(row.fit.overflow<=1&&row.fit.separate&&row.fit.amount<height-76&&row.fit.action>=44,JSON.stringify(row.fit));
    if(js&&(idx===12||width===390&&[3,4,9,11].includes(idx)))await snap('start');
    if(touch){
     assert(await q('.fixed-call').isVisible()&&await q('.fixed-line').isVisible());
     assert.equal(await q('main a[href^="tel:"]:visible, main a[href^="https://lin.ee/"]:visible').count(),0);
     if(js&&[3,11,12].includes(idx)){
      step='menu';
      const btn=q('header details[data-nav654]>summary');await btn.tap();
      await q('header .exit654').waitFor({state:'visible'});
      if(width===390&&idx===3)await snap('menu');
      await btn.tap();await q('header .exit654').waitFor({state:'hidden'});
     }
    }
    if(js&&width===390&&[3,4,5,9,11,12,15,17].includes(idx)){
     step='own product';
     const a=q('.txn-ask a');await a.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
     await a.tap();await p.waitForURL(r.origin+prep);
     if(type){
      assert.equal(await q('#prep61-type').inputValue(),type);
      for(const field of ['model','brand','area'])assert.equal(await q('#prep61-'+field).inputValue(),'');
     }else {assert.equal(await q('#kdc-type').inputValue(),'')}
    }
   }catch(e){row.errors.push(step+' '+e.message.slice(0,220));await snap('failure').catch(()=>{})}
   await p.close();row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
  await context.close();
 }
}

}
if(/^r(658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const artMap658={"index": "visit", "areas": "town", "refrigerator": "fridge", "yahatanishi-refrigerator": "fridge", "washing-machine": "wash", "yahatanishi-washing-machine": "wash", "drum-washing-machine": "drum", "television": "tv", "blu-ray-recorder": "player", "aircon-removal": "outdoor", "broken-aircon": "outdoor", "wakamatsu-aircon": "outdoor", "yahatanishi-aircon": "outdoor", "aircon": "visit", "aircon-multiple": "rooms", "nogata-aircon": "visit", "nakama-aircon": "visit", "refrigerator-washing-machine-set": "pair", "estimate-prep": "phone", "models": "phone", "contact": "phone", "about": "town", "yahatanishi-kaden": "town", "nakama-kaden": "town", "home-appliances": "town"};
 const keys=Object.keys(artMap658).filter(x=>x!=='areas');
 for(const width of [390,320,1280,430,768]){
  let mobile=width<768,height=width===320?640:width===430?932:844;
  const cases=width===390?keys:width===320?['index','aircon','yahatanishi-aircon','drum-washing-machine','blu-ray-recorder','about','aircon-removal','nakama-aircon','models']:['index','aircon','refrigerator','yahatanishi-aircon'];
  for(const key of cases){
   const path=key==='index'?'/':'/'+key;
   const row={engine,width,height,path,scene658:key,js:true,errors:[],failedLocal:[]};
   const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>{const req=route.request(),u=new URL(req.url());if(u.origin!==r.origin||u.pathname.startsWith('/cdn-cgi/'))return route.abort();if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected method');return route.abort()}return route.continue()});
   const p=await c.newPage(),q=s=>p.locator(s);p.setDefaultTimeout(7500);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,135)));
   p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
   const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-'+tag+'658.png'});
   const ready=async img=>{
    await img.waitFor({state:'visible',timeout:4500});
    for(let j=0;j<60;j++){
     if(await img.evaluate(i=>i.complete&&i.naturalWidth>0))return;
     await p.waitForTimeout(100);
    }
    throw Error('image did not load '+await img.getAttribute('src'));
   };
   const show=async el=>{
    const summary=el.locator('xpath=ancestor::details[not(@open)]/summary').first();
    for(let j=0;j<3&&await summary.count();j++){
     await summary.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
     await p.waitForTimeout(150);
     if(mobile)await summary.tap();else await summary.click();
     await p.waitForTimeout(300);
    }
    await el.waitFor({state:'visible',timeout:4500});
    for(let j=0;j<3;j++){
     await el.evaluate(i=>i.scrollIntoView({block:'center',behavior:'instant'}));
     await p.waitForTimeout(400);
     const z=await el.boundingBox();
     if(z&&z.y+z.height/2>80&&z.y+z.height/2<height-80)return;
    }
    throw Error('illustration outside screen');
   };
   let step='load';
   try{
    const resp=await p.goto(r.origin+path,{timeout:33000});assert.equal(resp.status(),200);
    if(!production)assert.match(resp.headers()['x-robots-tag']||'',/noindex/i);
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    let el=q('main img.art658').first();
    await ready(el);assert.equal(await el.getAttribute('src'),(/^r(660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)&&['contact','models'].includes(key)?'/assets/'+(key==='contact'?'call':'lookup')+'660.webp':'/assets/'+artMap658[key]+'658.webp'));
    assert.equal(await el.getAttribute('data-media-role'),'illustration');assert.equal(await el.getAttribute('alt'),'');
    step='artwork and live heading';
    row.view=await p.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect(),a=box('main img.art658'),b=box('main h1');
     const pos=r=>[r.left,r.top,r.width,r.height].map(Math.round);
     const ctl=s=>document.querySelector(s)?Math.round(box(s).bottom):null;
     return {image:pos(a),title:pos(b),split:Math.min(a.right,b.right)-Math.max(a.left,b.left)<1||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<1,
       overflow:document.documentElement.scrollWidth-innerWidth,reach:ctl('.reach658'),choice:ctl('main .kk-choices'),contact:ctl('main .ref-hero-actions,main .ac-ways,main .kk-call'),price:ctl('.record651')};
    });
    assert.equal(await q('header a.home651').count(),1);
    if(width===390&&['home-appliances','aircon-removal','wakamatsu-aircon'].includes(key)){
     step='fixed contact bar';
     await p.waitForFunction(()=>document.querySelector('.mobile-fixed').classList.contains('row651'),null,{timeout:4000});
     assert.equal(await q('.mobile-fixed :is(.fixed-call,.fixed-line):visible').count(),0);
     assert(await q('.mobile-fixed .fixed-mail').isVisible());
     row.single=true;
    }
    if(key==='index'||width===390||width===320||width===1280)await snap('intro');
    assert(row.view.split&&row.view.image[2]>=55&&row.view.image[1]<height&&row.view.image[3]>24&&row.view.overflow<=1,JSON.stringify(row.view));
    if(['aircon','refrigerator','washing-machine','drum-washing-machine','television','blu-ray-recorder','refrigerator-washing-machine-set','estimate-prep','home-appliances'].includes(key)){
      const areaLink=q('a.scope658');row.scope=(await areaLink.boundingBox()).height;
      assert(row.scope>=44);assert.equal(await areaLink.getAttribute('href'),'/areas#r16-area-overview');
    }
    if(key==='home-appliances'&&width===390){
     const box=await q('#r161-major-card').boundingBox();
     row.cardBottom=Math.ceil(box.y+box.height);
     assert(row.cardBottom<=785,JSON.stringify(row));
    }
    if(key==='wakamatsu-aircon'&&width===390){
      step='mobile menu repeated tap';
      const menu=q('header details[data-nav654]'),switcher=menu.locator('summary').first();
      await switcher.tap();assert(await menu.evaluate(e=>e.open));
      await snap('opened');
      await switcher.tap();assert(!await menu.evaluate(e=>e.open));row.closed=true;
    }
    if(key==='index'){
     assert.equal(await q('meta[property="og:image"]').getAttribute('content'),'https://kitakyushu-kaden.jp/assets/town658.webp');
     step='service area without disclosure';
     const link=q('a.reach658'),district=q('#service-nearby');
     assert((await link.boundingBox()).height>=44&&row.view.reach<height-64);
     assert.match(await link.innerText(),/北九州市全7区と近隣5市6町/);
     if(width===390)assert(row.view.price<767&&row.view.contact<767&&row.view.choice<767);
     assert.equal(await q('main :is(.photos668,.mosaic654) img[data-media-role="proof"]').count(),3);
     assert.equal(await q('.mosaic654').getAttribute('href'),'/results?region=yahatanishi#case15-filter-top');
     if(mobile)await link.tap();else await link.click();
     await p.waitForURL(r.origin+'/#service-nearby');
     await p.waitForFunction(()=>Math.abs(document.querySelector('#service-nearby').getBoundingClientRect().top)<140);
     await p.waitForTimeout(540);
     await ready(district.locator('img.art658'));
     await snap('towns');
     let places=district.locator('.towns658 dd span');assert.equal(await places.count(),18);
     row.list=await places.evaluateAll(ns=>ns.filter(n=>{let t=n.getBoundingClientRect();return n.contains(document.elementFromPoint(t.left+t.width/2,t.top+t.height/2))}).length);
     assert.equal(row.list,18);
     assert.equal(await district.locator('details').count(),0);
     assert.match(await district.innerText(),/一覧にない近隣地域/);
     assert.equal(await district.locator('.find658').getAttribute('href'),'/areas#area-find');
     if(width===390){await show(q('.mosaic654'));for(const im of await q(':is(.photos668,.mosaic654) img').all())await ready(im);await snap('evidence')}
    }
    if((path==='/aircon'||path==='/yahatanishi-aircon')&&width===390){
     const proof=q(path==='/aircon'?'.ag-local .ag-pair a:first-child':'a.field654');assert.equal(await proof.getAttribute('href'),'/case-hitachi-ras-wm40k2e8-yahatanishi');
     await show(proof);await ready(proof.locator('img'));await snap('evidence');row.proof=true;
    }
    if(width===390&&(key==='aircon'||key==='aircon-removal')){
      step='look up model label or outdoor unit';
      if(key==='aircon'&&!await q('#ac-extra-before-sell').evaluate(e=>e.open)){
       const s=q('#ac-extra-before-sell > summary');await s.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await s.tap();
       assert(await q('#ac-extra-before-sell').evaluate(e=>e.open));
      }
      const where=key==='aircon'?'sticker':'inspect';
      const art=q('main img[src="/assets/'+where+'658.webp"]');
      await show(art);await ready(art);
      await p.waitForTimeout(350);await snap('label');row.diagram=where;
      const box=await art.boundingBox();assert(box&&box.width>40&&box.height>40,JSON.stringify(box));
    }
    if(width===390&&['refrigerator','washing-machine','drum-washing-machine','television','estimate-prep','about','refrigerator-washing-machine-set','index','aircon','aircon-removal'].includes(key)){
      step='illustrated condition or flow';
      const details=q('main img.detail658,main img.flow658');
      row.illustrations=await details.count();assert(row.illustrations>0);
      const target=details.nth(key==='aircon-removal'?1:0);
      await show(target);
      await ready(target);await p.waitForTimeout(240);
      await snap('detail');const b=await target.boundingBox();assert(b&&b.width>=60&&b.height>=48,JSON.stringify(b));
    }
   }catch(e){row.errors.push(step+' '+String(e.message).slice(0,230));await snap('error').catch(()=>{})}
   await c.close();row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
 }
}

// R658. The complete service-area list must work without using the selector or opening a disclosure.
if(/^r(658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const expected658=[
  ['八幡西区','八幡東区','若松区','戸畑区','小倉北区','小倉南区','門司区'],
  ['中間市','直方市','宮若市','宗像市','飯塚市'],
  ['水巻町','遠賀町','岡垣町','芦屋町'],
  ['鞍手町','小竹町']
 ];
 const examples658={
  320:['kotake','drum','小竹町','/drum-washing-machine'],
  390:['iizuka','refrigerator','飯塚市','/refrigerator'],
  1280:['okagaki','aircon','岡垣町','#onga-aircon']
 };
 for(const [width,height] of [[320,640],[390,844],[1280,844]])for(const js of [true,false]){
  const path='/areas',mobile=width<700;
  const row={engine,width,height,path,areas658:true,js,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin!==r.origin||u.pathname.startsWith('/cdn-cgi/'))return route.abort();
   if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected local '+req.method());return route.abort();}
   return route.continue();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
  const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-areas658-'+tag+'.png'});
  const press=el=>mobile?el.tap():el.click();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  let step='load';
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   const root=q('#r16-area-overview'),jump=q('.az-intro a.rc-jump[href="#area-find"]');
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   const image=q('.town658 img[src="/assets/town658.webp"]');
   await p.waitForFunction(()=>{const i=document.querySelector('.town658 img');return i&&i.complete&&i.naturalWidth>0},null,{timeout:6000});
   assert(await image.isVisible());assert.equal(await image.getAttribute('alt'),'');
   await fit();
   step='complete district list';
   assert.equal(await root.count(),1);assert.equal(await root.locator('details').count(),0);
   const names=await root.locator('dd').evaluateAll(ns=>ns.map(dd=>[...dd.querySelectorAll('span')].map(e=>e.innerText.trim())));
   assert.deepEqual(names,expected658);
   const picker=await q('#rc-area option[value]:not([value=""])').evaluateAll(ns=>ns.map(n=>n.textContent.trim().replace(/^遠賀郡/,'')));
   assert.deepEqual(picker.sort(),names.flat().sort());row.names=picker.length;
   const service=await q('script[type="application/ld+json"]').evaluateAll(els=>els.map(x=>JSON.parse(x.textContent)).find(x=>x['@type']==='Service')?.areaServed.map(x=>x.name));
   for(const name of ['北九州市','遠賀郡',...expected658[1],...expected658[3]])assert(service?.includes(name),'service area '+name);
   row.serviceAreas=service.length;
   const note=await root.locator('p').innerText();
   assert.match(note,/一覧にない近隣地域もご相談ください/);
   for(const key of ['品目','台数','訪問'])assert(note.includes(key),key);
   assert.equal(await jump.isVisible(),js);
   step='visible before scrolling';
   row.view=await p.evaluate(()=>{
    const el=s=>document.querySelector(s),rect=s=>el(s).getBoundingClientRect();
    const title=rect('.town658 h1'),image=rect('.town658 img'),bar=rect('.mobile-fixed');
    const scope=el('#r16-area-overview'),items=[...scope.querySelectorAll('dt,dd span')];
    const edge=bar.height&&getComputedStyle(el('.mobile-fixed')).visibility!=='hidden'?Math.min(bar.top,innerHeight):innerHeight;
    const clipped=items.filter(n=>{
     const a=n.getBoundingClientRect(),hit=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2);
     return !a.width||!a.height||a.left<0||a.right>innerWidth+1||a.bottom>edge+1||a.top<0||!n.contains(hit);
    }).map(n=>n.textContent.trim());
    return {top:Math.round(scrollY),clipped,edge:Math.floor(edge),last:Math.ceil(Math.max(...items.map(n=>n.getBoundingClientRect().bottom))),
     note:Math.ceil(rect('#r16-area-overview p').bottom),jump:Math.ceil(rect('.az-intro .rc-jump').bottom),
     separate:image.left>=title.right-1||image.top>=title.bottom-1||image.right<=title.left+1||image.bottom<=title.top+1};
   });
   assert.equal(row.view.top,0);assert.deepEqual(row.view.clipped,[]);assert(row.view.separate,'heading and illustration overlap');
   if(width===390){
    assert(row.view.note<=row.view.edge+1,JSON.stringify(row.view));
    if(js)assert(row.view.jump<=row.view.edge+1,JSON.stringify(row.view));
   }
   if(js&&width===390){
    step='no duplicate contact buttons';
    await p.waitForFunction(()=>document.querySelector('.mobile-fixed').classList.contains('row651'),null,{timeout:3500});
    const min=e=>e.getBoundingClientRect().height>=44;
    for(const selector of ['.az-phone658','.az-line658','.mobile-fixed .fixed-mail'])assert(await q(selector).evaluate(min));
    assert.equal(await q('.mobile-fixed :is(.fixed-call,.fixed-line):visible').count(),0);row.single=true;
   }
   if(js||width===390)await snap(js?'first':'native');
   if(js){
    step='select a less prominent town';
    assert((await jump.boundingBox()).height>=44);
    await press(jump);await p.waitForURL(r.origin+path+'#area-find');
    await p.waitForFunction(()=>{
     const el=document.getElementById('rc-area'),box=el.getBoundingClientRect();
     return el.contains(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2));
    });
    const [region,kind,name,service]=examples658[width];
    await q('#rc-area').selectOption(region);await q('#rc-kind').selectOption(kind);
    assert((await q('#rc-heading').innerText()).includes(name));
    assert.equal(await q('#rc-service').getAttribute('href'),service);
    assert.equal(await q('#rc-contact').getAttribute('href'),'/contact?type='+kind+'#mail-form');
    assert(await q('#rc-cases').isHidden());
    row.selected=region;await fit();
    if(width===390){
     step='contact options after scrolling';
     await p.waitForFunction(()=>!document.querySelector('.mobile-fixed').classList.contains('row651'),null,{timeout:3500});
     assert.equal(await q('.mobile-fixed :is(.fixed-call,.fixed-line,.fixed-mail):visible').count(),3);
     row.restored=true;await snap('picker');
    }
   }
   step='existing overview destination';
   await press(q('#r21-local-index a[href="#r16-area-overview"]'));
   await p.waitForURL(r.origin+path+'#r16-area-overview');
   // Poll from the runner also in the JS-disabled case. No programmatic scrolling.
   for(let i=0;i<25;i++){
    row.returned=await root.locator('dd span').first().evaluate(item=>{
     const a=item.getBoundingClientRect();
     return item.contains(document.elementFromPoint(a.left+a.width/2,a.top+a.height/2));
    });
    if(row.returned)break;
    await p.waitForTimeout(100);
   }
   assert(row.returned,'overview destination hidden');
   if(width===390&&js){
    step='enlarged text';
    await p.evaluate(()=>{
     const ns=[...document.querySelectorAll('.town658 h1,.town658 h1 span,#r16-area-overview :is(h2,span,dt,dd,p,strong)')];
     const sizes=ns.map(n=>parseFloat(getComputedStyle(n).fontSize));
     ns.forEach((n,i)=>n.style.setProperty('font-size',sizes[i]*2+'px','important'));
    });
    await fit();
    row.clips=await root.evaluate(scope=>[...scope.querySelectorAll('dt,dd,dd span,h2,p')].filter(n=>{
     const a=n.getBoundingClientRect();return a.left<-1||a.right>innerWidth+1||n.scrollWidth>n.clientWidth+2&&getComputedStyle(n).display!=='inline';
    }).map(n=>n.tagName+' '+n.innerText.slice(0,35)));
    assert.deepEqual(row.clips,[]);await snap('double');
   }
  }catch(e){row.errors.push(step+' '+e.message.slice(0,260));await snap(js?'error':'native-error').catch(()=>{});}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  await c.close();
 }
}

// Included after const out=[]; try{ in qa/first-release-browser.mjs.
// Never scroll or focus from the test after activation. Measuring focus alone missed this regression.
if(/^r(658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const path='/contact?type=aircon&memo=paste#mail-form';
 for(const motion of ['reduce','no-preference']){
  for(const [width,delay] of [[320,200],[320,1600],[390,1600],[1280,1600]]){
   const height=width===320?700:860,mobile=width<700;
   const row={engine,width,height,path,js:true,mail658:true,motion,delay,samples:[],errors:[],failedLocal:[]};
   const ctx=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:motion});
   await ctx.route('**/*',route=>{
    const req=route.request(),url=new URL(req.url());
    if(req.url().includes('QA658DRAFT')){row.errors.push('draft in URL');return route.abort();}
    if(url.origin!==r.origin||url.pathname.startsWith('/cdn-cgi/'))return route.abort();
    if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected local '+req.method());return route.abort();}
    return route.continue();
   });
   const p=await ctx.newPage();
   p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(30000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,130)));
   p.on('response',v=>{if(new URL(v.url()).origin===r.origin&&v.status()>=400)row.failedLocal.push([v.status(),new URL(v.url()).pathname]);});
   const screenshot=()=>p.screenshot({path:dir+'/'+engine+'-'+width+'-mail658-'+motion+'-'+delay+'.png'});
   let step='load';
   try{
    const res=await p.goto(r.origin+path,{waitUntil:'domcontentloaded'});
    assert.equal(res.status(),200);
    if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
    const btn=p.locator('#pasteNote656 button'),field=p.locator('#kdc-detail');
    await btn.waitFor();await p.waitForTimeout(delay);
    assert.equal(await field.inputValue(),'');
    // One case starts with a saved local draft in the textarea, without moving focus.
    const draft=width===390&&motion==='no-preference'?'QA658DRAFT':'';
    if(draft)await field.evaluate((el,text)=>{el.value=text;},draft);
    step='activate';
    if(mobile)await btn.tap();else await btn.click();
    const start=Date.now();
    for(const ms of width===320&&motion==='reduce'?[800,3500]:[800]){
     step='position '+ms;
     await p.waitForTimeout(Math.max(0,start+ms-Date.now()));
     const sample=await field.evaluate(el=>{
      const box=el.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
      const v=window.visualViewport;
      return {top:Math.round(box.top),bottom:Math.round(box.bottom),scroll:Math.round(scrollY),
       focus:document.activeElement===el,hit:document.elementFromPoint(x,y)===el,
       visible:!v||y>=v.offsetTop&&y<v.offsetTop+v.height};
     });
     row.samples.push({...sample,ms:Date.now()-start});
     assert(sample.focus&&sample.hit&&sample.visible,'field not reachable '+JSON.stringify(sample));
     assert.equal(await field.inputValue(),draft);
     assert.equal(p.url(),r.origin+path);
    }
    if(motion==='reduce'&&delay===1600)await screenshot();
   }catch(e){
    row.errors.push(step+' '+String(e.message).slice(0,210));
    await screenshot().catch(()=>{});
   }
   await ctx.close();
   row.pass=!row.errors.length&&!row.failedLocal.length;
   out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
 }
}

// Confirm R657's existing indices plus every new district on a real same-tab handoff.
// No user message, analytics request, POST, external navigation or contact submission.
if(/^r(658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const towns=[
  ['yahatanishi','八幡西区','aircon','mail'],
  ['nakama','中間市','drum','mail'],
  ['nogata','直方市','refrigerator','memo'],
  ['mizumaki','遠賀郡水巻町','aircon','multi'],
  ['onga','遠賀郡遠賀町','refrigerator','memo',true],
  ['ashiya','遠賀郡芦屋町','drum','mail'],
  ['okagaki','遠賀郡岡垣町','aircon','pair'],
  ['wakamatsu','若松区','refrigerator','memo'],
  ['yahatahigashi','八幡東区','aircon','memo',true],
  ['kokurakita','小倉北区','refrigerator','mail'],
  ['kokuraminami','小倉南区','aircon','multi'],
  ['tobata','戸畑区','drum','memo'],
  ['moji','門司区','aircon','mail'],
  ['kurate','鞍手郡鞍手町','aircon','memo'],
  ['kotake','鞍手郡小竹町','refrigerator','memo'],
  ['miyawaka','宮若市','drum','mail',true],
  ['munakata','宗像市','aircon','pair'],
  ['iizuka','飯塚市','drum','memo']
 ];
 const valueOf=(ac,town)=>town[ac?0:1];
 const product={aircon:'/aircon',refrigerator:'/refrigerator',drum:'/drum-washing-machine'};
 for(const [idx,[id,name,kind,route,via=false]] of towns.entries()){
  const width=[390,320,1280][idx%3],height=width===320?700:844,mobile=width<700;
  const ac=kind==='aircon',path=product[kind];
  const row={engine,width,height,js:true,path,region658:true,id,kind,route,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin!==r.origin||u.pathname.startsWith('/cdn-cgi/'))return route.abort();
   if(!['GET','HEAD'].includes(req.method())||req.url().includes('QA658LOCAL')){row.errors.push('unexpected local request');return route.abort();}
   return route.continue();
  });
  const p=await c.newPage();p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
  const q=s=>p.locator(s),val=s=>q(s).inputValue();
  const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-region658-'+id+'-'+tag+'.png'});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  const press=async s=>{
   const f=q(s);
   await f.evaluate(x=>x.scrollIntoView({block:'center',behavior:'instant'}));
   if(mobile)await f.tap();else await f.click();
  };
  const arrive=async where=>{
   await p.waitForURL(u=>u.origin===r.origin&&u.pathname===where,{timeout:12000});
   await p.waitForLoadState('load');await fit();
   const url=new URL(p.url());
   assert(![...url.searchParams.keys()].some(k=>/region|district|area|town/i.test(k)));
   assert(!decodeURIComponent(url.href).includes(name));
  };
  let step='open';
  try{
   const res=await p.goto(r.origin+(via?'/areas#area-find':path));assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   const area=ac?'#ac-mail-region':'#v-area',target=valueOf(ac,towns[idx]);
   const full=name.endsWith('区')?'北九州市'+name:name;
   if(via){
    step='from service area page';
    await q('#rc-area').selectOption(id);await q('#rc-kind').selectOption(kind);
    await press('#rc-service');await arrive(path);
    assert.equal(await val(area),target);
   }else{
    assert.equal(await val(area),'');
    await q(area).selectOption({index:idx+1});
   }
   step='select list';
   assert.deepEqual(await q(area+' option').evaluateAll(es=>es.map(e=>e.value)),['',...towns.map(t=>valueOf(ac,t))]);
   assert.equal(await val(area),target);row.index=await q(area).evaluate(e=>e.selectedIndex);assert.equal(row.index,idx+1);
   if(ac){
    step='AC draft';
    if(id==='kurate'){
     step='unknown manufacturer';
     await press('#kdc-lookup-estimate');await arrive('/estimate-prep');
     assert.equal(await val('#prep61-area'),full);
     for(const id of ['brand','model','year'])assert.equal(await val('#prep61-'+id),'');
     row.bare=true;
     await p.goto(r.origin+path);
     await q(area).selectOption(target);
     step='catalogue selection on same page';
     await q('#unit-key').fill('RASJT22RE4');
     await press('#unit-options button:first-child');
     assert.equal(await val('#unit-key'),'RAS-JT22RE4');row.model=true;
    }else{
     await q('#kdc-lookup-brand').selectOption('日立');
     await q('#kdc-lookup-cap').selectOption({index:1});
    }
    await q('#kdc-lookup-year').selectOption('2024年製');
    if(!await q('#ag-memo').evaluate(el=>el.open))await press('#ag-memo > summary');
    if(route==='pair')await press('#ag-memo .ac-pair button:nth-of-type(2)');
    assert((await val('#ag-memo textarea')).includes('地域：'+full));
    if(route==='multi'){
     step='AC to multiple';
     await press('#ag-multi');await arrive('/aircon-multiple');
     assert.equal(await val('[data-town]'),name);
     assert((await val('.mq-send textarea')).includes('地域：'+name));
     row.multi=true;
    }
   }else{
    step='appliance year';
    await q('#v-year').selectOption('2024');
    assert.equal(await val(area),target);
   }
   await fit();
   if(via){await q(area).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await snap('selected');}
   if(route==='memo'){
    step='photo and LINE draft';
    await press(ac?'#kdc-lookup-estimate':'#v-next');await arrive('/estimate-prep');
    assert.equal(await val('#prep61-type'),kind);
    assert.equal(await val('#prep61-area'),full);assert.equal(await val('#prep61-year'),'2024年製');
    if(row.model)assert.equal(await val('#prep61-model'),'RAS-JT22RE4');
    assert((await val('#prep61-output')).includes('お住まいの地域：'+full));
    if(via){await q('#prep61-area').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await snap('received');}
    if(via)await q('#prep61-area').fill('QA658LOCAL');
    await q('#prep61-type').selectOption('washing');
    assert.equal(await val('#prep61-area'),via?'QA658LOCAL':'');
    assert(!(await val('#prep61-output')).includes('お住まいの地域：'+full));
   }else{
    step='email draft';
    const fridge=kind==='refrigerator';
    if(id==='moji'){
     assert.equal(await q('.ag-hours a[href*="contact"]').getAttribute('href'),'/contact?type=aircon#mail-form');
     row.topMail=true;
    }
    await press(id==='moji'?'.ag-hours a[href*="contact"]':ac?'#ac-mail-go':fridge?'.fixed-mail':'#v-mail');await arrive('/contact');
    const expected=ac&&(id==='yahatanishi'||route==='multi')?name:full;
    assert.equal(await val('#kdc-area'),expected);
    assert.equal(await val('#kdc-detail'),'');
    assert.equal(await q('#kdc-inquiry-form input[type=checkbox]:checked').count(),0);
    if(ac){
     if(route!=='multi')assert.equal(await val('#kdc-count'),route==='pair'?'2台':'1台');
     assert.match(await val('#kdc-condition'),/日立/);
    }else if(fridge){
     assert.equal(await val('#kdc-type'),'冷蔵庫');
     assert.equal(await val('#kdc-year'),active662?'2024年製':'');for(const f of ['condition','model'])assert.equal(await val('#kdc-'+f),'');
    }else assert.match(await val('#kdc-condition'),/ドラム式洗濯機/);
    if(via){await q('#kdc-area').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await snap('received');}
    if(via)await q('#kdc-area').fill('QA658LOCAL');
    await press(fridge?'#rc-review button':'.ac-mail-review button');
    assert.equal(await val('#kdc-area'),via?'QA658LOCAL':'');
    assert.equal(await val('#kdc-condition'),'');
   }
   await fit();
   assert(await p.evaluate(()=>!JSON.stringify([window.dataLayer,location.href,localStorage,sessionStorage]).includes('QA658LOCAL')));
   row.received=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,300));await snap('failure').catch(()=>{});}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

if(/^r(657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const tasks=['subtotal','conditions','capacity','mail','fallback','revisit'];
 const path='/aircon-multiple',pasteURL=r.origin+'/contact?type=aircon&memo=paste#mail-form';
 const kinds=['refrigerator','washing','drum','tv','recorder','microwave'];
 for(const width of [320,390,1280]){
  const height=width===320?700:860,mobile=width<700;
  for(const task of tasks){
   const ctx=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
   const row={engine,width,height,js:true,path,case657:task,errors:[],failedLocal:[]};
   // Allow preview reads only (production reads only in the production run).
   // Do not pass test inputs, contact submissions or analytics to the network.
   await ctx.route('**/*',route=>{
    const req=route.request(),url=new URL(req.url());
    if(/QA657|2027-02-1[2-5]/i.test(req.url()+' '+Array.from(url.searchParams.values()).join(' '))){row.errors.push('input in request URL');return route.abort();}
    if(url.origin!==r.origin)return route.abort();
    if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected local '+req.method());return route.abort();}
    return route.continue();
   });
   const p=await ctx.newPage();
   p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(30000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
   p.on('response',v=>{if(new URL(v.url()).origin===r.origin&&v.status()>=400)row.failedLocal.push([v.status(),new URL(v.url()).pathname])});
   let step='load',copied=[];
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),memo=()=>val('.mq-send textarea'),result=()=>q('#mq-result').innerText();
   const all=q('.mq-cards fieldset'),ac=i=>all.nth(i),field=(i,k)=>ac(i).locator('[data-key="'+k+'"]');
   const cards=q('.piece656'),piece=i=>cards.nth(i),extra=(i,k)=>piece(i).locator('[data-entry="'+k+'"]');
   const choose=async(i,k,n)=>{const el=extra(i,k);await el.selectOption({index:n});const v=await el.inputValue();assert(v&&(await memo()).includes(v),'raw option '+k+' '+n);};
   const fill=async(i,opts=[6,3,1,1,1])=>{for(const [j,n] of opts.entries())await ac(i).locator('select').nth(j).selectOption({index:n});};
   const settle=()=>p.waitForTimeout(160);
   const press=async a=>{
    if(typeof a==='string')a=q(a);
    await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(75);
    if(mobile)await a.tap();else await a.click();
   };
   const snap=async(tag,loc,offset=92)=>{
    await p.evaluate(()=>document.fonts.ready.then(()=>true));await settle();
    if(typeof loc==='string')loc=q(loc);
    if(loc)for(let i=0;i<3;i++){
     await loc.evaluate((e,n)=>scrollTo({top:scrollY+e.getBoundingClientRect().top-n,behavior:'instant'}),offset);
     await settle();if(Math.abs((await loc.boundingBox()).y-offset)<4)break;
    }
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'-657.png'});
   };
   const safe=async()=>{
    const data=await p.evaluate(()=>({
     leak:/QA657|2027-02-1[2-5]/i.test(JSON.stringify([location.href,sessionStorage,localStorage,window.dataLayer,document.cookie,Array.from(document.links,a=>a.href)])),
     width:document.documentElement.scrollWidth,
     over:Array.from(document.querySelectorAll('#mix657 *,#review657 *,#mail657 *')).filter(e=>e.getBoundingClientRect().right>innerWidth+2).slice(0,4).map(e=>e.id||e.className||e.localName)
    }));
    assert(!data.leak,'unexpected transfer');assert(data.width<=width+1&&!data.over.length,'overflow '+JSON.stringify(data));
   };
   const buttons=q('#mix657 .pick657 button[data-kind]');
   const pick=async k=>{
    const prev=await cards.count();await press('#mix657 .pick657 button[data-kind="'+k+'"]');
    assert.equal(await cards.count(),prev+1);assert(await extra(prev,'model').isVisible());
    const targets=await piece(prev).locator('button,input,select').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
    row.minInput=Math.min(row.minInput??1000,...targets);assert(row.minInput>=44,JSON.stringify([k,targets]));
    assert.equal(await q('#edits657 a').count(),prev+2);
    assert.equal(await q('#list656 a[href="#mix657"]:visible').count(),prev===3?0:prev+1);
    assert.equal(await q('#mix657 .pick657 button[data-kind]:disabled').count(),prev===3?6:0);
   };
   const snapshot=()=>cards.evaluateAll(nodes=>nodes.map(n=>Array.from(n.querySelectorAll('[data-entry]'),e=>[e.dataset.entry,e.value])));
   const fixed=()=>q('.mobile-fixed .fixed-line,.mobile-fixed .fixed-mail').evaluateAll(links=>links.map(a=>[a.className,a.getAttribute('href'),a.getAttribute('target'),a.getAttribute('aria-label'),a.textContent]));
   const mixed=async()=>{
    assert.equal(await q('.mobile-fixed .fixed-line').getAttribute('href'),'#review657');
    assert.equal(await q('.mobile-fixed .fixed-mail').getAttribute('href'),'#mail657');
    assert(await q('details.ac-template').isHidden());assert(await q('#ac-mail-go').isHidden());assert(await q('#mail657').isVisible());
   };
   const review=async()=>{
    if(mobile){await press('.mobile-fixed .fixed-line');await settle();assert.equal(new URL(p.url()).hash,'#review657');}
    if(!await q('.mq-send textarea').isVisible())await press('#review657 summary');
    assert(await q('.mq-send textarea').isVisible());
   };
   const clipboard=async(bad=false)=>{
    await p.exposeFunction('capture657',s=>{copied.push(s);});
    await p.evaluate(deny=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
     writeText:async s=>{if(deny)throw new Error('denied');await window.capture657(s);}
    }})&&true,bad);
   };
   try{
    const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
    if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
    await q('#mix657').waitFor();await settle();await safe();
    assert.equal(await all.count(),2);assert.equal(await cards.count(),0);
    assert.deepEqual(await buttons.evaluateAll(a=>a.map(n=>n.dataset.kind).sort()),[...kinds].sort());
    const original=await fixed();
    await q('#multi-estimate [data-town]').selectOption('八幡西区');
    if(task==='subtotal'){
     step='first matching model';
     const model='RAS-JT22NE3',candidate=ac(0).locator('.mq-options button').filter({hasText:model}).first();
     await ac(0).locator('.mq-model input').fill(model);await candidate.waitFor({timeout:18000});await press(candidate);
     for(const [k,i] of [['year',3],['state',1],['setup',1]])await field(0,k).selectOption({index:i});
     await fill(1,[3,3,1,2,2]);assert.match(await result(),/1台の小計/);assert.match(await result(),/12,000円/);
     assert.match(await memo(),/RAS-JT22NE3[\s\S]*2台目[\s\S]*故障のため個別査定/);
     await snap('model',ac(0));await press('#more657');await settle();
     assert.equal(new URL(p.url()).hash,'#mix657');await snap('picker','#mix657');
     const sizes=await buttons.evaluateAll(a=>a.map(n=>n.getBoundingClientRect().height));
     row.minButton=Math.min(...sizes);assert(row.minButton>=44,JSON.stringify(sizes));
     step='fridge costs';await pick('refrigerator');await mixed();
     await extra(0,'year').fill('2022年製');await choose(0,'r86-ref-cooling',1);await choose(0,'r86-ref-weight',2);await choose(0,'r86-ref-carry',2);
     assert.match(await piece(0).locator('.warn656').innerText(),/搬出費/);
     const total=await result();for(const word of ['エアコン','含みません','12,000円','1台の小計'])assert(total.includes(word),word);
     assert.match(await memo(),/【追加 1】冷蔵庫[\s\S]*2022年製[\s\S]*80kg超[\s\S]*受取額/);
     assert.doesNotMatch((await memo()).split('【追加 1】')[1],/[0-9,]+円/);
     row.priceHeading=await q('#mq-result>span').evaluate(e=>{return [e.innerText,Math.round(e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight))]});
     assert.equal(row.priceHeading[0],'エアコン2台中1台の小計');assert.equal(row.priceHeading[1],1);
     assert.match(await memo(),/^エアコン2台と冷蔵庫をまとめて相談/);
     await safe();await snap('subtotal','#mq-result');await snap('fridge',piece(0));await snap('fee',extra(0,'r86-ref-weight'),126);
     step='review and copy';await review();await snap('review','#review657');await snap('mail','#mail657');
     row.corporate=await q('.kdc-ac-corporate a').evaluate(e=>[getComputedStyle(e).color,getComputedStyle(e).backgroundColor,e.getAttribute('href')]);
     assert.deepEqual(row.corporate,['rgb(255, 255, 255)','rgb(13, 120, 73)','/contact?type=aircon&audience=corporate']);
     await snap('corporate','.kdc-ac-corporate');
     await extra(0,'model').fill('QA657F');await extra(0,'memo').fill('QA657NOTE');
     const message=await memo();for(const word of ['八幡西区',model,'12,000円','QA657F','QA657NOTE'])assert(message.includes(word),word);
     await clipboard();await press('#multi-estimate [data-copy]');await settle();assert.deepEqual(copied,[message]);
     assert.equal(new URL(p.url()).pathname,path);row.subtotal=true;
    }else if(task==='conditions'){
     step='drum and transport';await fill(0);await fill(1);await pick('drum');
     await extra(0,'model').fill('QA657D');await choose(0,'r86-drum-bolts',2);await choose(0,'r86-drum-carry',3);
     assert.match(await piece(0).locator('.warn656').innerText(),/固定ボルト/);
     assert.doesNotMatch(await q('#mq-dates p').textContent(),/LINE用の相談文だけ/);
     const extraText=(await memo()).split('【追加 1】')[1];assert.match(extraText,/QA657D/);
     const preserve=async()=>{assert.equal((await memo()).split('【追加 1】')[1],extraText);await mixed();};
     const noPrice=async()=>{
      assert.doesNotMatch(await result(),/[0-9,]+円/);assert.doesNotMatch(await memo(),/[0-9,]+円/);
      assert.equal(await q('.mq-breakdown [data-reason="0"]').count(),0);await preserve();
     };
     step='height';assert.match(await result(),/24,000円/);await field(1,'setup').selectOption({index:4});
     assert.match(await result(),/12,000円/);assert.match(await result(),/取り外し対象外 1台/);
     assert.doesNotMatch(await memo(),/24,000円/);assert.match(await memo(),/2台目[\s\S]*高所[\s\S]*取り外し対象外/);await preserve();
     step='power';await q('#mq-power').selectOption('stopped');await noPrice();
     await field(1,'setup').selectOption({index:1});await q('#mq-power').selectOption('unknown');await noPrice();
     step='dates';await q('#mq-power').selectOption('planned');assert.match(await result(),/24,000円/);
     await q('#v-stop').fill('2027-02-13');await q('#v-exit').fill('2027-02-14');await q('#v-visit').fill('2027-02-15');
     await noPrice();assert.match(await result(),/電気停止の当日以降/);assert.match(await result(),/退去日より後|退去後/);await safe();
     await q('#v-visit').fill('2027-02-12');assert.match(await result(),/24,000円/);
     assert.doesNotMatch(await memo(),/停止の当日|退去日より後|2027-02-15/);await preserve();row.conditions=true;
    }else if(task==='capacity'){
     step='ten ACs';await fill(0);await fill(1,[3,3,1,2,2]);for(let i=2;i<10;i++)await press('#multi-estimate [data-add]');
     await fill(9);assert.equal(await all.count(),10);assert(await q('#multi-estimate [data-add]').isDisabled());
     assert.equal(await q('.mq-cards [data-duplicate]:disabled').count(),10);
     step='other four';await pick('washing');await choose(0,'r86-wash-carry',4);
     assert.match(await piece(0).locator('.warn656').innerText(),/費用がかかります/);
     await pick('tv');await choose(1,'r118-tv-screen',3);assert.match(await piece(1).locator('.warn656').innerText(),/通常の買取対象外/);
     await pick('recorder');await choose(2,'r118-rec-disc',3);await pick('microwave');
     for(let i=0;i<4;i++){await extra(i,'model').fill('QA657M'+i);await extra(i,'memo').fill('QA657NOTE'+i);await extra(i,'year').fill((2020+i)+'年製');}
     const before=await memo(),fields=await snapshot();assert.match(before,/10台目[\s\S]*日立/);
     assert.match(before,/重量80kg超・特殊な搬出の相談が必要/);assert.match(before,/ディスク読み込み不良・エラーあり/);
     assert.match(before,/通常の買取対象外/);assert.match(before,/【追加 4】電子レンジ/);
     for(let i=0;i<4;i++)assert(before.includes('QA657M'+i)&&before.includes('QA657NOTE'+i));
     assert.equal((before.match(/【追加 /g)||[]).length,4);assert.match(await result(),/24,000円/);await safe();
     step='undo extra';await press(piece(1).locator('button'));assert.equal(await cards.count(),3);
     assert.equal(await q('#mix657 .pick657 button[data-kind]:enabled').count(),6);
     assert.doesNotMatch(await memo(),/QA657M1|QA657NOTE1|通常の買取対象外/);assert.match(await memo(),/【追加 3】電子レンジ/);
     await press('#undo656');assert.equal(await q('#mix657 .pick657 button[data-kind]:disabled').count(),6);
     assert.deepEqual(await snapshot(),fields);assert.equal(await memo(),before);
     step='undo AC';await press(ac(0).locator('[data-remove]'));assert.equal(await all.count(),9);assert.match(await result(),/12,000円/);
     assert.deepEqual(await snapshot(),fields);await press('#multi-estimate [data-undo]');assert.equal(await all.count(),10);
     assert.equal(await memo(),before);assert.deepEqual(await snapshot(),fields);
     // Exercise the defensive limit synthetically, without claiming a normal entry can reach it.
     step='synthetic length limit';await clipboard();
     const long='QA657'+('あ'.repeat(3996));
     await q('.mq-send textarea').evaluate((el,v)=>{el.value=v;},long);await press('#copyMail657');
     assert.match(await q('#mailStatus657').innerText(),/4,?000/);assert.deepEqual(copied,[]);assert.equal(await memo(),long);
     assert.equal(new URL(p.url()).pathname,path);assert.deepEqual(await snapshot(),fields);row.syntheticLimit=true;row.capacity=true;
    }else if(task==='mail'||task==='fallback'){
     step='mail routing';await fill(0);await fill(1,[3,3,1,2,2]);const base=await memo();
     await pick('tv');await extra(0,'model').fill('QA657TV');await extra(0,'memo').fill('QA657NOTE');await choose(0,'r118-tv-screen',3);
     await mixed();if(mobile){await press('.mobile-fixed .fixed-mail');await settle();assert.equal(new URL(p.url()).hash,'#mail657');}
     const text=await memo();assert.match(text,/八幡西区[\s\S]*12,000円[\s\S]*【追加 1】テレビ[\s\S]*QA657TV[\s\S]*QA657NOTE/);
     await safe();await clipboard(task==='fallback');await press('#copyMail657');
     if(task==='mail'){
      step='manual paste';await p.waitForURL(pasteURL);await q('#pasteNote656').waitFor();assert.deepEqual(copied,[text]);
      assert.equal(await val('#kdc-type'),'エアコン');assert.equal(await val('#kdc-detail'),'');assert.equal(await val('#kdc-model'),'');
      await snap('paste','#pasteNote656');await press('#pasteNote656 button');assert(await q('#kdc-detail').evaluate(e=>e===document.activeElement));
      await snap('detail','#pasteHelp656');await q('#kdc-detail').fill(copied[0]);assert.equal(await val('#kdc-detail'),text);
      assert.equal(p.url(),pasteURL);row.mail=true;
     }else{
      step='copy denied';await q('#paste657').waitFor();assert.deepEqual(copied,[]);
      assert.equal(new URL(p.url()).pathname,path);assert.equal(await memo(),text);assert.equal(await q('#paste657').evaluate(a=>a.href),pasteURL);
      assert.match(await q('#mailStatus657').innerText(),/コピーでき|長押し|手動/);assert(await q('#lineHelp657').isHidden());await snap('fallback','#mail657');
      await extra(0,'model').fill('QA657NEW');assert(await q('#paste657').isHidden());assert(await q('#lineHelp657').isVisible());assert.doesNotMatch(await memo(),/QA657TV/);
      assert.match(await memo(),/QA657NEW/);await press('#copyMail657');await q('#paste657').waitFor();
      await field(1,'state').selectOption({index:1});assert(await q('#paste657').isHidden());assert.match(await result(),/24,000円/);
      step='original routes';await field(1,'state').selectOption({index:2});await press(piece(0).locator('button'));
      assert.equal(await cards.count(),0);assert.equal(await memo(),base);if(active662){const after=await fixed();assert.deepEqual(after[1],original[1]);assert.deepEqual(after[0],['fixed-line','#review657',null,'相談文を確認してLINEへ','相談文・LINE']);}else assert.deepEqual(await fixed(),original);
      assert(await q('#mail657').isHidden());assert(await q('details.ac-template').isVisible());assert(await q('#ac-mail-go').isVisible());await safe();
      await press('#ac-mail-go');await p.waitForURL(r.origin+'/contact?type=aircon#mail-form');
      await p.waitForFunction(()=>document.querySelector('#kdc-condition')?.value.includes('2台目'));
      assert.doesNotMatch(await val('#kdc-condition'),/QA657|テレビ/);assert.equal(await val('#kdc-detail'),'');
      assert.equal(await q('#pasteNote656').count(),0);row.fallback=true;
     }
    }else{
     step='duplicate labels';await pick('refrigerator');await extra(0,'model').fill('QA657ONE');await choose(0,'r86-ref-carry',5);
     assert.match(await piece(0).locator('.warn656').innerText(),/メゾネット/);
     await pick('refrigerator');await extra(1,'model').fill('QA657TWO');await extra(1,'memo').fill('QA657NOTE');
     const before=await memo();assert.match(before,/【追加 1】冷蔵庫[\s\S]*QA657ONE[\s\S]*メゾネット[\s\S]*【追加 2】冷蔵庫[\s\S]*QA657TWO/);
     assert.doesNotMatch(before.split('【追加 2】')[1],/QA657ONE|メゾネット/);
     step='edit return';await press(q('#edits657 a').nth(1));await settle();
     assert.equal(new URL(p.url()).hash,'#'+await piece(0).getAttribute('id'));
     await press(piece(0).locator('.see656[href="#review657"]'));await settle();assert(await q('.mq-send textarea').isVisible());
     assert.equal(await memo(),before);
     if(mobile){
      step='menu';const menu=q('header details[data-nav654]'),toggle=menu.locator('summary').first();
      await press(toggle);await settle();assert(await menu.locator('.dismiss654').isVisible());
      await press(toggle);await settle();assert(!await menu.evaluate(e=>e.open));
      await press(toggle);await settle();await press(menu.locator('.exit654'));await settle();assert(!await menu.evaluate(e=>e.open));
      assert.equal(await memo(),before);row.menu=true;
     }
     step='fresh document';await press(piece(0).locator('button'));assert.doesNotMatch(await memo(),/QA657ONE|メゾネット/);
     assert.match(await memo(),/【追加 1】冷蔵庫[\s\S]*QA657TWO/);await safe();
     await p.reload();await q('#mix657').waitFor();await settle();
     assert.equal(await cards.count(),0);assert(await q('#undo656').isHidden());assert(await q('#mail657').isHidden());
     assert.deepEqual(await fixed(),original);assert.doesNotMatch(await memo(),/QA657|【追加 |メゾネット/);row.revisit=true;
    }
    await safe();row.private=true;
   }catch(e){row.errors.push(step+' '+String(e.message).slice(0,275));await snap(task+'-fail').catch(()=>{});}
   await ctx.close();row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
 }
}

};
const laneC663=async()=>{
if(/^r(656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const old=/^r(668|669|670|671|672|673)-/.test(r.request_id)?'https://53904d9a.kitakyushu-kaden.pages.dev':'https://d1907414.kitakyushu-kaden.pages.dev';
 const tasks=['start','list','combo','appliances','mail','fallback','revisit','portrait'];
 const template='/estimate-prep';
 const extra=['aircon','refrigerator','washing','drum','tv','recorder','microwave'];
 for(const width of [320,390,1280]){
  const height=width===320?700:860,mobile=width<700,ctx=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
  await ctx.route('**/*',z=>[r.origin,old].includes(new URL(z.request().url()).origin)&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
  for(const task of tasks){
   const path=template+({combo:'?type=aircon#photo-guide',mail:'?type=refrigerator#line-memo',fallback:'?type=drum#line-memo',appliances:'?type=tv',revisit:'?type=aircon&brand=TOSHIBA&model=RAS-H221M#photo-guide',portrait:'?type=aircon'}[task]||'');
   const p=await ctx.newPage(),row={engine,width,height,js:true,path,case656:task,errors:[],failedLocal:[]};
   p.setDefaultTimeout(5400);p.setDefaultNavigationTimeout(30000);
   let step='entry';
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),output=()=>val('#prep61-output'),settle=()=>p.waitForTimeout(180);
   const click=async a=>{await a.scrollIntoViewIfNeeded();await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));if(mobile)await a.tap();else await a.click()};
   const pos=async a=>a.evaluate(e=>{const x=e.getBoundingClientRect();return [x.left,x.top,x.width,x.height,x.bottom].map(Math.round)});
   const snap=async(tag,selector)=>{
    if(selector)await q(selector).first().evaluate(e=>scrollTo({top:scrollY+e.getBoundingClientRect().top-84,behavior:'instant'}));
    await settle();await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'-656.png'});
   };
   const safe=async()=>{
    const data=await p.evaluate(()=>({
     private:!/QA656|TESTNOTE|ENTRY656/.test(JSON.stringify([location.href,sessionStorage,localStorage,window.dataLayer,Array.from(document.links,a=>a.href)])),
     width:document.documentElement.scrollWidth,
     over:[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2).slice(0,4).map(e=>e.id||e.className||e.localName)
    }));
    assert(data.private,'input leaked');assert(data.width<=width+1,'overflow '+JSON.stringify(data));row.private=true;
   };
   const pick=async k=>{await q('#pick656').selectOption(k);await click(q('#add656'));await settle();assert.equal(await val('#pick656'),'');};
   const go=async a=>{await click(q(a));await settle()};
   const piece=i=>q('.piece656').nth(i);
   const field=(i,k)=>piece(i).locator('[data-entry="'+k+'"]');
   const choose=async(i,k,n)=>field(i,k).selectOption({index:n});
   const primary=k=>q('#prep61-type').selectOption(k);
   const setClip=()=>p.evaluate(bad=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{if(bad)throw new Error('unavailable');window.temp656=text;}}});
   },task==='fallback');
   const idle=async()=>{await p.evaluate(()=>document.fonts.ready.then(()=>true));await settle()};
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
   p.on('response',v=>{if(new URL(v.url()).origin===r.origin&&v.status()>=400)row.failedLocal.push([v.status(),new URL(v.url()).pathname])});
   try{
    if(width===390&&task==='start'&&r.request_id.endsWith('-01')&&!production){
     const baseline=await p.goto(old+template);if(baseline?.ok()){
      await idle();row.before=await pos(q('#prep61-type'));await snap('before');
     }else row.baselineStatus=baseline?.status();
    }
    const resp=await p.goto(r.origin+path);assert.equal(resp.status(),200);await idle();await safe();
    if(task==='start'){
     row.picker=await pos(q('#prep61-type'));row.review=await pos(q('#quick656 a').last());
     const fixed=mobile?(await pos(q('.mobile-fixed')))[1]:height;
     assert(row.picker[3]>=44&&row.review[3]>=44&&row.review[4]<=fixed&&row.picker[4]<=fixed,JSON.stringify([row.picker,row.review,fixed]));
     assert.equal(await q('header a.home651').count(),1);
     assert.equal(await q('#prep61-type option').count(),28);
     assert.equal(await q('#r49-prep-examples').isVisible(),false);
     await snap('start');if(mobile){
      await go('header details[data-nav654] summary');assert(await q('header .dismiss654').isVisible());
      await go('header details[data-nav654] summary');assert(!await q('header details[data-nav654]').evaluate(e=>e.open));row.close=true;
     }
     await go('#quick656 a[href="#review656"]');
     await go('#prep61-copy');assert.match(await q('#prep61-copy-status').textContent(),/家電を選んで/);
     row.top=true;
    }else if(task==='list'){
     const keys=await q('#prep61-type option').evaluateAll(items=>items.map(o=>o.value).filter(Boolean));assert.equal(keys.length,27);
     row.kinds=0;
     for(const k of keys){
      step=k;await primary(k);assert.equal(await q('#prep61-photos li').count(),3);
      assert((await output()).includes('写真の候補'));
      assert.equal(await q('#r49-prep-examples').isVisible(),k==='aircon');
      assert.equal(await q('#more656').isVisible(),extra.includes(k));
      assert.equal(await q('#jump656').isVisible(),extra.includes(k));
      assert.equal(await q('#fr22-capacity-box').isVisible(),k==='refrigerator');
      await safe();row.kinds++;
     }
     row.options656=0;
     for(const [kind,selector] of [['aircon','#r88-aircon-condition select'],['tv','#r118-tv-conditions select'],['recorder','#r118-rec-conditions select']]){
      await primary(kind);
      const fields=await q(selector).evaluateAll(ss=>ss.map(f=>f.id));
      for(const id of fields){
       const e=q('#'+id);step='choice '+id;assert(await e.isVisible());
       const options=await e.evaluate(f=>[...f.options].slice(1).map(o=>({label:o.label,value:o.value,index:o.index})));
       for(const opt of options){
        await e.selectOption({index:opt.index});
        const m=await e.evaluate(f=>{
         const ctx=document.createElement('canvas').getContext('2d'),s=getComputedStyle(f);
         ctx.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
         const gap=f.getBoundingClientRect().width-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-22-ctx.measureText(f.options[f.selectedIndex].label).width;
         return [Math.floor(gap),document.documentElement.scrollWidth,f.parentElement.scrollWidth-f.parentElement.clientWidth];
        });
        assert(m[0]>=0&&m[1]<=width+1&&m[2]<=1,JSON.stringify([id,opt.index,m]));
        assert((await output()).includes(opt.value),id+' '+opt.index+' missing in memo');
        row.options656++;row.gap656=Math.min(row.gap656??1000,m[0]);
        if(id==='r88-aircon-location'&&opt.index===1)await snap('ground','#r88-aircon-condition');
       }
       await e.selectOption({index:0});
      }
     }
     assert.equal(row.options656,42);
     step='mobile network';await primary('smartphone');
     if(!await q('#r73-phone-network').isVisible())await go('#r73-phone-conditions details.r73-phone-details > summary');
     assert(await q('#r73-phone-network').isVisible());
     const index=await q('#r73-phone-network option').evaluateAll(a=>a.findIndex(x=>/^[△×]/.test(x.value)));assert(index>0);
     await q('#r73-phone-network').selectOption({index});assert(await q('#prep61-copy').isDisabled());assert(await q('#r106-gate-warning').isVisible());await primary('tv');assert(await q('#prep61-copy').isEnabled());row.gate=true;
    }else if(task==='combo'){
     step='first';await q('#prep61-area').fill('北九州市八幡西区');await q('#prep61-brand').fill('日立');await q('#prep61-model').fill('ENTRY656');await q('#prep61-memo').fill('TESTNOTE');
     await q('#r124-aircon-bundle').evaluate(f=>{f.selectedIndex=1;f.dispatchEvent(new Event('change',{bubbles:true}))});
     assert.match(await output(),/エアコンのみ/);
     await go('#jump656');await pick('refrigerator');step='refrigerator';
     assert.equal(await q('#r124-aircon-bundle').isVisible(),false);assert.doesNotMatch(await output(),/エアコンのみ/);
     await field(0,'model').fill('QA656R');await field(0,'year').fill('2024年製');await choose(0,'r86-ref-weight',2);await choose(0,'r86-ref-carry',5);
     let t=await output();for(const word of ['北九州市八幡西区','日立','ENTRY656','TESTNOTE','QA656R','2024年製','80kg超','メゾネット','受取額'])assert(t.includes(word),word);
     assert.equal(t.split('北九州市八幡西区').length,2);assert(!/[0-9,]+円/.test(t));
     assert((await pos(q('#add656')))[3]>=44&&(await pos(piece(0).locator('button')))[3]>=44);
     await snap('added','.piece656');await snap('fee','.piece656 [data-entry="r86-ref-weight"]');await safe();
     await pick('drum');step='drum';await field(1,'model').fill('QA656D');await choose(1,'r86-drum-bolts',2);await choose(1,'r86-drum-carry',3);
     t=await output();assert.match(t,/追加 1】冷蔵庫[\s\S]*QA656R[\s\S]*追加 2】ドラム式洗濯機[\s\S]*QA656D/);assert.match(t,/ボルト/);
     await snap('review','#review656');
     const lineBox=await pos(q('#r155-line-open')),copyBox=await pos(q('#prep61-copy')),helpBox=await pos(q('.r29-select-memo'));
     assert(lineBox[3]>=44&&copyBox[3]>=44&&helpBox[3]>=44);
     assert(helpBox[1]-Math.max(lineBox[4],copyBox[4])>=5,JSON.stringify([copyBox,lineBox,helpBox]));
     row.tapSpace=helpBox[1]-Math.max(lineBox[4],copyBox[4]);await click(piece(0).locator('button'));step='remove';assert.doesNotMatch(await output(),/QA656R|メゾネット/);assert.match(await output(),/追加 1】ドラム/);
     await go('#undo656');assert.equal(await field(0,'model').inputValue(),'QA656R');assert.equal(await field(1,'model').inputValue(),'QA656D');
     await field(0,'model').fill('QA656F');assert.doesNotMatch(await output(),/QA656R/);assert.equal(await val('#prep61-model'),'ENTRY656');
     step='copy';await setClip();await go('#prep61-copy');assert.equal(await p.evaluate(()=>window.temp656),await output());await safe();
     await primary('washing');step='replace';assert.equal(await val('#prep61-area'),'北九州市八幡西区');assert.equal(await q('.piece656').count(),0);
     assert.doesNotMatch(await output(),/QA656|TESTNOTE|ENTRY656|メゾネット/);assert(await q('#mail656').isHidden());assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact');row.separate=true;
    }else if(task==='appliances'){
     step='two items';await pick('aircon');await choose(0,'r88-aircon-location',3);assert.match(await output(),/高所.*対象外/);await choose(0,'r88-aircon-removal',2);assert.match(await output(),/回答が異なる/);
     await choose(0,'r88-aircon-removal',1);assert.doesNotMatch(await output(),/回答が異なる/);
     await pick('washing');await choose(1,'r86-wash-carry',4);const carry=await field(1,'r86-wash-carry').inputValue();
     assert.equal(carry,'重量80kg超・特殊な搬出の相談が必要');assert((await output()).includes('搬出場所：'+carry));
     assert.match(await piece(1).locator('.warn656').innerText(),/費用がかかります/);assert.match(await output(),/費用を引いた受取額/);step='four';
     await pick('recorder');await choose(2,'r118-rec-disc',3);assert.match(await output(),/ディスク読み込み不良・エラーあり/);
     await pick('microwave');await field(3,'memo').fill('QA656M');assert.match(await output(),/QA656M/);assert(await q('#add656').isDisabled());assert.equal(await q('.piece656').count(),4);
     await safe();await click(piece(2).locator('button'));assert(await q('#add656').isEnabled());await go('#undo656');assert(await q('#add656').isDisabled());
     await primary('drum');await pick('tv');await choose(0,'r118-tv-screen',3);assert.match(await output(),/通常の買取対象外/);assert.doesNotMatch(await output(),/QA656M/);row.four=true;
    }else if(task==='mail'||task==='fallback'){
     step='mail';await q('#prep61-area').fill('八幡西区');await q('#prep61-model').fill('ENTRY656');await pick('tv');
     await field(0,'model').fill('QA656TV');await field(0,'memo').fill('TESTNOTE');
     assert(await q('#fr22-mail-handoff').isHidden());assert.match(await output(),/QA656TV/);await safe();await setClip();
     if(task==='mail'){
      await snap('mail','#mail656');await snap('below','#r07-access-photos');await go('#copyMail656');await p.waitForURL(r.origin+'/contact?type=refrigerator&memo=paste#mail-form');
      await q('#pasteNote656').waitFor();assert.equal(await val('#kdc-detail'),'');assert.equal(await val('#kdc-model'),'');
      await snap('paste','#pasteNote656');await go('#pasteNote656 button');assert(await q('#kdc-detail').evaluate(e=>e===document.activeElement));
      await q('#kdc-detail').fill('本人の追記');await q('#kdc-type').selectOption({index:1});assert.equal(await val('#kdc-detail'),'本人の追記');assert(await q('#pasteNote656').isHidden());row.paste=true;
     }else{
      await go('#copyMail656');await q('#paste656').waitFor();assert.match(await q('#mailStatus656').innerText(),/自動でコピーできません/);
      assert.match(await output(),/TESTNOTE/);assert.equal(new URL(p.url()).pathname,template);
      await field(0,'model').fill('QA656new');assert(await q('#paste656').isHidden());await click(piece(0).locator('button'));assert(await q('#fr22-mail-handoff').isVisible());
      assert.equal(await val('#prep61-model'),'ENTRY656');row.stay=true;
     }
    }else if(task==='revisit'){
     step='arrival';assert(await q('#r27-received').isVisible());assert.equal(await val('#prep61-model'),'RAS-H221M');await q('#prep61-area').fill('中間市');await pick('drum');await field(0,'memo').fill('TESTNOTE');
     await q('#prep61-model').fill('QA656A');assert.match(await output(),/QA656A/);assert.doesNotMatch(await output(),/RAS-H221M/);
     await safe();await p.reload();await idle();assert(!await q('.piece656').count());assert.doesNotMatch(await output(),/TESTNOTE|QA656A/);row.fresh=true;
    }else{
     step='photo';assert(await q('#r27-received').isHidden());await snap('air');await snap('photos','#r49-prep-examples');
     const imgs=await q('#r49-prep-examples img').evaluateAll(list=>list.map(i=>i.complete&&i.naturalWidth>0));assert.equal(imgs.length,3);assert(imgs.every(Boolean));
     await q('#prep61-model').fill('QA656A');await pick('refrigerator');await field(0,'memo').fill('TESTNOTE');
     if(mobile){
      await go('header details[data-nav654] summary');await go('header details[data-nav654] summary');assert(!await q('header details[data-nav654]').evaluate(e=>e.open));
      assert.equal(await field(0,'memo').inputValue(),'TESTNOTE');row.menu=true;
     }
     await p.evaluate(()=>{for(const e of document.querySelectorAll('.intro656 *,#quick656 a,#more656 :is(h3,p,button),.back656 a'))e.style.setProperty('font-size','22px','important')});
     await safe();row.scaled=true;
    }
    await safe();
   }catch(e){row.errors.push(step+' '+String(e.message).slice(0,270));await snap(task+'-fail').catch(()=>{});}
   row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await p.close();
  }
  await ctx.close();
 }
}

if(/^r(655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const paths655={mix:'/aircon-multiple',max:'/aircon-multiple',year:'/aircon-multiple',when:'/aircon-multiple',model:'/aircon-multiple',remove:'/aircon-removal',nogata:'/nogata-aircon',photo:'/yahatanishi-aircon',coldCarry:'/estimate-prep?type=refrigerator#line-memo',washCarry:'/estimate-prep?type=washing#line-memo',drumCarry:'/estimate-prep?type=drum#line-memo',drumMail:'/drum-washing-machine#visit-check'};
 for(const width of [320,390,1280]){
  const height=width===320?700:860,touch=width<700;
  const ctx=await b.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'ja-JP',deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
  await ctx.route('**/*',z=>new URL(z.request().url()).origin===r.origin&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
  for(const [task,path] of Object.entries(paths655)){
   const p=await ctx.newPage(),row={engine,width,height,js:true,path,case655:task,errors:[],failedLocal:[]};
   p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(30000);
   let step='start';
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),settle=()=>p.waitForTimeout(170);
   const safe=async()=>{
    assert(await p.evaluate(()=>!/QA_LOCAL_ONLY|2027-02-1[0-5]|QXY655/.test(JSON.stringify([location.href,sessionStorage,localStorage,window.dataLayer]))),'unexpected transfer');
    const errWidth=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1?[innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(-5).map(e=>[e.id||e.tagName,e.className,e.offsetWidth])]:null);
    assert(!errWidth,'viewport '+JSON.stringify(errWidth));
   };
   const set=(loc,i)=>loc.selectOption({index:i});
   const click=async x=>{await x.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(75);await(touch?x.tap():x.click());};
   const snap=async(label,el,align=94)=>{
    if(width!==390&&!(width===320&&label==='mixed'))return;
    await p.evaluate(()=>document.fonts.ready.then(()=>true));await settle();
    for(let attempt=0;attempt<3;attempt++){
     await el.evaluate((e,offset)=>scrollTo({top:scrollY+e.getBoundingClientRect().top-offset,behavior:'instant'}),align);await settle();
     const rect=await el.boundingBox();if(Math.abs(rect.y-align)<3)break;
    }
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+label+'-655.png'});
   };
   const fs655=q('.mq-cards fieldset'),item=i=>fs655.nth(i),key=(i,k)=>item(i).locator('[data-key='+k+']'),lines=q('.mq-breakdown li'),result=q('#mq-result'),memo=()=>val('#multi-estimate textarea');
   const fill=async(i,nums)=>{for(const [j,n] of nums.entries())await set(item(i).locator('select').nth(j),n)};
   const valid=[6,3,1,1,1],fee=()=>result.innerText();
   const v=date=>q('#v-visit').fill(date?'2027-02-'+date:'');
   const conflict=async()=>{await q('#v-stop').fill('2027-02-13');await q('#v-exit').fill('2027-02-14');await v(15);};
   const both=s=>{assert.match(s,/電気停止の当日以降/);assert.match(s,/退去後|退去日より後/)};
   const review=async i=>{
    const btn=lines.nth(i).locator('button');
    const h=(await btn.boundingBox()).height;assert(h>=44);row.button=h;
    await click(btn);await settle();
    assert(await p.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return r.top>61&&r.bottom<innerHeight-60&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}),'target obscured');
    return p.evaluate(()=>document.activeElement.dataset.key||document.activeElement.type);
   };
   const email=async()=>{
    await safe();await click(q('#ac-mail-go'));
    await p.waitForURL(r.origin+'/contact?type=aircon#mail-form');await p.waitForLoadState('load');
    await q('.ac-mail-review').waitFor();await safe();
    const msg=await val('#kdc-condition');assert.doesNotMatch(msg,/2027-02|円|QXY655|QA_LOCAL_ONLY/);
    assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:ac-mail:1')));row.email=true;
    return msg;
   };
   const cancel=async()=>{
    const msg=await val('#kdc-condition');
    await q('#kdc-condition').fill(msg+'\n追記は保持');
    await click(q('.ac-mail-review button'));assert.equal(await val('#kdc-condition'),'追記は保持');row.cancel=true;
   };
   p.on('pageerror',e=>row.errors.push(String(e).slice(0,180)));
   p.on('response',z=>{if(z.status()>=400&&new URL(z.url()).origin===r.origin)row.failedLocal.push(new URL(z.url()).pathname)});
   try{
    const res=await p.goto(r.origin+path);assert.equal(res.status(),200);if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
    step=task+' initial';await safe();
    if(task==='mix'){
     assert(await q('.mq-breakdown').isHidden());
     await fill(0,valid);await fill(1,[3,3,1,2,2]);
     await click(item(1).locator('.mq-jump'));await settle();
     assert.match(await fee(),/1台の小計/);assert.match(await fee(),/12,000円/);assert.match(await fee(),/全台の合計ではありません/);
     assert.match(await lines.first().innerText(),/日立[\s\S]*12,000円/);
     assert.match(await lines.nth(1).innerText(),/2台目[\s\S]*故障のため個別査定/);
     assert.match(await memo(),/2台目[\s\S]*要確認（計算外） 故障のため個別査定/);
     assert.match(await memo(),/追加費用の有無/);await safe();
     const pos=await lines.nth(1).boundingBox();row.second=[Math.round(pos.y),Math.round(pos.y+pos.height)];
     if(width===390)assert(row.second[1]<height-66&&row.second[0]>64,JSON.stringify(row.second));
     await snap('mixed',result);
     step='edit fault';assert.equal(await review(1),'state');
     assert(await item(1).locator('.mq-return').isVisible());
     await set(key(1,'state'),1);await click(item(1).locator('.mq-return'));await settle();
     assert.match(await fee(),/概算合計/);assert.match(await fee(),/24,000円/);assert.doesNotMatch(await memo(),/故障|計算外/);
     await snap('resolved',result);
     step='excluded';await set(key(1,'setup'),4);
     assert.match(await fee(),/取り外し対象外 1台/);assert.doesNotMatch(await fee(),/24,000|概算合計/);assert.equal(await review(1),'setup');
     await set(key(1,'setup'),5);assert.match(await lines.nth(1).innerText(),/取り外し済み/);
     await set(key(1,'setup'),1);await set(key(1,'state'),3);
     const msg=await email();assert.match(msg,/2台目[\s\S]*油やヤニ[\s\S]*ジャンク品の個別査定/);assert.match(msg,/差し引いた受取額/);
     assert.equal(await val('#kdc-detail'),'');assert.match(await q('#kdc-condition').evaluate(e=>e.parentElement.nextElementSibling.textContent),/書き直す必要/);
     await snap('email',q('#kdc-condition'),135);await cancel();assert.doesNotMatch(await q('#kdc-condition').evaluate(e=>e.parentElement.nextElementSibling.textContent),/書き直す必要/);row.edit=true;
    }else if(task==='max'){
     await fill(0,valid);await fill(1,[6,3,1,2,1]);
     for(let j=2;j<10;j++)await q('#multi-estimate [data-add]').click();
     await fill(9,[6,3,1,1,4]);assert.equal(await lines.count(),10);assert(await q('#multi-estimate [data-add]').isDisabled());
     assert.equal(await review(9),'setup');await set(key(9,'setup'),1);assert.match(await fee(),/24,000円/);
     await safe();await click(q('.mq-breakdown a'));await settle();assert(p.url().endsWith('#mq-consult'));
     step='delete';await item(0).locator('[data-remove]').click();assert.equal(await lines.count(),9);assert.match(await lines.first().innerText(),/1台目[\s\S]*故障/);
     assert.match(await fee(),/12,000円/);await q('#multi-estimate [data-undo]').click();assert.equal(await lines.count(),10);assert.match(await fee(),/24,000円/);
     assert.match(await lines.nth(1).innerText(),/2台目[\s\S]*故障/);
     assert.equal(await review(8),'maker');
     step='ten in mail';const msg=await email();assert.match(msg,/2台目[\s\S]*ジャンク品/);assert.match(msg,/10台目[\s\S]*日立/);assert.equal(await val('#kdc-count'),'10台');await cancel();row.ten=true;
    }else if(task==='year'){
     const select=async(i,model,y)=>{
      await item(i).locator('.mq-model input').fill(model);await item(i).locator('.mq-options button').filter({hasText:model}).first().click({timeout:18000});
      await key(i,'year').selectOption(y+'年製');await set(key(i,'state'),1);await set(key(i,'setup'),1);
     };
     await select(0,'AY-L40DM2',2021);await select(1,'AN25XMS-W',2024);
     assert.match(await fee(),/18,000円/);assert.match(await lines.nth(1).innerText(),/型番と製造年/);
     assert.match(await memo(),/計算外） 型番と製造年/);
     await snap('year',result);step='year focus';assert.equal(await review(1),'year');
     const msg=await email();assert.match(msg,/2台目[\s\S]*型番と製造年/);
     await p.waitForFunction(()=>document.querySelector('#kdc-condition').value.includes('2台目の型番：AN25XMS-W'));
     await cancel();row.match=true;
    }else if(task==='model'){
     await fill(0,valid);await fill(1,valid);await item(0).locator('input').fill('QXY655');
     assert.match(await fee(),/12,000/);assert.match(await lines.first().innerText(),/未確定/);
     assert.equal(await review(0),'search');assert.doesNotMatch(await memo(),/QXY655/);await snap('focus',item(0).locator('.mq-model'),148);
     await item(0).locator('.mq-search button').click();assert.match(await fee(),/24,000/);
     await item(0).locator('input').fill('QXY655');
     const msg=await email();assert.match(msg,/1台目[\s\S]*型番が未確定/);await cancel();row.unknown=true;
    }else if(task==='drumMail'){
     const sels=q('#visit-check [data-to]');
     await set(sels.nth(1),2);await set(sels.nth(2),2);await set(sels.nth(3),1);
     assert.match(await q('#v-result').innerText(),/メゾネット/);assert.doesNotMatch(await q('#v-result').innerText(),/[0-9,]+円/);
     await click(q('#v-mail'));await p.waitForURL('**/contact?type=drum#mail-form');await q('#dc-review').waitFor();
     const text=await val('#kdc-condition');assert.match(text,/メゾネット/);assert.match(text,/80kg超/);assert.match(text,/差し引いた受取額/);assert.match(text,/ボルトがない/);
     await q('#kdc-condition').fill(text+'\n本人の追記');await click(q('#dc-review button'));assert.equal(await val('#kdc-condition'),'本人の追記');row.drumMail=true;
    }else if(['coldCarry','washCarry','drumCarry'].includes(task)){
     const [kind,part,flat,last]=({coldCarry:['refrigerator','ref',1,5],washCarry:['washing','wash',1,4],drumCarry:['drum','drum',4,7]})[task];
     if(await val('#prep61-type')!==kind)await q('#prep61-type').selectOption(kind);
     const options=q('#r86-appliance-condition > details'),carry=q('#r86-'+part+'-carry');
     const visible=async()=>{if(!await options.evaluate(e=>e.open))await click(q('#r86-appliance-condition > details > summary'));};
     await visible();
     assert.equal(await q('#fr22-capacity-box').isVisible(),kind==='refrigerator','unexpected litres');
     assert(await q('.v-short').isVisible());await safe();
     const output=()=>val('#prep61-output'),ask=/費用を差し引いた受取額/;
     const panel=q('#carry655'),photos=q('#r156-extra-photo-list'),advice=q('#prep61-advice');
     await p.evaluate(()=>document.fonts.ready.then(()=>true));
     if(part==='ref'){
      await q('#features671').evaluate(e=>e.open=true);
      assert.equal(await q('#features671 select:visible').count(),5);
     }
     const labelReport=await p.evaluate(()=>{
      const ctx=document.createElement('canvas').getContext('2d');
      const fields=[...document.querySelectorAll('.r86-appliance-fields select')].filter(e=>e.getBoundingClientRect().width);
      const options=fields.flatMap(f=>{
       const c=getComputedStyle(f),rect=f.getBoundingClientRect();
       ctx.font=c.fontWeight+' '+c.fontSize+' '+c.fontFamily;
       const available=rect.width-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-22;
       return [...f.options].slice(1).map(o=>({ok:o.hasAttribute('label')&&o.label.length<=11&&o.value===o.textContent.trim(),gap:Math.round(available-ctx.measureText(o.label).width),field:f.id}));
      });
      return {fields:fields.length,options:options.length,bad:options.filter(o=>!o.ok||o.gap<0).slice(0,3),margin:Math.min(...options.map(o=>o.gap))};
     });
     assert(labelReport.fields===(part==='drum'?4:part==='ref'?11:6)&&!labelReport.bad.length,JSON.stringify(labelReport));
     if(part==='ref')await q('#features671').evaluate(e=>e.open=false);
     row.labels=labelReport.options;row.room=labelReport.margin;
     step=task+' flat';await set(carry,flat);
     assert(await panel.isHidden());assert.match(await output(),/階段なし/);assert.doesNotMatch(await output(),ask);
     assert.doesNotMatch(await photos.textContent(),/冷蔵庫の搬出経路|縦型洗濯機の搬出|ドラム式の搬出/);
     step=task+' contradiction';
     await click(q('label:has(#prep61-stairs)'));assert(await q('#prep61-stairs').isChecked());
     assert.match(await output(),/回答に違い/);assert.doesNotMatch(await output(),/階段なし|階段での搬出がある/);
     assert.match(await advice.innerText(),/一致しません/);assert.match(await panel.innerText(),/一致しません/);
     assert((await panel.locator('button').boundingBox()).height>=44);assert((await q('#edit-carry655').boundingBox()).height>=44);
     if(part==='wash')await snap('stairs',carry,134);
     await click(panel.locator('button'));await settle();assert(await p.evaluate(()=>document.activeElement.id==='prep61-stairs'));
     await click(q('#edit-carry655'));await settle();assert(await carry.evaluate(e=>e===document.activeElement));
     await set(carry,2);assert.match(await output(),ask);assert.doesNotMatch(await output(),/回答に違い/);
     await click(q('label:has(#prep61-stairs)'));assert(!await q('#prep61-stairs').isChecked());
     step=task+' routes';
     for(let i=1;i<=last;i++){
      await set(carry,i);const t=await output();await safe();
      assert(await carry.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1}),'select crosses the screen');
      row.widthsChecked=(row.widthsChecked||0)+1;
      const exact=await carry.evaluate(e=>e.selectedOptions[0].textContent.trim());
      assert(t.includes(exact),'changed condition in memo');
      assert.equal(ask.test(t),i!==flat);assert.equal(await panel.isVisible(),i!==flat);
      if(i!==flat){assert.match(await panel.innerText(),/費用を引いた受取額/);assert.match(await photos.textContent(),/搬出/)}
      if(part==='ref'&&i===5)assert.match(await panel.innerText(),/メゾネット/);
      if(part==='drum'&&i===1)assert.match(await panel.innerText(),/メゾネット/);
      if(part==='drum'&&i===3)assert.match(await panel.innerText(),/エレベーター/);
     }
     if(part!=='wash'){
      await set(q('#r86-'+part+'-weight'),2);assert.match(await panel.innerText(),/80kg超/);assert.match(await output(),ask);
      if(part==='ref')await snap('heavy',carry,115);
      await set(carry,flat);assert.match(await output(),ask);
      await set(q('#r86-'+part+'-weight'),1);assert(await panel.isHidden());assert.doesNotMatch(await output(),ask);
     }
     await set(carry,flat);await click(q('label:has(#prep61-narrow)'));assert.match(await output(),/回答に違い/);
     await safe();step=task+' switch';await q('#prep61-type').selectOption('aircon');
     assert(!await q('#fr22-capacity-box').isVisible());row.capacity=true;
     assert.doesNotMatch(await output(),/回答に違い|差し引いた受取額|メゾネット/);assert(await panel.isHidden());assert(await q('#edit-carry655').isHidden());row.carry=true;row.routes=last;
    }else if(task==='when'){
     await fill(0,valid);await fill(1,valid);
     const noMoney=async()=>{assert.doesNotMatch(await fee(),/[0-9,]+円|小計|概算合計/);assert.doesNotMatch(await memo(),/[0-9,]+円/);assert.equal(await q('.mq-breakdown [data-reason="0"]').count(),0)};
     for(const i of [3,4]){await set(q('#mq-power'),i);await noMoney()}
     await set(q('#mq-power'),2);assert.match(await fee(),/停止前/);
     await q('#v-stop').fill('2027-02-13');assert.match(await memo(),/停止前/);
     await v(13);await noMoney();await v(12);assert.match(await fee(),/24,000/);assert.doesNotMatch(await fee(),/停止前/);
     await conflict();await noMoney();both(await fee());await snap('conflict',result);await safe();
     step='date recovery';await click(q('.mq-when'));assert(await q('#v-visit').isVisible());
     await v(12);assert.match(await fee(),/24,000/);assert.doesNotMatch(await memo(),/日時の確認|停止の当日/);
     await v('');assert.match(await fee(),/停止前/);await v(15);
     await set(q('#mq-power'),1);assert.equal(await val('#v-stop'),'');await noMoney();assert.doesNotMatch(await fee(),/電気停止の当日/);assert.match(await fee(),/退去日より後/);
     await v(14);assert.match(await fee(),/24,000/);
     await set(q('#mq-power'),2);await conflict();both(await email());await cancel();row.time=true;
    }else{
     const west=task==='photo',ng=task==='nogata';
     if(!ng){const d=q(west?'#visit-note':'#removal-note');if(!await d.evaluate(e=>e.open))await click(d.locator(':scope > summary').first());}
     if(ng){await q('#r59-town').fill('QA_LOCAL_ONLY');await set(q('#r59-count'),1);await q('#r130-extra-details').fill('QA_LOCAL_ONLY');}
     await set(q(west?'#visit-power':'#rv-power'),2);
     const localMemo=()=>val(west?'#visit-note textarea':ng?'#r59-message':'#removal-note textarea');
     await conflict();both(await localMemo());assert.match(await localMemo(),/2027-02-15/);
     await v(12);assert.doesNotMatch(await localMemo(),/停止の当日以降|退去日より後/);
     await v(15);await safe();both(await localMemo());
     if(west){
      step='photo';await click(q('a[href="/estimate-prep?type=aircon#photo-guide"]').first());await p.waitForURL('**/estimate-prep?type=aircon#photo-guide');await p.waitForLoadState('load');
      const content=await val('#prep61-output');both(content);assert.doesNotMatch(content,/2027-02/);assert.match(await q('#prep-summary').innerText(),/日程は要確認/);
      await snap('photo',q('#prep-context'));
      await click(q('#prep-forget'));assert.doesNotMatch(await val('#prep61-output'),/退去後|電気停止の当日/);row.photo=true;
     }else{
      step='schedule to email';if(!ng)await snap('removal',q('#removal-dates'));
      const text=await email();both(text);assert.match(await q('.ac-mail-review').innerText(),/日程の確認/);
      if(ng)assert.equal(await val('#kdc-area'),'直方市');
      await cancel();row.dates=true;
     }
    }
    await safe();row.private=true;
   }catch(e){row.errors.push(step+' '+String(e).slice(0,390));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+task+'-failed655.png',timeout:5500}).catch(()=>{});}
   row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await p.close();
  }
  await ctx.close();
 }
}

if(/^r(654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const context654=async(origin,width,height,js=true)=>{
  const ctx=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',javaScriptEnabled:js,serviceWorkers:'block',reducedMotion:'reduce'});
  await ctx.route('**/*',z=>new URL(z.request().url()).origin===origin&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
  return ctx;
 };
 // An earlier version is an observation only. Do not count observations as passes.
 if(!production && r.request_id==='r654-preview-20261230-01'){
  for(const [previous,origin] of [[650,'https://kitakyushu-kaden.jp'],[653,'https://1d4ea2c0.kitakyushu-kaden.pages.dev']]){
   const ctx=await context654(origin,390,844);
   for(const path of ['/','/aircon','/faq']){
    const p=await ctx.newPage(),row={engine,path,previous};p.setDefaultTimeout(6000);
    try{
     const res=await p.goto(origin+path,{timeout:25000});assert.equal(res.status(),200);
     const m=p.locator('header details').first(),btn=m.locator('summary');
     const rect=await btn.boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
     const actual=()=>m.evaluate(e=>e.open);
     await p.touchscreen.tap(x,y);row.open=await actual();
     row.label=await btn.innerText();row.aria=await btn.getAttribute('aria-label');
     await p.screenshot({path:dir+'/'+engine+'-old'+previous+'-'+(path.slice(1)||'home')+'.png'});
     await p.touchscreen.tap(x,y);row.samePositionClosed=!(await actual());
     if(row.samePositionClosed)await p.touchscreen.tap(x,y);
     if(await actual()&&await p.evaluate(()=>!document.elementFromPoint(3,189)?.closest('a,button,summary,nav,input,select,textarea,label'))){
      await p.touchscreen.tap(3,189);row.outsideClosed=!(await actual());
     }
    }catch(e){row.unknown=e.message.slice(0,110)}
    console.log('OBSERVE_MENU654 '+JSON.stringify(row));await p.close();
   }
   await ctx.close();
  }
 }
 const primary=['/','/aircon','/yahatanishi-aircon','/faq'],front=['/','/aircon','/yahatanishi-aircon','/contact','/about','/blu-ray-recorder','/television','/washing-machine','/refrigerator','/drum-washing-machine','/nakama-aircon','/nogata-aircon','/aircon-multiple'];
 const mobile=[...new Set([...front,'/washing-machine','/faq','/estimate-prep','/models','/results','/areas','/aircon-daikin','/case-hitachi-ras-wm40k2e8-yahatanishi','/home-appliances','/yahatanishi-kaden','/yahatanishi-washing-machine','/yahatanishi-refrigerator','/aircon-removal','/broken-aircon','/refrigerator-washing-machine-set','/nakama-kaden','/contact-complete'])];
 for(const [width,height,js,urls] of [[390,844,true,mobile],[320,568,true,[...primary,'/contact','/about','/blu-ray-recorder']],[844,390,true,['/','/aircon']],[390,844,false,primary]]){
  const ctx=await context654(r.origin,width,height,js);
  for(const path of urls){
   const p=await ctx.newPage(),row={engine,width,height,js,path,touch654:true,errors:[],failedLocal:[]};
   const q=s=>p.locator(s),menu=q('header details[data-nav654]'),btn=menu.locator('summary'),exit=menu.locator('.exit654'),nav=menu.locator('nav');
   const closed=async()=>{assert(!await menu.evaluate(e=>e.open));assert(!await nav.isVisible());assert(!await q('.veil654').isVisible())};
   const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
   const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-'+(path.slice(1)||'home')+'-'+tag+(js?'':'-native')+'654.png'});
   p.setDefaultTimeout(4200);p.setDefaultNavigationTimeout(30000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,170)));
   p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
   let step='open';
   try{
    const resp=await p.goto(r.origin+path);assert.equal(resp.status(),200);await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await fit();await closed();
    if(!await btn.isVisible()&&width===844){assert(await q('header :is(.desktop-nav,.ref-nav)').isVisible());row.desktop=true}
    else{
     const rect=await btn.boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
     assert(rect.width>=44&&rect.height>=44);
     const settle=()=>!js?p.waitForTimeout(80):p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
     const tap=async()=>{await p.touchscreen.tap(x,y);await settle()};
     const direct=async a=>{
      const r=await a.boundingBox(),xx=r.x+r.width/2,yy=r.y+r.height/2;
      assert(xx>0&&xx<width&&yy>0&&yy<height,'target outside viewport');
      assert(await a.evaluate((el,[x,y])=>el.contains(document.elementFromPoint(x,y)),[xx,yy]),'covered control');
      await p.touchscreen.tap(xx,yy);await settle();
     };
     await tap();assert(await menu.evaluate(e=>e.open));
     assert(await btn.locator('.dismiss654').isVisible()&&!(await btn.locator('.show654').isVisible()));
     await fit();await nav.waitFor({state:'visible'});
     if(js)await exit.waitFor({state:'visible'});
     const hit=el=>el.evaluate(a=>{const r=a.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.right),Math.round(r.bottom),a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]});
     if(primary.includes(path)||path==='/washing-machine')await snap('menu');
     row.button=await hit(btn);assert(row.button[4],JSON.stringify(row.button));
     const rr=await nav.boundingBox();row.nav=[Math.round(rr.x),Math.round(rr.y),Math.round(rr.width),Math.round(rr.height)];
     assert(rr.x>=-1&&rr.x+rr.width<=width+1&&rr.y>=y+rect.height/2-1&&rr.height>=44,JSON.stringify(row.nav));
     step='repeat at same position';await tap();await closed();row.same=true;
     if(js){
      step='bottom close';await tap();
      await nav.evaluate(n=>n.scrollTop=n.scrollHeight);row.bottom=await hit(exit);const br=await exit.boundingBox();
      assert(br.height>=44&&row.bottom[3]<=height&&row.bottom[4],JSON.stringify(row.bottom));
      const beforeBottom=await p.evaluate(()=>scrollY);await direct(exit);await closed();row.secondary=true;
      assert(Math.abs(await p.evaluate(()=>scrollY)-beforeBottom)<4,'bottom changed page scroll');
      step='tap away';await tap();await q('.veil654').waitFor({state:'visible'});
      let point=await p.evaluate(()=>{const v=document.querySelector('.veil654').getBoundingClientRect();
       if(v.top>1||v.left>1||v.right<innerWidth-1||v.bottom<innerHeight-1)return;
       for(const [x,y] of [[3,186],[10,innerHeight-8],[innerWidth-3,140]])if(document.elementFromPoint(x,y)?.matches('.veil654'))return [x,y]});
      assert(point,'no backdrop');await p.touchscreen.tap(...point);await closed();assert.equal(p.url(),r.origin+path);row.away=true;
      if(width===390&&['/faq','/about','/results','/','/yahatanishi-aircon','/aircon'].includes(path)){
       step='protect contact behind menu';
       const pt=await p.evaluate(()=>{for(const a of document.querySelectorAll('.mobile-fixed a')){
        const r=a.getBoundingClientRect();if(r.width>30&&r.height>25&&r.bottom<=innerHeight&&r.top>innerHeight-140&&a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))return [r.left+r.width/2,r.top+r.height/2];
       }});
       if(pt){
        await tap();await q('.veil654').waitFor({state:'visible'});
        assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.matches('.veil654'),pt),true,'background reachable');
        await p.touchscreen.tap(...pt);await closed();assert.equal(p.url(),r.origin+path);row.contactShield=true;
       }
      }
      step='escape';await tap();await p.keyboard.press('Escape');await closed();assert(await btn.evaluate(a=>document.activeElement===a));row.escape=true;
      if(width===390&&['/','/faq','/aircon'].includes(path)){
       step='link and return';await tap();let target=nav.locator('a[href="/results"]').first();
       await target.tap();await p.waitForURL(r.origin+'/results');await p.goBack();await closed();row.back=true;
      }
      if(width===390&&path==='/models'){
       step='input retained';await q('#model-query').fill('MSZ-GV2223');await btn.tap();await exit.tap();await closed();
       assert.equal(await q('#model-query').inputValue(),'MSZ-GV2223');row.retain=true;
      }
      if(width===390&&['/','/aircon','/yahatanishi-aircon'].includes(path)){
       step='scroll retain';await p.waitForLoadState('load');await p.waitForTimeout(250);await p.evaluate(()=>scrollTo({top:970,behavior:'instant'}));await settle();const sy=await p.evaluate(()=>scrollY);assert(sy>=900,'starting scroll depth '+sy);
       await settle();await direct(btn);await direct(exit);await closed();row.offset=[sy,await p.evaluate(()=>scrollY)];assert(Math.abs(row.offset[1]-sy)<4,'scroll changed '+row.offset);row.scroll=true;
       await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      }
     }else{await tap();await btn.tap();await closed();row.native=true}
    }
    if(js&&width<500&&front.includes(path)){
     step='visit conditions';await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await fit();
     const bottom=async s=>Math.ceil(await q(s).first().evaluate(e=>e.getBoundingClientRect().bottom));
     if(path==='/about'){
      row.map=await bottom('a.visit654');assert.match(await q('main a.visit654').getAttribute('href'),/ChIJ13WEyufPQzUR2RyX6hkmUbc/);
      if(width===390)assert(row.map<767,'map at '+row.map);assert.match(await q('main').innerText(),/お断りいただけます/);
     }else{
      const facts=q('main .trust654');assert(await facts.locator('.map651').isVisible());row.facts=await bottom('main .trust654');
      if(['/','/aircon','/yahatanishi-aircon'].includes(path)){
       row.reach=await bottom('main :is(.ref-hero-actions,.ac-ways)');
       if(width===390)assert(row.reach<767&&row.facts<1515,JSON.stringify([row.reach,row.facts]));
       if(path==='/'){row.paid=await bottom('.record651');if(width===390)assert(row.paid<767,'example at '+row.paid)}
      }
      if(width===390){
       if(path==='/'||path==='/blu-ray-recorder'){
        const number=q('main > section:first-child .kdc-call-number .kdc-number').first();assert(await number.isVisible(),'number not visible');
        row.telephone=await number.evaluate(a=>{const r=document.createRange();r.selectNodeContents(a);return r.getClientRects().length});assert.equal(row.telephone,1,'phone wraps');
       }
       step='operator';const f=facts.locator('summary');await f.tap();assert.match(await facts.innerText(),/査定は無料[\s\S]*お断りいただけます/);
       await facts.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await fit();if(primary.includes(path)||path==='/contact')await snap('terms');
       await f.tap();assert(!await facts.locator('details').evaluate(el=>el.open));
       if(path==='/'){
        step='local photos';await q('.mosaic654').tap();await p.waitForURL('**/results?region=yahatanishi#case15-filter-top');
        await p.waitForFunction(()=>document.querySelector('#case-area-filter')?.value==='八幡西区');
        assert.equal(await q('article.case-card:not([hidden])').count(),33);row.district=33;
       }
       if(path==='/contact'){
        assert.match(await q('#mail-form .recipient654').innerText(),/不用品買取 処分お任せ北九州/);
        await q('#mail-form').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await snap('form');
       }
      }
     }
    }
   }catch(e){row.errors.push(step+' '+e.message.slice(0,220));await snap('error').catch(()=>{})}
   row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await p.close();
  }
  await ctx.close();
 }
}

 for(const width of [320,390,430,1280]){
  const ctx=await b.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,locale:'ja-JP',serviceWorkers:'block'});
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
  const p=await ctx.newPage();
  for(const path of width===390?paths:['/','/television','/blu-ray-recorder','/models','/contact','/model/aircon/mitsubishi/msz-gv2223',...changed.slice(3,6),...(restored?['/aircon',direct,'/results','/yahatanishi-aircon']:[])]){
   const row={engine,width,path,errors:[]},errors=[],failed=[];
   const err=e=>errors.push(String(e.message).slice(0,160)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)failed.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',err);p.on('response',resp);
   try{
    const response=await p.goto(r.origin+path+(restored&&path.startsWith('/model/')?'?q=QA_INPUT_SENTINEL#QA_INPUT_SENTINEL':''),{waitUntil:'load',timeout:45000});
    assert.equal(response.status(),200);if(production)assert.doesNotMatch(response.headers()['x-robots-tag']||'',/noindex/i);else assert.match(response.headers()['x-robots-tag']||'',/noindex/i);
    assert(await p.title());assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
    if(restored){
    p.setDefaultTimeout(7500);
    if(changed.includes(path)){
      const hero=p.locator('main > section').first();
      await p.evaluate(()=>document.fonts.ready.then(()=>true));
      const photos={'/refrigerator':['case-yahatanishi-hitachi-r-v32tv-img_5752.webp','11,000円','/case-hitachi-r-v32tv-yahatanishi'],'/television':['case-moji-sharp-4t-c50ch1-img_5754.webp','5,000円','/case-sharp-4t-c50ch1-moji'],'/washing-machine':['aqua-front.webp','5,000円','/case-aqua-aqw-s7e4-yahatanishi']};
      if(photos[path]){
       const [file,price,to]=photos[path];
       const img=hero.locator('.subhero-image img');
       assert(await img.evaluate((el,f)=>el.naturalWidth>0&&el.currentSrc.endsWith('/'+f),file));
       const proof=hero.locator('a.kk-example');
       assert.equal(await proof.getAttribute('href'),to);assert((await proof.innerText()).includes(price));row.photo=true;
      }
      const faq=hero.locator('nav.kk-choices a');
      assert.equal(await faq.count(),path==='/'?4:2);
      const first=await hero.evaluate(el=>{
       const find=s=>el.querySelector(s),pos=e=>Math.round(e.getBoundingClientRect().bottom);
       return {tel:pos(find('a[href^="tel:"]')),line:pos(find('a[href^="https://lin.ee/"]')),nav:pos(find('nav.kk-choices')),body:document.body.scrollHeight,folds:document.querySelectorAll('.kk-extra').length}
      });row.first=first;
      if(width===390||width===320||width===1280)await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+(path.slice(1)||'home')+'.png'});
      for(const el of await hero.locator('nav.kk-choices a,a:not(.visit-open-line)[href^="tel:"],a:not(.visit-open-line)[href^="https://lin.ee/"]').all()){
       const box=await el.boundingBox();assert(box&&box.height>=44,'tap size '+await el.innerText());
       const href=await el.getAttribute('href');
       if(href.startsWith('#'))assert(await p.evaluate(id=>!!document.getElementById(id),href.slice(1)),href);
      }
      if(width===390)assert(Math.max(first.line,first.tel,first.nav)<776,JSON.stringify(first));
      for(const d of await p.locator('main details.kk-extra').all()){
       const sum=d.locator(':scope > summary');assert(await sum.isVisible());await sum.evaluate(el=>el.click());
       assert(await d.evaluate(el=>el.open&&document.documentElement.scrollWidth<=innerWidth+1),'fold overflow '+await sum.innerText());
       await sum.evaluate(el=>el.click());assert(!await d.evaluate(el=>el.open));
      }
      row.quick=true;
    }
    if(ac.includes(path)){
      const panel=p.locator('.ac-start'),editor=is629&&path==='/aircon'?p.locator('#kdc-aircon-price-lookup'):panel;
      assert.equal(await panel.count(),1);assert(await panel.isVisible());
      for(const prefix of ['tel:','https://lin.ee/']){
        const a=panel.locator('.ac-ways a[href^="'+prefix+'"]');assert(await a.isVisible());
        assert((await a.boundingBox()).height>=44);
      }
      if(width===390&&['/aircon','/yahatanishi-aircon'].includes(path)){
       await panel.scrollIntoViewIfNeeded();await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'.png'});
      }
      await editor.locator('details.ac-template > summary').click();
      const box=editor.locator('textarea');assert(await box.isVisible());
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__localCopy=text}}}));
      if(integrated&&path==='/yahatanishi-aircon'){
       await panel.locator('#visit-power').selectOption('planned');
       await panel.locator('#visit-district').selectOption({label:'永犬丸'});
       await panel.locator('.ac-pair button').nth(1).click();
       await panel.locator('.ac-positions select').nth(0).selectOption({index:1});
       await panel.locator('.ac-positions select').nth(1).selectOption({index:3});
       for(const term of ['永犬丸周辺','停止予定あり','停止予定日','1台目　室外機：地面置き','2台目　室外機：高所・屋根・壁面'])assert((await box.inputValue()).includes(term),term);
       const line=panel.locator('.visit-open-line');assert(await line.isVisible()&&(await line.boundingBox()).height>=44);
       assert(await p.evaluate(()=>!JSON.stringify(window.dataLayer||[]).includes('永犬丸')));
       row.visit=true;
      }
      await editor.locator('.ac-copy').click();
      await p.waitForFunction(()=>window.__localCopy?.length>10,undefined,{timeout:3000});
      assert.equal(await p.evaluate(()=>window.__localCopy),await box.inputValue());
      assert(await p.evaluate(()=>!JSON.stringify(window.dataLayer||[]).includes(window.__localCopy)));
      await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')}});
      await editor.locator('.ac-copy').click();
      assert(await box.evaluate(b=>b.selectionStart===0&&b.selectionEnd===b.value.length));
      await editor.locator('details.ac-template > summary').click();row.consult=true;
    }
    if(integrated&&path==='/aircon-multiple'){
      const q=p.locator('#multi-estimate'),totals=q.locator('.mq-totals');
      const choose=async(i,values)=>{for(const [j,index] of values.entries())await q.locator('fieldset').nth(i).locator('select').nth(j).selectOption({index})};
      await choose(0,[6,2,1,1,1]);await choose(1,[3,3,5,1,2]);
      assert.match(await totals.innerText(),/35,000〜37,000円/);assert.match(await totals.innerText(),/概算合計/);
      await choose(1,[3,3,5,1,4]);assert.match(await totals.innerText(),/取り外し対象外 1台/);
      assert.doesNotMatch(await totals.innerText(),/概算合計|35,000/);
      await q.locator('[data-add]').click();await choose(2,[10,3,1,1,2]);
      assert.match(await totals.innerText(),/17,000〜22,000円/);assert.match(await totals.innerText(),/小計/);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));row.multi=true;
    }
    if(integrated&&path==='/contact')assert.match(await p.locator('body').innerText(),/9:00〜19:30/);
    if(is629 && ['/refrigerator','/drum-washing-machine'].includes(path)){
      const fridge=path==='/refrigerator',code=fridge?'R-V32TV':(/^r(653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)?'ES-S7J':'ES-7S1');
      const box=p.locator('#visit-check');
      await p.locator('.kk-choices [href="#visit-check"]').click();
      if(fridge&&/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
        const get=async()=>await box.locator('#v-result').textContent();
        await box.locator('#v-code').fill('Ｒ－Ｖ３２Ｙ');
        await box.locator('#v-found button').first().click({timeout:15000});
        assert.equal(await box.locator('#v-code').inputValue(),'R-V32Y');
        assert.match(await box.locator('#v-pick strong').textContent(),/幅 540mm/);
        for(const [i,index] of [1,1,1,1].entries())await box.locator('select[data-to]').nth(i).selectOption({index});
        for(const year of ['2022','2026','','2022']){
          await box.locator('#v-year').selectOption(year);
          if(year==='2026')assert.match(await get(),/15,000円?〜25,000円/);
          else {assert.doesNotMatch(await get(),/円/);if(year)assert.match(await get(),/個別.*ラベル/);}
        }
        await box.locator('#v-code').fill('');
        assert.equal(await box.locator('#v-year').inputValue(),'');
        assert.doesNotMatch(await get(),/円/);
        assert(!((await box.locator('#v-next').getAttribute('href')).includes('R-V32Y')));
        row.coldYear651=true;
      }
      await box.locator('#v-code').fill(code);
      await box.locator('#v-found button').first().click({timeout:15000});
      await box.locator('#v-year').selectOption('2024');
      await box.locator('#v-area').selectOption({index:1});
      for(const [i,index] of [1,1,0,fridge?1:4].entries())await box.locator('select[data-to]').nth(i).selectOption({index});
      assert.match(await box.locator('#v-result').innerText(),/円/);
      await box.locator('select[data-to]').last().selectOption({index:fridge?5:1});
      assert.doesNotMatch(await box.locator('#v-result').innerText(),/円/);
      assert.match(await box.locator('#v-result').innerText(),fridge?/原則対応できません/:/室内階段/);
      await box.locator('#v-next').click();
      await p.waitForURL('**/estimate-prep?*#line-memo');
      assert.deepEqual([...new URL(p.url()).searchParams.keys()].sort(),['brand','model','type']);
      await p.locator('.v-received').waitFor();
      const memo=await p.locator('#prep61-output').inputValue();
      for(const expected of [code,'北九州市八幡西区','2024年製',fridge?'メゾネット':'室内階段'])assert(memo.includes(expected),expected);
      await p.evaluate(()=>document.fonts.ready.then(()=>true));
      const size=await p.evaluate(()=>({w:innerWidth,doc:document.documentElement.scrollWidth,items:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(el=>[el.id||el.className||el.tagName,Math.round(el.getBoundingClientRect().right)])}));
      assert(size.doc<=size.w+1,JSON.stringify(size));
      row.worksheetWidth=size.doc;
      await p.locator('#prep61-model').fill('OTHER');
      for(const id of ['area','year'])assert.equal(await p.locator('#prep61-'+id).inputValue(),'');
      row.transfer=true;
    }
    if(path===filterPath){assert.match(await p.locator('#case-result-count').textContent(),/^43件/);row.filtered=true;}
    const examples=[
     ['RAS-WM40K2E8(W)','12,000円','case-hitachi-ras-wm40k2e8-yahatanishi'],
     ['RAS-E221E1D(W)','500円','case-toshiba-ras-e221e1d-yahatanishi'],
     ['AQW-S7E4(W)','5,000円','case-aqua-aqw-s7e4-yahatanishi']];
    if(path.startsWith('/model/')){
     await p.waitForFunction(()=>window.__kdcGa4Ready===true,undefined,{timeout:5000});
     const measurement=await p.evaluate(()=>{
      const queue=()=>Array.from(window.dataLayer,x=>Array.from(x));
      const config=queue().filter(x=>x[0]==='config');
      const before=queue().length;
      document.addEventListener('click',e=>{if(e.target.closest('a[href]'))e.preventDefault()},{capture:true});
      for(const prefix of ['tel:','https://lin.ee/','/contact','/estimate-prep']){
       const a=document.querySelector('a[href^="'+prefix+'"]');
       if(a)a.click();
      }
      const events=queue().slice(before).filter(x=>x[0]==='event');
      return {single:config.length===1&&config[0][1]===window.KITAKYUSHU_GA4_MEASUREMENT_ID&&config[0][2].page_location===location.origin+location.pathname,
       tags:document.querySelectorAll('script[src^="https://www.googletagmanager.com/gtag/js?id="]').length,
       types:events.map(e=>e[2].contact_method||e[1]),
       valid:events.every(([cmd,name,payload])=>payload.page_group==='model_detail'&&payload.page_path===location.pathname&&Object.keys(payload).every(k=>['page_group','page_path','contact_method','cta_position'].includes(k))),
       form:!!document.querySelector('a[href^="/contact"]'),prep:!!document.querySelector('a[href^="/estimate-prep"]'),
       clean:!JSON.stringify(queue()).includes('QA_INPUT_SENTINEL')};
     });
     assert(measurement.single&&measurement.tags===1&&measurement.valid&&measurement.clean,JSON.stringify(measurement));
     assert.deepEqual(measurement.types,['phone','line',...(measurement.form?['contact_form_open']:[]),...(measurement.prep?['assessment_prep_click']:[])]);
     row.ga4=measurement.types;
     const block=p.locator('.local-trade,.trade-more');
     assert.equal(await block.count(),1);assert(await block.isVisible());
     const kind=await block.getAttribute('data-relation')||'list';
     const first=p.locator('.trade-row,.trade-more').first();
     if(path===direct){
       assert.equal(kind,'exact');assert.match(await block.innerText(),/4,000円/);
       assert.equal(await first.getAttribute('href'),'/results#km-toshiba-h221m');
     }
     if(path.endsWith('/ras-jt22ne3')){
       assert.equal(kind,'comparable');const s=await block.innerText();
       for(const x of ['2.2kW','12,000円','7,000円','型番未確認','この型番での成約は確認できていません'])assert(s.includes(x));
     }
     if(path.endsWith('/aqw-p7a')){assert.equal(kind,'comparable');assert.match(await block.innerText(),/5,000円/);}
     if(path.endsWith('/aqw-s7r')){assert.equal(kind,'base');assert.match(await block.innerText(),/4,000円/);}
     if(path.endsWith('/msz-gv2223')){assert.equal(kind,'list');assert.equal(await first.getAttribute('href'),filterPath);}
     if(width===390&&[direct,'/model/aircon/hitachi/ras-jt22ne3'].includes(path)){
       await block.scrollIntoViewIfNeeded();await p.screenshot({path:dir+'/'+engine+'-'+path.split('/').pop()+'.png'});
     }
     const event=await first.evaluate(a=>{const n=window.dataLayer.length;a.click();return Array.from(window.dataLayer).slice(n).find(e=>e[1]==='model_case_click')?.[2]});
     assert.equal(event?.case_relation,kind);assert.equal(event.page_path,path);
     row.relation=kind;
    }
    if(path==='/results'){
     assert.equal(await p.locator('a.trade-return[href^="/model/"]').count(),20);
     const cards=p.locator('article.case-card');
     assert.equal(await cards.count(),90);
     const count=p.locator('#case-result-count');
     assert.match(await count.textContent(),/^全90件/);
     const checkCount=async n=>assert((await count.textContent()).startsWith(n+'件'),await count.textContent());
     await p.selectOption('#case-area-filter','八幡西区');await checkCount(33);
     await p.selectOption('#case-type-filter',{label:'エアコン'});await checkCount(17);
     if(/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
       const src='#case-yahatanishi-daikin-f22dtes';
       for(const [kind,n]of [['取り外し込み',11],['故障',1],['取り外し済み',4],['故障・取り外し込み',1],['取り外し込み',11]]){
         await p.selectOption('#case-condition-filter',kind);await checkCount(n);
         assert.equal(await p.locator('article.case-card:visible').count(),n);
         assert.equal(await p.locator(src).isVisible(),kind!=='取り外し済み');
         if(kind==='取り外し込み')assert.match(await count.textContent(),/故障の記録あり1件/);
       }
       assert.equal(await p.locator(src+' .case-price strong').textContent(),'500円');
       await p.selectOption('#case-area-filter','若松区');await checkCount(4);
       assert(await p.locator('#wakamatsu-seven-aircon').isVisible());
       await p.selectOption('#case-condition-filter','故障');await checkCount(0);
       await p.locator('#case-empty-reset').click();assert.match(await count.textContent(),/^全90件/);
       await p.selectOption('#case-area-filter','八幡西区');await checkCount(33);
       row.removal651=true;
     }
     await p.selectOption('#case-type-filter',{label:'洗濯機'});await checkCount(5);
     await p.locator('#case-filter-clear').click();
     await p.selectOption('#case-photo-filter','with');await checkCount(23);
     await p.selectOption('#case-photo-filter','without');await checkCount(67);
     await p.locator('#case-filter-clear').click();
     for(const [q,amount,id] of examples){
      await p.fill('#case-word-filter',q.replaceAll('-','').toLowerCase());await checkCount(1);
      const card=p.locator('#'+id);assert(await card.isVisible(),id);
      assert.equal(await card.locator('.case-price strong').textContent(),amount);
      assert.equal(await card.locator('a.case-link').getAttribute('href'),'/'+id);
      await card.locator('button.case-compare-toggle').click();
     }
     const table=p.locator('#case-compare-table-scroll table');
     assert.equal(await table.locator('thead th').count(),4);
     for(const [q,amt] of examples){assert((await table.innerText()).includes(q));assert((await table.textContent()).includes(amt));}
     await p.locator('#case-compare-clear').click();
     await p.locator('#case-filter-clear').click();assert.match(await count.textContent(),/^全90件/);
     row.compare=true;
    }
    if(path==='/yahatanishi-aircon'){
     const count=p.locator('#kdc-y-r1-result-count');
     for(const [q,price] of examples.slice(0,2)){
      await p.fill('#kdc-y-r1-word',q);
      assert.match(await count.textContent(),/^17件中 1件/);
      assert((await p.locator('#kdc-y-r1-table tbody tr:not([hidden])').textContent()).includes(price));
     }
     await p.locator('#kdc-y-r1-reset').click();assert.match(await count.textContent(),/^17件中 17件/);
    }
    if(path==='/models'&&width===390){
     for(const [q,amount,id] of examples){
      await p.fill('#model-query',q);
      const a=p.locator('#kdc-actual-model-records a[href="/'+id+'"]');
      await a.waitFor({timeout:4000});assert((await p.locator('#kdc-actual-model-records').innerText()).includes(amount));
     }
     for(const [q,id] of [['RAS-H221M','km-toshiba-h221m'],['40V35N','yahatanishi-regza40']]){
       await p.fill('#model-query',q);
       await p.locator('#kdc-actual-model-records a[href="/results#'+id+'"]').first().waitFor({timeout:4000});
       await p.locator('#kdc-actual-model-records a[href^="/model/"]').first().waitFor({timeout:4000});
     }
     await p.fill('#model-query','');
    }
    }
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

};
const laneB661=async()=>{
 if(is634){
  const areas=['/yahatanishi-refrigerator','/yahatanishi-washing-machine','/nakama-kaden','/nakama-aircon'];
  const disposal=['/kitakyushu-appliance-disposal','/kitakyushu-refrigerator-disposal'];
  const guide='/aircon-model-year-guide';
  for(const width of [320,390,1280,375,430])for(const js of [true,false]){
   const c=await b.newContext({viewport:{width,height:860},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
   const q=s=>p.locator(s);
   const val=s=>q(s).inputValue(),sel=(s,index)=>q(s).selectOption({index});
   const fit=async()=>{
    const d=await p.evaluate(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth,excess:[...document.querySelectorAll('main *')].filter(x=>x.getBoundingClientRect().right>innerWidth+1&&x.offsetWidth).map(x=>x.id||String(x.className)).slice(0,8)}));
    assert(d.sw<=d.vw+1,'overflow '+p.url()+' '+JSON.stringify(d));
   };
   for(const path of (width===375||width===430?[guide]:[...areas,...disposal,guide])){
    const row={path,width,engine,js,extended:true,errors:[],failedLocal:[]};let step='load';
    const err=e=>row.errors.push(e.message.slice(0,200)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const home=async()=>{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await fit();
    };
    try{
     await home();
     if(js&&width===390)await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'-view.png'});
     if(areas.includes(path)){
      const area=path.startsWith('/nakama')?'中間市':'北九州市八幡西区';
      step='first screen';
      for(const prefix of ['tel:','https://lin.ee']){const rect=await q('.ac-ways a[href^="'+prefix+'"]').boundingBox();assert(rect&&rect.height>=44&&rect.height+rect.y<=860,JSON.stringify(rect));}
      if(!js)assert(await q('.lp-fallback a').first().isVisible());
      else{
       const kinds=await q('[data-product]').evaluateAll(els=>els.map(e=>e.dataset.product));
       assert.equal(kinds.length,[1,2,5,1][areas.indexOf(path)]);row.items=[];
       for(const kind of kinds){
        const panel=q('#local-'+kind);
        const choose=async()=>{
         await home();
         const btn=q('[data-pick="'+kind+'"]');if(await btn.count())await btn.click();
         for(const el of await panel.locator('select').all())await el.selectOption({index:2});
         if(kind==='bundle')for(const el of (await panel.locator('input').all()).slice(0,2))await el.check();
         await fit();
        };
        step=kind+' copy';await choose();await q('.ac-template summary').click();
        const memo=await val('.ac-template textarea');assert(memo.includes(area));
        await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>window.testCopy=v}}));
        await q('.ac-copy').click();await p.waitForFunction(()=>window.testCopy!==undefined);assert.equal(await p.evaluate(()=>window.testCopy),memo);
        await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')}});
        await q('.ac-copy').click();assert(await q('.ac-template textarea').evaluate(f=>f.selectionEnd-f.selectionStart===f.value.length));
        if(kind!=='bundle'){
         step=kind+' photo';await panel.locator('.lp-next').click();await p.waitForURL(r.origin+'/estimate-prep?type='+kind+'#line-memo');
         assert.equal(await val('#prep61-area'),area);assert((await val('#prep61-output')).includes(area));await fit();
         await q('#prep61-type').selectOption(kind==='drum'?'washing':'drum');assert.equal(await val('#prep61-area'),'');
        }
        step=kind+' form';await choose();await panel.locator('.lp-mail').click();await p.waitForURL(r.origin+'/contact?type='+kind+'#mail-form');
        assert.equal(await val('#kdc-area'),area);assert(await val('#kdc-condition'));await fit();
        if(['drum','refrigerator'].includes(kind)){
         step=kind+' visit';await choose();await q('[data-nav="'+kind+'"] a[href$="#visit-check"]').click();
         await p.waitForURL('**#visit-check');assert.equal(await val('#v-area'),area.replace('北九州市',''));await fit();
         if(width===320&&path.startsWith('/yahatanishi')){
          await q('#visit-check [data-to]').nth(kind==='drum'?0:2).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
          await p.screenshot({path:dir+'/'+engine+'-check-'+kind+'.png'});
         }
        }
        row.items.push(kind);
       }
      }
     }else if(disposal.includes(path)){
      step='disposal entry';
      for(const a of await q('.dp-tile,.dp-start .dp-primary').all()){const rect=await a.boundingBox();assert(rect&&rect.height>=44,JSON.stringify(rect));}
      if(width<700)assert(await q('.dp-fixed').isVisible());
      if(!js)assert(await q('#dp-basic').isVisible()&&!await q('#dp-check').isVisible()&&await q('.dp-routes a').first().isVisible());
      else{
       step='disposal cost';
       for(const [k,v] of [['rate','４，７３０'],['freight','1500'],['labor','0']])await q('#dp-'+k).fill(v);
       assert.match(await q('#dp-sum').innerText(),/6,230円/);await fit();
       await q('#dp-method').selectOption('1');assert.match(await q('#dp-sum').innerText(),/未入力/);
       await q('#dp-post').fill('220');assert.match(await q('#dp-sum').innerText(),/4,950円/);
       const pick=(k,v)=>q('#dp-'+k).selectOption(v);
       if(path===disposal[0]){
        step='qualification';await pick('item','1');await pick('state','2');await pick('setup','1');assert(await q('#dp-contact').isVisible());
        await pick('setup','2');assert(!await q('#dp-contact').isVisible());await pick('item','4');assert.equal(await val('#dp-state'),'0');await fit();
        const check=await p.evaluate(()=>{
         const handlers=[...document.querySelectorAll('a[href^="tel:"]')],log=()=>Array.from(window.dataLayer,x=>Array.from(x)).filter(x=>x[1]==='contact_click');
         document.addEventListener('click',e=>e.preventDefault(),{capture:true});
         return handlers.map(a=>{const before=log().length;a.click();return [a.getAttribute('href')==='tel:07054162140',log().length-before]});
        });
        assert(check.some(v=>!v[0])&&check.every(([own,n])=>n===Number(own)),JSON.stringify(check));row.callFilter=true;
       }else{
        step='refrigerator transfer';await pick('cooling','1');await pick('weight','2');await pick('carry','5');
        assert(!await q('#dp-contact').isVisible());await fit();await pick('carry','2');assert(await q('#dp-contact').isVisible());
        await q('#dp-links a[href="/refrigerator#visit-check"]').click();await p.waitForURL('**/refrigerator#visit-check');await fit();
        assert.deepEqual(await q('#visit-check [data-to]').evaluateAll(a=>a.map(x=>x.selectedIndex)),[1,0,2,2]);
       }
       row.cost=true;
      }
     }else{
      step='label proof';
      await q('#how-to-read img').evaluate(img=>img.decode());
      if(js&&width===390)await p.screenshot({path:dir+'/'+engine+'-guide-decoded.png'});
      assert(await q('#how-to-read img').evaluate(x=>x.naturalWidth===1280));assert(await q('#yl-prep').isVisible());
      if(!js)assert(!await q('#yl-pick').isVisible()&&await q('.yl-keys strong').count()===3);
      else{
       for(const goal of ['price','prep']){
        step='highlight '+goal;if(goal==='prep')await home();
        for(let i=0;i<3;i++){
         await q('.yl-keys button').nth(i).click();assert(await q('#yl-ring').isVisible());
         if(i===0&&width===390&&goal==='price'){
          await q('#how-to-read img').evaluate(img=>img.scrollIntoView({block:'center',behavior:'instant'}));
          await p.screenshot({path:dir+'/'+engine+'-guide-year.png'});
         }
         const rect=await q('#yl-ring').boundingBox();assert(rect&&rect.width>45&&rect.height>8,JSON.stringify(rect));
        }
        step='eligibility '+goal;for(const [k,v] of [['brand','日立'],['year','2022年製'],['cap','2.2kW（6畳）'],['setup','高所・屋根・壁面・はしご']])await q('#yl-'+k).selectOption(v);
        assert(!await q('#yl-price').isVisible()&&!await q('#yl-prep').isVisible());
        await sel('#yl-setup',1);await fit();step='send '+goal;await q('#yl-'+goal).click();
        await p.waitForURL(goal==='price'?'**/aircon#kdc-aircon-price-lookup':'**/estimate-prep?type=aircon#photo-guide');await fit();
        if(goal==='price'){assert.equal(await val('#kdc-lookup-year'),'2022年製');assert.match(await q('#kdc-lookup-result').innerText(),/参考額/);}
        else{assert.equal(await val('#prep61-year'),'2022年製');assert.match(await val('#prep61-output'),/2\.2kW/);await q('#prep-forget').click();assert.equal(await val('#prep61-year'),'');}
        row[goal]=true;
       }
      }
     }
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,480));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.slice(1)+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);
    row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(63[6789]|640|641|642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  for(const width of [390,320,1280,375,430])for(const js of [true,false]){
   const c=await b.newContext({viewport:{width,height:860},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(35000);
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),sel=(s,index)=>q(s).selectOption({index});
   for(const path of ['/yahatanishi-kaden','/nogata-aircon','/aircon-multiple']){
    const row={engine,path,width,js,region636:true,errors:[],failedLocal:[]};let step='load';
    const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const fit=async()=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');};
    try{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await fit();step='navigation';row.bottom=0;
     for(const el of await q('.rg-top .ac-ways a,.rg-grid a,.rg-main').all()){
      const rect=await el.boundingBox();assert(rect&&rect.height>=44,JSON.stringify(rect));
      row.bottom=Math.max(row.bottom,Math.ceil(rect.y+rect.height));
     }
     if(width===390)assert(row.bottom<=860,'first screen '+row.bottom);
     if(js&&width===390)await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'-636.png'});
     const copy=async(btn,s)=>{
      const memo=await val(s);assert(memo.length>20);
      await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.saved=t}}));
      await q(btn).click();await p.waitForFunction(()=>window.saved!==undefined);assert.equal(await p.evaluate(()=>window.saved),memo);
      await p.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error('blocked')});
      await q(btn).click();assert(await q(s).evaluate(el=>el.selectionEnd-el.selectionStart===el.value.length));
     };
     if(path==='/yahatanishi-kaden'){
      step='records';assert.equal(await q('.r58-case').count(),10);
      if(js){
       for(const [i,n] of [10,4,3,1,2,10].entries()){
        await q('.rg-filter button').nth(i%5).click();assert.equal(await q('.r58-case:visible').count(),n);
       }
       step='bundle';await q('.rg-main').click();await q('#west-set input').first().check();await q('#west-set input').nth(3).check();
       assert.match(await val('#west-set textarea'),/八幡西区[\s\S]*冷蔵庫[\s\S]*エアコン/);
       await q('#west-set input').first().uncheck();assert(!(await val('#west-set textarea')).includes('冷蔵庫'));
       await q('#west-set input').nth(2).check();await fit();
       step='copy';await copy('.ac-copy','#west-set textarea');step='email';
       await q('.lp-live a[href^="/contact"]').click();await p.waitForURL(r.origin+'/contact?type=bundle#mail-form');
       assert.equal(await val('#kdc-area'),'北九州市八幡西区');assert.match(await val('#kdc-condition'),/ドラム式洗濯機[\s\S]*エアコン/);assert.doesNotMatch(await val('#kdc-condition'),/冷蔵庫/);
       await sel('#kdc-type',1);assert.equal(await val('#kdc-condition'),'');assert.equal(await val('#kdc-area'),'');row.bundle636=true;
      }else{
       step='direct bundle';assert.equal(await q('.rg-main').getAttribute('href'),'/contact?type=bundle#mail-form');
       await q('#west-set summary').click();assert(await q('.lp-fallback a').isVisible());
       await q('.rg-main').click();await p.waitForURL(r.origin+'/contact?type=bundle#mail-form');assert(await q('#mail-form').isVisible());
      }
     }else if(path==='/nogata-aircon'&&js){
      step='unknown';assert.doesNotMatch(await val('#r59-message'),/設置中|地面|送ります/);
      await sel('#r59-unit',3);assert.match(await q('#ng-help').innerText(),/対象外/);
      await sel('#r59-unit',4);await sel('#r59-status',2);assert.match(await q('#ng-help').innerText(),/取り外した/);
      step='dates';await sel('#rv-power',2);await q('#v-stop').fill('2027-01-12');await q('#v-exit').fill('2027-01-14');await q('#v-visit').fill('2027-01-16');
      assert.match(await q('.visit-date-hint').innerText(),/退去日より後/);
      assert.match(await val('#r59-message'),/2027-01-12/);await sel('#rv-power',3);assert.doesNotMatch(await val('#r59-message'),/2027-01-12/);
      assert.match(await q('#ng-help').innerText(),/事前確認/);await fit();
      step='multiple';await sel('#r59-count',1);await q('#r130-extra-details').fill('QA_EXTRA_ONLY');assert.match(await val('#r59-message'),/QA_EXTRA_ONLY/);await sel('#r59-count',0);
      assert.doesNotMatch(await val('#r59-message'),/QA_EXTRA_ONLY/);await q('#r59-town').fill('QA_TOWN_ONLY');
      assert.equal(await val('#r59-message'),await val('.ac-template textarea'));
      step='copy';await copy('#r59-copy','#r59-message');assert(await p.evaluate(()=>!/QA_TOWN_ONLY|QA_EXTRA_ONLY|2027-01-14/.test(JSON.stringify([window.dataLayer,sessionStorage,localStorage,location.href]))));row.note636=true;
     }else if(path==='/aircon-multiple'){
      assert.match(await q('.rg-side').innerText(),/12,500円/);
      if(js){
       step='quote';await q('.rg-main').click();assert.equal(await q('#multi-estimate fieldset').count(),2);
       const f=q('#multi-estimate fieldset').first();
       for(const [j,index] of [6,2,1,1,1].entries())await f.locator('select').nth(j).selectOption({index});
       assert.match(await q('.mq-totals').innerText(),/小計/);await sel('#mq-power',3);assert.doesNotMatch(await q('.mq-totals').innerText(),/小計/);
       await sel('#mq-power',1);assert.match(await q('.mq-totals').innerText(),/小計/);row.quote636=true;
      }else assert(await q('.mq-fallback').isVisible());
     }
     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,580));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.slice(1)+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);
    row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(63[789]|640|641|642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  for(const width of [390,320,1280,375,430])for(const js of [true,false]){
   const c=await b.newContext({viewport:{width,height:860},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(35000);
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),txt=s=>q(s).innerText(),sel=(s,index)=>q('#pt-'+s).selectOption({index});
   const fit=async()=>{const dims=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert(dims[1]<=dims[0]+1,'overflow '+dims.join('/'));};
   for(const path of ['/refrigerator-washing-machine-set','/aircon-moving-sell-guide','/drum-washer-transport']){
    const row={engine,path,width,js,assist637:true,errors:[],failedLocal:[]};let step='load';
    const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    try{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await fit();step='links';
     if(js&&width===390)await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'-637.png'});
     if(path==='/drum-washer-transport'){
      assert(await q('.r40-hero a[href="/drum-washing-machine#visit-check"]').isVisible());
      assert(await q('.r40-hero a[href="/refrigerator-washing-machine-set#pair-tool"]').isVisible());
     }else{
      row.bottom=0;
      for(const el of await q('.rg-top .ac-ways a,.rg-grid a,.rg-main').all()){
       const rect=await el.boundingBox();assert(rect&&rect.height>=44,JSON.stringify(rect));
       row.bottom=Math.max(row.bottom,Math.ceil(rect.y+rect.height));
      }
      if(width===390)assert(row.bottom<=860,'first screen '+row.bottom);
      if(js){
       step='GA4';
       const flags=await p.evaluate(()=>{
        const a=document.querySelector('.ac-ways a[href^="tel:"]');
        a.addEventListener('click',e=>e.preventDefault(),{once:true});const n=window.dataLayer.length;a.click();
        const events=Array.from(window.dataLayer).slice(n).filter(e=>e[1]==='contact_click');
        return [events.length,events[0]?.[2].cta_position,events[0]?.[2].contact_method,Array.from(window.dataLayer).filter(e=>e[0]==='config').length];
       });
       assert.deepEqual(flags,[1,'hero','phone',1]);row.hero637=true;
      }
      if(path==='/refrigerator-washing-machine-set'){
       if(!js){assert.equal(await q('#pt-fallback a:visible').count(),3);assert(!(await q('#pt-copy').isVisible()));}
       else{
        step='empty';assert.doesNotMatch(await val('#pt-note'),/定格内容積|メーカーと動作/);
        await q('.rg-main').click();
        step='reference';await sel('size',4);await q('#pt-refYear').selectOption({label:'2024年製'});await sel('cooling',1);
        await sel('type',1);await q('#pt-washYear').selectOption({label:'2025年製'});await sel('capacity',2);await sel('wash',1);
        await sel('area',1);await sel('weight',1);assert.doesNotMatch(await txt('#pt-total'),/参考合計/);await sel('route',1);
        assert.match(await txt('#pt-total'),/14,000円〜29,000円/);await fit();
        if(width===390){await q('#pt-ref').evaluate(el=>el.scrollIntoView({block:'center'}));await p.screenshot({path:dir+'/'+engine+'-range-637.png'});}
        step='carry';await sel('weight',2);assert.match(await txt('#pt-tips'),/80kg超/);assert.doesNotMatch(await txt('#pt-total'),/円/);
        await sel('route',4);assert.match(await txt('#pt-tips'),/原則対応/);await sel('route',1);await sel('weight',1);
        step='drum';await sel('type',2);assert.equal(await val('#pt-capacity'),'');assert.equal(await val('#pt-washYear'),'');assert.equal(await val('#pt-weight'),'');await sel('weight',1);
        await q('#pt-washYear').selectOption({label:'2025年製'});await sel('dry',1);
        assert.doesNotMatch(await txt('#pt-total'),/円/);await sel('bolts',1);assert.match(await txt('#pt-total'),/31,000円〜74,000円/);
        await sel('dry',6);await sel('bolts',2);assert.match(await txt('#pt-tips'),/買取対象外/);assert.doesNotMatch(await txt('#pt-total'),/円/);
        await sel('dry',4);assert.match(await txt('#pt-tips'),/エラー表示/);
        await sel('cooling',2);assert.doesNotMatch(await txt('#pt-ref'),/円/);
        step='reset';await q('#pt-clear').click();assert.equal(await val('#pt-area'),'');assert.equal(await val('#pt-dry'),'');
        await sel('area',2);await sel('size',2);await sel('type',2);await sel('bolts',2);await fit();
        step='memo';const memo=await val('#pt-note');assert.match(memo,/中間市[\s\S]*ドラム式[\s\S]*ボルト なし/);
        await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.lastCopy=s}}));
        await q('#pt-copy').click();await p.waitForFunction(()=>!!window.lastCopy);assert.equal(await p.evaluate(()=>window.lastCopy),memo);
        await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')}});await q('#pt-copy').click();assert(await q('#pt-note').evaluate(f=>f.selectionEnd-f.selectionStart===f.value.length));
        assert(await p.evaluate(()=>Array.from(dataLayer).filter(e=>e[1]==='assessment_memo_copy').length===1&&!JSON.stringify(dataLayer).includes('中間市')));
        step='handoff';await q('#pt-mail').click();await p.waitForURL(r.origin+'/contact?type=bundle#mail-form');
        assert.equal(await val('#kdc-area'),'中間市');assert.match(await val('#kdc-condition'),/120〜199L[\s\S]*ドラム式[\s\S]*ボルト なし/);
        assert(await p.evaluate(()=>sessionStorage.getItem('kdc:pair:1')===null&&!JSON.stringify(dataLayer).includes('中間市')));
        await q('#kdc-type').selectOption({index:1});assert.equal(await val('#kdc-condition'),'');assert.equal(await val('#kdc-area'),'');row.pair637=true;
       }
      }else if(js){
       step='compare';await q('.rg-main').click();
       await q('#mv-move').fill('３０，０００');await q('#mv-new').fill('85,603');assert.match(await txt('#mv-out'),/55,603円/);
       await q('#mv-sale').fill('55603');assert.match(await txt('#mv-out'),/同じ/);
       await q('#mv-sale').fill('57000');assert.match(await txt('#mv-out'),/買い替えの方が初期費用を1,397円/);
       assert(await p.evaluate(()=>!/85603|85,603|57000/.test(JSON.stringify([dataLayer,location.href,sessionStorage,localStorage]))));
       await q('#mv-sale').fill('-1');assert.match(await txt('#mv-out'),/整数/);
       await q('#mv-clear').click();assert.equal(await val('#mv-new'),'');assert.doesNotMatch(await txt('#mv-out'),/55,603|1,397/);row.cost637=true;
      }else assert(await q('#mv-fallback').isVisible());
     }
     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,500));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.slice(1)+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(63[89]|640|641|642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  for(const width of [390,320,1280])for(const js of (width===390?[true,false]:[true])){
   const c=await b.newContext({viewport:{width,height:860},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   const dest='/contact?type=aircon#mail-form';
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(35000);
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),sel=(s,index)=>q(s).selectOption({index});
   const fit=async()=>{const dims=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert(dims[1]<=dims[0]+1,'overflow '+dims.join('/'));};
   for(const path of ['/yahatanishi-aircon','/aircon','/aircon-multiple','/aircon-removal','/nogata-aircon','/nakama-aircon']){
    const row={engine,path,width,js,mail638:true,errors:[],failedLocal:[]};let step='load';
    const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    try{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await fit();step='entry';assert.equal(await q('.fixed-mail').getAttribute('href'),dest);
     if(!js){
      await q('.fixed-mail').click();await p.waitForURL(r.origin+dest);
      assert(await q('#kdc-type').isVisible());assert(await q('#ac-mail-intent').isHidden());await fit();
     }else{
      let button=width===320?'.fixed-mail':'#ac-mail-go',expected=[],city='',count='';
      if(path==='/yahatanishi-aircon'){
       await q('#visit-note > summary').click();await sel('#visit-power',2);await sel('#visit-district',4);
       await q('#visit-note .ac-pair button').nth(1).click();
       await q('.ac-positions select').nth(0).selectOption({index:1});await q('.ac-positions select').nth(1).selectOption({index:3});
       city='北九州市八幡西区';expected=['停止予定','1台目の室外機：地面','2台目の室外機：高所','対象外'];count='2台';
      }else if(path==='/aircon'){
       await sel('#kdc-lookup-brand',6);await sel('#kdc-lookup-year',3);await sel('#kdc-lookup-cap',3);await sel('#ac-mail-region',2);
       city='中間市';expected=['日立','2.8kW'];count='1台';
      }else if(path==='/aircon-multiple'){
       await sel('[data-town]',3);await sel('#mq-power',3);
       await q('.mq-cards select').nth(0).selectOption({index:2});await q('.mq-cards select').nth(9).selectOption({index:5});
       city='直方市';expected=['停止済み','1台目','ダイキン','2台目','取り外し済み'];count='2台';
      }else if(path==='/aircon-removal'){
       await q('#removal-note > summary').click();await sel('#rv-power',3);expected=['停止済み'];
      }else if(path==='/nogata-aircon'){
       await sel('#r59-count',2);await sel('#r59-status',2);await sel('#r59-unit',1);await sel('#rv-power',1);
       await q('#r59-town').fill('QA_LOCAL_ONLY');await q('#r130-extra-details').fill('QA_FREE_ONLY');
       city='直方市';count='3台';expected=['要確認','使用中'];
      }else{
       await sel('[data-choice="aircon-location"]',2);await sel('[data-choice="power"]',2);
       city='中間市';expected=['二段','停止予定'];button=width<700?'.fixed-mail':'.lp-mail';
      }
      step='navigate';await fit();
      const el=q(button);assert(await el.isVisible());assert((await el.boundingBox()).height>=44);
      if(width===390&&['/aircon','/yahatanishi-aircon'].includes(path)){
       await el.evaluate(x=>x.scrollIntoView({block:'center',behavior:'instant'}));await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'-638.png'});
      }
      await el.click();await p.waitForURL(r.origin+dest);await p.waitForLoadState('load');await fit();
      step='data';assert.equal(await val('#kdc-type'),'エアコン');assert.equal(await val('#kdc-area'),city);assert.equal(await val('#kdc-count'),count);
      const body=await val('#kdc-condition');
      for(const term of expected)assert(body.includes(term),term+' '+body.slice(0,100));
      if(path==='/aircon')assert.equal(await val('#kdc-year'),'2024年製');
      assert.doesNotMatch(body,/QA_|黒崎|円/);
      assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:ac-mail:1')&&!sessionStorage.getItem('kdc:local:1')&&!/QA_|黒崎|取り外し済み|直方市|停止予定/.test(JSON.stringify([dataLayer,location.href,localStorage,sessionStorage]))));
      assert.equal(await val('#kdc-detail'),'');assert.equal(await q('#kdc-inquiry-form input[type=checkbox]:checked').count(),0);
      step='insert';const pick=q('#ac-mail-intent button').first();await pick.click();const msg=await val('#kdc-detail');assert.match(msg,/受取額/);await pick.click();assert.equal(await val('#kdc-detail'),msg);
      if(width===390&&path==='/yahatanishi-aircon'){
       await pick.evaluate(x=>x.scrollIntoView({block:'center',behavior:'instant'}));await p.screenshot({path:dir+'/'+engine+'-contact-638.png'});
       await q('#kdc-detail').fill('QA_MANUAL');await pick.click();assert((await val('#kdc-detail')).startsWith('QA_MANUAL\n'));
       await q('#kdc-area').fill('QA_EDIT');await q('.ac-mail-review button').click();assert.equal(await val('#kdc-area'),'QA_EDIT');assert.equal(await val('#kdc-condition'),'');
      }else{
       step='clear';await sel('#kdc-type',2);assert.equal(await val('#kdc-detail'),'');assert.equal(await val('#kdc-condition'),'');assert.equal(await val('#kdc-count'),'');assert.equal(await val('#kdc-area'),'');assert.equal(await val('#kdc-year'),'');assert(await q('#ac-mail-intent').isHidden());
      }
      if(width===390&&path==='/aircon'){
       step='from single';await p.goto(r.origin+path);await sel('#kdc-lookup-brand',6);await sel('#kdc-lookup-year',3);await sel('#ac-mail-region',2);
       await q('#ag-multi').click();await p.waitForURL(r.origin+'/aircon-multiple#multi-estimate');assert.equal(await val('[data-town]'),'中間市');assert.equal(await q('.mq-cards select').nth(1).inputValue(),'2024年製');
       await p.goto(r.origin+path);await sel('#kdc-lookup-brand',6);await sel('#kdc-lookup-year',3);await sel('#ac-mail-region',3);
       await q('#kdc-lookup-estimate').click();await p.waitForURL(/\/estimate-prep\?/);assert.equal(await val('#prep61-area'),'直方市');
       await q('#prep61-type').selectOption('refrigerator');assert.equal(await val('#prep61-area'),'');row.via=true;
      }
      row.carry=true;
     }
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.slice(1)+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(639|640|641|642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const paths=[["/model/aircon/hitachi/ras-gt5626d", "日立 RAS-GT5626D", "エアコン"], ["/model/aircon/daikin/an63zrp-w", "ダイキン AN63ZRP-W", "エアコン"], ["/model/washing-machine/toshiba/aw-8dp5", "東芝 AW-8DP5", "洗濯機・ドラム式洗濯機"], ["/model/refrigerator/toshiba/gr-jta41g", "東芝 GR-JTA41G", "冷蔵庫"], ["/model/washing-machine/toshiba/aw-7dh4", "東芝 AW-7DH4", "洗濯機・ドラム式洗濯機"], ["/model/drum-washing-machine/aqua/aqw-d8a-l", "AQUA AQW-D8A-L", "洗濯機・ドラム式洗濯機"], ["/model/blu-ray-recorder/panasonic/dmr-2w101", "パナソニック DMR-2W101", "ブルーレイ・DVD・HDDレコーダー／プレーヤー"], ["/model/microwave/haier/jm-17j", "ハイアール JM-17J", "電子レンジ・オーブンレンジ（家庭用・業務用）"], ["/model/television/hisense/100e70s", "ハイセンス 100E70S", "テレビ・レコーダー"], ["/model/refrigerator/hisense/hr-d15f", "", "冷蔵庫"]];
  const c=await b.newContext({viewport:{width:390,height:860},locale:'ja-JP',isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
  const p=await c.newPage();p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(35000);
  const q=s=>p.locator(s),v=s=>q(s).inputValue();
  for(const [path,code,category] of paths){
   const row={engine,path,width:390,js:true,catalog639:true,errors:[],failedLocal:[]};
   const err=e=>row.errors.push(e.message.slice(0,160)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',err);p.on('response',resp);let step='model';
   try{
    const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
    for(const [key,val] of Object.entries({region:'yahatanishi',year:'2024',state:'bad',parts:'no',access:category==='エアコン'?'high':'special'}))await q('[data-kdc-check] select[name="'+key+'"]').selectOption(val);
    step='open';await q('a[href="/contact#mail-form"]').first().click();await p.waitForURL(r.origin+'/contact#mail-form');await p.waitForLoadState('load');
    assert.equal(await v('#kdc-type'),category);assert.equal(await v('#kdc-model'),code);assert.equal(await v('#kdc-area'),'北九州市八幡西区');assert.equal(await v('#kdc-year'),'2024年製');
    const msg=await v('#kdc-condition');assert.match(msg,/故障/);assert.match(msg,/不足/);if(category==='エアコン')assert.match(msg,/高所.*対象外/);
    assert.equal(await v('#kdc-detail'),'');assert.equal(await v('#kdc-person'),'');assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:one-product:1')&&document.documentElement.scrollWidth<=innerWidth+1&&!/八幡西区|2024年製|高所作業/.test(JSON.stringify(window.dataLayer))));
    step='review';
    if(!code){
     assert.equal(await q('#catalog-choice option').count(),3);await q('#catalog-choice').selectOption({index:2});assert.equal(await v('#kdc-model'),'ハイセンス HR-D15FB');
    }
    if(!code||path.endsWith('ras-gt5626d')){
     await q('#catalog-review').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.screenshot({path:dir+'/'+engine+'-'+(code?'single':'choice')+'-639.png'});
    }
    if(category==='エアコン'){
     assert(await q('#ac-mail-intent').isVisible());await q('#kdc-model').fill('OTHER');assert.equal(await v('#kdc-model'),'OTHER');
    }else await q('#kdc-type').selectOption('エアコン');
    assert.equal(await v('#kdc-year'),'');assert.equal(await v('#kdc-condition'),'');assert.equal(await v('#kdc-area'),'');assert.equal(await q('#catalog-review').count(),0);
    row.oneProduct=true;
   }catch(e){row.errors.push(step+' '+String(e.message).slice(0,390));await p.screenshot({path:dir+'/'+engine+'-'+path.split('/').pop()+'-failure.png',timeout:4000}).catch(()=>{});}
   p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
  await c.close();
 }

 if(/^r(640|641|642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  for(const width of [390,320,375,430,1280])for(const js of [true,false]){
   const c=await b.newContext({viewport:{width,height:860},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   const dest='/contact?type=aircon#mail-form';
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(35000);
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),sel=(s,index)=>q(s).selectOption({index});
   const fit=async()=>{const dims=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert(dims[1]<=dims[0]+1,'overflow '+dims.join('/'));};
   for(const path of ['/broken-aircon','/wakamatsu-aircon']){
    const row={engine,path,width,js,flag640:true,errors:[],failedLocal:[]};let step='load';
    const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    try{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await fit();step='entry';assert.equal(await q('.fixed-mail').getAttribute('href'),dest);
     const wk=path==='/wakamatsu-aircon';
     assert(await q(wk?'#wk-real-cases':'#past-cases').isVisible());
     assert.equal(await q('.dc-card img').count(),2);assert.equal(await q('h1').count(),1);
     const ways=q('.ac-ways a');assert.equal(await ways.count(),2);
     const box=await q('.ac-ways').boundingBox();row.contactBottom=Math.round(box.y+box.height);
     if(width===390){assert(row.contactBottom<=860);assert((await q('.dc-price').boundingBox()).y<box.y);}
     for(const el of await ways.all())assert((await el.boundingBox()).height>=44);
     if(width===390&&js){
      await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'-640.png'});
      await q('.dc-cards').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await p.waitForFunction(()=>[...document.querySelectorAll('.dc-card img')].every(i=>i.naturalWidth>0));
      row.photoCheck=await p.evaluate(async()=>{
       const photos=[...document.querySelectorAll('.dc-card img')];
       await Promise.all(photos.map(x=>x.decode()));
       await document.fonts.ready;
       await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
       return photos.map(i=>[i.naturalWidth,i.naturalHeight,i.complete,i.getBoundingClientRect().width,i.getBoundingClientRect().height]);
      });
      assert(row.photoCheck.every(([w,h,done,x,y])=>w>0&&h>0&&done&&x>0&&y>0));
      await p.waitForTimeout(350);
      await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'-photos-640.png'});
     }
     if(!js){
      assert(await q('#dc-check').isHidden());await q('.ac-template summary').click();
      assert((await val('.ac-template textarea')).length>15);await fit();
     }else{
      step='eligibility';assert(await q('#dc-check').isVisible());
      assert.equal(await val('#dc-0'),wk?'若松区':'地域を選ぶ');
      const check=async(i,n,match)=>{await sel('#dc-'+i,n);if(match)assert.match(await q('.dc-answer').innerText(),match)};
      if(!wk)await check(0,1);
      await check(2,3,/対象外/);await check(2,1);await check(3,3,/対象外/);await check(3,2,/セット/);
      await check(3,1);await check(1,1,/製品査定/);await check(2,5,/接続部/);await check(2,6,/ジャンク/);
      await check(2,2);await check(1,5,/ジャンク/);await check(1,3,/ジャンク/);await check(4,3,/電気停止済み/);
      if(width===390){await q('.dc-answer').evaluate(x=>x.scrollIntoView({block:'center',behavior:'instant'}));await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'-decision-640.png'});}
      step='memo';await q('.ac-template summary').click();await fit();
      const expected=[wk?'若松区':'八幡西区','冷えない・風だけ','ベランダ床置き','停止済み'];
      const memo=await val('.ac-template textarea');for(const s of expected)assert(memo.includes(s),s);
      assert(await p.evaluate(()=>!/冷えない・風だけ|ベランダ床置き|停止済み/.test(JSON.stringify([window.dataLayer,location.href,sessionStorage,localStorage]))));
      step='transfer';await q(width===320?'.fixed-mail':width===375?'.dc-body a[href^="/contact?"]':'.dc-mail').click();await p.waitForURL(r.origin+dest);await p.waitForLoadState('load');await fit();
      assert.equal(await val('#kdc-type'),'エアコン');assert.equal(await val('#kdc-area'),expected[0]);
      for(const s of expected.slice(1))assert((await val('#kdc-condition')).includes(s),s);
      assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:ac-mail:1')&&!/冷えない・風だけ|ベランダ床置き|停止済み/.test(JSON.stringify([window.dataLayer,location.href,sessionStorage,localStorage]))));
      step='cancel';
      if(width===390){await q('#kdc-area').fill('QA_EDIT');await q('.ac-mail-review button').click();assert.equal(await val('#kdc-area'),'QA_EDIT');}
      else{await q('#kdc-type').selectOption({index:0});assert.equal(await val('#kdc-area'),'');}
      assert.equal(await val('#kdc-condition'),'');row.carry=true;
     }
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.slice(1)+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(641|642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  for(const width of [390,320,1280])for(const js of (width===390?[true,false]:[true])){
   const c=await b.newContext({viewport:{width,height:860},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   const dest='/contact?type=aircon#mail-form';
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(35000);
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),sel=(s,index)=>q(s).selectOption({index});
   const fit=async()=>{const dims=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert(dims[1]<=dims[0]+1,'overflow '+dims.join('/'));};
   for(const path of ['/yahatanishi-aircon','/nakama-aircon','/yahatanishi-refrigerator','/yahatanishi-washing-machine','/nakama-kaden','/yahatanishi-kaden']){
    const row={engine,path,width,js,flag641:true,errors:[],failedLocal:[]};let step='load';
    const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    try{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await fit();const west=path.startsWith('/yahatanishi-'),acPath=path.endsWith('-aircon');
     const city=west?'北九州市八幡西区':'中間市';
     if(!js){
      if(acPath){assert(await q('#area-price').isHidden());assert.equal(await q('[data-local-price]').getAttribute('href'),'/aircon#kdc-aircon-price-lookup');}
      assert.equal(await q('.fixed-mail').getAttribute('href'),acPath?dest:'/contact');
     }else{
      let kind='aircon',tokens=[];
      if(acPath){
       step='reference';await q('[data-local-price]').click();assert(await q('#aq-brand').isVisible());
       const place=west?'#west-place':'[data-choice=aircon-location]',pow=west?'#visit-power':'[data-choice=power]';
       await sel('#aq-brand',6);await sel('#aq-year',3);await sel('#aq-size',1);
       const price=()=>q('#area-price output').innerText();
       assert.match(await price(),/12,000円/);await fit();
       if(width===390)await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'-641.png'});
       await sel('#aq-status',2);assert.match(await price(),/ジャンク/);assert.doesNotMatch(await price(),/12,000/);
       await sel('#aq-status',1);
       await q('[data-aq-next]').click();await sel(place,3);assert.match(await price(),/対象外/);
       await sel(place,4);assert.match(await price(),/取り外し済み/);
       await sel(place,1);await sel(pow,3);assert.match(await price(),/停止済み/);
       await sel(pow,2);assert.match(await price(),/12,000/);
       const msg=await val('.ac-template textarea');for(const token of ['日立','2024年製','2.2kW','停止予定'])assert(msg.includes(token),token);
       if(width===1280){
        step='multiple';await q('#area-price a[href^="/aircon-multiple"]').click();await p.waitForURL('**/aircon-multiple#multi-estimate');await p.waitForLoadState('load');
        assert.equal(await val('[data-town]'),west?'八幡西区':'中間市');assert.equal(await val('#mq-power'),'planned');
        const entry=q('.mq-cards fieldset').first();
        assert.equal(await entry.locator('[data-key=maker]').inputValue(),'日立');assert.equal(await entry.locator('[data-key=setup]').inputValue(),'');
        assert.equal(await q('.mq-cards fieldset').nth(1).locator('[data-key=maker]').inputValue(),'');row.multiple=true;
       }else{
        tokens=['日立','2024年製','2.2kW','停止予定'];
        if(width===320&&west){step='pairs';await q('#visit-note .ac-pair button').nth(1).click();const text=await val('.ac-template textarea');assert.match(text,/1台目[\s\S]*日立[\s\S]*2台目/);assert.doesNotMatch(text.split('2台目')[1],/日立|2024年製|2.2kW/);row.pair=true;}
       }
      }else{
       step='local';
       if(path.endsWith('-refrigerator'))kind='refrigerator';
       else if(path==='/yahatanishi-kaden'){await q('#west-set > summary').click();kind='bundle';}
       else if(path==='/nakama-kaden')kind=width===320?'tv':width===1280?'refrigerator':'drum';
       else kind=width===320?'washing':'drum';
       const tab=q('[data-pick="'+kind+'"]');
       if(await tab.count())await tab.click();
       const wrap=q('[data-product="'+kind+'"]');
       for(const s of await wrap.locator('select').all())await s.selectOption({index:2});
       if(kind==='bundle'){await wrap.locator('input').nth(3).check();tokens=['エアコン'];}
       if(kind==='drum')tokens=['ドラム式','ボルトがない'];
       if(kind==='refrigerator')tokens=['80kg超','階段'];
       if(kind==='washing')tokens=['縦型','脱水'];
       if(kind==='tv')tokens=['映像','スタンド'];
      }
      if(!row.multiple){
       step='mail '+kind;const target='/contact?type='+kind+'#mail-form';
       assert.equal(await q('.fixed-mail').getAttribute('href'),target);await fit();
       const btn=width===1280?'[data-product="'+kind+'"] .lp-mail':acPath&&width===390?'.aq-mail':'.fixed-mail';
       if(width===1280&&kind==='bundle')await q('#west-set a[href*="type=bundle"]').last().click();
       else await q(btn).click();
       await p.waitForURL(r.origin+target);await p.waitForLoadState('load');await fit();
       assert.equal(await val('#kdc-area'),city);
       const body=await val('#kdc-condition');for(const token of tokens)assert(body.includes(token),token+' '+body.slice(0,120));
       assert.doesNotMatch(body,/12,000円/);if(row.pair){assert.match(body,/1台目　メーカー：日立[\s\S]*2台目/);assert.doesNotMatch(body.split('2台目')[1],/日立|2024年製|2.2kW/);assert.equal(await val('#kdc-count'),'2台');}
       assert(await p.evaluate(()=>!sessionStorage.getItem('kdc:local:1')&&!sessionStorage.getItem('kdc:ac-mail:1')&&!/2.2kW|停止予定|80kg超|ボルトがない/.test(JSON.stringify([window.dataLayer,location.href,localStorage]))));
       step='cancel';await q('#kdc-area').fill('QA_EDIT');await q('.ac-mail-review button').click();
       assert.equal(await val('#kdc-area'),'QA_EDIT');assert.equal(await val('#kdc-condition'),'');row.carry=kind;
      }
     }
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.slice(1)+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  for(const width of [390,320,1280])for(const js of (width===390?[true,false]:[true])){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(35000);
   for(const path of ['/areas','/results','/aircon-removal','/aircon-multiple','/aircon-moving-sell-guide','/case-hitachi-ras-jt50x2e5-yahatanishi','/case-daikin-f22dtes-broken-yahatanishi','/yahatanishi-aircon','/nakama-aircon']){
    const row={engine,path,width,js,flag642:true,errors:[],failedLocal:[]};let step='load';
    const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    try{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     step='layout';await p.evaluate(()=>document.fonts.ready);
     const q=s=>p.locator(s);
     row.fit=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert(row.fit[1]<=row.fit[0]+1,'horizontal overflow '+row.fit);
     assert.equal(await q('h1').count(),1);assert.equal(await p.title(),await q('meta[property="og:title"]').getAttribute('content'));
     assert.equal(await q('meta[name="description"]').getAttribute('content'),await q('meta[property="og:description"]').getAttribute('content'));
     if(path==='/areas'||path==='/results'||path.startsWith('/aircon-')){
      step='regional';const selector=path==='/areas'?'.az-list':'.where642';
      row.dest=await q(selector+' a[href*="-aircon"]').evaluateAll(ns=>ns.map(n=>[n.getAttribute('href'),Math.round(n.getBoundingClientRect().top),Math.round(n.getBoundingClientRect().height),n.scrollWidth-n.clientWidth]));
      assert.deepEqual(row.dest.slice(0,3).map(x=>x[0].split('#')[0]),['/yahatanishi-aircon','/nakama-aircon','/nogata-aircon']);
      assert(row.dest.every(x=>x[2]>=44&&x[3]<=1),JSON.stringify(row.dest));
      if(path==='/areas'){
       assert.equal(row.dest.length,4);assert(row.dest[2][1]+row.dest[2][2]<=1720,'below fold '+row.dest[2]);
       assert.equal(await q('.az-list a').count(),11);
       assert.match(await q('.az-intro .kdc-operator').textContent(),/不用品買取 処分お任せ北九州/);
       assert.match(await q('.az-intro a[data-guide="maps"]').getAttribute('href'),/ChIJ13WEyufPQzUR2RyX6hkmUbc/);
       if(js&&[390,1280].includes(width))await p.screenshot({path:dir+'/'+engine+'-areas-'+width+'-642.png'});
       await q('.az-list').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
       if(js&&width===390)await p.screenshot({path:dir+'/'+engine+'-directory-642.png'});
       await q('.az-intro summary').click();assert(await q('.az-intro [data-guide="maps"]').isVisible());
      }else if(path==='/results'){
       step='jump';assert.equal(await q('article.case-card').count(),90);
       assert((await q('.jump642').boundingBox()).y<860);
       if(js&&width===390)await p.screenshot({path:dir+'/'+engine+'-results-642.png'});
       await q('.jump642').click();await p.waitForURL('**/results#case15-filter-top');
       if(js){await q('#case-area-filter').selectOption('八幡西区');await q('#case-type-filter').selectOption({label:'エアコン'});assert.match(await q('#case-result-count').textContent(),/^17件/);}
      }else if(js&&width===390){
       await q(selector).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
       await p.screenshot({path:dir+'/'+engine+path.replace('/','-')+'-642.png'});
      }
     }else if(path.startsWith('/case-')){
      const l=q('main a[href^="/yahatanishi-aircon#"]').first();assert(await l.isVisible());row.compare=await l.getAttribute('href');
     }else assert.match(await p.title(),/買取目安/);
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.slice(1)+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const routes=[
   ['/nakama-kaden#nakama-fridge-one','refrigerator'],['/nakama-kaden#nakama-washing','washing'],['/nakama-kaden#nakama-drum','drum'],['/nakama-kaden#nakama-bundle','bundle'],
   ['/yahatanishi-washing-machine#yn-drum','drum'],['/yahatanishi-washing-machine#yn-top','washing'],['/yahatanishi-refrigerator','refrigerator'],
   ['/drum-washing-machine','drum-link'],['/drum-washer-transport','guide'],['/washing-machine-water-drain','guide'],['/refrigerator-moving-prep','guide'],['/refrigerator-washing-machine-set','guide'],['/areas','directory']
  ];
  for(const width of [390,320,1280])for(const js of (width===390?[true,false]:[true])){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(35000);
   const q=s=>p.locator(s);
   for(const [path,kind] of routes){
    const row={engine,path,width,js,flag643:true,errors:[],failedLocal:[]};let step='load';
    const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const snap=async(sel,name)=>{if(width===390&&js){await q(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.screenshot({path:dir+'/'+engine+'-'+name+'-643.png'});}};
    try{
     if(p.url().split('#')[0]===r.origin+path.split('#')[0])await p.goto('about:blank');
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready);await fit();
     step='entry';
     if(kind==='guide'){
      const links=q('.route643 a');assert.equal(await links.count(),path.includes('water-drain')?4:2);
      for(const el of await links.all()){const rect=await el.boundingBox();assert(rect&&rect.height>=44);}
      if(path.includes('water-drain'))await snap('.route643','drain');
     }else if(kind==='directory'){
      assert(await q('.az-list a[href="/nakama-kaden#nakama-bundle"]').isVisible());
     }else if(kind==='drum-link'){
      const links=q('main a[href="/yahatanishi-washing-machine#yn-drum"]');assert.equal(await links.count(),2);
      if(js){await links.first().click();await p.waitForURL('**/yahatanishi-washing-machine#yn-drum');await p.waitForLoadState('load');assert(await q('#local-drum').isVisible());}
     }else{
      const id=path.split('#')[1];if(id)assert(await q('#'+id).isVisible());
      if(path.includes('yahatanishi-washing')){
       const records=q('#yn-wash-records .sales643 a');assert.equal(await records.count(),5);
       assert.deepEqual(await records.locator('strong').allTextContents(),['5,000円','6,000円','3,000円','1,000円','1,000円']);
       assert(await records.evaluateAll(ns=>ns.every(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth+1)));
       if(kind==='washing')await snap('#yn-wash-records .sales643','records');
       else await snap('#yn-drum','drum-advice');
      }
      if(path.includes('nakama-fridge'))await snap('#nakama-fridge-one','single');
      if(!js){
       assert(await q('.lp-fallback a').first().isVisible());assert(!await q('.ref643').isVisible());
      }else{
       step='local choice';
       const active=async k=>{
        assert(await q('#local-'+k).isVisible(),k);
        assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact?type='+k+'#mail-form');
       };
       await active(kind);
       const go=q('[data-start643="'+kind+'"]');
       if(await go.count()){await go.first().click();await p.waitForURL('**#consult643');await active(kind);}
       if(kind==='bundle'){assert(!await q('.ref643').isVisible());await q('#local-bundle input').nth(3).check();assert.match(await q('.ac-template textarea').inputValue(),/エアコン/);}
       else{
        step='prices';
        const field=q('#ref-year'),out=q('.ref643 [role="status"]'),box=q('#local-'+kind);
        const pick=(name,i)=>box.locator('[data-choice="'+name+'"]').selectOption({index:i});
        assert(await field.isVisible());await field.selectOption('2024');
        if(kind==='drum'){assert.doesNotMatch(await out.innerText(),/円/);await pick('drum-bolts',1);}
        const tokens={drum:'16,000円〜45,000円',washing:'4,000円〜10,000円',refrigerator:'8,000円〜16,000円'};
        const result=await out.innerText();assert(result.includes(tokens[kind]),result);
        assert.equal(await out.locator('dd').count(),{drum:2,washing:4,refrigerator:6}[kind]);
        assert(await out.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await fit();row.price=true;
        if(path.includes('nakama-drum')||path.includes('yahatanishi-refrigerator')||path.includes('yn-top'))await snap('.ref643',kind);
        step='suppression';
        const noPrice=async()=>{assert.equal(await out.locator('dd').count(),0);assert.match(await out.innerText(),/確認/);};
        await field.selectOption('older');await noPrice();await field.selectOption('2024');
        if(kind==='drum'){
         await pick('drum-dry',2);await noPrice();await pick('drum-dry',1);
         await pick('drum-carry',1);await noPrice();await pick('drum-carry',4);
         await pick('drum-bolts',2);await noPrice();assert.match(await out.innerText(),/海外/);
        }else if(kind==='washing'){await pick('wash-spin',3);await noPrice();}
        else{await pick('ref-weight',2);await noPrice();await pick('ref-carry',5);await noPrice();}
        const memo=await q('.ac-template textarea').inputValue();
        assert.doesNotMatch(memo,/2024年製|[0-9]円/);
        assert(memo.includes({refrigerator:'冷蔵庫',washing:'縦型',drum:'ドラム式'}[kind]));
        if(kind==='drum'&&width===390){
         step='mail';await q('.fixed-mail').click();await p.waitForURL('**/contact?type=drum#mail-form');await p.waitForLoadState('load');
         assert.equal(await q('#kdc-area').inputValue(),path.startsWith('/nakama')?'中間市':'北九州市八幡西区');
         const note=await q('#kdc-condition').inputValue();assert.match(note,/ドラム式洗濯機/);assert.match(note,/固定ボルトがない/);assert.doesNotMatch(note,/2024年製|縦型|[0-9]円/);row.mail=true;
        }else if(await q('[data-pick]').count()){
         step='change type';const next=kind==='drum'?'washing':'drum';
         await q('[data-pick="'+next+'"]').click();await active(next);assert.equal(await field.inputValue(),'');assert.equal(await out.innerText(),'');assert.doesNotMatch(await q('.ac-template textarea').inputValue(),/80kg超|エラーあり|ボルトがない/);
        }
       }
      }
     }
     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+path.replace(/[^a-z0-9-]/g,'_')+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(644|645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const sample={"/aircon-daikin": [870, "model-AN56XEP-W", [], true], "/aircon-hitachi": [447, "model-RAS-AJ2826DE", [["model-RAS-AJ2826DE", "/model/aircon/hitachi/ras-aj2826de"], ["model-RAS-AJ2826DJ", "/model/aircon/hitachi/ras-aj2826dj"], ["model-RAS-AJ3626DE", "/model/aircon/hitachi/ras-aj3626de"], ["model-RAS-AJ3626DJ", "/model/aircon/hitachi/ras-aj3626dj"], ["model-RAS-AJ4026SE", "/model/aircon/hitachi/ras-aj4026se"], ["model-RAS-AJ4026SJ", "/model/aircon/hitachi/ras-aj4026sj"], ["model-RAS-CT2226S", "/model/aircon/hitachi/ras-ct2226s"], ["model-RAS-CT2526S", "/model/aircon/hitachi/ras-ct2526s"], ["model-RAS-CT2826S", "/model/aircon/hitachi/ras-ct2826s"], ["model-RAS-CT4026D", "/model/aircon/hitachi/ras-ct4026d"], ["model-RAS-CT5626D", "/model/aircon/hitachi/ras-ct5626d"], ["model-RAS-CT6326D", "/model/aircon/hitachi/ras-ct6326d"], ["model-RAS-CT7126D", "/model/aircon/hitachi/ras-ct7126d"], ["model-RAS-DT2226S", "/model/aircon/hitachi/ras-dt2226s"], ["model-RAS-DT2526S", "/model/aircon/hitachi/ras-dt2526s"], ["model-RAS-DT2826S", "/model/aircon/hitachi/ras-dt2826s"], ["model-RAS-DT4026D", "/model/aircon/hitachi/ras-dt4026d"], ["model-RAS-DT5626D", "/model/aircon/hitachi/ras-dt5626d"], ["model-RAS-DT6326D", "/model/aircon/hitachi/ras-dt6326d"], ["model-RAS-DT7126D", "/model/aircon/hitachi/ras-dt7126d"], ["model-RAS-SC2226S", "/model/aircon/hitachi/ras-sc2226s"], ["model-RAS-SC2526S", "/model/aircon/hitachi/ras-sc2526s"], ["model-RAS-SC2826S", "/model/aircon/hitachi/ras-sc2826s"], ["model-RAS-SC3626S", "/model/aircon/hitachi/ras-sc3626s"], ["model-RAS-SC4026D", "/model/aircon/hitachi/ras-sc4026d"], ["model-RAS-X71N2BK", "/model/aircon/hitachi/ras-x71n2bk"], ["model-RAS-X80N2BK", "/model/aircon/hitachi/ras-x80n2bk"], ["model-RAS-X90N2BK", "/model/aircon/hitachi/ras-x90n2bk"], ["model-RAS-AJ2226SG", "/model/aircon/hitachi/ras-aj2226sg"], ["model-RAS-AJ2526SG", "/model/aircon/hitachi/ras-aj2526sg"], ["model-RAS-AJ2826SG", "/model/aircon/hitachi/ras-aj2826sg"], ["model-RAS-AJ3626SG", "/model/aircon/hitachi/ras-aj3626sg"], ["model-RAS-AJ4026DG", "/model/aircon/hitachi/ras-aj4026dg"], ["model-RAS-AJ5626DG", "/model/aircon/hitachi/ras-aj5626dg"], ["model-RAS-AJ6326DG", "/model/aircon/hitachi/ras-aj6326dg"], ["model-RAS-AJ7126DG", "/model/aircon/hitachi/ras-aj7126dg"], ["model-RAS-V22K", "/model/aircon/hitachi/ras-v22k"], ["model-RAS-V25K", "/model/aircon/hitachi/ras-v25k"], ["model-RAS-V28K", "/model/aircon/hitachi/ras-v28k"], ["model-RAS-V36K", "/model/aircon/hitachi/ras-v36k"], ["model-RAS-V40K2", "/model/aircon/hitachi/ras-v40k2"], ["model-RAS-V56K2", "/model/aircon/hitachi/ras-v56k2"], ["model-RAS-VL63K2", "/model/aircon/hitachi/ras-vl63k2"], ["model-RAS-VL71K2", "/model/aircon/hitachi/ras-vl71k2"], ["model-RAS-V22L", "/model/aircon/hitachi/ras-v22l"], ["model-RAS-V25L", "/model/aircon/hitachi/ras-v25l"], ["model-RAS-V28L", "/model/aircon/hitachi/ras-v28l"], ["model-RAS-V36L", "/model/aircon/hitachi/ras-v36l"], ["model-RAS-V40L2", "/model/aircon/hitachi/ras-v40l2"], ["model-RAS-V56L2", "/model/aircon/hitachi/ras-v56l2"], ["model-RAS-VL63L2", "/model/aircon/hitachi/ras-vl63l2"], ["model-RAS-VL71L2", "/model/aircon/hitachi/ras-vl71l2"], ["model-RAS-V22M", "/model/aircon/hitachi/ras-v22m"], ["model-RAS-V25M", "/model/aircon/hitachi/ras-v25m"], ["model-RAS-V28M", "/model/aircon/hitachi/ras-v28m"], ["model-RAS-V36M", "/model/aircon/hitachi/ras-v36m"], ["model-RAS-V40M2", "/model/aircon/hitachi/ras-v40m2"], ["model-RAS-V56M2", "/model/aircon/hitachi/ras-v56m2"], ["model-RAS-VL63M2", "/model/aircon/hitachi/ras-vl63m2"], ["model-RAS-VL71M2", "/model/aircon/hitachi/ras-vl71m2"], ["model-RAS-V22N", "/model/aircon/hitachi/ras-v22n"], ["model-RAS-V25N", "/model/aircon/hitachi/ras-v25n"], ["model-RAS-V28N", "/model/aircon/hitachi/ras-v28n"], ["model-RAS-V36N", "/model/aircon/hitachi/ras-v36n"], ["model-RAS-V40N2", "/model/aircon/hitachi/ras-v40n2"], ["model-RAS-V56N2", "/model/aircon/hitachi/ras-v56n2"], ["model-RAS-VL63N2", "/model/aircon/hitachi/ras-vl63n2"], ["model-RAS-VL71N2", "/model/aircon/hitachi/ras-vl71n2"], ["model-RAS-V22R", "/model/aircon/hitachi/ras-v22r"], ["model-RAS-V25R", "/model/aircon/hitachi/ras-v25r"], ["model-RAS-V28R", "/model/aircon/hitachi/ras-v28r"], ["model-RAS-V36R", "/model/aircon/hitachi/ras-v36r"], ["model-RAS-V40R2", "/model/aircon/hitachi/ras-v40r2"], ["model-RAS-V56R2", "/model/aircon/hitachi/ras-v56r2"], ["model-RAS-VL63R2", "/model/aircon/hitachi/ras-vl63r2"], ["model-RAS-VL71R2", "/model/aircon/hitachi/ras-vl71r2"], ["model-RAS-VJ2225S", "/model/aircon/hitachi/ras-vj2225s"], ["model-RAS-VJ2525S", "/model/aircon/hitachi/ras-vj2525s"], ["model-RAS-VJ2825S", "/model/aircon/hitachi/ras-vj2825s"], ["model-RAS-VJ3625S", "/model/aircon/hitachi/ras-vj3625s"], ["model-RAS-VJ4025D", "/model/aircon/hitachi/ras-vj4025d"], ["model-RAS-VJ5625D", "/model/aircon/hitachi/ras-vj5625d"], ["model-RAS-VL6325D", "/model/aircon/hitachi/ras-vl6325d"], ["model-RAS-VL7125D", "/model/aircon/hitachi/ras-vl7125d"], ["model-RAS-VJ2226S", "/model/aircon/hitachi/ras-vj2226s"], ["model-RAS-VJ2526S", "/model/aircon/hitachi/ras-vj2526s"], ["model-RAS-VJ2826S", "/model/aircon/hitachi/ras-vj2826s"], ["model-RAS-VJ3626S", "/model/aircon/hitachi/ras-vj3626s"], ["model-RAS-VJ4026D", "/model/aircon/hitachi/ras-vj4026d"], ["model-RAS-VJ5626D", "/model/aircon/hitachi/ras-vj5626d"], ["model-RAS-VL6326D", "/model/aircon/hitachi/ras-vl6326d"], ["model-RAS-VL7126D", "/model/aircon/hitachi/ras-vl7126d"]], true], "/aircon-mitsubishi": [360, "model-MSZ-ZY7120S", [], true], "/aircon-sharp": [377, "model-AC-220NC", [["model-AC-220NC", "/model/aircon/sharp/ac-220nc"], ["model-AC-250NC", "/model/aircon/sharp/ac-250nc"], ["model-AC-280NC", "/model/aircon/sharp/ac-280nc"], ["model-AC-360NC", "/model/aircon/sharp/ac-360nc"], ["model-AC-22NFT", "/model/aircon/sharp/ac-22nft"], ["model-AC-25NFT", "/model/aircon/sharp/ac-25nft"], ["model-AC-28NFT", "/model/aircon/sharp/ac-28nft"], ["model-AC-36NFT", "/model/aircon/sharp/ac-36nft"]], false], "/drum-washing-machine-panasonic": [74, "model-NA-VG760R", [], false], "/drum-washing-machine-sharp": [29, "model-ES-X11A", [], false], "/microwave-hitachi": [75, "model-MRO-SV3000", [], false], "/microwave-iris-ohyama": [39, "model-MO-TJ2", [], false], "/microwave-sharp": [56, "model-RE-WF276", [], false], "/microwave-toshiba": [91, "model-ER-VD80", [], false], "/microwave-twinbird": [39, "model-EDR-FB82", [], false], "/refrigerator-hisense": [78, "model-HR-K350LW", [], false], "/refrigerator-iris-ohyama": [53, "model-IRGN-45A-W", [], false], "/refrigerator-maxzen": [66, "model-JRP45HS01", [], false], "/television-hisense": [104, "model-43E60N", [], false], "/television-lg": [74, "model-OLED88Z3PJA", [], false], "/television-panasonic": [222, "model-TH-65DX950", [], false], "/television-regza": [243, "model-65X920", [], false], "/television-sharp": [176, "model-LC-60US40", [], false], "/washing-machine-hisense": [66, "model-HW-T60J", [], false], "/washing-machine-iris-ohyama": [43, "model-KAW-80B", [], false], "/washing-machine-sharp": [107, "model-ES-TX8C", [], false], "/air-purifier-daikin": [22, "model-MC556A", [], false], "/air-purifier-dyson": [24, "model-AM11", [], false], "/air-purifier-panasonic": [26, "model-F-PX55D", [], false], "/air-purifier-sharp": [52, "model-FP-W120", [], false], "/aircon-corona": [107, "model-CSH-N2226R", [], false], "/aircon-fujitsu": [327, "model-AS-NH226T", [], false], "/aircon-haier": [24, "model-JAA-CS226A", [], false], "/aircon-hisense": [31, "model-HA-S22S-B", [], false], "/aircon-iris-ohyama": [49, "model-IHF-2202S-W", [], false], "/aircon-mitsubishi-heavy": [143, "model-SRK2226R", [], false], "/aircon-panasonic": [519, "model-CS-226DC", [], false], "/aircon-toshiba": [856, "model-RAS-U221XT", [], false], "/blu-ray-recorder-panasonic": [71, "model-DMR-2X210", [], false], "/blu-ray-recorder-regza": [48, "model-DBR-4KZ200", [], false], "/blu-ray-recorder-sharp": [125, "model-2B-C10GW1", [], false], "/blu-ray-recorder-sony": [48, "model-BDZ-ZW1900", [], false], "/clothes-dryer-models": [36, "model-NH-D605-W", [], false], "/coffee-maker-siroca": [30, "model-CM-6C271", [], false], "/coffee-maker-zojirushi": [20, "model-EC-TG40AM", [], false], "/dehumidifier-iris-ohyama": [38, "model-AJ-C48A-W", [], false], "/dehumidifier-panasonic": [54, "model-F-YEX200D", [], false], "/dehumidifier-sharp": [39, "model-CM-T100", [], false], "/drum-washing-machine-aqua": [26, "model-AQW-DX12B-L", [], false], "/drum-washing-machine-hitachi": [58, "model-BD-CG80PL", [], false], "/drum-washing-machine-toshiba": [40, "model-TW-137XE6L", [], false], "/freezer-maxzen": [26, "model-MF371HM01", [], false], "/microwave-haier": [24, "model-JM-FV16A", [], false], "/microwave-panasonic": [102, "model-NE-BS5E", [], false], "/microwave-yamazen": [80, "model-ARB-207", [], false], "/refrigerator-aqua": [109, "model-AQR-23A", [], false], "/refrigerator-haier": [68, "model-JR-LF51A", [], false], "/refrigerator-hitachi": [248, "model-R-27Y", [], false], "/refrigerator-mitsubishi": [75, "model-MR-BD46N", [], false], "/refrigerator-panasonic": [281, "model-NR-B18C4", [], false], "/refrigerator-sharp": [137, "model-SJ-BD23S", [], false], "/refrigerator-toshiba": [303, "model-GR-A29SC", [], false], "/rice-cooker-hitachi": [47, "model-RZ-TS204M", [], false], "/rice-cooker-iris-ohyama": [26, "model-RC-BMA10", [], false], "/rice-cooker-mitsubishi": [32, "model-NJ-BW10GA", [], false], "/rice-cooker-panasonic": [187, "model-SR-C206E", [], false], "/rice-cooker-sharp": [52, "model-KS-C5E", [], false], "/rice-cooker-tiger": [31, "model-JPV-L100", [], false], "/rice-cooker-toshiba": [47, "model-RC-10HGA", [], false], "/rice-cooker-zojirushi": [133, "model-NH-MP10", [], false], "/television-funai": [58, "model-FE-55U6020", [], false], "/television-iris-ohyama": [37, "model-LT-43UGX-G1", [], false], "/television-orion": [27, "model-GLM323KD", [], false], "/television-sony": [196, "model-K-115XR90M2", [], false], "/television-tcl": [28, "model-32S5K", [], false], "/vacuum-cleaner-dyson": [34, "model-CY24", [], false], "/vacuum-cleaner-hitachi": [114, "model-CV-F500", [], false], "/vacuum-cleaner-irobot": [23, "model-Y311060", [], false], "/vacuum-cleaner-makita": [31, "model-CL001G", [], false], "/vacuum-cleaner-panasonic": [104, "model-MC-B20JP", [], false], "/vacuum-cleaner-shark": [33, "model-CH966J", [], false], "/washing-machine-aqua": [59, "model-AQW-P7B", [], false], "/washing-machine-haier": [44, "model-JW-S6A", [], false], "/washing-machine-hitachi": [152, "model-BW-G70P", [], false], "/washing-machine-panasonic": [105, "model-NA-F10AKE6", [], false], "/washing-machine-toshiba": [105, "model-AW-10DHB6", [], false], "/washing-machine-yamada": [31, "model-YWM-TV100P", [], false]};
  for(const [width,js] of [[390,true],[320,true],[1280,true],[390,false]]){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
   for(const [path,[count,id,extra,local]] of Object.entries(sample)){
    if(!(width===390&&js)&&!extra.length)continue;
    const row={engine,path,width,js,flag644:true,errors:[],failedLocal:[]};let step='page';
    const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const q=s=>p.locator(s);
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const snap=async(sel,what)=>{if(width===390&&js){await q(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.screenshot({path:dir+'/'+engine+path.replace('/','-')+'-'+what+'-644.png'});}};
    try{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready);await fit();
     const entries=q('.model-entry'),field=q('[data-local-model-filter] input[type=search]'),status=q('.brand-filter-status');
     assert.equal(await entries.count(),count);assert.equal(await q('.model-year-block .model-entry').count(),count);
     assert((await status.textContent()).includes(count+'件'));row.entries=count;
     if(local){
      step='local';const sel='.real-ac-shell a[href="/yahatanishi-aircon#yahatanishi-aircon-records"]';
      const rect=await q(sel).boundingBox();assert(rect&&rect.height>=44&&rect.x>=0&&rect.x+rect.width<=width+1);
      if(path==='/aircon-daikin')await snap(sel,'local');row.local=true;
     }
     if(!js){
      assert(!await field.isVisible());
      assert(await p.evaluate(xs=>xs.every(([cid,u])=>{const el=document.getElementById(cid)?.querySelector('a');return el?.getAttribute('href')===u&&el.getBoundingClientRect().width>0;}),extra));row.fallback=extra.length;
     }else{
      step='filter';assert(await field.isVisible());
      const term=id.slice(6).toLowerCase().replaceAll('-','');
      await field.fill(term);const item=q('[id="'+id+'"]');
      assert(await item.isVisible(),id);assert(!await q('.brand-filter-empty').isVisible());await fit();
      const direct=q('.brand-filter-direct'),examples=q('.brand-filter-examples');
      assert(await direct.isVisible());assert(!await examples.isVisible());
      assert((await direct.innerText()).startsWith(id.slice(6)+' '));
      const child=item.locator('a[href^="/model/"]'),url=await direct.getAttribute('href');
      assert.equal(url,await child.count()===1?await child.first().getAttribute('href'):'#'+encodeURIComponent(id));
      assert(await direct.evaluate(el=>el.clientHeight>=44&&el.scrollWidth<=el.clientWidth+1));row.direct=url.startsWith('/model/')?'product':'entry';
      if(extra.length){
       step='matching';
       await snap('[data-local-model-filter]','match');
       const n=await p.evaluate(xs=>{
        const input=document.querySelector('[data-local-model-filter] input');
        for(const [mid,url]of xs){
         input.value=mid.slice(6).toLowerCase().replaceAll('-','');input.dispatchEvent(new Event('input',{bubbles:true}));
         const el=document.getElementById(mid),a=el?.querySelector('a');
         if(!el||el.hidden||el.closest('.model-year-block').hidden||a.getAttribute('href')!==url||a.getBoundingClientRect().width<1||document.querySelector('.brand-filter-empty').hidden===false)throw Error(mid);
        }
        return xs.length;
       },extra);assert.equal(n,extra.length);row.matches=n;
       step='selection';await field.fill(term);await item.press('Enter');assert(await q('.r26-model-action').isVisible());
      }
      step='no-match';await field.fill('invalid644unlisted');assert(await q('.brand-filter-empty').isVisible());assert(!await direct.isVisible());assert.equal(await direct.getAttribute('href'),null);assert.equal(await q('.r26-model-action').count(),0);assert.equal(await q('.model-entry:not([hidden])').count(),0);
      step='reset';await q('.brand-filter-reset').click();assert.equal(await field.inputValue(),'');assert.equal(await q('.model-entry:not([hidden])').count(),count);await fit();assert(!await direct.isVisible());assert(await examples.isVisible());row.reset=true;
      if(extra.length&&path==='/aircon-hitachi')await snap('.model-year-toc','years');
      if(local&&width===390){step='navigate';await q('.real-ac-shell a[href^="/yahatanishi-aircon#"]').click();await p.waitForURL('**/yahatanishi-aircon#yahatanishi-aircon-records');await p.waitForLoadState('load');assert(await q('#yahatanishi-aircon-records').isVisible());row.link=true;}
     }
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+path.replace('/','-')+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(645|646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const bands={"city": {"recent": {"label": "2023〜2025年製", "n": 9, "amount": "7,000円〜19,000円", "records": ["/results#yahatanishi-hitachi-ac", "/results#yn-mitsu-25-28", "/results#yn-hitachi-23-22-7000", "/results#wakamatsu-seven-aircon", "/results#kokurakita-toshiba-ac", "/results#moji-sharp-2024ac", "/results#moji-sharp-2023ac", "/results#moji-sharp-2025ac", "/results#kk-panasonic-25-25"]}, "mid": {"label": "2020〜2022年製", "n": 15, "amount": "3,000円〜20,000円", "records": ["/results#yahatanishi-panasonic-ac", "/results#yahatanishi-daikin-r22", "/results#yahatanishi-daikin-r28", "/results#yahatanishi-fujitsu-ac", "/results#yn-toshiba-20-25", "/results#yn-hitachi-22-40", "/results#case-wakamatsu-hitachi-ras-aj22m", "/results#wk-daikin-22-22", "/results#wk-daikin-f56", "/results#km-toshiba-h221m", "/results#kk-fujitsu-21-28", "/results#kk-toshiba-g221m", "/results#kk-toshiba-g281m", "/results#kk-fujitsu-20-40", "/results#tb-sharp-ayp22"]}, "early": {"label": "2019年製以前", "n": 3, "amount": "500円〜3,000円", "records": ["/results#case-yahatanishi-daikin-f22dtes", "/results#yn-panasonic-15-56", "/results#yh-panasonic-13-28"]}}, "west": {"recent": {"label": "2023〜2025年製", "n": 3, "amount": "7,000円〜19,000円", "records": ["/results#yahatanishi-hitachi-ac", "/results#yn-mitsu-25-28", "/results#yn-hitachi-23-22-7000"]}, "mid": {"label": "2020〜2022年製", "n": 6, "amount": "5,500円〜15,000円", "records": ["/results#yahatanishi-panasonic-ac", "/results#yahatanishi-daikin-r22", "/results#yahatanishi-daikin-r28", "/results#yahatanishi-fujitsu-ac", "/results#yn-toshiba-20-25", "/results#yn-hitachi-22-40"]}, "early": {"label": "2019年製以前", "n": 2, "amount": "500円〜3,000円", "records": ["/results#case-yahatanishi-daikin-f22dtes", "/results#yn-panasonic-15-56"]}}};
  const copy=["/air-purifier-daikin", "/air-purifier-panasonic", "/blu-ray-recorder-panasonic", "/clothes-dryer-models", "/dehumidifier-iris-ohyama", "/freezer-haier", "/vacuum-cleaner-hitachi", "/vacuum-cleaner-panasonic", "/amplifier", "/speaker", "/refrigerator-washing-machine-set"];
  for(const [width,js] of [[390,true],[320,true],[1280,true],[390,false]]){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(30000);
   for(const path of ['/aircon-removal','/aircon','/yahatanishi-aircon','/nakama-aircon','/nogata-aircon','/kitakyushu-appliance-disposal','/',...(js&&width===390?copy:[])]){
    const row={engine,path,width,js,flag645:true,errors:[],failedLocal:[]};let step='page';
    const err=e=>row.errors.push(e.message.slice(0,200)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const q=s=>p.locator(s);
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const snap=async(what,sel=null,desktop=false)=>{
     if(!js || !(width===390 || desktop && width===1280))return;
     if(sel)await q(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+what+'-645.png'});
    };
    const links=async selector=>q(selector).evaluateAll(ns=>ns.map(n=>n.getAttribute('href')).sort());
    const matched='#ac-records details:not([hidden]) li:not([hidden]) a';
    const west='#kdc-y-r1-table tbody tr:not([hidden]) a';
    const active=async(id,expected)=>{
     await p.waitForFunction(([q,n])=>document.querySelectorAll(q).length===n,[id,expected.length]);
     assert.deepEqual(await links(id),[...expected].sort());
    };
    try{
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready);await fit();
     const main=await q('main').first().textContent();
     assert.doesNotMatch(main,/型番別の薄いページ|捏造せず|機種数を水増し|架空の成約実績|架空の買取額|重複掲載しません/);
     assert.equal(await q('h1').count(),1);
     if(path==='/aircon-removal'){
      step='fee';assert.match(main,/はしご・高所作業/);assert.match(main,/取り外しだけ/);assert.match(main,/買取成立時の標準取り外し追加 0円/);
      assert.equal(await q('#ac-records li').count(),43);
      const box=await q('.rv-layout .ac-ways').boundingBox();row.bottom=Math.ceil(box.y+box.height);
      if(width===390)assert(row.bottom<=860,'first screen '+row.bottom);
      for(const el of await q('.rv-layout .ac-ways a,.rv-jump a,.rv-route a').all())assert((await el.boundingBox()).height>=44);
      await snap('intro',null,true);await snap('rules','#price .rv-rules');
      if(js){
       step='compare buttons';const choices=q('#ac-records .rv-picks a');assert.equal(await choices.count(),2);
       for(const [n,total]of [[0,27],[1,11]]){
        const pick=choices.nth(n);assert(await pick.isVisible());assert((await pick.boundingBox()).height>=44);
        await pick.click();await p.waitForFunction(([s,n])=>document.querySelectorAll(s).length===n,[matched,total]);assert.equal(await q('#r645-kind').inputValue(),'in');
       }
       await q('#r625-reset').click();row.choices=true;
       step='west';await q('#r625-west').click();assert.equal(await q(matched).count(),17);
       await q('#r645-kind').selectOption('in');assert.equal(await q(matched).count(),11);
       await q('#r625-made').selectOption('recent');await active(matched,bands.west.recent.records);
       assert.match(await q('#r625-count').textContent(),/7,000円〜19,000円/);
       step='one, none, reset';await q('#r625-made').selectOption('2002');assert.equal(await q(matched).count(),1);
       assert.match(await q('#r625-count').textContent(),/500円/);
       await q('#r645-kind').selectOption('out');assert(await q('#r625-empty').isVisible());assert.doesNotMatch(await q('#r625-count').textContent(),/円/);
       await q('#r625-reset').click();assert.equal(await q(matched).count(),43);
       await q('#r645-kind').selectOption('other');assert.equal(await q(matched).count(),3);
       await q('#r625-made').selectOption('不明');assert.equal(await q(matched).count(),1);
       await q('#r625-reset').click();
       step='deep links';for(const [hash,count]of [['west-in',11],['city-in',27],['ac-yahata-year',17]]){
        await p.goto(r.origin+path+'#'+hash);await p.waitForFunction(([s,n])=>document.querySelectorAll(s).length===n,[matched,count]);
       }
       await p.goBack();await p.waitForFunction(s=>document.querySelectorAll(s).length===27,matched);
       await q('#r625-reset').click();assert.equal(await q(matched).count(),43);
       step='consult';await q('.rv-jump a[href="#removal-note"]').click();await q('#rv-power').selectOption('off');assert.match(await q('#removal-note textarea').inputValue(),/停止済み/);
       row.filtered=true;
      }else{
       assert(!await q('#r625-inputs').isVisible());
       await q('#ac-records details summary').first().click();assert(await q('#ac-records li a').first().isVisible());
       await q('#removal-note summary').click();assert(await q('#removal-note textarea').isVisible());
       row.fallback=true;
      }
     }else if(path==='/aircon'||path==='/yahatanishi-aircon'){
      step='bands';
      const local=path==='/yahatanishi-aircon',zone=local?'west':'city',selector='#'+zone+'-paid';
      assert(await q(selector).isVisible());await snap(zone,selector);
      row.bands=0;
      for(const [key,stats] of Object.entries(bands[zone])){
       step='band '+key;
       const link=q(selector+' [data-span="'+key+'"]');
       assert.equal(await link.locator('b').textContent(),stats.amount);
       assert((await link.boundingBox()).height>=44);
       if(js){
        await link.click();
        if(!local)await p.waitForURL('**/aircon-removal#city-'+key);
        await active(local?west:matched,stats.records);
        const status=await q(local?'#kdc-y-r1-result-count':'#r625-count').textContent();
        assert(status.includes(stats.amount),status);
        if(key==='mid'){
         assert.equal(await q(local?'#kdc-y-r1-year':'#r625-made').inputValue(),'mid');
         assert(status.includes('\n'));row.range=true;
        }
        if(key==='mid')await snap(zone+'-result',local?'#kdc-y-r1-search':'#ac-yahata-year');
        await fit();
        if(!local){await p.goBack();await p.waitForURL('**/aircon');}
       }
       row.bands++;
      }
      if(local && js){
       step='price';await q('#local-ac-summary [data-band="high"]').click();assert.equal(await q(west).count(),3);
       await q('#kdc-y-r1-reset').click();assert.equal(await q(west).count(),17);
      }
      if(!local && js){
       step='deadline';assert.equal(await q('main a[href="/aircon-removal#removal-note"]:not(.choice660)').count(),/^r(668|669|670|671|672|673)-/.test(r.request_id)?3:2);
       if(/^r(668|669|670|671|672|673)-/.test(r.request_id)){
         assert.equal(await q('main a.moving668[href="/aircon-removal#removal-note"]').count(),1);
         assert.equal(await q('main a[href="/aircon-removal#removal-note"]:not(.choice660):not(.moving668)').count(),2);
       }
       await q('main a[href="/aircon-removal#removal-note"]:not(.choice660)').first().click();
       await p.waitForURL('**/aircon-removal#removal-note');await q('#rv-power').waitFor({state:'visible'});
       assert(await q('#removal-note').evaluate(n=>n.open));row.deadline=true;
      }
     }else if(path==='/kitakyushu-appliance-disposal'){
      step='disposal';assert.equal(await q('#ac-installed a').count(),2);
      const targets=await q('#ac-installed a').evaluateAll(as=>as.map(a=>{const t=a.getBoundingClientRect();return [t.y,t.height]}));
      assert(targets.every(a=>a[1]>=44)&&targets[1][0]-targets[0][0]-targets[0][1]>2);row.spaced=true;
      assert(await q('#ac-installed a[href="/aircon-removal#price"]').isVisible());await snap('disposal','#ac-installed');
     }else if(path==='/nogata-aircon'){
      step='nogata';assert(await q('#r59-form a[href="/aircon-removal#price"]').isVisible());assert.match(await q('#r59-proof').textContent(),/直方市の実績ではありません/);
      await q('#r59-proof img').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('#r59-proof img').naturalWidth>0);
      const im=q('#r59-proof img');
      if(js)await im.evaluate(async img=>{
       if(img.decode)await img.decode();
       await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      });
      else {
       await p.waitForFunction(()=>{const i=document.querySelector('#r59-proof img');return i&&i.complete&&i.naturalWidth>0;});
       await im.screenshot({path:dir+'/'+engine+'-nogata-nojs-645.png'});
      }
      row.proof=await im.evaluate(img=>{
       const cv=document.createElement('canvas');cv.width=32;cv.height=32;
       const ctx=cv.getContext('2d');ctx.drawImage(img,0,0,32,32);const pixels=ctx.getImageData(0,0,32,32).data;
       return [img.naturalWidth,img.naturalHeight,new Set(Array.from(pixels)).size,getComputedStyle(img).visibility];
      });
      assert(row.proof[0]===1152&&row.proof[1]===1536&&row.proof[2]>30&&row.proof[3]==='visible',JSON.stringify(row.proof));
      await snap('nogata','#r59-proof img',true);
     }else if(path==='/nakama-aircon'){
      step='nakama';assert.match(await q('#nakama-cases').textContent(),/中間市の成約例ではありません/);
      assert(await q('#nakama-service a[href="/aircon-moving-sell-guide"]').isVisible());await snap('nakama','#nakama-service');
     }else if(path==='/'){
      step='home';assert.equal(await q('main a[href="/aircon-removal#city-in"]').count(),1);
      assert.equal(await q('main a[href="/aircon-removal#price"]').count(),1);
      if(js && width===390){await q('main a[href="/aircon-removal#city-in"]').click();await p.waitForURL('**/aircon-removal#city-in');await active(matched,Object.values(bands.city).flatMap(x=>x.records));row.home=true;}
     }else row.copy=true;
     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+path.replace('/','-')+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(646|647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const hub='/drum-washing-machine',dest='**/contact?type=drum#mail-form';
  const makes={panasonic:68,hitachi:58,toshiba:39,sharp:29,aqua:26,haier:8,maxzen:2};
  for(const [width,js] of [[390,true],[320,true],[1280,true],[390,false]]){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(8500);p.setDefaultNavigationTimeout(30000);
   for(const path of [hub,...Object.keys(makes).map(k=>hub+'-'+k),'/models#catalog-drum-washing-machine','/models#catalog-aircon','/models#r236-step-picker',...(js?['/yahatanishi-washing-machine#yn-drum','/nakama-kaden#nakama-drum']:[])]){
    const row={engine,path,width,js,flag646:true,errors:[],failedLocal:[]};let step='page';
    const err=e=>row.errors.push(e.message.slice(0,200)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const q=s=>p.locator(s),val=s=>q(s).inputValue();
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const snap=async(what,sel=null,desktop=false)=>{
     if(!js||!(width===390||desktop&&width===1280))return;
     if(sel)await q(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+what+'-646.png'});
    };
    const answer=()=>q('#v-result').textContent(),pick=async(i,index)=>q('#visit-check [data-to]').nth(i).selectOption({index});
    const choose=async code=>{await q('#v-code').fill(code);await q('#v-found button').first().click();};
    try{
     if(p.url().split('#')[0]===r.origin+path.split('#')[0])await p.goto('about:blank');
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready);await fit();
     if(path===hub){
      step='static';await snap('first',null,true);
      assert.equal(await q('.dc-rate tbody tr').count(),5);assert.equal(await q('.dc-rate td').count(),10);
      assert.equal(await q('.dc-photos img').count(),4);assert.equal(await q('.dc-catalog a').count(),8);
      if(width===320)await q('.dc-rate').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      if(width===320)await p.screenshot({path:dir+'/'+engine+'-320-rates-646.png'});
      assert(await q('.dc-rate').evaluate(t=>[...t.querySelectorAll('td,th')].every(e=>e.scrollWidth<=e.clientWidth+1)));
      assert.equal(await q('a.fixed-mail').getAttribute('href'),'/contact?type=drum#mail-form');
      assert(await q('#v-mail').isVisible());assert(await q('#v-next').isVisible());
      await snap('prices','.dc-rate',true);
      if(!js){assert(!await q('#v-code').isVisible());assert(await q('.dc-rate').isVisible());row.static=true;}
      else{
       step='finder';await q('#v-brand').selectOption('パナソニック');await q('#v-more').click();
       assert.equal(await q('#v-found button').count(),12);assert.match(await q('#v-status').textContent(),/68件中12/);
       await q('#v-brand').selectOption('');const fixtureYear=/^r(653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id);await choose(fixtureYear?'ＥＳ－Ｓ７Ｊ':'ＥＳ－７Ｓ１');
       assert.match(await q('#v-pick').textContent(),/73kg/);assert.equal(await q('#v-detail').getAttribute('href'),fixtureYear?'/model/drum-washing-machine/sharp/es-s7j':'/model/drum-washing-machine/sharp/es-7s1');
       await q('#v-year').selectOption('2024');await q('#v-area').selectOption({index:1});await pick(0,1);await pick(1,1);await pick(3,4);
       assert.match(await answer(),/16,000円〜45,000円/);assert.match(await answer(),/35,000円〜90,000円/);row.rate=true;
       assert.equal(await q('#v-result p').count(),4);
       if(width===320){
        await q('#v-result').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await p.screenshot({path:dir+'/'+engine+'-320-answer-646.png'});
       }
       await snap('price-match','#v-result',true);await fit();
       for(const [i,j,reset]of [[1,2,1],[0,2,1],[3,1,4],[3,3,4],[2,2,0],[2,3,0]]){
        await pick(i,j);assert.doesNotMatch(await answer(),/円/);await pick(i,reset);assert.match(await answer(),/円/);
       }
       await q('#v-year').selectOption('2021');assert.match(await answer(),/範囲外/);assert.doesNotMatch(await answer(),/円/);
       step='switch';await q('#v-clear').click();assert.equal(await val('#v-year'),'');assert.equal(await val('#v-area'),'八幡西区');
       await choose('JW-TD120SA');assert(await q('#visit-check [data-to]').first().isDisabled());assert.match(await answer(),/80kg超/);
       assert.match(await answer(),/乾燥機能のない/);assert.doesNotMatch(await answer(),/円/);await snap('heavy','#v-result');
       await q('#v-code').fill('QA_INPUT_SENTINEL');await p.waitForFunction(()=>document.querySelector('#v-status').textContent.includes('一致する型番がありません'));
       assert(await q('#visit-check [data-to]').first().isEnabled());assert.doesNotMatch(await q('#v-next').getAttribute('href'),/JW|SENTINEL/);
       await pick(1,2);step='unmatched mail';await q('#v-mail').click();await p.waitForURL(dest);await q('#dc-review').waitFor();
       assert.equal(await val('#kdc-model'),'');assert.doesNotMatch(await val('#kdc-condition'),/JW|SENTINEL|円/);assert.match(await val('#kdc-condition'),/ボルトがない/);
       await q('#kdc-condition').fill('手入力を残す');await q('#dc-review button').click();assert.equal(await val('#kdc-condition'),'手入力を残す');assert.equal(await val('#kdc-area'),'');row.cancel=true;
      }
     }else if(path.startsWith(hub+'-')){
      const slug=path.slice(hub.length+1);step='catalog '+slug;
      assert.equal(await q('#dc-link').getAttribute('href'),hub+'#visit-check');
      assert(await q('#dc-link').isVisible());assert((await q('#dc-link').boundingBox()).height>=44);
      if(js){
       await q('#dc-pick').waitFor();assert.equal(await q('#dc-pick option').count(),makes[slug]+1);
       if(slug==='panasonic'||slug==='toshiba'){
        const status=q('.brand-filter-status');assert.match(await status.innerText(),/一覧項目/);
       }
       await q('#dc-pick').selectOption({index:1});const src=await val('#dc-pick');
       assert.match(await q('#dc-hint').textContent(),/本体/);await fit();
       if(slug==='panasonic')await snap('maker','#dc-machine',true);
       await q('#dc-link').click();await p.waitForURL('**'+hub+'#visit-check');await q('#v-pick').waitFor();
       assert.equal(await q('#v-detail').getAttribute('href'),src);assert.equal(await val('#v-year'),'');
       assert.equal(await p.evaluate(()=>sessionStorage.getItem('kdc:drum:brand:1')),null);row.fromMaker=slug;
       if(slug==='aqua')assert.doesNotMatch(await answer(),/80kg超/);
      }else assert(!await q('#dc-pick').isVisible());
     }else if(path==='/models#catalog-aircon'||path==='/models#r236-step-picker'){
      step='aircon catalog';
      const staticBox=q('#catalog-aircon');
      assert.equal(await staticBox.locator('.p2r21-maker-count').count(),12);
      assert.equal(await staticBox.locator('a[data-quote646]').count(),2);
      assert.equal(await staticBox.locator('a[href="/nogata-aircon#r130-local"]').count(),1);
      assert.match(await staticBox.textContent(),/870項目/);
      if(js){
       const chooseText=async(id,name)=>{
        const value=await q('#r236-'+id).evaluate((e,prefix)=>[...e.options].find(o=>o.textContent.startsWith(prefix))?.value,name);
        assert(value,id+' '+name);await q('#r236-'+id).selectOption(value);
       };
       await chooseText('category','冷蔵庫');await chooseText('maker','MAXZEN');await chooseText('year','2025');
       assert.equal(await q('#find646-choice a[href="/refrigerator#visit-check"]').count(),1);
       await chooseText('category','縦型洗濯機');assert.equal(await val('#r236-maker'),'');assert.equal(await val('#r236-year'),'');
       await chooseText('maker','ハイセンス');await chooseText('year','2022');
       const west=path.endsWith('aircon'),area=west?'/yahatanishi-aircon':'/nakama-aircon';
       const brand=west?'ダイキン':'日立';
       await chooseText('category','エアコン');await chooseText('maker',brand);await chooseText('year','2025');
       const link=q('#find646-choice').getByRole('link',{name:west?'八幡西区の買取目安':'中間市の買取目安',exact:true});
       assert.equal(await link.count(),1);
       const resolved=await link.evaluate(e=>e.href);
       assert.equal(resolved,r.origin+area+'#area-price');row.absolute=(await link.getAttribute('href'))===resolved;
       await link.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
       assert((await link.boundingBox()).height>=44);await fit();
       if(west)await snap('finder','#find646-choice',true);
       step='maker to area';await link.click();await p.waitForURL('**'+area+'#area-price');await p.waitForLoadState('load');
       await q('#aq-brand').waitFor();assert.equal(await val('#aq-brand'),brand);
       for(const k of ['year','size','status'])assert.equal(await val('#aq-'+k),'');
       assert.equal(await p.evaluate(()=>sessionStorage.getItem('kdc:lookup:646')),null);
       assert.doesNotMatch(await q('#area-price output').innerText(),/円/);
       if(west)await snap('regional','#area-price');
       await q('#area-price [data-aq-clear]').click();assert.equal(await val('#aq-brand'),'');row.lookup=area;
      }else{
       assert.equal(await staticBox.locator('[data-quote646][href="/yahatanishi-aircon"]').count(),1);
       assert.equal(await staticBox.locator('[data-quote646][href="/nakama-aircon"]').count(),1);
       row.staticRoute=true;
      }
     }else if(path.startsWith('/models')){
      const block=q('#catalog-drum-washing-machine');assert.equal(await block.locator('.p2r21-maker-count').count(),7);
      assert.equal(await block.locator('a[href$="haier#year-2025"],a[href$="panasonic#year-2026"]').count(),2);
      assert.equal(await block.locator('a[href="'+hub+'#visit-check"]').count(),1);row.index=true;
      if(js){
       step='year fallback';await q('#r236-category').selectOption({index:1});await q('#r236-maker').selectOption({label:'MAXZEN'});
       await q('#r236-year').selectOption({index:1});await q('#r236-go').click();await p.waitForURL('**/refrigerator-maxzen#year-2025');await p.waitForLoadState('load');
       assert.equal(await q('#year-2025').count(),1);row.yearRoute=true;
      }
     }else{
      const west=path.includes('yahatanishi'),area=west?'北九州市八幡西区':'中間市';
      step='local';await q('#local-drum').waitFor();
      for(const [key,i] of [['dry',2],['bolts',2],['carry',1]])await q('[data-choice="drum-'+key+'"]').selectOption({index:i});
      await q('[data-nav="drum"] a[href$="#visit-check"]').click();await p.waitForURL('**'+hub+'#visit-check');await p.waitForLoadState('load');
      assert.equal(await val('#v-area'),area.replace('北九州市',''));
      await choose('ES-7S1');await q('#v-year').selectOption('2024');assert.doesNotMatch(await answer(),/円/);
      assert.deepEqual(await q('#visit-check [data-to]').evaluateAll(els=>els.map(e=>e.selectedIndex)),[2,2,0,1]);
      step='local mail';await q(width<700&&west?'.fixed-mail':'#v-mail').click();await p.waitForURL(dest);await q('#dc-review').waitFor();
      assert.equal(await val('#kdc-model'),'シャープ ES-7S1');assert.equal(await val('#kdc-year'),active662?'':'2024年製');if(active662)assert.match(await val('#kdc-condition'),/ラベルで要確認/);assert.equal(await val('#kdc-area'),area);
      const memo=await val('#kdc-condition');for(const token of ['ドラム式','73kg','乾燥が弱い','ボルトがない','室内階段'])assert(memo.includes(token),token);
      assert.doesNotMatch(memo,/円/);assert.equal(await p.evaluate(()=>sessionStorage.getItem('kdc:drum:mail:1')),null);
      if(west)await snap('mail','#kdc-model');
      if(west){await q('#kdc-model').fill('別商品');assert.equal(await val('#kdc-model'),'別商品');}
      else{await q('#kdc-type').selectOption({label:'冷蔵庫'});assert.equal(await val('#kdc-model'),'');}
      for(const key of ['area','condition','year'])assert.equal(await val('#kdc-'+key),'');
      row.regional=true;
     }
     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+path.replace('/','-')+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

};
const laneD663=async()=>{
 if(/^r(647|648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const paths=['/areas','/microwave','/aircon','/models#catalog-microwave','/results?region=yahatanishi&category=aircon#case15-filter-top','/results?region=ashiya&category=aircon#case15-filter-top','/results?category=microwave#case15-filter-top','/'];
  const more=['/areas#area-find','/areas#onga-aircon','/microwave#r12-conditions','/microwave#r12-prepare','/results?region=ashiya&region=yahatanishi&category=aircon&category=screen','/results?region=moji&category=aircon#yh-panasonic-bs6c'];
  for(const [width,js] of [[390,true],[320,true],[1280,true],[390,false]]){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(8500);p.setDefaultNavigationTimeout(30000);
   for(const path of js?[...paths,...more]:paths){
    const row={engine,path,width,js,flag647:true,errors:[],failedLocal:[]};let step='page';
    const err=e=>row.errors.push(e.message.slice(0,200)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const q=s=>p.locator(s),val=s=>q(s).inputValue();
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const snap=async(what,sel=null,desktop=false)=>{
     if(!js||!(width===390||desktop&&width===1280))return;
     if(sel)await q(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+what+'-647.png'});
    };
    const pick=async(k,v)=>q('#rc-'+k).selectOption(String(v));
    const read=async s=>(await q(s).first().textContent()).trim();
    const navigate=async(sel,expected)=>{
     const target=new URL(await q(sel).getAttribute('href'),p.url());
     assert.equal(target.pathname,expected);await q(sel).click();await p.waitForURL(target.href);await p.waitForLoadState('load');await fit();
    };
    try{
     if(p.url().split('#')[0]===r.origin+path.split('#')[0])await p.goto('about:blank');
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready);await fit();
     if(js&&['/areas','/microwave'].includes(path)){
      step='ga4-event';
      const markers=await p.evaluate(root=>{
       const entries=[];
       for(const sel of ['a[href^="tel:"]','a[href^="https://lin.ee/"]']){
        const call=document.querySelector(root+' '+sel);
        call.addEventListener('click',e=>e.preventDefault(),{once:true});
        const start=window.dataLayer.length;call.click();
        const events=Array.from(window.dataLayer).slice(start).filter(e=>e[1]==='contact_click');
        entries.push([events.length,events[0]?.[2].cta_position,events[0]?.[2].contact_method]);
       }
       entries.push(Array.from(window.dataLayer).filter(e=>e[0]==='config').length);
       return entries;
      },path==='/areas'?'.az-intro':'.rc-cover');
      assert.deepEqual(markers,[[1,'hero','phone'],[1,'hero','line'],1]);
      row.cta647=true;
     }
     if(path==='/areas'){
      step='area';assert.equal(await q('#area-ac-cases a').count(),8);
      assert.match(await read('#onga-aircon'),/11,000円/);assert.match(await read('#onga-aircon'),/9,500円/);
      assert.equal(await q('#rc-area-ui').isVisible(),js);
      await snap('onga','#onga-aircon');
      if(js){
       const num=await p.evaluate(()=>{
        const e=id=>document.querySelector('#rc-'+id);
        const pick=(k,v)=>{e(k).value=v;e(k).dispatchEvent(new Event('change',{bubbles:true}));};
        let total=0;
        for(const region of Array.from(e('area').options).slice(1)){
         pick('area',region.value);
         for(const kind of e('kind').options){
          pick('kind',kind.value);
          if(!e('routes').hidden&&e('contact').search==='?type='+kind.value&&e('prep').hidden===(kind.value==='bundle')&&e('service').getAttribute('href')&&e('heading').textContent.includes(kind.text))total++;
         }
        }
        return total;
       });
       assert.equal(num,126);row.matrix=num;
       await pick('area','yahatanishi');await pick('kind','aircon');
       assert.equal(await q('#rc-service').getAttribute('href'),'/yahatanishi-aircon');
       assert.match(await read('#rc-tips'),/17件/);
       await snap('area','#area-find',true);
       for(const [district,url] of [['nakama','/nakama-aircon'],['nogata','/nogata-aircon'],['mizumaki','#onga-aircon'],['onga','#onga-aircon'],['okagaki','#onga-aircon']]){
        await pick('area',district);assert.equal(await q('#rc-service').getAttribute('href'),url);assert(await q('#rc-cases').isHidden());assert.match(await read('#rc-tips'),/未掲載/);
       }
       await pick('area','ashiya');assert.match(await read('#rc-cases'),/2件/);
       await navigate('#rc-cases','/results');
       assert.equal(await val('#case-area-filter'),'遠賀郡芦屋町');assert.equal(await q('article.case-card:visible').count(),2);
      }
     }else if(path==='/microwave'){
      step='microwave';assert.equal(await q('#rc-check').isVisible(),js);
      assert.equal(await q('.rc-records article').count(),3);assert.equal(await q('.rc-records img').count(),2);
      assert.equal((await read('main')).split('45,000円').length,2);
      assert.match(await q('.rc-cover a[data-guide="maps"]').getAttribute('href'),/ChIJ13WEyufPQzUR2RyX6hkmUbc/);
      assert.equal(await q('.rc-cover a[href="tel:07054162140"]').count(),1);
      await snap('microwave',null,true);
      await snap('proof','.rc-records article:first-child',true);
      if(width===320&&js)await p.screenshot({path:dir+'/'+engine+'-320-proof-647.png'});
      await q('.rc-album summary').click();assert.equal(await q('.rc-album img:visible').count(),7);
     }else if(path==='/'){
      assert.equal(await q('main a[href="/areas#area-find"]').count(),1);assert.equal(await q('main a[href="/areas#onga-aircon"]').count(),1);
     }else if(path==='/aircon'){
      assert.equal(await q('main a[href="/areas#onga-aircon"]').count(),1);
      await snap('ac','.ag-near');
     }else if(path.startsWith('/models')){
      step='catalog';assert.equal(await q('#catalog-microwave .p2r21-maker').count(),8);
      assert.equal(await q('#catalog-microwave a[href="/microwave-twinbird#year-2025"]').count(),1);
      assert.equal(await q('#catalog-microwave a[href="/microwave-haier#year-2022"]').count(),1);
     }else if(path==='/areas#area-find'){
      step='region-mail';await pick('area','nakama');await pick('kind','drum');
      assert.equal(await q('#rc-service').getAttribute('href'),'/nakama-kaden#nakama-drum');
      await navigate(width<700?'.fixed-mail':'#rc-contact','/contact');
      assert.equal(await val('#kdc-area'),'中間市');assert.match(await val('#kdc-condition'),/ドラム式/);
      await q('#kdc-area').fill('手入力');await q('#rc-review button').click();
      assert.equal(await val('#kdc-area'),'手入力');assert.equal(await val('#kdc-condition'),'');
     }else if(path==='/areas#onga-aircon'){
      step='region-memo';await pick('area','ashiya');await pick('kind','bundle');assert(await q('#rc-prep').isHidden());
      await pick('kind','aircon');await navigate('#rc-prep','/estimate-prep');
      assert.equal(await val('#prep61-type'),'aircon');assert.match(await val('#prep61-output'),/遠賀郡芦屋町/);
      await q('#rc-review button').click();assert.doesNotMatch(await val('#prep61-output'),/芦屋町/);
     }else if(path.startsWith('/microwave#')){
      step='conditions';const year=await p.evaluate(()=>new Date(Date.now()+9*3600000).getUTCFullYear());
      await pick('location','yahatanishi');await pick('family',3);await pick('year',year-8);await pick('heat',1);
      assert.match(await read('#rc-reply'),/7年を超え/);await pick('year',year-7);assert.match(await read('#rc-reply'),/無料出張査定/);
      await pick('heat',2);assert.match(await read('#rc-reply'),/原則買取できません/);await pick('heat',1);
      await pick('inside',4);assert.match(await read('#rc-reply'),/原則買取できません/);
      await pick('inside',2);await pick('parts',2);await pick('other',2);await pick('year',2025);
      assert.match(await read('#rc-advice'),/欠品/);await fit();
      if(path.endsWith('conditions')){
       step='microwave-mail';await snap('answer','#rc-reply',true);
       if(width===320){
        await q('#rc-reply').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await p.screenshot({path:dir+'/'+engine+'-320-answer-647.png'});
       }
       await navigate(width<700?'.fixed-mail':'#rc-contact','/contact');
       assert.equal(await val('#kdc-area'),'八幡西区');assert.equal(await val('#kdc-year'),'2025年製');assert.match(await val('#kdc-condition'),/欠品/);
       assert(await q('#fr24-contact-fridge').isHidden());
       await snap('mail','#rc-review');await q('#kdc-type').selectOption('冷蔵庫');
       assert(await q('#fr24-contact-fridge').isVisible());
       for(const k of ['area','year','condition'])assert.equal(await val('#kdc-'+k),'');
       assert.equal(await p.evaluate(()=>sessionStorage.getItem('kdc-visit-choice-v1')),null);
      }else{
       step='microwave-memo';await navigate('#rc-prep','/estimate-prep');
       assert.equal(await val('#prep61-type'),'microwave');assert.equal(await val('#prep61-area'),'八幡西区');
       for(const word of ['2025年製','スチームオーブン','欠品','ほかの品物もあり'])assert((await val('#prep61-output')).includes(word),word);
       await q('#prep61-type').selectOption('aircon');assert.doesNotMatch(await val('#prep61-output'),/欠品|スチームオーブン|2025年製/);
      }
     }else if(path.startsWith('/results')&&js){
      step='filter';
      if(path.includes('yh-panasonic')){
       assert(await q('#yh-panasonic-bs6c').isVisible());assert.equal(await val('#case-area-filter'),'');assert.equal(await val('#case-type-filter'),'');
      }else if(path.includes('category=screen')){
       assert.equal(await val('#case-area-filter'),'');assert.equal(await val('#case-type-filter'),'');
      }else{
       const microwave=path.includes('microwave'),west=path.includes('yahatanishi'),n=microwave?4:west?17:2;
       assert.equal(await q('article.case-card:visible').count(),n);
       assert.equal(await val('#case-type-filter'),microwave?'電子レンジ':'エアコン');
       assert.equal(await q('#case-consult-route').getAttribute('href'),microwave?'/microwave#r12-conditions':west?'/yahatanishi-aircon':'/areas#onga-aircon');
       assert(await q('#case-selection button').isVisible());
       assert(await q('#case-area-filter').isHidden());
       await q('#case15-filter-top').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
       const price=await q('article.case-card:visible .case-price').first().boundingBox();
       assert(price&&price.height>0,'price missing');row.priceY=Math.round(price.y+price.height);if(width<700)assert(row.priceY<790, 'price below fixed bar '+row.priceY);
       if(west||microwave){await snap(west?'west':'oven');
        if(width===320)await p.screenshot({path:dir+'/'+engine+'-320-'+(west?'west':'oven')+'-647.png'});
       }
       await q('#case-selection button').click();assert(await q('#case-area-filter').isVisible());
       assert.equal(await q('article.case-card:visible').count(),n);
       if(microwave){await q('#case-word-filter').fill('nebs6c');assert.equal(await q('article.case-card:visible').count(),1);assert(await q('#yh-panasonic-bs6c').isVisible());}
       if(west)await snap('filter','#case15-filter-top');
       await q('#case-filter-clear').click();
       assert.equal(await val('#case-type-filter'),'');assert.equal(await val('#case-area-filter'),'');assert(await q('#case-consult-route').isHidden());
      }
     }
     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+path.replace(/[^a-z0-9]+/gi,'-')+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(648|649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const paths=['/yahatanishi-aircon#by-unit','/nakama-aircon#by-unit','/nogata-aircon#by-unit','/aircon#by-unit','/yahatanishi-refrigerator#by-unit','/nakama-kaden#by-unit','/model/aircon/sharp/ay-l40dm2','/model/refrigerator/hitachi/r-hx60r'];
  const more=['/model/refrigerator/toshiba/gr-ja51tcs','/model/refrigerator/toshiba/gr-jta41gl','/yahatanishi-aircon#area-price','/nakama-kaden#local-refrigerator'];
  for(const [width,js] of [[390,true],[320,true],[1280,true],[390,false]]){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(8500);p.setDefaultNavigationTimeout(30000);
   for(const path of js?[...paths,...more]:paths){
    const row={engine,path,width,js,flag648:true,errors:[],failedLocal:[]};let step='page';
    const err=e=>row.errors.push(e.message.slice(0,200)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const q=s=>p.locator(s),val=s=>q(s).inputValue();
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const snap=async(what,sel=null,desktop=false)=>{
     if(!js||!(width===390||desktop&&width===1280))return;
     if(sel)await q(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+what+'-648.png'});
    };
    const read=async s=>(await q(s).first().textContent()).trim();
    const choose=async (s,index)=>q(s).selectOption({index});
    const exists=async (s,part)=>p.waitForFunction(([s,v])=>document.querySelector(s)?.value.includes(v),[s,part],{timeout:5100});
    const enter=async (term,id=term)=>{
     await q('#unit-key').fill(term);
     await q('#unit-options button').filter({hasText:id}).first().click();
     assert.equal(await val('#unit-key'),id);
     assert((await read('#unit-note')).includes(id),await read('#unit-note'));
     await fit();
    };
    const email=async (btn,model)=>{
     step='mail '+model;
     await q(btn).first().click();await p.waitForURL('**/contact?type=*#mail-form');await p.waitForLoadState('load');
     await exists('#kdc-model',model);row.unitMail=true;
     assert(!await p.evaluate(()=>sessionStorage.getItem('unit-form-1')));
     assert(!/円/.test(await val('#kdc-condition')));await fit();
     if(width===320){
      await q('#kdc-model').fill('手入力を残す');assert.equal(await val('#kdc-model'),'手入力を残す');
      assert.equal(await val('#kdc-condition'),'');assert(await q('.ac-mail-review').isHidden());
     }else{
      await q('.ac-mail-review button').click();assert.equal(await val('#kdc-model'),'');assert.equal(await val('#kdc-condition'),'');
     }
    };
    try{
     if(p.url().split('#')[0]===r.origin+path.split('#')[0])await p.goto('about:blank');
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready);await fit();
     const ac=path.includes('aircon'),west=path.includes('yahatanishi');
     const memo='.ac-template textarea',weight='[data-choice=ref-weight]',year='#consult643 .ref643 select',ref='#consult643 .ref643 [role=status]';
     if(!js){
      assert(await q('#by-unit').isHidden());assert(await q('a[href^="tel:"]').count()>0);
      if(path.startsWith('/model/')){await q('.unit-route summary').click();assert(await q('.unit-route a').first().isVisible());}
     }else if(path.startsWith('/model/')){
      step='model route';
      await q('.unit-route summary').click();assert.equal(await q('.unit-route a').count(),ac?3:2);
      if(ac)await snap('entry','.unit-route',true);
      const id=path.split('/').pop().toUpperCase();
      const pos=ac?(width===320?1:width===390?0:2):(id==='R-HX60R'?0:1);
      await q('.unit-route a').nth(pos).click();await p.waitForURL('**/*#by-unit');await p.waitForLoadState('load');
      await exists('#unit-key',id);assert((await read('#unit-note')).includes(id));
      assert((await val(memo)).includes(id));assert(!await p.evaluate(()=>sessionStorage.getItem('unit-link-1')));
      row.direct=true;await fit();
      if(!ac&&id==='R-HX60R'){
       assert.equal(await val(weight),'2');assert((await read('#unit-note')).includes('685mm'));await snap('arrival','#by-unit');
       await q('a[href="/estimate-prep?type=refrigerator#line-memo"]:visible').first().click();
       await p.waitForURL('**/estimate-prep?type=refrigerator#line-memo');await exists('#prep61-model',id);row.prep=true;
       assert.equal(await val('#prep61-brand'),'日立');await q('#prep61-model').fill('入力変更');assert.equal(await val('#prep61-model'),'入力変更');assert.equal(await val('#prep61-brand'),'');
      }else{
       await p.reload();assert.equal(await val('#unit-key'),'');assert(!(await val(memo)).includes(id));
      }
     }else if(path.includes('#area-price')){
      step='two units';await enter('AY-L40DM2');await q('[data-aq-next]').click();await q('#visit-note .ac-pair button').nth(1).click();
      assert(await q('#by-unit').isVisible());assert.match(await val(memo),/1台目[\s\S]*AY-L40DM2[\s\S]*2台目/);
      assert.doesNotMatch((await val(memo)).split('2台目')[1],/シャープ|AY-L40DM2/);
      await q('#visit-note .ac-pair button').first().click();
      assert.equal(await val('#unit-key'),'AY-L40DM2');assert.equal(await val('#aq-brand'),'シャープ');
      await q('#area-price [data-aq-clear]').click();assert.equal(await val('#unit-key'),'');assert.equal(await val('#aq-brand'),'');
     }else if(path.includes('#local-refrigerator')){
      step='switch';await enter('JR-SY15AR');await q('[data-pick=drum]').click();assert(!(await val(memo)).includes('JR-SY15AR'));
      await q('[data-pick=refrigerator]').click();assert.equal(await val('#unit-key'),'');assert.equal(await val(weight),'0');
     }else if(path.startsWith('/nogata-aircon')){
      step='nogata';await q('#r59-brand').fill('手入力');await q('#unit-key').fill('AYL40DM2');await q('#unit-options button').first().click();
      assert.equal(await val('#r59-brand'),'手入力');await q('#r59-brand').fill('');await enter('AY-L40DM2');
      assert.match(await val('#r59-message'),/AY-L40DM2/);await snap('nogata','#by-unit');
      await choose('#r59-count',1);assert.match(await val('#r59-message'),/1台目[\s\S]*AY-L40DM2[\s\S]*2台目以降/);
      assert.doesNotMatch((await val('#r59-message')).split('2台目以降')[1],/AY-L40DM2/);
      await choose('#r59-count',0);assert.equal(await val('#unit-key'),'AY-L40DM2');await choose('#r59-unit',1);await email(width===1280?'#ac-mail-go':'.fixed-mail','AY-L40DM2');
     }else if(ac){
      const main=path.startsWith('/aircon#'),pr=main?'#kdc-lookup-':'#aq-',sz=pr+(main?'cap':'size'),status=pr+(main?'state':'status'),result=main?'#kdc-lookup-result':'#area-price output';
      step='ac lookup';
      await enter('Ａｙ－ｌ４０ｄｍ２','AY-L40DM2');assert.equal(await val(pr+'brand'),'シャープ');assert.match(await val(sz),/^4.0kW/);
      assert.equal(await val(pr+'year'),'');await choose(pr+'year',3);assert.doesNotMatch(await read(result),/[0-9,]+円/);
      await enter('AN25ZAS-W');await choose(pr+'year',3);assert.match(await read(result),/14,000円/);row.yearLimit=true;
      await snap(main?'kitakyushu':west?'west':'nakama','#by-unit',west);
      if(main)await q('.ag-opt summary').first().click();
      await choose(status,2);assert.doesNotMatch(await read(result),/正常品の参考額/);
      await q('#unit-clear').click();await choose(status,2);await enter('AN25ZAS-W');await choose(pr+'year',3);
      assert.match(await read(result),/ジャンク/);assert.doesNotMatch(await read(result),/14,000円/);
      step='replace';await choose(sz,1);assert.equal(await val('#unit-key'),'');
      await enter('AN713AAP-W');await choose(pr+'year',3);assert.equal(await val(sz),'その他・不明');assert.doesNotMatch(await read(result),/[0-9,]+円/);
      await q('#unit-key').fill('Qnotarealmodel');await q('#unit-note').filter({hasText:'見つかりません'}).waitFor();
      assert.equal(await val(pr+'brand'),'');assert.equal(await val(pr+'year'),'');assert.equal(await q('#unit-options button').count(),0);
      assert(!await p.evaluate(()=>JSON.stringify([location.href,window.dataLayer,sessionStorage,localStorage]).includes('Qnotarealmodel')));
      await enter('AY-L40DM2');await q(pr+'year').selectOption('2021年製');
      assert.match(await val(main?'#ag-memo textarea':memo),/AY-L40DM2/);
      await email(main?(width===1280?'#ac-mail-go':'.fixed-mail'):'.aq-mail','AY-L40DM2');
     }else{
      step='fridge';await enter('R-MR7S');await choose(year,2);
      if(/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
       await enter('R-V32Y');
       await choose('[data-choice=ref-carry]',1);
       await q(year).selectOption('2022');assert.doesNotMatch(await read(ref),/円/);assert.match(await read(ref),/個別.*ラベル/);
       await q(year).selectOption('2026');assert.match(await read(ref),/15,000円〜25,000円/);
       await q('#unit-key').fill('R-V32');
       await q(year).selectOption('2026');assert.doesNotMatch(await read(ref),/円/);assert.match(await read(ref),/候補/);
       await enter('R-MR7S');await choose(year,2);
       row.localYear651=true;
      }
      assert.doesNotMatch(await read(ref),/円/);assert.match(await read(ref),/個別/);row.individual=true;
      await enter('nr c37ws2','NR-C37WS2');assert.equal(await val(weight),'1');
      await q(year).selectOption('2025');assert.equal(await q(ref+' dl>div').count(),1);assert.match(await read(ref),/300〜399L/);
      await choose('[data-choice=ref-carry]',5);assert.doesNotMatch(await read(ref),/円/);assert.match(await read(ref),/メゾネット/);
      await choose('[data-choice=ref-carry]',1);await choose(weight,2);assert.equal(await val('#unit-key'),'');assert.equal(await val(year),'');
      await enter('R-HX60R');assert.equal(await val(weight),'2');await choose(year,2);
      assert.match(await read(ref),/80kg超/);assert.match(await read(ref),/600L以上/);assert.doesNotMatch(await read(ref),/円/);
      for(const word of ['R-HX60R','685mm','121kg','602L'])assert((await val(memo)).includes(word),word);
      if(west)await snap('fridge','#by-unit',true);
      await email(width===1280?'[data-product=refrigerator] .lp-mail':'.fixed-mail','R-HX60R');
     }
     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,400));await p.screenshot({path:dir+'/'+engine+'-'+width+path.replace(/[^a-z0-9]+/gi,'-')+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(649|650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const paths=['/','/home-appliances','/kitakyushu-appliance-disposal','/aircon','/broken-aircon','/aircon-removal','/aircon-multiple','/aircon-model-year-guide','/aircon-moving-sell-guide','/refrigerator','/refrigerator-moving-prep','/kitakyushu-refrigerator-disposal','/washing-machine','/washing-machine-water-drain','/drum-washing-machine','/drum-washer-transport','/refrigerator-washing-machine-set'];
  const deep=['/home-appliances#smart-lighting-assessment','/home-appliances#r12-hub-items','/home-appliances#r11-move-decision','/home-appliances#r04-one-item','/television','/blu-ray-recorder','/dehumidifier-corona'];
  const plain=['/','/home-appliances','/aircon','/drum-washing-machine'];
  for(const [width,js] of [[390,true],[320,true],[1280,true],[390,false]]){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(30000);
   const matrix=!js?plain:width===1280?['/','/home-appliances',...deep]:[...paths,...deep];
   for(const path of matrix){
    const row={engine,path,width,js,flag649:true,errors:[],failedLocal:[]};let step='page';
    const err=e=>row.errors.push(e.message.slice(0,200)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const q=s=>p.locator(s);
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const snap=async(name,sel)=>{
     if(!js)return;
     if(sel)await q(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+name+'-649.png'});
    };
    try{
     if(p.url().split('#')[0]===r.origin+path.split('#')[0])await p.goto('about:blank');
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready);await fit();
     assert.equal(await q('main a[href*=".html"]').evaluateAll(t=>t.filter(a=>a.origin===location.origin&&a.pathname.endsWith('.html')).length),0);
     if(path==='/home-appliances'){
      step='first screen';
      const ac=q('#r161-major-card'),west=q('.b49-places [href="/yahatanishi-aircon"]');
      await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      const acBox=await ac.boundingBox(),westBox=await west.boundingBox();
      row.firstCard=Math.ceil(acBox.y+acBox.height);row.firstArea=Math.ceil(westBox.y+westBox.height);
      assert(row.firstArea<779,JSON.stringify(row));if(width===390)assert(row.firstCard<=785,JSON.stringify(row));
      assert.equal(await q('#items649 a[data-family]:visible').count(),33);
      assert.equal(await q('.b49-cards a img').count(),21);
      assert.equal(await q('.district-grid a[href^="/nakama-kaden"]').count(),4);
      if(js)await p.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('.b49-cards img')).slice(0,2).map(i=>i.decode())));
      await snap('items');
      if(js){
       step='lookup';const input=q('#find649'),matches=q('#items649 [data-family]:visible');
       const layout=await q('#pick649').evaluate(e=>{
        const f=e.querySelector('input'),s=getComputedStyle(f),ctx=document.createElement('canvas').getContext('2d');
        ctx.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
        const rest=f.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)-ctx.measureText(f.placeholder).width;
        const lines=Array.from(e.querySelectorAll('button[data-show]'),b=>{const r=document.createRange();r.selectNodeContents(b);return new Set([...r.getClientRects()].map(v=>Math.round(v.y))).size;});
        return {rest:Math.round(rest),lines};
       });
       assert(layout.rest>=6&&layout.lines.every(n=>n===1),JSON.stringify(layout));row.labels=layout;
       const samples=[['くーらー','/aircon'],['洗濯機','/drum-washing-machine'],['オーブンレンジ','/microwave'],['ｔｖ','/television'],['ﾄﾞﾗﾑ式','/drum-washing-machine'],['冷凍庫','/freezer'],['ＢＤ','/blu-ray-recorder'],['スマホ','/smartphone'],['オーディオＩＦ','/amplifier'],['すきゃなー','/printer'],['Ｈｕｅ','#smart-lighting-assessment'],['カメラ　レンズ','/camera']];
       for(const [term,dest]of samples){
        await input.fill(term);assert((await matches.evaluateAll(es=>es.map(e=>e.getAttribute('href')))).includes(dest),term);
        assert(await q('#empty649').isHidden());await fit();
       }
       row.synonyms=samples.length;
       await input.fill('QTEST649sample');assert(await q('#empty649').isVisible());
       assert.equal(await matches.count(),0);
       assert(!await p.evaluate(()=>JSON.stringify([location.href,window.dataLayer,localStorage,sessionStorage]).includes('QTEST649sample')));
       await q('#reset649').click();assert.equal(await input.inputValue(),'');assert.equal(await matches.count(),33);
       for(const key of ['life','digital','large','all']){
        const btn=q('button[data-show='+key+']');await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');
        const groups=await matches.evaluateAll(es=>es.map(e=>e.dataset.family));assert(groups.length>0);
        if(key!=='all')assert(groups.every(x=>x===key));else assert.equal(groups.length,33);
       }
       await input.fill('洗濯機');assert.equal(await matches.count(),2);
       if(width===390)await snap('washing','#find649');
       await q('#reset649').click();
      }else assert(await q('#pick649').isHidden());
      step='condition';const details=q('#r12-hub-guide details');
      for(const d of await details.all()){
       await d.locator('summary').first().click();assert(await d.evaluate(el=>el.open));await fit();await d.locator('summary').first().click();
      }
      const more=q('#lighting649');await more.locator(':scope > summary').click();assert(await q('#smart-lighting-assessment').isVisible());await fit();
      await more.locator(':scope > summary').click();row.directory=true;
     }
     if(path==='/'){
      step='region';assert.equal(await q('#service-nearby article').count(),4);
      const summary=await q('#service-nearby').innerText();
      for(const s of ['八幡西区','33件','17台','11台','8,000円','中間市','直方市','遠賀郡'])assert(summary.includes(s),s);
      if(js)await snap('district','#r160-home-region-title');
     }
     if(path.includes('#')){
      step='links';const target=q('#'+path.split('#')[1]);assert(await target.isVisible());
      if(path.includes('smart-lighting')){assert(await q('#lighting649').evaluate(x=>x.open));assert.equal(await q('#hue-faq details').count(),5);}
      row.deep=true;
     }else if(deep.includes(path)){
      const dest=path==='/television'?'/television-sony#model-XRJ-65A95L':path==='/blu-ray-recorder'?'/blu-ray-recorder-panasonic#model-DMR-ZR1':'/dehumidifier';
      const target=q('a[href="'+dest+'"]').first();assert(await target.count());
      await p.goto(r.origin+dest);await p.waitForLoadState('load');if(dest.includes('#'))assert.equal(await q('#'+dest.split('#')[1]).count(),1);
      row.canonical=true;
     }
     if(paths.includes(path)&&width<700){
      step='menu';await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      if(path==='/aircon'&&width===320){
       const pSizes=await q('.ag-local .ag-pair a b').evaluateAll(ns=>ns.map(n=>{const st=getComputedStyle(n);return Math.round(n.getBoundingClientRect().height/parseFloat(st.lineHeight))}));
       assert.deepEqual(pSizes,[1,1]);row.realPrices=true;
      }
      const menu=q('header details:has(nav.routes649)').first(),btn=menu.locator('summary').first();await btn.click();
      assert(await menu.evaluate(e=>e.open));await fit();
      const nav=menu.locator('nav.routes649');
      const result=await nav.evaluate(el=>{
       const box=el.getBoundingClientRect(),links=[...el.querySelectorAll('a')];
       return {x:box.x,right:box.right,w:innerWidth,count:links.length,min:Math.min(...links.map(a=>a.getBoundingClientRect().height)),bad:links.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.textContent)};
      });
      assert(result.x>=-1&&result.right<=result.w+1&&result.min>=44&&!result.bad.length,JSON.stringify(result));
      row.menu=result.count;assert(result.count>=12);
      const split=await nav.evaluate(n=>[...n.querySelectorAll('a')].filter(a=>a.textContent.trim()==='八幡西区のエアコン').some(a=>{const r=document.createRange();r.selectNodeContents(a);return r.getBoundingClientRect().height>24;}));
      assert(!split,'west AC label wraps');row.westLabel=true;
      const places=nav.locator('.places649 a');assert((await places.count())>=2);
      if(path==='/aircon'||path==='/')await snap(path==='/'?'menu':'acmenu');
      if(js&&width===390&&['/aircon','/washing-machine','/refrigerator','/drum-washing-machine'].includes(path)){
       const link=places.first(),target=await link.getAttribute('href');
       assert(target.startsWith('/yahatanishi-'));await link.click();await p.waitForURL(r.origin+target);await p.waitForLoadState('load');row.west=true;
      }else{
       await btn.click();assert(!await menu.evaluate(e=>e.open));
      }
     }
     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,390));await p.screenshot({path:dir+'/'+engine+'-'+width+path.replace(/[^a-z0-9]+/gi,'-')+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

 if(/^r(650|651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
  const paths=['/','/aircon','/yahatanishi-aircon','/nakama-aircon','/aircon-multiple','/results','/broken-aircon','/television','/kitakyushu-appliance-disposal','/kitakyushu-refrigerator-disposal','/refrigerator'];
  for(const [width,js] of [[390,true],[320,true],[1280,true],[390,false]]){
   const c=await b.newContext({viewport:{width,height:860},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,locale:'ja-JP',javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(30000);
   const matrix=paths;
   for(const path of matrix){
    const row={engine,path,width,js,flag650:true,errors:[],failedLocal:[]};let step='page';
    const err=e=>row.errors.push(e.message.slice(0,200)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
    p.on('pageerror',err);p.on('response',resp);
    const q=s=>p.locator(s);
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    const snap=async(name,sel)=>{
     if(!js)return;
     if(sel)await q(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+name+'-650.png'});
    };
    try{
     if(p.url().split('#')[0]===r.origin+path.split('#')[0])await p.goto('about:blank');
     const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready);await fit();
if(path==='/'){
 step='west routes';
 assert.deepEqual(await q('.entry650 a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),['/yahatanishi-aircon#area-price','/aircon-multiple#multi-estimate','/broken-aircon']);
 const note=q('.r104-home-hero-note');
 assert(await note.locator('a').evaluate(a=>a.getClientRects().length===1&&a.getBoundingClientRect().right<=innerWidth));
 if(width===1280)assert(await note.evaluate(a=>a.getBoundingClientRect().width<=516&&getComputedStyle(a).backgroundColor!=='rgba(0, 0, 0, 0)'));
 await snap('home','.entry650');
 if(js){
  await q('.entry650 a').first().click();await p.waitForURL('**/yahatanishi-aircon#area-price');await q('#aq-brand').waitFor();
 }
 row.home=true;
}
if(path==='/results'||path==='/broken-aircon'){
 const west=path==='/results';
 const dest=west?'/yahatanishi-aircon#yahatanishi-aircon-removal':'/aircon#kdc-aircon-price-lookup';
 assert.equal(await q('a[href="'+dest+'"]').filter({hasText:west?'八幡西区のエアコン買取・取り外し条件':'正常に動く1台の買取目安'}).count(),1);
 row.route=true;
}
if(['/aircon','/yahatanishi-aircon','/nakama-aircon','/aircon-multiple'].includes(path)){
 const main=path==='/aircon',direct=path==='/aircon-multiple';
 if(main){
  step='proof price alignment';
  const widths=js&&width===390?[360,361,375,412,430,390]:[width];
  for(const w of widths){
   if(widths.length>1)await p.setViewportSize({width:w,height:860});
   const proof=await q('.ag-local .ag-pair a').evaluateAll(as=>as.map(a=>{
    const pr=a.querySelector('b'),pic=a.querySelector('img').getBoundingClientRect();
    const price=pr.getBoundingClientRect(),row=a.getBoundingClientRect(),range=document.createRange();
    range.selectNodeContents(pr);const rr=range.getBoundingClientRect();
    return {t:pr.textContent,one:price.height<=parseFloat(getComputedStyle(pr).lineHeight)+1,
            fit:rr.right<=row.right+1&&rr.left>=pic.right-1&&pic.width>=30&&row.right<=innerWidth+1};
   }));
   assert.deepEqual(proof.map(v=>v.t),['12,000円','500円']);assert(proof.every(v=>v.one&&v.fit),JSON.stringify({w,proof}));await fit();
  }
  row.priceWidths=widths;
 }
 if(main){assert(await q('a[href="/broken-aircon"]').filter({hasText:'古い・故障品'}).count()>=1);await snap('air','.ag-intro');}
 if(!js){
  assert(await q(direct?'.mq-fallback':main?'.ag-intro':'[data-local-price]').first().isVisible());
  row.fallback=true;
 }else{
  const fs=q('.mq-cards fieldset'),f=fs.first(),g=fs.nth(1);
  const sel=async (field,k,i)=>field.locator('[data-key='+k+']').selectOption(typeof i==='number'?{index:i}:i);
  const enter=async (field,query,id)=>{
   await field.locator('input[type=search]').fill(query);
   await field.locator('.mq-options button').filter({hasText:id}).first().click({timeout:15000});
   assert.equal(await field.locator('input[type=search]').inputValue(),id);
  };
  const normal=async field=>{await sel(field,'state',1);await sel(field,'setup',1);};
  const price=async field=>field.locator('.mq-line').innerText();
  const waitRow=async field=>field.locator('.mq-model-note a').waitFor({timeout:15000});
  const memo=()=>q('#multi-estimate textarea').inputValue();
  if(direct){
   step='keep manual selections during search';
   await sel(f,'maker',7);await sel(f,'year','2021年製');await sel(f,'size',5);await normal(f);
   const listVals=()=>f.locator('select').evaluateAll(els=>els.map(el=>el.value));
   const saved=await listVals();assert(saved.every(Boolean));assert.match(await price(f),/18,000/);
   const input=f.locator('input[type=search]');
   await input.pressSequentially('AY');
   assert.deepEqual(await listVals(),saved);assert.doesNotMatch(await price(f),/18,000/);
   await f.locator('.mq-search button').click();
   assert.deepEqual(await listVals(),saved);assert.match(await price(f),/18,000/);
   row.preserved=true;
   step='manual model';
   if(width===390){
    await p.route('**/assets/match-aircon.json',route=>route.abort());
    await f.locator('input').fill('AY-L40DM2');
    await f.locator('.mq-model-note').filter({hasText:'照合できません'}).waitFor();
    await p.unroute('**/assets/match-aircon.json');
    await f.locator('.mq-search button').click();row.retry=true;
   }
   await enter(f,'ＡＹ－Ｌ４０ＤＭ２','AY-L40DM2');await sel(f,'year','2024年製');await fit();
  }else{
   step='single to multiple';
   if(!main)await q('[data-local-price]').click();
   await q('#unit-key').fill('AYL40DM2');
   if(!main){
    const focused=await q('#unit-key').evaluate(async el=>{
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     return document.activeElement===el&&el.value==='AYL40DM2';
    });
    assert(focused,'focus should stay on the current input');row.focus=true;
   }
   await q('#unit-options button').filter({hasText:'AY-L40DM2'}).first().click({timeout:15000});
   await q(main?'#kdc-lookup-year':'#aq-year').selectOption('2024年製');
   await q(main?'#ag-multi':'#area-price a[href^="/aircon-multiple"]').click();await p.waitForURL('**/aircon-multiple#multi-estimate');await p.waitForLoadState('load');
   await waitRow(f);
   assert.equal(await f.locator('input').inputValue(),'AY-L40DM2');
   assert.equal(await f.locator('[data-key=year]').inputValue(),'2024年製');
   if(!main)assert.equal(await q('[data-town]').inputValue(),path==='/nakama-aircon'?'中間市':'八幡西区');
   row.transferred=true;
  }
  step='model and year';
  await normal(f);assert.match(await price(f),/この型番と製造年/);
  assert.equal(await q('.mq-totals strong').count(),0);assert.match(await memo(),/AY-L40DM2/);
  await sel(f,'year','2021年製');assert.match(await price(f),/18,000/);
  await sel(f,'setup',4);assert.doesNotMatch(await price(f),/18,000/);await sel(f,'setup',1);
  await sel(f,'state',2);assert.doesNotMatch(await price(f),/18,000/);await sel(f,'state',1);
  if(direct){
   step='mixed subtotal';
   await enter(g,'AN25XMSW','AN25XMS-W');await sel(g,'year','2024年製');await normal(g);
   assert.match(await price(g),/この型番と製造年/);
   assert.match(await q('.mq-totals').innerText(),/1台の小計/);assert.match(await memo(),/AN25XMS-W/);await fit();
   await snap('multi','.mq-model');await snap('subtotal','.mq-totals');
   step='duplicate undo';
   await f.locator('[data-duplicate]').click();const third=fs.nth(2);await waitRow(third);
   assert.equal(await third.locator('input').inputValue(),'AY-L40DM2');assert.equal(await third.locator('[data-key=state]').inputValue(),'');
   await third.locator('[data-remove]').click();await q('#multi-estimate [data-undo]').click();await waitRow(third);
   await sel(third,'size',1);assert.equal(await third.locator('input').inputValue(),'');assert.equal(await third.locator('[data-key=year]').inputValue(),'');
   await third.locator('[data-remove]').click();assert.equal(await fs.count(),2);
   await q('#mq-power').selectOption('stopped');assert.equal(await q('.mq-totals strong').count(),0);await q('#mq-power').selectOption({index:0});
   step='multi mail no submit';
   await q('#ac-mail-go').click();await p.waitForURL('**/contact?type=aircon#mail-form');
   await p.waitForFunction(()=>document.querySelector('#kdc-condition').value.includes('AY-L40DM2'));
   const v=await q('#kdc-condition').inputValue();
   assert.match(v,/1台目の型番：AY-L40DM2/);assert.match(v,/2台目の型番：AN25XMS-W/);assert.doesNotMatch(v,/円/);
   const extra=width===320?'':'QA_KEEP';
   if(extra)await q('#kdc-condition').fill(v+'\n'+extra);
   if(width===1280)await q('#kdc-type').selectOption({index:2});
   else await q('.ac-mail-review button').click();
   assert.equal(await q('#kdc-condition').inputValue(),extra);
   row.mixed=true;
  }else{
   await f.locator('.mq-search button').click();assert.doesNotMatch(await memo(),/AY-L40DM2/);
   if(main&&width===390){
    step='model URL';
    await p.goto(r.origin+'/aircon?brand='+encodeURIComponent('シャープ')+'&model=AY-L40DE8#kdc-aircon-price-lookup');
    await p.waitForFunction(()=>document.getElementById('unit-key').value==='AY-L40DE8');
    await q('#kdc-lookup-year').selectOption('2024年製');assert.doesNotMatch(await q('#kdc-lookup-result').innerText(),/[\d,]+円/);
    await q('#kdc-lookup-year').selectOption('2021年製');assert.match(await q('#kdc-lookup-result').innerText(),/18,000/);
    row.legacy=true;
   }
  }
  row.model=true;
 }
}

if(path==='/television'){
 step='TV price and recycling links';
 const tvBox=q('#t650-estimate'),tvTables=q('#tv-reference-price table'),tvCards=q('a[data-tv650-case]');
 assert.equal(await tvCards.count(),7);
 assert.equal(await tvTables.count(),6);
 assert.equal(await q('#tv-reference-price tbody tr').count(),54);
 assert.equal(await q('a[href="/kitakyushu-appliance-disposal"]').count(),0);
 assert.equal(await q('#tv-buyback-replacement a[href="/kitakyushu-appliance-disposal#television-disposal"]').count(),1);
 assert.equal(await q('#tv-guide-program').count(),1);
 assert.equal(await tvBox.isVisible(),js);
 if(js){
  const pick=async (k,v)=>{await q('#t650-'+k).selectOption(v)};
  const outcome=async()=>q('#t650-result').getAttribute('data-outcome');
  const value=async()=>q('#t650-value').textContent();
  const blocked=async mode=>{assert.equal(await value(),'');assert.equal(await outcome(),mode);await fit()};
  const cell=async band=>q('#tv-reference-price td[data-band="'+band+'"][data-year="2024"]').textContent();
  assert.equal(await tvBox.locator('select').count(),7);
  await blocked('empty');
  for(const [k,v] of Object.entries({brand:'sharp',year:'2024',size:'48',kind:'std',condition:'good',parts:'ok',move:'normal'}))await pick(k,v);
  assert.equal(await outcome(),'quote');
  assert.equal(await value(),await cell('50_standard'));
  assert.equal(await q('#t650-next').getAttribute('href'),'#tv-recorder-bundle');
  await fit();await snap('tv','#t650-result');
  await pick('kind','hi');await blocked('individual');
  assert(await q('#t650-ack').isVisible());
  await q('#t650-verified').evaluate(e=>e.click());
  assert.equal(await value(),await cell('55_premium'));
  await pick('size','55');await blocked('individual');
  assert(!(await q('#t650-verified').isChecked()));
  await pick('kind','oled');await blocked('individual');
  await pick('kind','std');assert.equal(await value(),await cell('55_standard'));
  await pick('parts','missing');await blocked('individual');
  await pick('parts','ok');await pick('move','wall');await blocked('individual');
  await pick('condition','bad');await blocked('unsupported');
  assert.equal(await q('#t650-next').getAttribute('href'),'/kitakyushu-appliance-disposal#television-disposal');
  await pick('condition','guide');await blocked('guide');
  assert.equal(await q('#t650-next').getAttribute('href'),'#tv-guide-program');
  const reset=q('#t650-clear');await reset.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await reset.click();
  await blocked('empty');
  assert(await tvBox.locator('select').evaluateAll(els=>els.every(e=>!e.value)));
  row.tvSwitch=true;
 }else{
  const year=q('#tv-reference-price details.kdc-price-year').first();
  const head=year.locator('summary').first();
  await head.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await head.click();
  assert(await year.locator('table').isVisible());await fit();
 }
 row.tv=true;
}

if(['/kitakyushu-appliance-disposal','/kitakyushu-refrigerator-disposal','/refrigerator'].includes(path)){
 step='disposal links';
 const isGeneral=path==='/kitakyushu-appliance-disposal',isFridge=path==='/kitakyushu-refrigerator-disposal';
 const routes=q('main .where650 a,main .steps650 a');
 const boxes=await routes.evaluateAll(as=>as.map(a=>{
  const box=a.getBoundingClientRect();
  const local=a.getAttribute('href').startsWith('#');
  return {good:box.width>0&&box.height>=44&&box.left>=-1&&box.right<=innerWidth+1&&a.scrollWidth<=a.clientWidth+2&&(!local||!!document.getElementById(a.hash.slice(1))),href:a.getAttribute('href')};
 }));
 assert.equal(boxes.length,isGeneral?10:isFridge?8:2);
 assert(boxes.every(b=>b.good),JSON.stringify(boxes.filter(b=>!b.good)));
 row.disposalLinks=boxes.length;
 const choose=(key,n)=>q('#dp-'+key).selectOption(String(n));
 const checkJump=async(selector,hash)=>{
  const a=q(selector);assert.equal(await a.getAttribute('href'),hash);
  await a.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
  await a.click();await p.waitForURL(u=>u.hash===hash);
  assert(await q(hash).isVisible());await fit();
 };
 if(isGeneral){
  assert.equal(await q('#tv650-sale a[href="/television#tv-reference-price"]').count(),1);
  assert.equal(await q('#tv650-steps + ol li').count(),3);
  assert.match(await q('#television-disposal').innerText(),/原則買取対象外/);
  if(js){
   step='TV working or faulty';
   await choose('item',5);await choose('state',2);assert(await q('#dp-contact').isHidden());
   assert.equal(await q('#dp-links a[href="#television-disposal"]').count(),1);
   assert.equal(await q('#dp-links [data-route="buy"]').count(),0);
   await choose('state',1);assert(await q('#dp-contact').isVisible());
   assert.equal(await q('#dp-mail').getAttribute('href'),'/contact?type=tv#mail-form');
   assert.equal(await q('#dp-links a[href="/television#tv-reference-price"]').count(),1);
   await choose('item',2);assert.equal(await q('#dp-state').inputValue(),'0');
   assert(await q('#dp-contact').isHidden());
   assert.equal(await q('#dp-links a[href="/kitakyushu-refrigerator-disposal#fr17-cost"]').count(),1);
   await choose('item',0);row.disposalTV=true;
  }
  step='TV disposal route';
  await checkJump('.dp-routes a[href="#television-disposal"]','#television-disposal');
  assert(await q('#tv60-disposal-title').evaluate(t=>{
   const r=document.createRange(),n=t.firstChild;
   r.setStart(n,n.length-2);r.setEnd(n,n.length);return r.getClientRects().length===1;
  }));
  if(js)await snap('tv-disposal','#tv650-route');
  await checkJump('#tv650-route a[href="#tv650-steps"]','#tv650-steps');
  await checkJump('#tv650-route a[href="#cost"]','#cost');
  await checkJump('#general650 a[href="#television-disposal"]','#television-disposal');
 }else if(isFridge){
  if(js){
   step='Refrigerator cooling and carry';
   for(const cooling of [0,2,3,4]){await choose('cooling',cooling);assert(await q('#dp-contact').isHidden());}
   await choose('cooling',1);await choose('weight',2);await choose('carry',5);
   assert(await q('#dp-contact').isHidden());assert.equal(await q('#dp-links [data-route="buy"]').count(),0);
   await choose('carry',2);assert(await q('#dp-contact').isVisible());assert.match(await q('#dp-advice').innerText(),/80kg超/);
   assert.equal(await q('#dp-mail').getAttribute('href'),'/contact?type=refrigerator#mail-form');
   await choose('cooling',0);await choose('weight',0);await choose('carry',0);
   row.disposalCold=true;
  }
  step='Refrigerator routes';
  await checkJump('#label650 a[href="#fr17-cost"]','#fr17-cost');
  if(js)await snap('fridge-disposal','#cost650');
  await checkJump('#cost650 a[href="#fr17-route"]','#fr17-route');
  await checkJump('#route650 a[href="#fr17-wakamatsu"]','#fr17-wakamatsu');
  await checkJump('#carry650 a[href="#fr17-check"]','#fr17-check');
 }else{
  step='Refrigerator purchase or disposal';
  assert.deepEqual(boxes.map(t=>t.href),['/kitakyushu-refrigerator-disposal#fr17-cost','/kitakyushu-refrigerator-disposal#fr17-route']);
  assert.equal(await q('.r104-only-purchase-note a[href="/kitakyushu-refrigerator-disposal#fr17-route"]').count(),1);
  assert.equal(await q('.r42-related a[href="/kitakyushu-refrigerator-disposal"]').count(),1);
  if(js)await snap('fridge-choice','#cold650-dispose');
 }
 if(!js&&(isFridge||isGeneral))assert(await q('#dp-basic').isVisible()&&await q('#dp-check').isHidden());
 await fit();
 row.disposal=true;
}

     await fit();
    }catch(e){row.errors.push(step+' '+String(e.message).slice(0,390));await p.screenshot({path:dir+'/'+engine+'-'+width+path.replace(/[^a-z0-9]+/gi,'-')+'-'+js+'-failure.png',timeout:4000}).catch(()=>{});}
    p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
   }
   await c.close();
  }
 }

if(/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const all651=["/", "/aircon", "/yahatanishi-aircon", "/nakama-aircon", "/nogata-aircon", "/refrigerator", "/washing-machine", "/drum-washing-machine", "/television", "/blu-ray-recorder", "/yahatanishi-kaden", "/yahatanishi-refrigerator", "/yahatanishi-washing-machine", "/nakama-kaden", "/aircon-multiple", "/broken-aircon", "/aircon-removal", "/refrigerator-washing-machine-set", "/areas", "/results", "/home-appliances", "/contact", "/about", "/models"];
 for(const width of [320,390,1280]){
  const ctx=await b.newContext({viewport:{width,height:width===320?640:844},locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block',isMobile:width<700,hasTouch:width<700});
  await ctx.route('**/*',t=>new URL(t.request().url()).origin===r.origin&&['GET','HEAD'].includes(t.request().method())?t.continue():t.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(4800);p.setDefaultNavigationTimeout(38000);
  for(const path of all651){
   const row={engine,width,path,js:true,entry651:true,errors:[],failedLocal:[]};
   const fail=e=>row.errors.push(String(e.message).slice(0,220)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',fail);p.on('response',resp);
   let step='load';
   try{
    const res=await p.goto(r.origin+path);assert.equal(res.status(),200);await p.evaluate(()=>document.fonts.ready.then(()=>true));
    const q=s=>p.locator(s);step='masthead';
    assert(await q('header .home651').isVisible());
    const leading=['/','/yahatanishi-aircon','/aircon'].includes(path);
    const fit=async()=>{const t=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);assert(t[1]<=t[0]+1,JSON.stringify(t));};
    const metrics=await p.evaluate(()=>{
     const m=s=>document.querySelector(s),vis=e=>!!e?.getClientRects().length;
     const rect=s=>{let el=m(s);if(!vis(el))return null;const {x,y,width:w,height:h}=el.getBoundingClientRect();return [x,y,w,h].map(Math.round)};
     return {title:rect('main h1'),head:rect('header .home651'),fixed:rect('.fixed-mail'),lcp:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)};
    });row.metrics=metrics;
    const snap=async tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-'+(path.slice(1)||'home')+'-'+tag+'651.png'});
    if(leading){
     step='visible photos';
     const decoded=await p.evaluate(async()=>Promise.all([...document.querySelectorAll('main>section:first-child img')].filter(i=>{const r=i.getBoundingClientRect();return r.width&&r.height&&r.top<innerHeight&&r.bottom>0}).map(async i=>{await i.decode();return i.naturalWidth})));
     assert(decoded.every(n=>n>0));row.visiblePhotos=decoded;
    }
    if(leading||width===390)await snap('first');
    await fit();
    if(width<700){
     step='fixed email focus stability';
     row.fixedFocus=await p.evaluate(()=>{
      const a=document.querySelector('.mobile-fixed .fixed-mail');
      if(!a||!a.offsetWidth||getComputedStyle(a).visibility==='hidden')return 'hidden';
      const before=a.getBoundingClientRect();a.focus({preventScroll:true});const after=a.getBoundingClientRect();
      const ok=Math.abs(before.x-after.x)<1&&Math.abs(before.y-after.y)<1&&Math.abs(before.width-after.width)<1&&Math.abs(before.height-after.height)<1;
      a.blur();return ok?'stable':'shifted';
     });
     assert.notEqual(row.fixedFocus,'shifted');step='menu';
     const btn=q('header details summary').first();await btn.focus();await p.keyboard.press('Enter');const menu=q('header details').first();
     assert(await menu.evaluate(n=>n.open));await p.keyboard.press('Escape');assert(!await menu.evaluate(n=>n.open));assert(await btn.evaluate(n=>document.activeElement===n));await fit();
    }
    if(path==='/aircon-multiple'){
     step='mixed units';
     assert.match(await q('#multi-estimate .mq-head').innerText(),/故障した1台も一緒に相談[\s\S]*小計には含めません/);
     assert.equal(await q('#multi-contact a').filter({hasText:'個人の方'}).getAttribute('href'),'/contact?type=aircon#mail-form');
     assert.match(await q('#multi-contact a').filter({hasText:'法人・施設'}).getAttribute('href'),/audience=corporate/);
    }
    if(leading){
     step='map and phone';
     assert((await q('.map651').getAttribute('href')).includes('ChIJ13WEyufPQzUR2RyX6hkmUbc'));assert(await q('.map651').isVisible());
     assert((await q('.top-note').innerText()).includes('9:00〜19:30'));
     if(path==='/yahatanishi-aircon'){
      const comp=q('.pair651');assert.match(await comp.innerText(),/7,000円[\s\S]*12,000円[\s\S]*取り外し料金では/);
      await comp.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await snap('compare');await fit();
      await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
     }
     if(width===390){
      step='double text';
      row.textFit=await p.evaluate(()=>{
       const frame=document.querySelector('main>section:first-child');
       const texts=Array.from(frame.querySelectorAll('h1,h1 span,h1 em,.kk-choices a,.west-proof span,.west-proof strong,.ref-lead,.west-sub,.limit651,.detail651,.ag-intro>p,.ag-local>p,.ref-hero-actions>a,.ac-ways>a,.kdc-number')).filter(n=>n.getClientRects().length);
       const sizes=texts.map(n=>Number.parseFloat(getComputedStyle(n).fontSize));texts.forEach((n,i)=>n.style.setProperty('font-size',sizes[i]*2+'px','important'));
       return texts.filter(n=>n.scrollWidth>n.clientWidth+2&&getComputedStyle(n).display!=='inline').map(n=>[n.nodeName,n.className,n.scrollWidth,n.clientWidth]);
      });
      if(path==='/'){
       row.unbrokenTitle=await q('h1 .keep651').evaluateAll(list=>list.length===2&&list.every(a=>{const r=document.createRange();r.selectNodeContents(a);return r.getClientRects().length===1}));
       assert(row.unbrokenTitle,'heading break');
      }
      await snap('text');await fit();assert(!row.textFit.length,JSON.stringify(row.textFit));
     }
    }
    step='end';
    await p.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    const bottom=await p.evaluate(()=>{const links=[...document.querySelectorAll('footer a')].filter(a=>a.offsetHeight);const f=document.querySelector('.mobile-fixed');return [Math.round(Math.max(0,...links.map(x=>x.getBoundingClientRect().bottom))),f&&f.offsetHeight?f.getBoundingClientRect().top:innerHeight]});
    assert(bottom[0]<=bottom[1]+2,JSON.stringify(bottom));row.end=true;
   }catch(e){row.errors.push(step+' '+String(e.message).slice(0,335));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+(path.slice(1)||'home')+'-err651.png'}).catch(()=>{})}
   p.off('pageerror',fail);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
  await ctx.close();
 }
}

if(/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 const models651=['aircon/sharp/ay-l40dm2','blu-ray-recorder/panasonic/dmr-2w101','drum-washing-machine/aqua/aqw-d8a-l','microwave/haier/jm-17j','refrigerator/aqua/aqr-14a','television/hisense/100e70s','washing-machine/aqua/aqw-g5rj','aircon/haier/jaa-cs224a'];
 for(const [width,js] of [[320,true],[390,true],[1280,true],[390,false]]){
  const ctx=await b.newContext({viewport:{width,height:844},locale:'ja-JP',javaScriptEnabled:js,serviceWorkers:'block',isMobile:width<700,hasTouch:width<700});
  await ctx.route('**/*',t=>new URL(t.request().url()).origin===r.origin&&['GET','HEAD'].includes(t.request().method())?t.continue():t.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(8000);
  for(const model of models651){
   const path='/model/'+model,row={engine,width,path,js,identity651:true,errors:[],failedLocal:[]};
   const err=e=>row.errors.push(String(e.message).slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',err);p.on('response',resp);
   try{
    const res=await p.goto(r.origin+path,{timeout:36000});assert.equal(res.status(),200);
    const q=s=>p.locator(s);const hero=q('.early-cta');
    assert(await hero.isVisible());
    assert.deepEqual(await hero.locator('.contact-pair a').evaluateAll(aa=>aa.map(a=>a.getAttribute('href'))),['https://lin.ee/qP5vK4a','tel:07054162140']);
    row.brandLines=await q('body>header>a').evaluate(a=>{const r=document.createRange();r.selectNodeContents(a);return new Set([...r.getClientRects()].filter(d=>d.width>0).map(d=>Math.round(d.top))).size});
    assert.equal(row.brandLines,1,'model store title');
    if(js){
     assert.equal(await q('.desk651').count(),1);
     const text=await hero.innerText();assert(text.includes('070-5416-2140')&&text.includes('毎日 9:00〜19:30')&&text.includes('不用品買取 処分お任せ北九州'));
     assert.equal(await q('.desk651 a').getAttribute('href'),'/about');assert(await q('.desk651 a').isVisible());
     assert.equal(await q('script[src="/assets/ga4.js"]').count(),1);
     assert.equal(await q('script[src="/assets/ga4-config.js"]').count(),1);
     assert.equal(await q('.desk651-phone').count(),1);
    }else if(/^r(664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
     assert.equal(await q('.desk651').count(),1);
     assert.equal(await q('.desk651-phone').count(),1);
     const text=await hero.innerText();assert(text.includes('070-5416-2140')&&text.includes('毎日 9:00〜19:30')&&text.includes('不用品買取 処分お任せ北九州'));
     assert.equal(await q('.desk651 a').getAttribute('href'),'/about');assert(await q('.desk651 a').isVisible());
     assert(!(await hero.evaluate(e=>getComputedStyle(e,'::after').content)).includes('処分お任せ'));
    }else{
     assert.equal(await q('.desk651').count(),0);
     const text=await hero.evaluate(e=>getComputedStyle(e,'::after').content);assert(text.includes('9:00〜19:30')&&text.includes('不用品買取 処分お任せ北九州'),text);
    }
    const fit=async()=>{const sizes=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('.contact-pair a,.desk651 a')].map(e=>e.getBoundingClientRect().height)]);assert(sizes[1]<=sizes[0]+1&&sizes.slice(2).every(h=>h>=44),JSON.stringify(sizes))};
    await fit();
    if(width===390||model===models651[0])await p.screenshot({path:dir+'/'+engine+'-modeldesk-'+width+'-'+model.split('/').at(-1)+(js?'':'-noscript')+'.png'});
    if(js&&width===390){
      await p.evaluate(()=>{for(const x of document.querySelectorAll('body>header>a,.contact-pair a,.desk651'))x.style.setProperty('font-size',parseFloat(getComputedStyle(x).fontSize)*2+'px','important')});
      await fit();
    }
   }catch(e){row.errors.push(String(e.message).slice(0,200))}
   p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
  await ctx.close();
 }
}

// R651. Reuse first-unit inputs without ever applying them to a different machine.
if(/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id))for(const width of [320,390,1280]){
 const c=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',serviceWorkers:'block'});
 await c.route('**/*',z=>new URL(z.request().url()).origin===r.origin&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
 const p=await c.newPage();p.setDefaultTimeout(6000);p.setDefaultNavigationTimeout(35000);
 const q=s=>p.locator(s),val=s=>q(s).inputValue(),choose=(s,index)=>q(s).selectOption({index});
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
 for(const path of ['/yahatanishi-aircon','/aircon','/nogata-aircon']){
  const row={engine,width,path,js:true,switch651:true,errors:[],failedLocal:[]};let step='load';
  const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
  p.on('pageerror',err);p.on('response',resp);
  try{
   const main=path==='/aircon',ng=path==='/nogata-aircon';
   const first=q('.ac-positions select').first(),second=q('.ac-positions select').nth(1);
   const add=q('.ac-pair button').nth(1),one=q('.ac-pair button').first();
   const year=main?'#kdc-lookup-year':'#aq-year',state=main?'#kdc-lookup-state':'#aq-status';
   const price=main?'#kdc-lookup-result':'#area-price output';
   const load=async()=>{
    const a=await p.goto(r.origin+path+'#by-unit');
    assert.equal(a.status(),200);
    if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
    await q('#unit-key').fill('AYL40DM2');await q('#unit-options button').filter({hasText:'AY-L40DM2'}).first().click();
    if(ng)return;
    await choose(year,3);
    await q(main?'.ag-opt summary':'[data-aq-next]').first().click();
    await choose(state,1);
    if(main)await q('#ag-memo summary').first().click();
    await choose(main?'#kdc-lookup-setup':'#west-place',1);
    await add.click();await second.selectOption({index:3});await fit();
   };
   await load();
   const memo=()=>val('.ac-template textarea');
   if(ng){
    step='additional unit';
    await choose('#r59-count',1);await q('#r130-extra-details').fill('QA_R651_SECOND');
    assert.match(await memo(),/AY-L40DM2[\s\S]*2台目以降：QA_R651_SECOND/);
    await choose('#r59-count',0);assert.doesNotMatch(await memo(),/QA_R651_SECOND/);
    await choose('#r59-count',1);assert.match(await memo(),/AY-L40DM2[\s\S]*2台目以降：QA_R651_SECOND/);
   }else{
    step='two to one';
    assert.equal(await first.evaluate(el=>el.selectedIndex),1);
    const text=await memo();assert.match(text,/1台目[\s\S]*AY-L40DM2[\s\S]*2台目　室外機：高所/);
    assert.doesNotMatch(text.split('2台目')[1],/シャープ|AY-L40DM2|2024年製|4\.0kW|正常/);
    assert.doesNotMatch(await q(price).innerText(),/[0-9,]+円/);
    await first.selectOption({index:main?4:3});await one.click();
    assert.match(await q(price).innerText(),/対象外/);
    assert.match(await memo(),/AY-L40DM2/);assert.doesNotMatch(await memo(),/2台目/);
    assert.equal(await val(year),'2024年製');assert.match(await val(state),/正常/);
    await choose(main?'#kdc-lookup-setup':'#west-place',1);
    await choose(year,6);await add.click();
    assert.match(await q(price).innerText(),/18,000/);
    assert.equal(await first.evaluate(el=>el.selectedIndex),1);assert.equal(await second.evaluate(el=>el.selectedIndex),3);
    step='pair estimate';
    await q(main?'#ag-multi':'#area-price a[href^="/aircon-multiple"]').click();await p.waitForURL('**/aircon-multiple#multi-estimate');await p.waitForLoadState('load');
    await p.waitForFunction(()=>document.querySelector('.mq-cards input')?.value==='AY-L40DM2');
    const other=q('.mq-cards fieldset').nth(1);
    assert.equal(await other.locator('input').inputValue(),'');
    assert.equal(await other.locator('[data-key=maker]').inputValue(),'');assert.match(await other.locator('[data-key=setup]').inputValue(),/高所/);
    step='reset';
    await load();await q('[data-new-quote]').click();
    assert.equal(await val('#unit-key'),'');assert.equal(await val(year),'');assert.equal(await val(state),'');
    assert.equal(await val(main?'#kdc-lookup-brand':'#aq-brand'),'');assert.equal(await val(main?'#kdc-lookup-cap':'#aq-size'),'');
    await add.click();assert.doesNotMatch(await memo(),/シャープ|AY-L40DM2|2024年製|4\.0kW|高所|正常/);
    assert.equal(await second.evaluate(el=>el.selectedIndex),0);
    if(main)await q('#ag-memo summary').first().click();
    await p.goto('about:blank');await load();
   }
   step='email';
   await q(width===320?'.fixed-mail':'#ac-mail-go').click();await p.waitForURL('**/contact?type=aircon#mail-form');await p.waitForLoadState('load');
   await p.waitForFunction(()=>document.querySelector('#kdc-model')?.value.includes('AY-L40DM2'));
   assert.equal(await val('#kdc-count'),'2台');assert.match(await val('#kdc-model'),/^1台目：シャープ AY-L40DM2$/);
   const body=await val('#kdc-condition');
   if(!ng){
    assert.match(body,/1台目　メーカー：シャープ[\s\S]*2024年製[\s\S]*4\.0kW[\s\S]*正常[\s\S]*2台目の室外機：高所/);
    assert.doesNotMatch(body.split('2台目')[1],/シャープ|AY-L40DM2|2024年製|4\.0kW|正常/);
   }
   assert.doesNotMatch(body,/QA_R651_SECOND|円/);
   assert(!await p.evaluate(()=>/QA_R651_SECOND|AY-L40DM2|2024年製/.test(JSON.stringify([window.dataLayer,sessionStorage,localStorage,location.href]))));
   await q('#kdc-detail').fill('QA_R651_EDIT');await q('.ac-mail-review button').click();
   assert.equal(await val('#kdc-detail'),'QA_R651_EDIT');assert.equal(await val('#kdc-model'),'');assert.equal(await val('#kdc-condition'),'');
   await fit();row.continuity=true;
  }catch(e){row.errors.push(step+' '+String(e.message).slice(0,440)+' '+e.stack.split('\n').find(l=>l.includes('.mjs')));}
  p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
 }
 await c.close();
}

if(/^r(651|652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 for(const width of [320,390,1280]){
  const c=await b.newContext({viewport:{width,height:844},locale:'ja-JP'});
  const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
  const q=sel=>p.locator(sel),val=sel=>q(sel).inputValue();
  const tap=async(sel)=>{const a=q(sel);if(!sel.includes('fixed-mail'))await a.evaluate(x=>x.scrollIntoView({behavior:'instant',block:'center'}));await a.click()};
  const tv='/television',pair='/refrigerator-washing-machine-set';
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&route.request().method()==='GET'?route.continue():route.abort());
  for(const path of [tv,pair]){
   const row={engine,path,width,js:true,flag651:true,continuity651:true,errors:[],failedLocal:[]};
   const fail=e=>row.errors.push(String(e));
   const resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',fail);p.on('response',resp);
   let step='enter';
   try{
    const go=async()=>{await p.goto(r.origin+path);await p.waitForLoadState('load')};
    const mail=async(selector,type)=>{
     if(selector.includes('mobile-menu'))await tap('.mobile-menu > summary');
     if(selector.includes('mobile-menu')||selector.includes('fixed-mail'))assert(await q(selector).isVisible());
     await tap(selector);await p.waitForURL(r.origin+'/contact?type='+type+'#mail-form');await p.waitForLoadState('load');
     assert(await p.evaluate(()=>sessionStorage.getItem('kdc:pair:1')===null));
     return val('#kdc-condition');
    };
    await go();
    const menu='.mobile-menu a[href^="/contact"]';
    const set=async(k,v)=>q('#t650-'+k).selectOption(v);
    const choose=async()=>{for(const [k,v] of Object.entries({brand:'sharp',year:'2024',size:'48',kind:'std',condition:'good',parts:'ok',move:'normal'}))await set(k,v)};
    const verify=m=>{for(const s of ['シャープ','2024年製','48〜50型','4K標準液晶','正常','すべてあり','台置き・標準搬出'])assert(m.includes(s),s+' absent');assert.doesNotMatch(m,/円/)};
    if(path===tv){
     step='TV draft';await choose();
     await tap('#t650-next');
     const memo='[data-r61-memo]';verify(await val(memo));await fit();
     await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.lastCopy=s}}));
     await tap('[data-r61-copy]');verify(await p.evaluate(()=>window.lastCopy));
     if(width===390)await p.screenshot({path:dir+'/'+engine+'-continuity-tv-651.png'});
     step='TV changes';await set('year','2023');assert.match(await val(memo),/2023年製/);assert.doesNotMatch(await val(memo),/2024年製/);
     await set('condition','bad');assert(await q('[data-r61-copy]').isDisabled());assert.doesNotMatch(await val(memo),/2023年製/);
     await set('condition','good');await set('kind','hi');assert.match(await val(memo),/区分は未確認/);
     await tap('#t650-clear');assert.doesNotMatch(await val(memo),/2023年製|シャープ/);
     assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact');
     step='TV recorder';await choose();await q('[name="sale_mode"]').selectOption('recorder');assert.doesNotMatch(await val(memo),/シャープ/);
     await q('[name="sale_mode"]').selectOption('tv');assert.doesNotMatch(await val(memo),/シャープ/);
     await choose();await q('[name="tv_model"]').fill('TEST-X');await q('[name="tv_model"]').blur();assert.match(await val(memo),/TEST-X/);
     await q('[name="tv_model"]').fill('TEST-Y');assert.doesNotMatch(await val(memo),/シャープ|TEST-X/);
     step='TV mail';await go();await choose();await fit();
     const link=width===390?'.fixed-mail':width===320?menu:'.t651-actions a[href^="/contact"]';
     const msg=await mail(link,'tv');verify(msg);
     await q('#kdc-condition').fill(msg+'\n追加の説明');await q('#kdc-type').selectOption({index:1});
     assert.equal(await val('#kdc-condition'),'追加の説明');
     await p.reload();assert.doesNotMatch(await val('#kdc-condition'),/シャープ/);
    }else{
     step='pair route';
     for(const [k,v]of Object.entries({size:2,area:2,type:2,route:3,bolts:2}))await q('#pt-'+k).selectOption({index:v});
     assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact?type=bundle#mail-form');
     assert.equal(await q('a[href*="audience=corporate"]').first().getAttribute('href'),'/contact?audience=corporate&type=bundle#mail-form');
     await tap('#pt-clear');assert.equal(await q('.fixed-mail').getAttribute('href'),'/contact');
     for(const [k,v]of Object.entries({size:2,area:2,type:2,route:3,bolts:2}))await q('#pt-'+k).selectOption({index:v});
     const link=width===390?'.fixed-mail':width===320?menu:'#pt-mail';
     step='pair mail';const msg=await mail(link,'bundle');
     assert.match(msg,/120〜199L[\s\S]*ドラム式[\s\S]*ボルト なし[\s\S]*屋外・共用階段あり/);
     assert.equal(await val('#kdc-area'),'中間市');
     await q('#kdc-condition').fill('自分で記入');await q('#kdc-type').selectOption({index:1});
     assert.equal(await val('#kdc-condition'),'自分で記入');assert.equal(await val('#kdc-area'),'');
    }
    await fit();
   }catch(e){row.errors.push(step+' '+String(e.message).slice(0,420));await p.screenshot({path:dir+'/'+engine+'-continuity-'+width+'-'+path.slice(1)+'-failed.png',timeout:4000}).catch(()=>{});}
   p.off('pageerror',fail);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
  await c.close();
 }
}

// R652 · Same-day power cutoff, move out deadline and first/second floor carry.
if(/^r(652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
for(const width of [320,390,1280]){
 const c=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',serviceWorkers:'block'});
 await c.route('**/*',z=>new URL(z.request().url()).origin===r.origin&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
 const p=await c.newPage();p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(35000);
 const q=s=>p.locator(s),val=s=>q(s).inputValue(),choose=(s,index)=>q(s).selectOption({index});
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
 const safe=async()=>assert(!await p.evaluate(()=>/2027-01-1[2345]/.test(JSON.stringify([sessionStorage,localStorage,window.dataLayer,location.href]))),'date disclosed');
 for(const destination of ['single','multi']){
  const path='/yahatanishi-aircon#area-price',row={engine,width,path,js:true,visit652:destination,errors:[],failedLocal:[]};let step='load';
  const err=e=>row.errors.push(e.message.slice(0,180)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);};
  p.on('pageerror',err);p.on('response',resp);
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   const visit=v=>q('#v-visit').fill('2027-01-'+v);
   const price=()=>q('#area-price output').innerText();
   const conflict=async()=>{
    await q('#v-stop').fill('2027-01-13');await q('#v-exit').fill('2027-01-14');await visit(13);await safe();
   };
   await choose('#aq-brand',6);await choose('#aq-year',3);await choose('#aq-size',1);await choose('#aq-status',1);
   await q('[data-aq-next]').click();await choose('#west-place',1);await choose('#visit-power',2);
   step='same day';assert.match(await price(),/12,000/);await conflict();await fit();
   assert.doesNotMatch(await price(),/[0-9,]+円/);
   assert.match(await price(),/電気停止の当日/);assert.match(await val('#visit-note textarea'),/電気停止の当日/);
   await visit(12);assert.match(await price(),/12,000/);assert.doesNotMatch(await val('#visit-note textarea'),/日時の確認/);
   step='late';await visit(15);
   assert.match(await price(),/退去日より後/);assert.match(await val('#visit-note textarea'),/退去日より後/);
   if(destination==='multi'){
    step='to multi';
    await q('#visit-note .ac-pair button').nth(1).click();
    await q('#visit-note .ac-positions select').nth(1).selectOption({index:2});
    await q('#area-price a[href^="/aircon-multiple"]').click();await p.waitForURL('**/aircon-multiple#multi-estimate');await p.waitForLoadState('load');
    await safe();await fit();
    for(const sel of ['#v-stop','#v-exit','#v-visit'])assert.equal(await val(sel),'');
    const memo=()=>val('#multi-estimate textarea'),total=()=>q('.mq-totals').innerText();
    assert.match(await total(),/電気停止の当日/);assert.match(await total(),/退去日より後/);
    const setup=q('.mq-cards [data-key=setup]');
    assert.equal(await setup.first().inputValue(),'');assert.equal(await setup.nth(1).inputValue(),'');
    assert.match(await memo(),/1台目[\s\S]*地面置き（標準か未確認）[\s\S]*2台目[\s\S]*ベランダ床置き（標準か未確認）/);
    await setup.first().selectOption({index:1});
    assert.doesNotMatch(await total(),/[0-9,]+円/);assert.doesNotMatch(await memo(),/[0-9,]+円/);
    step='reconfirm';
    await conflict();await visit(12);
    assert.match(await total(),/12,000/);assert.match(await memo(),/12,000/);assert.doesNotMatch(await memo(),/日時の確認/);
    await visit(15);
    assert.doesNotMatch(await total(),/[0-9,]+円/);assert.doesNotMatch(await memo(),/[0-9,]+円/);
    assert.match(await memo(),/退去日より後/);
    step='remove';await q('.mq-cards [data-remove]').first().click();
    assert.match(await memo(),/1台目[\s\S]*ベランダ床置き（標準か未確認）/);assert.doesNotMatch(await memo(),/地面に床置き/);
    await q('[data-undo]').click();
    assert.match(await memo(),/2台目[\s\S]*ベランダ床置き（標準か未確認）/);
   }
   step='email';await safe();await fit();
   await q(width===320?'.fixed-mail':'#ac-mail-go').click();await p.waitForURL('**/contact?type=aircon#mail-form');await p.waitForLoadState('load');
   const msg=await val('#kdc-condition');assert.match(msg,/電気停止の当日以降/);assert.match(msg,/退去後/);
   assert.match(msg,/日立/);assert.doesNotMatch(msg,/2027-01|円/);await safe();
   if(destination==='multi'){
    assert.match(msg,/1台目[\s\S]*地面に床置き・標準[\s\S]*2台目[\s\S]*ベランダ床置き（標準か未確認）/);
    assert.equal(await val('#kdc-count'),'2台');
   }
   await q('.ac-mail-review button').click();assert.equal(await val('#kdc-condition'),'');
   step='power recovery';
   if(destination==='multi'){
    await p.goto(r.origin+path);await q('[data-aq-next]').click();
    await choose('#west-place',1);await choose('#visit-power',3);
    await q('#area-price a[href^="/aircon-multiple"]').click();await p.waitForURL('**/aircon-multiple#multi-estimate');
    assert.equal(await val('#mq-power'),'stopped');await choose('#mq-power',1);
    assert.equal(await q('.mq-cards [data-key=setup]').first().inputValue(),'');
    assert.doesNotMatch(await val('#multi-estimate textarea'),/通電不可/);
   }
   await fit();row.recovered=true;
  }catch(e){row.errors.push(step+' '+String(e.message).slice(0,440)+' '+e.stack.split('\n').find(l=>l.includes('.mjs')));}
  p.off('pageerror',err);p.off('response',resp);row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
 }
 await c.close();
}
}

// Regional refrigerator: one-use model and carry path; no calls, messages or form posts.
if(/^r(652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 for(const width of [320,390,1280]){
  for(const [scenario,path] of [['model','/model/refrigerator/hitachi/r-hx60r'],['shop','/nakama-kaden#by-unit'],['variant','/yahatanishi-refrigerator#by-unit']]){
   const c=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
   const p=await c.newPage();p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(35000);
   const row={engine,width,path,js:true,cold652:scenario,errors:[],failedLocal:[]};
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
   p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
   const q=s=>p.locator(s),val=s=>q(s).inputValue(),fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
   const tap=async link=>{await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await link.click()};
   const field=i=>q('#visit-check select[data-to]').nth(i);
   const details=()=>q('#v-result').textContent();
   const selectUnit=async id=>{await q('#unit-key').fill(id);await tap(q('#unit-options button').filter({hasText:id}).first());assert.equal(await val('#unit-key'),id);};
   const ready=id=>p.waitForFunction(id=>document.getElementById('v-code')?.value===id,id);
   const route='[data-nav="refrigerator"] a[href="/refrigerator#visit-check"]';
   let step='regional';
   try{
    const a=await p.goto(r.origin+path);assert.equal(a.status(),200);if(!production)assert.match(a.headers()['x-robots-tag']||'',/noindex/i);
    const model=scenario==='model'?'R-HX60R':scenario==='shop'?'R-V32Y':'JR-SY15AL';
    const carry=scenario==='model'?2:scenario==='shop'?1:5;
    const city=scenario==='shop'?'中間市':'八幡西区';
    if(scenario==='model'){
     await tap(q('.unit-route summary'));
     await tap(q('.unit-route a[href="/yahatanishi-refrigerator#by-unit"]'));
     await p.waitForURL(r.origin+'/yahatanishi-refrigerator#by-unit');
     await p.waitForFunction(()=>document.getElementById('unit-key')?.value==='R-HX60R');
    }else await selectUnit(model);
    await q('#ref-year').selectOption('2022');
    await q('[data-choice="ref-carry"]').selectOption({index:carry});
    assert.match(await q(route).textContent(),/選んだ冷蔵庫/);
    await fit();step='carry';await tap(q(route));
    await p.waitForURL(r.origin+'/refrigerator#visit-check');await ready(model);
    assert.equal(await val('#v-area'),city);assert.equal(await val('#v-year'),'');
    assert.equal(await field(2).evaluate(el=>el.selectedIndex),0);
    assert.equal(await field(3).evaluate(el=>el.selectedIndex),carry);
    assert.match(await field(2).locator('option').first().textContent(),/現物未確認/);
    assert.equal(await p.evaluate(()=>sessionStorage.getItem('kdc:local:1')),null);
    assert.equal(await q('main a[href$="#line-memo"][href*="type=refrigerator&brand="]').count(),5);
    await fit();
    if(width===390&&scenario!=='variant'){
     await q('#v-pick').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
     await p.screenshot({path:dir+'/'+engine+'-390-cold-'+scenario+'-652.png'});
    }
    if(scenario==='model'){
     step='heavy to memo';assert.match(await details(),/600L以上/);assert.match(await details(),/80kg超/);
     assert.doesNotMatch(await details(),/円/);assert.match(await q('#v-pick strong').textContent(),/602L.*121kg.*685mm/);
     const link=q('.r203-price-next__links a[href$="#line-memo"]');
     await link.evaluate(el=>{for(let v=el;v;v=v.parentElement)if(v.tagName==='DETAILS')v.open=true;});
     await tap(link);await p.waitForURL('**/estimate-prep?*#line-memo');await q('.v-received').waitFor();
     assert.equal(await val('#prep61-area'),'北九州市八幡西区');assert.equal(await val('#prep61-model'),model);
     assert.equal(await val('#prep61-year'),'');
     assert.match(await val('#r86-ref-weight'),/掲載仕様は80kg超/);assert.match(await val('#r86-ref-carry'),/階段での搬出/);
     assert.match(await val('#prep61-output'),/R-HX60R/);assert.doesNotMatch(await val('#prep61-output'),/2022年製/);
     await fit();
    }else if(scenario==='shop'){
     step='switch';for(const i of [0,1])await field(i).selectOption({index:1});
     await q('#v-year').selectOption('2022');assert.match(await details(),/個別.*ラベル/);assert.doesNotMatch(await details(),/円/);
     await q('#v-year').selectOption('2026');assert.match(await details(),/15,000円〜25,000円/);
     await tap(q('#v-same-home'));assert.equal(await val('#v-code'),'');assert.equal(await val('#v-year'),'');
     assert.equal(await val('#v-area'),city);
     assert.deepEqual(await q('#visit-check select[data-to]').evaluateAll(all=>all.map(f=>f.selectedIndex)),[0,0,0,1]);
     assert.equal(await q('main a[href*="R-V32Y"]').count(),0);
     await q('#v-code').fill('R-V32TV');await tap(q('#v-found button').first());
     await q('#v-year').selectOption('2024');for(const i of [0,1])await field(i).selectOption({index:1});
     assert.match(await details(),/8,000円〜16,000円/);
     await tap(q('#v-next'));await p.waitForURL('**/estimate-prep?*#line-memo');await q('.v-received').waitFor();
     assert.equal(await val('#prep61-model'),'R-V32TV');assert.equal(await val('#prep61-area'),city);
     assert.match(await val('#r86-ref-weight'),/掲載仕様は80kg以下/);assert.doesNotMatch(await val('#prep61-output'),/R-V32Y/);await fit();
    }else{
     step='compound model';assert.match(await details(),/メゾネット/);assert.doesNotMatch(await details(),/円/);
     await q('#v-code').fill('');assert.equal(await val('#v-area'),'');
     assert.equal(await q('main a[href*="JR-SY15AL"]').count(),0);
     await p.reload();await p.waitForLoadState('load');assert.equal(await val('#v-code'),'');
     assert.equal(await val('#v-area'),'');await fit();
    }
   }catch(e){
    row.errors.push(step+' '+String(e.message).slice(0,450));
    await p.screenshot({path:dir+'/'+engine+'-cold-'+scenario+'-'+width+'-failed.png',timeout:4000}).catch(()=>{});
   }
   row.pass=!row.errors.length&&!row.failedLocal.length;
   out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
  }
 }
}

if(/^r(652|653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 for(const width of [320,390,1280])for(const js of [true,false]){
  const path='/results',c=await b.newContext({viewport:{width,height:844},locale:'ja-JP',javaScriptEnabled:js,serviceWorkers:'block',isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce'});
  await c.route('**/*',z=>new URL(z.request().url()).origin===r.origin&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
  const p=await c.newPage();p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(35000);
  const row={engine,width,path,js,history652:true,errors:[],failedLocal:[]};
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
  const q=s=>p.locator(s),fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const snap=async(tag)=>p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'652.png'});
  const tap=async el=>{await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await el.click();};
  let step='appearance';
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);
   await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
   assert.equal(await q('article .mine652').count(),90);
   row.endY=await q('.two652 strong').evaluateAll(ns=>ns.map(n=>Math.round(n.getBoundingClientRect().bottom)));
   assert.equal(row.endY.length,2);
   if(width===390)assert(Math.max(...row.endY)<740);
   if(js){
    await snap('start');
    step='fields';await q('#case15-filter-top').evaluate(n=>n.scrollIntoView({block:'start',behavior:'instant'}));await snap('fields');
    row.edges=await q('.case-filter-fields :is(input,select)').evaluateAll(els=>els.map(e=>[Math.round(e.getBoundingClientRect().right),Math.round(e.getBoundingClientRect().height)]));assert(row.edges.every(([x,y])=>x<=width&&y>=44));
    step='direct comparison';
    await tap(q('#pair652'));
    const table=q('#case-compare-panel table'),n=async()=>table.locator('thead th').count();
    assert.equal(await n(),3);await fit();await snap('compare');
    const values=await table.innerText();
    for(const term of ['7,000円','12,000円','取り外し込み','取り外し済み'])assert(values.includes(term),term);
    assert((await q('#next652').textContent()).includes('5,000円'));
    assert.equal(await q('#next652 a').first().getAttribute('href'),'/yahatanishi-aircon#area-price');
    assert.equal(await q('#next652 a[href="/aircon-multiple#multi-estimate"]').count(),1);
    step='return';
    const card=q('#yn-hitachi-23-22-7000');
    await tap(table.locator('a').first());await card.waitFor({state:'visible'});
    if(width===390)await snap('return');
    await tap(card.locator('.show652'));assert(await q('#case-compare-panel').evaluate(el=>el===document.activeElement));
    step='3+1';
    const third=q('#case-yahatanishi-daikin-f22dtes'),fourth=q('#yahatanishi-fujitsu-ac');
    await tap(third.locator('.case-compare-toggle'));assert.equal(await n(),4);
    await tap(fourth.locator('.case-compare-toggle'));assert((await fourth.locator('.msg652').textContent()).includes('3件'));
    await tap(fourth.locator('.show652'));await fit();await snap('three');
    assert.equal(await q('#next652 a[href="/broken-aircon#dc-check"]').count(),1);
    await tap(table.locator('button').last());assert.equal(await n(),3);
    await tap(q('#case-compare-clear'));assert(await table.count()===0);
    step='mixed type';
    for(const [category,dest,id]of [['テレビ・レコーダー','/blu-ray-recorder#bd-reference-price','wakamatsu-seven-bd'],['冷蔵庫・冷凍庫','/freezer#kdc4-policy-freezer','yahatahigashi-grandline']]){
     await q('#case-type-filter').selectOption({label:category});assert.equal(await q('#other652').getAttribute('href'),dest);assert.equal(await q('#'+id+' .mine652').getAttribute('href'),dest);
     await tap(q('#'+id+' .case-compare-toggle'));await tap(q('#'+id+' .show652'));assert.equal(await q('#next652 a').first().getAttribute('href'),dest);
     await tap(q('#case-compare-clear'));
    }
    step='direct transaction';
    await p.goto(r.origin+'/results#yn-hitachi-23-22-12000');await q('#yn-hitachi-23-22-12000').waitFor({state:'visible'});
    await tap(q('#yn-hitachi-23-22-12000 .same652'));assert.equal(await n(),3);await fit();
    step='same hash return';
    await q('#case-type-filter').selectOption({label:'洗濯機'});assert(await q('#yn-hitachi-23-22-12000').isHidden());
    await tap(table.locator('a').last());await q('#yn-hitachi-23-22-12000').waitFor({state:'visible'});assert.equal(await q('#case-type-filter').inputValue(),'');
    await tap(q('#case-compare-clear'));await q('#case-word-filter').fill('JA-W16AM');
    const win=q('#kokurakita-haier-window-ac');await tap(win.locator('.case-compare-toggle'));await tap(win.locator('.show652'));
    assert.equal(await q('#next652 a').count(),1);assert.equal(await q('#next652 a').first().getAttribute('href'),'/aircon#more-aircon-conditions');
    assert((await q('#next652').textContent()).includes('窓枠部品'));await tap(q('#case-compare-clear'));
    await tap(q('#pair652'));
    await tap(q('#next652 a').first());await p.waitForURL('**/yahatanishi-aircon#area-price');
    assert(await q('#area-price').isVisible());row.reached=true;
   }else{
    assert.equal(await q('article.case-card:visible').count(),90);
    assert(await q('#pair652').isHidden());assert(await q('#yn-hitachi-23-22-7000 .mine652').isVisible());
    assert.equal(await q('#yn-hitachi-23-22-7000 .mine652').getAttribute('href'),'/yahatanishi-aircon#yahatanishi-aircon-price');
    assert.equal(await q('#case-yahatanishi-daikin-f22dtes .mine652').getAttribute('href'),'/broken-aircon#conditions');
    if(width===390)await snap('static');
   }
  }catch(e){row.errors.push(step+' '+String(e.message).slice(0,240));row.causes=await p.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+.1||e.scrollWidth>e.clientWidth+20&&e.getBoundingClientRect().width>0&&e.clientWidth>0).slice(0,14).map(e=>[e.id||e.className||e.tagName,e.clientWidth,e.scrollWidth,Math.round(e.getBoundingClientRect().right)])).catch(()=>[]);await snap('error').catch(()=>{});}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

// R653. Match the label year against both prices on the selected drum model page.
if(/^r(653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 for(const width of [320,390,1280]){
  const path='/drum-washing-machine#visit-check',row={engine,path,width,js:true,wash653:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
  const p=await c.newPage();p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
  const q=s=>p.locator(s),ans=()=>q('#v-result').innerText();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  const tap=async n=>{await n.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await n.click();};
  let step='start';
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);
   await q('#v-code').fill('ＥＳ－７Ｓ１');await tap(q('#v-found button').first());
   assert.equal(await q('#v-detail').getAttribute('href'),'/model/drum-washing-machine/sharp/es-7s1');
   const fields=q('#visit-check select[data-to]');
   await q('#v-year').selectOption('2024');await q('#v-area').selectOption({index:1});
   for(const [i,index] of [1,1,0,4].entries())await fields.nth(i).selectOption({index});
   step='unlisted year';assert.doesNotMatch(await ans(),/円/);assert.match(await ans(),/2024年製の参考額を掲載していません/);
   assert.match(await ans(),/ラベル/);await fit();
   const btn=q('#v-recheck-year');assert((await btn.boundingBox()).height>=44);
   if(width===390){await q('#v-result').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.screenshot({path:dir+'/'+engine+'-390-drum-year653.png'});}
   await tap(btn);assert.equal(await q('#v-year').inputValue(),'');assert.equal(await q('#v-area').inputValue(),'八幡西区');
   assert.deepEqual(await fields.evaluateAll(xs=>xs.map(x=>x.selectedIndex)),[1,1,0,4]);
   assert.equal(await q('#v-code').inputValue(),'ES-7S1');
   step='listed year';await q('#v-year').selectOption('2025');
   assert.match(await ans(),/23,000円〜58,000円/);assert.match(await ans(),/48,000円〜110,000円/);assert(!await btn.count());await fit();
   await fields.nth(1).selectOption({index:2});assert.doesNotMatch(await ans(),/円/);assert.match(await ans(),/ボルトなし/);
   await fields.nth(1).selectOption({index:1});await q('#v-year').selectOption('2024');
   assert.doesNotMatch(await ans(),/円/);
   if(width===390){
    step='mail';await tap(q('#v-mail'));await p.waitForURL('**/contact?type=drum#mail-form');await q('#dc-review').waitFor();
    assert.equal(await q('#kdc-year').inputValue(),active662?'':'2024年製');assert.match(await q('#kdc-condition').inputValue(),/参考表にないため、ラベルで要確認/);
    assert.doesNotMatch(await q('#kdc-condition').inputValue(),/円/);
   }else{
    step='memo';await tap(q('#v-next'));await p.waitForURL('**/estimate-prep?*#line-memo');await q('.v-received').waitFor();
    assert.equal(await q('#prep61-year').inputValue(),'');assert.equal(await q('#prep61-area').inputValue(),'北九州市八幡西区');
    const note=await q('#prep61-output').inputValue();assert.match(note,/ES-7S1/);assert.doesNotMatch(note,/2024年製/);
   }
   await fit();row.yearGuard=true;
   step='outside published years';
   await p.goto(r.origin+path);await q('#v-code').fill('ES-7S1');await tap(q('#v-found button').first());
   assert(!await btn.count());assert.doesNotMatch(await ans(),/参考表の範囲外|円/);
   await q('#v-area').selectOption({index:1});
   for(const [i,index] of [1,1,0,4].entries())await fields.nth(i).selectOption({index});
   await q('#v-year').selectOption('2021');assert.match(await ans(),/2021年製は参考表の範囲外/);assert.doesNotMatch(await ans(),/円|この型番には/);
   assert(await btn.isVisible());await fit();
   await tap(btn);assert.equal(await q('#v-year').inputValue(),'');assert(!await btn.count());
   assert.equal(await q('#v-area').inputValue(),'八幡西区');assert.equal(await q('#v-code').inputValue(),'ES-7S1');
   assert.deepEqual(await fields.evaluateAll(xs=>xs.map(x=>x.selectedIndex)),[1,1,0,4]);
   await q('#v-year').selectOption('2021');
   if(width===390){
    await tap(q('#v-mail'));await p.waitForURL('**/contact?type=drum#mail-form');await q('#dc-review').waitFor();
    assert.equal(await q('#kdc-year').inputValue(),active662?'':'2021年製');assert.match(await q('#kdc-condition').inputValue(),/参考表の範囲外のため、ラベルで要確認/);
   }else{
    await tap(q('#v-next'));await p.waitForURL('**/estimate-prep?*#line-memo');await q('.v-received').waitFor();
    assert.equal(await q('#prep61-year').inputValue(),'');assert.equal(await q('#prep61-area').inputValue(),'北九州市八幡西区');
    assert.doesNotMatch(await q('#prep61-output').inputValue(),/2021年製/);
    step='manually corrected area';
    await q('#prep61-area').fill('中間市');await q('#prep61-model').fill('ES-S7J');
    assert.equal(await q('#prep61-area').inputValue(),'中間市');assert(!await q('.v-received').count());
    assert.doesNotMatch(await q('#prep61-output').inputValue(),/ES-7S1|八幡西区/);row.edited=true;
   }
   await fit();row.yearEdge653=true;
  }catch(e){row.errors.push(step+' '+String(e.message).slice(0,260));}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

if(/^r(653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 for(const width of [320,390,1280])for(const js of [true,false]){
  const path='/models',c=await b.newContext({viewport:{width,height:844},locale:'ja-JP',javaScriptEnabled:js,serviceWorkers:'block',isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce'});
  await c.route('**/*',z=>new URL(z.request().url()).origin===r.origin&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
  const p=await c.newPage();p.setDefaultTimeout(9500);p.setDefaultNavigationTimeout(38000);
  const row={engine,width,path,js,model653:true,errors:[],failedLocal:[]};
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
  const q=s=>p.locator(s),fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'catalog width');
  const tap=async el=>{await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await el.click();};
  const snap=async(tag)=>p.screenshot({path:dir+'/'+engine+'-'+width+'-models-'+tag+'653.png'});
  let step='input';
  try{
   assert.equal((await p.goto(r.origin+path)).status(),200);await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
   const input=q('#model-query');
   assert(await q('.unsure653 a[href^="/aircon#"]').isVisible());assert.equal(await q('.unsure653 nav a').count(),6);
   if(js){
    const pos=await input.boundingBox();row.entryBottom=Math.ceil(pos.y+pos.height);
    assert(row.entryBottom<=540&&pos.height>=44);
    if(width<700)await snap('start');
    const item=async(model,kind)=>{
     await input.fill(model);const el=q('.model-result-item').filter({has:q('.model-result-primary strong').filter({hasText:model})}).first();
     const link=el.locator('.r26-result-assess');await link.waitFor({timeout:40000});assert.equal(await link.count(),1);
     const url=new URL(await link.getAttribute('href'),r.origin);
     assert.equal(url.pathname,'/estimate-prep');assert.equal(url.hash,'#photo-guide');
     assert.equal(url.searchParams.get('model'),model);assert.equal(url.searchParams.get('type'),kind);assert.equal(url.searchParams.size,3);
     assert(url.searchParams.get('brand'));
     const view=await link.evaluate(a=>{const s=getComputedStyle(a);return [s.color,s.backgroundColor,Math.round(a.getBoundingClientRect().height)]});
     assert.equal(view[0],'rgb(255, 255, 255)');assert.equal(view[1],'rgb(0, 94, 77)');
     assert(view[2]>=44&&view[2]<=104,'photo action height '+view[2]);row.action653=view;
     await fit();return link;
    };
    step='same path variants';
    for(const m of ['JR-SY15AL','JR-SY15AR'])await item(m,'refrigerator');
    step='unlisted';
    await input.fill('QTEST653-X');await q('#r27-unlisted').waitFor();
    const fallback=async()=>new URL(await q('#r27-unlisted-link').getAttribute('href'),r.origin);
    assert(!(await fallback()).searchParams.has('model'));
    for(const code of ['000-0000-0000','０００－００００－００００','sample@example.invalid','S_N-123456']){
     await input.fill(code);await q('#r28-unlisted-type').selectOption('aircon');
     const link=await fallback();assert(!link.searchParams.has('model'));assert.equal(link.searchParams.get('type'),'aircon');
    }
    await tap(q('#r15-model-clear'));assert(await q('#r27-unlisted').isHidden());
    step='known';
    const ac=await item('MSZ-GV2223','aircon');
    if(width===390){await input.evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await snap('result');}
    await tap(ac);await p.waitForURL('**/estimate-prep?*#photo-guide');await p.waitForLoadState('load');
    assert.equal(await q('#prep61-model').inputValue(),'MSZ-GV2223');assert.equal(await q('#prep61-brand').inputValue(),'三菱電機');
    assert.equal(await q('#prep61-type').inputValue(),'aircon');assert.equal(await q('#prep61-year').inputValue(),'');row.received=true;
   }else{
    assert(await input.isHidden());assert(await q('.more653 a[href="#category-select"]').isVisible());
    assert((await q('#p2r21-category-grid details.p2r21-category').count())>10);
   }
  }catch(e){row.errors.push(step+' '+String(e.message).slice(0,240));await snap('error').catch(()=>{});}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

if(/^r(653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 for(const width of [320,390,1280]){
  const c=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',z=>new URL(z.request().url()).origin===r.origin&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
  for(const path of ['/yahatanishi-aircon','/home-appliances','/washing-machine']){
   const p=await c.newPage();p.setDefaultTimeout(7500);p.setDefaultNavigationTimeout(35000);
   const row={engine,width,path,js:true,front653:true,errors:[],failedLocal:[]};
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
   p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
   const q=s=>p.locator(s),fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
   const snap=async(tag)=>p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'653.png'});
   let step='start';
   try{
    assert.equal((await p.goto(r.origin+path)).status(),200);await p.evaluate(()=>document.fonts.ready.then(()=>true));await fit();
    if(path==='/yahatanishi-aircon'){
     step='AC installed';
     const past=q('a.west-proof'),call=q('main .ac-ways').first();
     assert.match(await past.innerText(),/11台[\s\S]*故障品を含む[\s\S]*8,000円/);
     const box=await call.boundingBox();row.callBottom=Math.ceil(box.y+box.height);
     assert((await past.boundingBox()).y>=box.y+box.height-2);
     if(width===390)assert(row.callBottom<780,'first contact '+row.callBottom);
     step='past payments';
     await past.click();await q('[data-kdc-y-r1-shortcut="included"][aria-pressed=true]').waitFor();
     assert.match(await q('#kdc-y-r1-result-count').textContent(),/取り外し込み 11台[\s\S]*500[円]?〜19,000/);
     row.matched=11;
    }else if(path==='/home-appliances'){
     step='tasks';const input=q('#find649');await input.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
     const tests=[['古いエアコン','old'],['故障 エアコン','old'],['クーラーを取り外し','remove'],['エアコン２台','multi'],['冷蔵庫 洗濯機','set'],['洗濯機と冷蔵庫','set'],['エアコン2台 片方故障','multi old'],['エアコン',''],['テレビ2台',''],['QTEST653none','']];
     for(const [s,exp]of tests){
      step=s;await input.fill(s);
      const got=await q('#help653 a:visible').evaluateAll(es=>es.map(e=>e.dataset.task).join(' '));assert.equal(got,exp);
      if(exp)assert(await q('#empty649').isHidden());
      if(exp==='multi old'&&width===390)await snap('tasks');await fit();
     }
     await q('#reset649').click();assert(await q('#help653').isHidden());assert.equal(await q('#items649 a[data-family]:visible').count(),33);
     row.queries=tests.length;
    }else if(width<700){
     step='menu';await q('header details summary').first().click();const menu=q('header nav.route653');
     const list=await menu.locator('a').evaluateAll(ns=>ns.map(a=>a.getAttribute('href')));
     assert.deepEqual(list.slice(0,4),['/home-appliances','/models','/results','/areas']);
     const tap=menu.locator('a[href="/refrigerator-washing-machine-set"]');
     assert((await tap.boundingBox()).height>=44);assert(await menu.locator('[aria-current="page"]').isVisible());await fit();await snap('menu');
     await tap.click();await p.waitForURL('**/refrigerator-washing-machine-set');row.set=true;
    }else assert.equal(await q('header nav.route653 a[href="/drum-washing-machine"]').count(),1);
   }catch(e){row.errors.push(step+' '+String(e.message).slice(0,210));await snap('fail-'+path.slice(1)).catch(()=>{});}
   row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await p.close();
  }
  await c.close();
 }
}

if(/^r(653|654|655|656|657|658|659|660|661|662|663|664|665|666|667|668|669|670|671|672|673)-/.test(r.request_id)){
 for(const width of [320,390,1280]){
  const path='/models',c=await b.newContext({viewport:{width,height:844},locale:'ja-JP',isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',z=>new URL(z.request().url()).origin===r.origin&&['GET','HEAD'].includes(z.request().method())?z.continue():z.abort());
  const p=await c.newPage();p.setDefaultTimeout(11000);p.setDefaultNavigationTimeout(35000);
  const row={engine,width,path,js:true,task653:true,errors:[],failedLocal:[]};
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
  const q=s=>p.locator(s),tap=async el=>{await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await el.click()};
  let step='model';
  try{
   await p.goto(r.origin+path);
   const field=q('#model-query'),link=q('#r27-unlisted-link');
   if(width===320){
    step='known speaker';
    await field.fill('NS-2000A');
    const btn=q('.model-result-item').filter({hasText:'NS-2000A'}).locator('a.r26-result-assess').first();
    await btn.waitFor({timeout:40000});await tap(btn);await p.waitForURL('**/speaker?unit=sp-yamaha-ns-2000a#r183-intake');await p.waitForLoadState('load');
    assert.equal(await q('#r183-brand').inputValue(),'YAMAHA');assert.equal(await q('#r183-model').inputValue(),'NS-2000A');
    assert.match(await q('#r183-output').inputValue(),/NS-2000A/);
    await q('#r183-model').fill('test-input');assert.doesNotMatch(await q('#r183-output').inputValue(),/NS-2000A/);
   }else{
    step='unlisted';await field.fill('QTEST653-X');await q('#r27-unlisted').waitFor({timeout:40000});
    const type=width===390?'aircon':'speaker';await q('#r28-unlisted-type').selectOption(type);
    assert(!(await link.getAttribute('href')).includes('QTEST'));await tap(link);
    if(type==='aircon'){
     await p.waitForURL('**/estimate-prep?*#photo-guide');await p.waitForLoadState('load');
     assert(!p.url().includes('QTEST'));assert.equal(await q('#prep61-model').inputValue(),'QTEST653-X');
     assert.equal(await q('#prep61-type').inputValue(),'aircon');
     assert.equal(await p.evaluate(()=>sessionStorage.getItem('kdc:pending-model')),null);
     await p.reload();assert((await q('#prep61-model').inputValue())!=='QTEST653-X');
    }else{
     await p.waitForURL('**/speaker#r183-intake');await p.waitForLoadState('load');
     assert.equal(await q('#r183-model').inputValue(),'');assert.equal(await q('#r183-brand').inputValue(),'');
    }
   }
   row.destination=true;
  }catch(e){row.errors.push(step+' '+String(e.message).slice(0,260));await p.screenshot({path:dir+'/'+engine+'-'+width+'-task-error653.png'}).catch(()=>{});}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}


};
if(active661){
 await together661([laneA661,laneB661,laneC663,laneD663]);
 assert.equal(out.length-added661-added662-added663,1198,'R660 browser coverage changed');
}else{
 await laneA661();await laneC663();await laneB661();await laneD663();
}
out.push(...apfRows,...r664rows);
}

}
out.push(...extra665,...extra666,...extra667,...extra668);
if(/^r(668|669|670|671|672|673)-/.test(r.request_id))assert.equal(out.length,1455,'R668 full browser coverage changed');
out.push(...extra669);
if(/^r(669|670|671|672|673)-/.test(r.request_id))assert.equal(out.length,1458,'R669 browser coverage changed');
out.push(...extra670);
if(/^r(670|671|672|673)-/.test(r.request_id))assert.equal(out.length,1464,'R670 browser coverage changed');

if(/^r673-/.test(r.request_id)){
 const path='/model/aircon/hitachi/ras-gt5626d',width=390,height=844;
 const row={engine,path,width,height,js:true,history673:true,via:'forward-photo',errors:[],failedLocal:[]};
 const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 try{
  await c.route('**/*',t=>{
   const req=t.request(),u=new URL(req.url());
   return u.origin===r.origin&&!/^\/(?:api|cdn-cgi)\//.test(u.pathname)&&['GET','HEAD'].includes(req.method())?t.continue():t.abort();
  });
  const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,150)));
  p.on('response',x=>{const u=new URL(x.url());if(u.origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),u.pathname])});
  const q=s=>p.locator(s),v=s=>q(s).inputValue();
  const tap=async a=>{await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);await a.tap()};
  const settle=async()=>{
   await p.waitForLoadState('load');
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   await p.waitForTimeout(500);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
  };
  const slug='RAS-GT5626D',brand='日立',district='北九州市戸畑区';
  const link=async(a,target,hash)=>{
   const u=new URL(await a.getAttribute('href'),p.url());
   assert.equal(u.origin,r.origin);assert.equal(u.pathname,target);assert.equal(u.hash,hash);
   assert.deepEqual([...u.searchParams.keys()].sort(),target==='/aircon'?['brand','model']:['brand','model','type']);
   assert.equal(u.searchParams.get('brand'),brand);assert.equal(u.searchParams.get('model'),slug);
   if(target==='/estimate-prep')assert.equal(u.searchParams.get('type'),'aircon');
   await tap(a);await p.waitForURL(u.href);await settle();
  };
  const snapshot=()=>p.evaluate(()=>{
   const el=id=>document.getElementById(id),v=id=>el(id).value;
   return {model:v('unit-key'),brand:v('kdc-lookup-brand'),year:v('kdc-lookup-year'),
    capacity:v('kdc-lookup-cap'),condition:v('kdc-lookup-state'),setup:v('kdc-lookup-setup'),
    area:v('ac-mail-region'),label:el('kdc-lookup-model').textContent};
  });
  const top=async()=>Math.round((await q('#kdc-lookup-model').boundingBox()).y);
  const check=async s=>{
   assert.equal(s.model,slug);assert.equal(s.brand,brand);assert.equal(s.year,'2026年製');
   assert.match(s.capacity,/^5\.6kW/);assert.match(s.condition,/故障/);assert.match(s.setup,/特殊/);
   assert.equal(s.area,'tobata');assert.equal(s.label,brand+' '+slug+' ／ '+district);
   assert((await v('#ag-memo textarea')).includes('地域：'+district));
  };
  let step='select model conditions';
  console.log('SCENE '+JSON.stringify(row));
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(production)assert.doesNotMatch(res.headers()['x-robots-tag']||'',/noindex/i);
   else assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   await tap(q('a[href="#visit660"]'));await p.waitForURL('**#visit660');
   await q('#visit660 #kdc-region').selectOption('tobata');
   for(const [key,value] of [['year','2026'],['state','bad'],['access','special']]){
    await q('[data-kdc-check] select[name='+key+']').selectOption(value);
   }
   step='read model line';
   await link(q('a[href^="/aircon?"][href$="#kdc-aircon-price-lookup"]'),'/aircon','#kdc-aircon-price-lookup');
   await q('#unit-note strong').waitFor({state:'visible'});
   await q('#kdc-lookup-model').evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-116,behavior:'instant'}));
   await p.waitForTimeout(500);
   const initial=p.url(),h=await p.evaluate(()=>history.length);
   assert.equal(new URL(initial).hash,'');
   row.before=await snapshot();row.startY=await top();
   await check(row.before);assert(row.startY>65&&row.startY<200,'initial y '+row.startY);
   step='back to model';
   await p.goBack();await p.waitForURL(u=>u.pathname===path&&u.origin===r.origin);
   await q('#visit660 #kdc-region').waitFor({state:'attached'});await settle();
   assert.equal(new URL(p.url()).pathname,path);row.back=true;
   step='forward to same appraisal';
   await p.goForward();await p.waitForURL(initial);
   await q('#unit-note strong').waitFor({state:'visible'});await settle();
   assert.equal(p.url(),initial);assert.equal(await p.evaluate(()=>history.length),h);
   row.forward=await snapshot();row.reading=[await top()];
   await p.waitForTimeout(450);row.reading.push(await top());
   await check(row.forward);assert.deepEqual(row.forward,row.before);
   assert(row.reading.every(y=>y>65&&y<200),'restored y '+row.reading);
   await p.screenshot({path:dir+'/'+engine+'-390-forward673.png',caret:'initial'});
   await p.waitForTimeout(350);row.reading.push(await top());
   assert(row.reading.every(y=>y>65&&y<200),'after capture y '+row.reading);
   assert.deepEqual(await snapshot(),row.before);
   step='restored conditions to photo consultation';
   await link(q('#kdc-lookup-estimate'),'/estimate-prep','#photo-guide');
   assert.equal(await v('#prep61-type'),'aircon');assert.equal(await v('#prep61-brand'),brand);
   assert.equal(await v('#prep61-model'),slug);assert.equal(await v('#prep61-area'),district);
   assert.equal(await v('#prep61-year'),'2026年製');assert.match(await v('#ac-extra'),/5\.6kW.*故障.*特殊/);
   row.matched=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,240))}
  row.pass=!row.errors.length&&!row.failedLocal.length&&!!row.matched;
  out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
 }finally{await c.close()}
 assert.equal(out.length,1465,'R673 browser coverage changed');
}
}finally{await b.close();fs.writeFileSync(dir+'/browser-'+engine+'.json',JSON.stringify({engine,total:out.length,pass:out.filter(x=>x.pass).length,rows:out},null,2));}
if(!out.length||out.some(x=>!x.pass))process.exitCode=1;

