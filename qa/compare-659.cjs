const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://9498d532.kitakyushu-kaden.pages.dev',engine='webkit',out=[];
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
    const mark=()=>p.evaluate(()=>[location.hash,location.search,history.length]);
    row.beforeOpen=await mark();
    assert.equal(row.beforeOpen[0],'#carry-fields661');
    await press(summary);assert(await q('#spoken661').isVisible());assert.equal(await voice(),memo);
    row.afterOpen=await mark();
    assert.deepEqual(row.afterOpen,['',row.beforeOpen[1],row.beforeOpen[2]]);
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
    await sel('#v-area',2);await go(summary);
    const prior=await mark();await summary.press('Enter');await p.waitForTimeout(230);
    assert(await q('#spoken661').isVisible());
    nav.keyboard=await mark();
    assert.deepEqual(nav.keyboard,['','?step=check',prior[2]]);
    assert.equal(await q('#v-area').evaluate(e=>e.selectedIndex),2);

   }catch(e){row.errors.push(e.message.slice(0,220));}
   row.pass=!!row.reopen&&!row.errors.length&&!row.failedLocal.length;
   out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await ctx.close();
  }
 }
 const rows=out,r={origin};
 for(const width of [320,390,430])for(const reducedMotion of ['reduce','no-preference']){
  const via='photo';
  const previous=via==='switch'||via==='manual',manual=via==='manual';
  const height=width===320?640:844,path=previous?'/model/aircon/toshiba/ras-h221m':'/model/aircon/hitachi/ras-gt5626d';
  const brand=previous?'東芝':'日立',slug=previous?'RAS-H221M':'RAS-GT5626D',other=previous?'RAS-G281M':'RAS-X22NBK';
  const year=previous?'2021':'2026',destArea=manual?'北九州市若松区':via==='photo'?'北九州市戸畑区':'';
  const high=via==='high',region='tobata',district='北九州市戸畑区';
  const row={engine,path,width,height,js:true,route660:true,via,reducedMotion,noScreenshot:true,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion,serviceWorkers:'block'});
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
    await p.waitForTimeout(900);
    row.still=await measureReading();
    assert(Math.abs(row.still[2]-row.reading[0])<4);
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
  row.pass=!row.errors.length&&!row.failedLocal.length;rows.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }

}finally{await b.close()}
const pass=out.length===12&&out.every(x=>x.pass);
fs.mkdirSync('evidence',{recursive:true});
fs.writeFileSync('evidence/summary.json',JSON.stringify({origin,pass,rows:out,frames:{}}));
if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});

