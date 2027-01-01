const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://72139398.kitakyushu-kaden.pages.dev',engine='webkit',out=[];
(async()=>{
const b=await webkit.launch();
try{
 fs.mkdirSync('evidence',{recursive:true});
 const rows=out,r={origin};
 for(const width of [390,320,430])for(const reducedMotion of ['reduce','no-preference']){
  const mode='actual';
  const via='photo';
  const previous=via==='switch'||via==='manual',manual=via==='manual';
  const height=width===320?640:844,path=previous?'/model/aircon/toshiba/ras-h221m':'/model/aircon/hitachi/ras-gt5626d';
  const brand=previous?'東芝':'日立',slug=previous?'RAS-H221M':'RAS-GT5626D',other=previous?'RAS-G281M':'RAS-X22NBK';
  const year=previous?'2021':'2026',destArea=manual?'北九州市若松区':via==='photo'?'北九州市戸畑区':'';
  const high=via==='high',region='tobata',district='北九州市戸畑区';
  const row={engine,path,width,height,js:true,route660:true,via,reducedMotion,mode,errors:[],failedLocal:[]};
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
    const where=async()=>p.evaluate(()=>({hash:location.hash,query:location.search,history:history.length,scroll:Math.round(scrollY),heading:Math.round(document.getElementById('kdc-lookup-heading').getBoundingClientRect().top)}));
    if(reducedMotion==='no-preference'){
     // Wait for the link's own smooth landing before starting the manual scroll.
     const arrival=[await where()];
     for(let i=0;i<18;i++){
      await p.waitForTimeout(110);arrival.push(await where());
      if(arrival.length>3&&arrival.slice(-3).every(x=>x.heading===arrival.at(-1).heading&&x.heading>0&&x.heading<height))break;
     }
     row.arrival=arrival.map(a=>a.heading);
     assert(arrival.slice(-3).every(x=>x.heading===arrival.at(-1).heading&&x.heading>0&&x.heading<height));
    }
    row.landed=await where();
    assert.equal(row.landed.hash,'#kdc-aircon-price-lookup');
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
    const state=()=>p.evaluate(()=>({hash:location.hash,focus:document.activeElement.tagName,lookup:Math.round(document.querySelector('#kdc-aircon-price-lookup').getBoundingClientRect().top),scroll:Math.round(scrollY),history:history.length,doc:document.body.scrollHeight}));
    row.before=await state();
    row.readAt=await where();
    assert.equal(row.landed.history,row.readAt.history);
    assert.equal(row.landed.query,row.readAt.query);
    const shot=async()=>{
     const first=await y();
     await p.screenshot({path:'evidence/lookup-'+rows.length+'.png',caret:'initial'});
     const after=await y();await p.waitForTimeout(350);
     return [first,after,await y()];
    };
    row.frame=await shot();row.after=await state();

    const style=await p.addStyleTag({content:'body {}'});await p.waitForTimeout(260);
    row.style=[await y()];await style.evaluate(e=>e.remove());await p.waitForTimeout(260);
    row.style.push(await y());row.again=await shot();
    row.stable=[...row.frame,...row.style,...row.again].every(n=>Math.abs(n-row.reading[0])<4);
    step='back and forward';
    const values=()=>p.evaluate(()=>['unit-key','kdc-lookup-brand','kdc-lookup-year','kdc-lookup-cap','kdc-lookup-state','kdc-lookup-setup','ac-mail-region'].map(id=>document.getElementById(id).value));
    row.chosen=await values();
    const url=p.url();
    await p.goBack();
    await p.waitForURL(u=>u.origin===origin&&u.pathname===path);
    await q('#visit660 #kdc-region').waitFor({state:'attached'});
    await p.waitForTimeout(300);
    await p.goForward();await p.waitForURL(url);
    await q('#unit-note strong').waitFor({state:'visible'});
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await p.waitForTimeout(550);
    row.restored=await values();
    assert.deepEqual(row.restored,row.chosen);
    assert.equal(row.restored[6],'tobata');
    row.returnY=await shot();
    assert(row.returnY.every(n=>n>65&&n<height-150&&Math.abs(n-row.returnY[0])<4),'forward view '+row.returnY);
    assert.deepEqual(await values(),row.chosen);
    await fit();
    row.final=await where();
    assert.equal(row.landed.history,row.final.history);
    assert.equal(row.landed.query,row.final.query);
    assert.equal(await v('#unit-key'),slug);assert.match(await v('#kdc-lookup-state'),/故障/);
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
   assert(row.stable,'position moved');
   assert.equal(row.readAt.hash,'');
   assert.equal(row.final.hash,'');
  }catch(e){row.errors.push(step+' '+e.message.slice(0,240))}
  row.pass=!row.errors.length&&!row.failedLocal.length;rows.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }

}finally{await b.close()}
const pass=out.length===6&&out.every(x=>x.pass);
fs.mkdirSync('evidence',{recursive:true});
fs.writeFileSync('evidence/summary.json',JSON.stringify({origin,pass,rows:out,frames:{}}));
if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});

