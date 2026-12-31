const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const production=false,dir='screen',r={origin:'https://87e32308.kitakyushu-kaden.pages.dev'};
fs.mkdirSync(dir,{recursive:true});const out=[];
async function task(engine){
const b=await ({chromium,webkit})[engine].launch();
try{
await Promise.all([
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
 const snap=async tag=>{if(!js||!mobile)return;await p.evaluate(async()=>{for(const img of document.querySelectorAll('main img')){const x=img.getBoundingClientRect();if(x.width>0&&x.y<innerHeight&&x.bottom>0)await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('visible image timeout '+img.getAttribute('src'))),5500))])}});await p.waitForTimeout(180);await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+tag+'660.png'})};
 let step='load';
 try{
  const resp=await p.goto(r.origin+path);assert.equal(resp.status(),200);if(!production)assert.match(resp.headers()['x-robots-tag']||'',/noindex/i);
  await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(350);await fit();
  if(path.includes('#')){
   step='visibility';const duo=path.startsWith('/about');
   const target=duo?'.note660':'#actual-results .item659:last-child strong';
   assert(await q(target).isVisible());const last=await q(target).boundingBox();
   if(mobile){const ft=await q('.mobile-fixed').boundingBox();row.clearance=Math.floor(ft.y-last.y-last.height)}
   if(js)await snap(duo?'note':'records');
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
      await go(root,'start');await snap('switch-'+path.slice(1));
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
  const pause=async()=>{await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(220);await fit()};
  const tap=async el=>{await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(160);if(mobile)await el.tap();else await el.click()};
  let step='open';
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
  step='contact';await go(q('#mq-consult .ask660[href="#review657"]'));await p.waitForTimeout(230);
  assert(await q('#review657 textarea').isVisible());assert.equal(await memo(),old);assert.match(await q('#mq-consult h3').innerText(),/写真がなくても/);
  assert.equal(await q('#offer660').getAttribute('href'),'/about#payout-check');
  assert.equal(await q('#offer660').getAttribute('target'),'_blank');
  assert.equal(new URL(p.url()).hash,'#review657');await fit();
  step='capture';
  await q('#phone660').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'start'}));
  await p.evaluate(()=>scrollBy({top:-112,behavior:'instant'}));await p.waitForTimeout(310);
  await snap('phone');
  await q('#mq-result').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'start'}));await p.waitForTimeout(310);await snap('ledger');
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
  let step='start';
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
    step='visit';
    await tap(q('.path660 a[href="#visit660"]'));await p.waitForURL('**#visit660',{timeout:4500});
    await reg.selectOption('nakama');await reg.selectOption(region);
    if(via==='high')await q('select[name=access]').selectOption('high');
    await fit();step=via;
    await tap(q('.own660 a[href^="'+(via==='mail'?'/contact':'/estimate-prep')+'"]'));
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
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    const img=frame.locator('img');
    if(await img.count())await img.first().evaluate(e=>Promise.race([e.decode().then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject(Error('image timeout '+e.getAttribute('src'))),5500))]));
    await p.waitForTimeout(320);await fit();
    await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+slug.toLowerCase()+'-'+via+'660.png'});
   }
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
 const pass=out.length===96&&out.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify({origin:r.origin,pass,rows:out,frames}));
 if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,210));process.exitCode=1});
