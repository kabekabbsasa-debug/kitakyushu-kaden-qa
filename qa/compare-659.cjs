const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const production=false,dir='screen',r={origin:'https://cf789e0d.kitakyushu-kaden.pages.dev'};
fs.mkdirSync(dir,{recursive:true});const out=[];
async function task(engine){
const b=await ({chromium,webkit})[engine].launch();
try{
await Promise.all([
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
 ]); }finally{await b.close()}
}
(async()=>{
 await Promise.all([task('chromium'),task('webkit')]);
 const frames={};for(const key of fs.readdirSync(dir))if(key.endsWith('.png'))frames[key]=fs.readFileSync(dir+'/'+key).toString('base64');
 const pass=out.length===30&&out.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify({origin:r.origin,pass,rows:out,frames}));
 if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,210));process.exitCode=1});
