const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const production=false,dir='screen',r={origin:'https://28e8d860.kitakyushu-kaden.pages.dev'};
fs.mkdirSync(dir,{recursive:true});const out=[];
async function task(engine){
const b=await ({chromium,webkit})[engine].launch();
try{
await Promise.all([
(async()=>{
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
     assert(await q('#ac-photo-checklist > details').isHidden());
     assert.doesNotMatch(await q('.r20-removal-actions').innerText(),/写真を送る/);
     await shot(q('#kdc-lookup-result'));
     await q('#kdc-lookup-setup').selectOption('取り外し済み');
     assert(await q('#kdc-lookup-estimate').isVisible());assert(!(await q('[data-ag-estimate]').evaluate(a=>a.hidden)));
     assert.equal(new URL(await q('#kdc-lookup-estimate').getAttribute('href'),r.origin).searchParams.get('model'),slug);
     assert.doesNotMatch(await v('#ag-memo textarea'),/高所/);
     assert.match(await q('#ac-photo-check-heading').innerText(),/写真/);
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

})(),
(async()=>{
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
      await set('type',1);assert.doesNotMatch(await voice(),/ボルト|ドラム式|80kg/);
      await press(q('#pt-clear'));assert.doesNotMatch(await voice(),/縦型|ドラム式/);
      await set('size',4);await q('#pt-refYear').selectOption({label:'2024年製'});await set('cooling',1);
      await set('type',2);await set('bolts',2);await set('route',3);await set('weight',2);await set('area',2);
      assert.match(await voice(),/中間市[\s\S]*ボルトがありません[\s\S]*冷蔵庫が80kg超/);
      assert.match(await q('#pt-note').inputValue(),/ドラム式[\s\S]*ボルト なし/);assert.doesNotMatch(await q('#pt-total').textContent(),/円/);
     }
     step='conversation';
     const memo=await voice();
     await press(summary);assert(await q('#spoken661').isVisible());assert.equal(await voice(),memo);
     assert.match(memo,/受け取れますか[\s\S]*支払い/);await fit();
     assert.equal(await q('#carry661 a').getAttribute('href'),'/about#payout-check');
     const shown=key==='wash'&&width===390;
     if(shown)await press(summary);
     const focus=shown?q('.proof661'):card;
     await go(focus);
     const im=focus.locator('img').first();await im.evaluate(el=>Promise.race([el.decode(),new Promise((_,rej)=>setTimeout(()=>rej(Error('decode timeout')),4000))]));await go(focus);
     const frame=async()=>{const t=await focus.boundingBox();return [Math.round(t.y),Math.round(t.y+t.height)]};
     row.frame=[await frame()];
     await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-carry661.png'});
     row.frame.push(await frame());assert(row.frame.every(([top,bottom])=>top<height-90&&bottom>100),'frame '+row.frame);
     row.current=true;
    }
   }catch(e){row.errors.push(step+' '+e.message.slice(0,210));await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+(js?'':'-off')+'-error-carry661.png'}).catch(()=>{})}
   row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await p.close();
  }
  await ctx.close();
 }
}

})(),
(async()=>{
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
     assert.match(await q('#'+id+' p').innerText(),id.endsWith('10')?/売却を決める前[\s\S]*受取額/:/成約前[\s\S]*送らない/);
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
})(),
 ]); }finally{await b.close()}
}
(async()=>{
 await Promise.all([task('chromium'),task('webkit')]);
 const frames={};for(const key of fs.readdirSync(dir))if(key.endsWith('.png'))frames[key]=fs.readFileSync(dir+'/'+key).toString('base64');
 const pass=out.length===64&&out.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify({origin:r.origin,pass,rows:out,frames}));
 if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,210));process.exitCode=1});
