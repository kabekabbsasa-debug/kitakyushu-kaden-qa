const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://58a9a0cd.kitakyushu-kaden.pages.dev',engine='webkit',out=[];
(async()=>{
const b=await webkit.launch();
try{
 for (const [width,height] of [[320,640],[390,844],[430,932]]){
  for (const reducedMotion of ['reduce','no-preference']){
   const row={engine,width,height,reducedMotion,path:'/drum-washing-machine',errors:[],failedLocal:[],frames:[],capture:false};
   const ctx=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',reducedMotion,serviceWorkers:'block'});
   await ctx.route('**/*',route=>{const req=route.request(),url=new URL(req.url());return req.method()==='GET'&&url.origin===origin&&!/^\/(api|cdn-cgi)\//.test(url.pathname)?route.continue():route.abort()});
   const p=await ctx.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,140)));
   p.on('response',res=>{if(new URL(res.url()).origin===origin&&res.status()>=400)row.failedLocal.push([res.status(),new URL(res.url()).pathname])});
   const q=s=>p.locator(s),sel=(s,index)=>q(s).selectOption({index});
   const go=async loc=>{await loc.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(160)};
   const press=async loc=>{await go(loc);await loc.tap();await p.waitForTimeout(110)};
   const card=q('#carry661'),summary=card.locator('summary'),voice=()=>q('#spoken661').textContent();
   const frame=async()=>{const t=await card.boundingBox();return [Math.round(t.y),Math.round(t.y+t.height)]};
   const pick=(n,index)=>q('#visit-check select[data-to]').nth(n).selectOption({index});
   const search=async model=>{await q('#v-code').fill(model);await press(q('#v-found button').first());assert((await q('#v-pick strong').textContent()).includes(model))};
   try{
    const resp=await p.goto(origin+row.path);assert.equal(resp.status(),200);
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await press(q('.skip661'));await p.waitForURL('**#carry-fields661');
    assert(await q('#carry-fields661').isVisible());
    await search('ES-S7J');await sel('#v-area',2);await pick(1,2);await pick(3,2);
    assert.match(await voice(),/中間市[\s\S]*ES-S7J[\s\S]*73kg[\s\S]*固定ボルトがありません/);
    await pick(1,1);assert.doesNotMatch(await voice(),/ボルトがありません/);
    await pick(1,2);assert.match(await q('#v-result').innerText(),/ボルトなし/);
    assert.match(await q('#v-mail').getAttribute('href'),/^\/contact\?type=drum#mail-form/);
    const memo=await voice();
    await press(summary);assert(await q('#spoken661').isVisible());assert.equal(await voice(),memo);
    assert.match(memo,/受け取れますか[\s\S]*支払い/);
    assert.equal(await q('#carry661 a').getAttribute('href'),'/about#payout-check');
    await go(card);await card.locator('img').first().evaluate(el=>el.decode());await go(card);
    await p.waitForTimeout(500);await go(card);
    for(const delay of [0,490,510,1000,1000]){
     if(delay)await p.waitForTimeout(delay);
     row.frames.push(await frame());
    }
    assert(row.frames.every(([top,bottom])=>top<height-90&&bottom>100),'lost text');
    assert(row.frames.every(([top])=>Math.abs(top-row.frames[0][0])<4),'position moved');
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.equal(await voice(),memo);
    await press(summary);assert(!await q('#spoken661').isVisible());
    await press(summary);assert(await q('#spoken661').isVisible());assert.equal(await voice(),memo);
    row.reopen=true;
    // Reproduce the screenshot separately, after the uninterrupted reading check.
    row.photoChecks=[];
    for(const method of ['default','caret-visible','blurred']){
      await go(card);await p.waitForTimeout(500);
      const state=async()=>p.evaluate(()=>{const a=document.activeElement;return [Math.round(document.querySelector('#carry661').getBoundingClientRect().top),Math.round(scrollY),a.tagName,a.id,a.dataset.to||'',location.hash]});
      const record={method,before:await state()};
      if(method==='blurred')await p.evaluate(()=>document.activeElement.blur());
      record.at=await state();
      await p.screenshot(method==='caret-visible'?{caret:'initial'}:{});
      record.after=await state();
      await p.waitForTimeout(270);record.rest=await state();
      record.stable=[record.at,record.after,record.rest].every(a=>Math.abs(a[0]-record.before[0])<4);
      row.photoChecks.push(record);
    }
    row.stillSelected=(await voice())===memo;
    assert(row.stillSelected);
   }catch(e){row.errors.push(e.message.slice(0,220));}
   row.pass=!!row.reopen&&!row.errors.length&&!row.failedLocal.length;
   out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
  }
 }
}finally{await b.close()}
const pass=out.length===6&&out.every(x=>x.pass);
fs.mkdirSync('evidence',{recursive:true});
fs.writeFileSync('evidence/summary.json',JSON.stringify({origin,pass,rows:out,frames:{}}));
if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});
