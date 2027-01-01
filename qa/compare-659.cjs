const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://7529a733.kitakyushu-kaden.pages.dev',engine='webkit',out=[];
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
    assert.match(memo,/受け取れますか[\s\S]*当日までに何を準備/);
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
    row.checks=[];
    const state=async()=>p.evaluate(()=>{const y=sel=>Math.round(document.querySelector(sel).getBoundingClientRect().y);return {view:innerHeight,top:y('#carry661'),fields:y('#carry-fields661'),scroll:Math.round(scrollY),height:document.body.scrollHeight,hash:location.hash,focus:document.activeElement.tagName}});
    const run=async(label,fn)=>{
      await go(card);await p.waitForTimeout(480);const before=await state();
      await fn();await p.waitForTimeout(350);
      const after=await state();row.checks.push({label,before,after,stable:Math.abs(before.top-after.top)<6});
      assert.equal(await voice(),memo);
    };
    await run('toolbar',async()=>{
      await p.setViewportSize({width,height:height-48});await p.waitForTimeout(320);
      row.shrunk=await state();await p.setViewportSize({width,height});
    });
    await run('style',async()=>{
      const style=await p.addStyleTag({content:'html body * { caret-color: transparent !important }'});await p.waitForTimeout(280);await style.evaluate(el=>el.remove());
    });
    await run('photo',async()=>{await p.screenshot()});
    await run('focus',async()=>{await p.bringToFront();await p.screenshot({caret:'initial'})});
    await run('fragment-location',async()=>{await p.evaluate(()=>history.replaceState(history.state,'',location.pathname+location.search));await p.screenshot();});
    row.stillSelected=(await voice())===memo;
    assert(row.stillSelected);
    assert(row.checks.every(x=>x.stable),'position moved');
    // Independent navigation check after position, reopen and screenshot tests.
    const drumHash='#carry-fields661';
    await p.goto(origin+row.path+'?step=check');
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await sel('#v-area',2);
    const link=q('.skip661'),nav=row.nav={};
    const pageState=async()=>p.evaluate(()=>({
     entries:history.length,hash:location.hash,query:location.search,focus:document.activeElement.id,
     top:Math.round(document.querySelector('#carry-fields661').getBoundingClientRect().top),
     area:document.querySelector('#v-area').selectedIndex
    }));
    const clearFields=()=>['v-year','v-area'].every(id=>{
     const field=document.getElementById(id),r=field.getBoundingClientRect();
     return r.width>0&&r.height>0&&r.top>0&&r.bottom<innerHeight&&field===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    });
    const atFields=async()=>{
     await p.waitForFunction(clearFields,null,{timeout:4000});
     await p.waitForTimeout(170);
     const point=await pageState();
     point.clear=await p.evaluate(clearFields);
     return point;
    };
    const verify=point=>{
     assert.equal(point.hash,drumHash);
     assert.equal(point.query,'?step=check');
     assert(point.clear&&point.top>0,'year or area hidden');
    };
    nav.before=await pageState();
    await press(link);await p.waitForTimeout(500);
    nav.first=await atFields();verify(nav.first);
    assert.equal(nav.first.entries,nav.before.entries+1);
    assert.equal(nav.first.focus,'carry-fields661');
    await p.goBack();await p.waitForTimeout(320);nav.back=await pageState();
    assert.equal(nav.back.hash,'');assert.equal(nav.back.area,2);
    await p.goForward();await p.waitForTimeout(350);nav.forward=await pageState();
    assert.equal(nav.forward.hash,drumHash);assert.equal(nav.forward.area,2);
    await go(link);await link.press('Enter');await p.waitForTimeout(600);
    nav.repeat=await atFields();verify(nav.repeat);
    assert.equal(nav.repeat.focus,'carry-fields661');
    assert.equal(nav.repeat.entries,nav.first.entries);
    await p.goto(origin+row.path);await p.goto(origin+row.path+'?step=check'+drumHash);await p.waitForTimeout(750);
    nav.direct=await atFields();verify(nav.direct);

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
