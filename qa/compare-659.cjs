const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://kitakyushu-kaden.jp',engine='webkit',out=[];
(async()=>{
const b=await webkit.launch();
try{
 const tests=[];
 for(const width of [320,390,430])for(const method of ['click','tap'])for(const wait of [0,850])tests.push({width,method,wait});
 async function exercise({width,method,wait}){
  const height=844,path='/model/aircon/mitsubishi/msz-gv2223';
  const row={engine,path,width,height,method,wait,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion:'no-preference'});
  await c.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(req.isNavigationRequest()&&req.method()!=='GET')row.errors.push('unexpected navigation');
   return u.origin===origin&&req.method()==='GET'&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?rt.continue():rt.abort();
  });
  const p=await c.newPage(),q=s=>p.locator(s),f=n=>q('#kdc-'+n),val=n=>f(n).inputValue(),btn=q('#ac-mail-intent button').nth(1);
  p.setDefaultTimeout(8500);p.setDefaultNavigationTimeout(29000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,140)));
  p.on('response',z=>{if(z.status()>=400&&z.url().startsWith(origin+'/'))row.failedLocal.push(z.status()+' '+z.url().split('?')[0])});
  try{
    assert.equal((await p.goto(origin+path,{waitUntil:'domcontentloaded'})).status(),200);
    for(const [n,v] of Object.entries({year:'2024',state:'good',parts:'yes',access:'high',region:'yahatanishi'}))await f(n).selectOption(v);
    await q('a[href="/contact#mail-form"]:visible').first().click();await p.waitForURL('**/contact#mail-form');
    await q('#catalog-review').waitFor();
    assert.match(await val('model'),/MSZ-GV2223/);assert.equal(await val('area'),'北九州市八幡西区');
    const original=await val('condition');
    assert.match(original,/高所.*対象外/);assert.equal(await val('detail'),'');
    await btn.evaluate(b=>{
     window.trace=[];
     for(const action of ['pointerdown','pointerup','click'])document.addEventListener(action,e=>{
      const box=b.getBoundingClientRect();
      window.trace.push({action,expected:b.contains(e.target),node:e.target.localName,y:Math.round(e.clientY),top:Math.round(box.top),scroll:Math.round(scrollY),documentTop:Math.round(box.top+scrollY),at:Math.round(performance.now()),focus:document.activeElement?.id||'-',viewport:Math.round(visualViewport.height),offset:Math.round(visualViewport.offsetTop)});
     },true);
    });
    await f('detail').fill('午前希望');
    if(wait)await p.waitForTimeout(wait);
    if(method==='click')await btn.click();else await btn.tap();
    const text=await val('detail');
    row.trace=await p.evaluate(()=>window.trace);
    row.typed=text.startsWith('午前希望');row.matched=row.trace.some(e=>e.action==='click'&&e.expected);
    row.added=text.startsWith('午前希望\n')&&text.includes('高所での取り外しは依頼しません');
    if(!row.added){
     await p.waitForTimeout(900);
     await btn.tap();const retried=await val('detail');
     row.retry=retried.startsWith('午前希望\n')&&retried.includes('高所での取り外しは依頼しません');
    }
    assert(row.typed);
    await f('area').fill('水巻町');await f('condition').fill(original+'\n室外機は別に保管');
    await q('#catalog-review button').click();
    assert.equal(await val('model'),'');assert.equal(await val('detail'),'午前希望');
    assert.equal(await val('condition'),'室外機は別に保管');
    assert.equal(await val('area'),'水巻町');assert.equal(await val('year'),'');
    row.cancelled=true;
   }catch(e){row.errors.push(e.message.slice(0,180))}
   row.pass=!!row.added&&!!row.matched&&!!row.cancelled&&!row.errors.length&&!row.failedLocal.length;
   out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
 await Promise.all([0,1].map(async i=>{for(let j=i;j<tests.length;j+=2)await exercise(tests[j])}));
}finally{await b.close()}
const pass=out.length===12&&out.every(x=>x.pass);
fs.mkdirSync('evidence',{recursive:true});
fs.writeFileSync('evidence/summary.json',JSON.stringify({origin,pass,rows:out,frames:{}}));
if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});
