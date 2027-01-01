const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://6e116dc1.kitakyushu-kaden.pages.dev',engine='webkit',r={origin},out=[];
(async()=>{
const b=await webkit.launch();
try{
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

}finally{await b.close()}
const pass=out.length===3&&out.every(x=>x.pass);
fs.mkdirSync('evidence',{recursive:true});
fs.writeFileSync('evidence/summary.json',JSON.stringify({origin,pass,rows:out,frames:{}}));
if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});
