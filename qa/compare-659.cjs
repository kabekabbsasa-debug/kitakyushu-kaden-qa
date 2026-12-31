const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const production=false,dir='screen',r={origin:'https://f9f6cee2.kitakyushu-kaden.pages.dev'};
fs.mkdirSync(dir,{recursive:true});const out=[];
async function task(engine){
const b=await ({chromium,webkit})[engine].launch();
try{
await Promise.all([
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
     await tap(q('.early-cta a[href^="/estimate-prep"]'));row.safe=true;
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
  assert.match(await phone(),/八幡西区[\s\S]*2台目[\s\S]*故障[\s\S]*冷蔵庫[\s\S]*搬出費[\s\S]*支払いの方法/);await fit();
  const old=await memo();assert.match(old,/冷蔵庫[\s\S]*80kg超[\s\S]*受取額[\s\S]*支払いの方法/);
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
    row.frame=[await y()];
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-tobata-general660.png'});
    row.frame.push(await y());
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

})(),
 ]); }finally{await b.close()}
}
(async()=>{
 await Promise.all([task('chromium'),task('webkit')]);
 const frames={};for(const key of fs.readdirSync(dir))if(key.endsWith('.png'))frames[key]=fs.readFileSync(dir+'/'+key).toString('base64');
 const pass=out.length===46&&out.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify({origin:r.origin,pass,rows:out,frames}));
 if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,210));process.exitCode=1});
