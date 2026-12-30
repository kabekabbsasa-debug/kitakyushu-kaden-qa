import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const production=process.env.KDC_QA_MODE==='production';
const r=JSON.parse(fs.readFileSync(production?'qa/first-release-production-request.json':'qa/first-release-request.json','utf8'));
assert.equal(r.public_safe,true);if(production)assert.equal(r.origin,'https://kitakyushu-kaden.jp');else assert.match(r.origin,/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/);
const engine=process.env.QA_ENGINE;assert(['chromium','webkit'].includes(engine));
const b=await ({chromium,webkit})[engine].launch();
const dir='first-release-evidence';fs.mkdirSync(dir,{recursive:true});
const paths=['/','/aircon','/refrigerator','/washing-machine','/drum-washing-machine','/television','/blu-ray-recorder','/models','/contact','/estimate-prep','/model/aircon/mitsubishi/msz-gv2223','/model/aircon/hitachi/ras-xc2226s','/model/refrigerator/panasonic/nr-e41ex1','/model/washing-machine/sharp/es-ge5k','/model/drum-washing-machine/panasonic/na-lx129el','/model/television/sharp/4t-c50ch1','/model/blu-ray-recorder/sharp/2b-c10gw1'];
const restored=r.expected_models===6981;
if(restored)paths.push(...["/model/aircon/corona/csh-b22cr","/model/aircon/mitsubishi-heavy/srk2223r","/model/aircon/haier/jaa-cs224a","/model/aircon/hisense/ha-s40g2-w","/model/television/hisense/75u98s","/model/microwave/hitachi/mro-s7ca","/model/blu-ray-recorder/panasonic/dmr-4x410","/model/drum-washing-machine/hisense/hwf-b90ss-w","/case-aqua-aqw-s7e4-yahatanishi","/case-hitachi-ras-wm40k2e8-yahatanishi","/case-toshiba-ras-e221e1d-yahatanishi"]);
if(restored)paths.push('/results','/yahatanishi-aircon','/yahatanishi-washing-machine','/yahatanishi-kaden');
const ac=['/aircon','/yahatanishi-aircon','/nakama-aircon','/nogata-aircon','/aircon-multiple','/aircon-removal','/broken-aircon'];
const filterPath='/results?category=aircon#verified-purchase-prices';
const direct='/model/aircon/toshiba/ras-h221m';
if(restored)paths.push(...ac.slice(2),direct,'/model/aircon/hitachi/ras-jt22ne3','/model/washing-machine/aqua/aqw-p7a','/model/washing-machine/aqua/aqw-s7r',filterPath);
const is634=/^r(634|635|636|637|638|639|640|641|642|643|644|645|646|647|648|649|650|651|652|653|654|655|656|657|658)-/.test(r.request_id);
const is631=is634||r.request_id.startsWith('r631-');
const is630=is631||r.request_id.startsWith('r630-');
const is629=is630||r.request_id.startsWith('r629-');
const integrated=is629||r.request_id.startsWith('r622-');
const changed=(integrated||r.request_id.startsWith('r611-'))?['/','/aircon','/yahatanishi-aircon','/refrigerator','/washing-machine','/drum-washing-machine','/television']:[];
const out=[];
try{
if(/^r658-/.test(r.request_id)){
 const artMap658={"index": "visit", "areas": "town", "refrigerator": "fridge", "yahatanishi-refrigerator": "fridge", "washing-machine": "wash", "yahatanishi-washing-machine": "wash", "drum-washing-machine": "drum", "television": "tv", "blu-ray-recorder": "player", "aircon-removal": "outdoor", "broken-aircon": "outdoor", "wakamatsu-aircon": "outdoor", "yahatanishi-aircon": "outdoor", "aircon": "visit", "aircon-multiple": "rooms", "nogata-aircon": "visit", "nakama-aircon": "visit", "refrigerator-washing-machine-set": "pair", "estimate-prep": "phone", "models": "phone", "contact": "phone", "about": "town", "yahatanishi-kaden": "town", "nakama-kaden": "town", "home-appliances": "town"};
 const keys=Object.keys(artMap658).filter(x=>x!=='areas');
 for(const width of [390,320,1280,430,768]){
  let mobile=width<768,height=width===320?640:width===430?932:844;
  const cases=width===390?keys:width===320?['index','aircon','yahatanishi-aircon','drum-washing-machine','blu-ray-recorder','about','aircon-removal','nakama-aircon','models']:['index','aircon','refrigerator','yahatanishi-aircon'];
  for(const key of cases){
   const path=key==='index'?'/':'/'+key;
   const row={engine,width,height,path,scene658:key,js:true,errors:[],failedLocal:[]};
   const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
   await c.route('**/*',route=>{const req=route.request(),u=new URL(req.url());if(u.origin!==r.origin||u.pathname.startsWith('/cdn-cgi/'))return route.abort();if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected method');return route.abort()}return route.continue()});
   const p=await c.newPage(),q=s=>p.locator(s);p.setDefaultTimeout(7500);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,135)));
   p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname])});
   const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-'+key+'-'+tag+'658.png'});
   const ready=async img=>{
    await img.waitFor({state:'visible',timeout:4500});
    for(let j=0;j<60;j++){
     if(await img.evaluate(i=>i.complete&&i.naturalWidth>0))return;
     await p.waitForTimeout(100);
    }
    throw Error('image did not load '+await img.getAttribute('src'));
   };
   const show=async el=>{
    const summary=el.locator('xpath=ancestor::details[not(@open)]/summary').first();
    for(let j=0;j<3&&await summary.count();j++){
     await summary.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
     await p.waitForTimeout(150);
     if(mobile)await summary.tap();else await summary.click();
     await p.waitForTimeout(300);
    }
    await el.waitFor({state:'visible',timeout:4500});
    for(let j=0;j<3;j++){
     await el.evaluate(i=>i.scrollIntoView({block:'center',behavior:'instant'}));
     await p.waitForTimeout(400);
     const z=await el.boundingBox();
     if(z&&z.y+z.height/2>80&&z.y+z.height/2<height-80)return;
    }
    throw Error('illustration outside screen');
   };
   let step='load';
   try{
    const resp=await p.goto(r.origin+path,{timeout:33000});assert.equal(resp.status(),200);
    if(!production)assert.match(resp.headers()['x-robots-tag']||'',/noindex/i);
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    let el=q('main img.art658').first();
    await ready(el);assert.equal(await el.getAttribute('src'),'/assets/'+artMap658[key]+'658.webp');
    assert.equal(await el.getAttribute('data-media-role'),'illustration');assert.equal(await el.getAttribute('alt'),'');
    step='artwork and live heading';
    row.view=await p.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect(),a=box('main img.art658'),b=box('main h1');
     const pos=r=>[r.left,r.top,r.width,r.height].map(Math.round);
     const ctl=s=>document.querySelector(s)?Math.round(box(s).bottom):null;
     return {image:pos(a),title:pos(b),split:Math.min(a.right,b.right)-Math.max(a.left,b.left)<1||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<1,
       overflow:document.documentElement.scrollWidth-innerWidth,reach:ctl('.reach658'),choice:ctl('main .kk-choices'),contact:ctl('main .ref-hero-actions,main .ac-ways,main .kk-call'),price:ctl('.record651')};
    });
    if(key==='index'||width===390||width===320||width===1280)await snap('intro');
    assert(row.view.split&&row.view.image[2]>=55&&row.view.image[1]<height&&row.view.image[3]>24&&row.view.overflow<=1,JSON.stringify(row.view));
    if(['aircon','refrigerator','washing-machine','drum-washing-machine','television','blu-ray-recorder','refrigerator-washing-machine-set','estimate-prep','home-appliances'].includes(key)){
      const areaLink=q('a.scope658');row.scope=(await areaLink.boundingBox()).height;
      assert(row.scope>=44);assert.equal(await areaLink.getAttribute('href'),'/areas#r16-area-overview');
    }
    if(key==='home-appliances'&&width===390){
     const box=await q('#r161-major-card').boundingBox();
     row.cardBottom=Math.ceil(box.y+box.height);
     assert(row.cardBottom<=785,JSON.stringify(row));
    }
    if(key==='index'){
     assert.equal(await q('meta[property="og:image"]').getAttribute('content'),'https://kitakyushu-kaden.jp/assets/town658.webp');
     step='service area without disclosure';
     const link=q('a.reach658'),district=q('#service-nearby');
     assert((await link.boundingBox()).height>=44&&row.view.reach<height-64);
     assert.match(await link.innerText(),/北九州市全7区と近隣5市6町/);
     if(width===390)assert(row.view.price<767&&row.view.contact<767&&row.view.choice<767);
     assert.equal(await q('main .mosaic654 img[data-media-role="proof"]').count(),3);
     assert.equal(await q('.mosaic654').getAttribute('href'),'/results?region=yahatanishi#case15-filter-top');
     if(mobile)await link.tap();else await link.click();
     await p.waitForURL(r.origin+'/#service-nearby');
     await p.waitForFunction(()=>Math.abs(document.querySelector('#service-nearby').getBoundingClientRect().top)<140);
     await p.waitForTimeout(540);
     await ready(district.locator('img.art658'));
     await snap('towns');
     let places=district.locator('.towns658 dd span');assert.equal(await places.count(),18);
     row.list=await places.evaluateAll(ns=>ns.filter(n=>{let t=n.getBoundingClientRect();return n.contains(document.elementFromPoint(t.left+t.width/2,t.top+t.height/2))}).length);
     assert.equal(row.list,18);
     assert.equal(await district.locator('details').count(),0);
     assert.match(await district.innerText(),/一覧にない近隣地域/);
     assert.equal(await district.locator('.find658').getAttribute('href'),'/areas#area-find');
     if(width===390){await show(q('.mosaic654'));for(const im of await q('.mosaic654 img').all())await ready(im);await snap('evidence')}
    }
    if((path==='/aircon'||path==='/yahatanishi-aircon')&&width===390){
     const proof=q(path==='/aircon'?'.ag-local .ag-pair a:first-child':'a.field654');assert.equal(await proof.getAttribute('href'),'/case-hitachi-ras-wm40k2e8-yahatanishi');
     await show(proof);await ready(proof.locator('img'));await snap('evidence');row.proof=true;
    }
    if(width===390&&(key==='aircon'||key==='aircon-removal')){
      step='look up model label or outdoor unit';
      if(key==='aircon'&&!await q('#ac-extra-before-sell').evaluate(e=>e.open)){
       const s=q('#ac-extra-before-sell > summary');await s.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await s.tap();
       assert(await q('#ac-extra-before-sell').evaluate(e=>e.open));
      }
      const where=key==='aircon'?'sticker':'inspect';
      const art=q('main img[src="/assets/'+where+'658.webp"]');
      await show(art);await ready(art);
      await p.waitForTimeout(350);await snap('label');row.diagram=where;
      const box=await art.boundingBox();assert(box&&box.width>40&&box.height>40,JSON.stringify(box));
    }
    if(width===390&&['refrigerator','washing-machine','drum-washing-machine','television','estimate-prep','about','refrigerator-washing-machine-set','index','aircon','aircon-removal'].includes(key)){
      step='illustrated condition or flow';
      const details=q('main img.detail658,main img.flow658');
      row.illustrations=await details.count();assert(row.illustrations>0);
      const target=details.nth(key==='aircon-removal'?1:0);
      await show(target);
      await ready(target);await p.waitForTimeout(240);
      await snap('detail');const b=await target.boundingBox();assert(b&&b.width>=60&&b.height>=48,JSON.stringify(b));
    }
   }catch(e){row.errors.push(step+' '+String(e.message).slice(0,230));await snap('error').catch(()=>{})}
   await c.close();row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
 }
}

// R658. The complete service-area list must work without using the selector or opening a disclosure.
if(/^r658-/.test(r.request_id)){
 const expected658=[
  ['八幡西区','八幡東区','若松区','戸畑区','小倉北区','小倉南区','門司区'],
  ['中間市','直方市','宮若市','宗像市','飯塚市'],
  ['水巻町','遠賀町','岡垣町','芦屋町'],
  ['鞍手町','小竹町']
 ];
 const examples658={
  320:['kotake','drum','小竹町','/drum-washing-machine'],
  390:['iizuka','refrigerator','飯塚市','/refrigerator'],
  1280:['okagaki','aircon','岡垣町','#onga-aircon']
 };
 for(const [width,height] of [[320,640],[390,844],[1280,844]])for(const js of [true,false]){
  const path='/areas',mobile=width<700;
  const row={engine,width,height,path,areas658:true,js,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,javaScriptEnabled:js,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin!==r.origin||u.pathname.startsWith('/cdn-cgi/'))return route.abort();
   if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected local '+req.method());return route.abort();}
   return route.continue();
  });
  const p=await c.newPage(),q=s=>p.locator(s);
  p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,160)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
  const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-areas658-'+tag+'.png'});
  const press=el=>mobile?el.tap():el.click();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  let step='load';
  try{
   const res=await p.goto(r.origin+path);assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   const root=q('#r16-area-overview'),jump=q('.az-intro a.rc-jump[href="#area-find"]');
   await p.evaluate(()=>document.fonts.ready.then(()=>true));
   const image=q('.town658 img[src="/assets/town658.webp"]');
   await p.waitForFunction(()=>{const i=document.querySelector('.town658 img');return i&&i.complete&&i.naturalWidth>0},null,{timeout:6000});
   assert(await image.isVisible());assert.equal(await image.getAttribute('alt'),'');
   await fit();
   step='complete district list';
   assert.equal(await root.count(),1);assert.equal(await root.locator('details').count(),0);
   const names=await root.locator('dd').evaluateAll(ns=>ns.map(dd=>[...dd.querySelectorAll('span')].map(e=>e.innerText.trim())));
   assert.deepEqual(names,expected658);
   const picker=await q('#rc-area option[value]:not([value=""])').evaluateAll(ns=>ns.map(n=>n.textContent.trim().replace(/^遠賀郡/,'')));
   assert.deepEqual(picker.sort(),names.flat().sort());row.names=picker.length;
   const service=await q('script[type="application/ld+json"]').evaluateAll(els=>els.map(x=>JSON.parse(x.textContent)).find(x=>x['@type']==='Service')?.areaServed.map(x=>x.name));
   for(const name of ['北九州市','遠賀郡',...expected658[1],...expected658[3]])assert(service?.includes(name),'service area '+name);
   row.serviceAreas=service.length;
   const note=await root.locator('p').innerText();
   assert.match(note,/一覧にない近隣地域もご相談ください/);
   for(const key of ['品目','台数','訪問'])assert(note.includes(key),key);
   assert.equal(await jump.isVisible(),js);
   step='visible before scrolling';
   row.view=await p.evaluate(()=>{
    const el=s=>document.querySelector(s),rect=s=>el(s).getBoundingClientRect();
    const title=rect('.town658 h1'),image=rect('.town658 img'),bar=rect('.mobile-fixed');
    const scope=el('#r16-area-overview'),items=[...scope.querySelectorAll('dt,dd span')];
    const edge=bar.height&&getComputedStyle(el('.mobile-fixed')).visibility!=='hidden'?Math.min(bar.top,innerHeight):innerHeight;
    const clipped=items.filter(n=>{
     const a=n.getBoundingClientRect(),hit=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2);
     return !a.width||!a.height||a.left<0||a.right>innerWidth+1||a.bottom>edge+1||a.top<0||!n.contains(hit);
    }).map(n=>n.textContent.trim());
    return {top:Math.round(scrollY),clipped,edge:Math.floor(edge),last:Math.ceil(Math.max(...items.map(n=>n.getBoundingClientRect().bottom))),
     note:Math.ceil(rect('#r16-area-overview p').bottom),jump:Math.ceil(rect('.az-intro .rc-jump').bottom),
     separate:image.left>=title.right-1||image.top>=title.bottom-1||image.right<=title.left+1||image.bottom<=title.top+1};
   });
   assert.equal(row.view.top,0);assert.deepEqual(row.view.clipped,[]);assert(row.view.separate,'heading and illustration overlap');
   if(width===390){
    assert(row.view.note<=row.view.edge+1,JSON.stringify(row.view));
    if(js)assert(row.view.jump<=row.view.edge+1,JSON.stringify(row.view));
   }
   if(js||width===390)await snap(js?'first':'native');
   if(js){
    step='select a less prominent town';
    assert((await jump.boundingBox()).height>=44);
    await press(jump);await p.waitForURL(r.origin+path+'#area-find');
    await p.waitForFunction(()=>{
     const el=document.getElementById('rc-area'),box=el.getBoundingClientRect();
     return el.contains(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2));
    });
    const [region,kind,name,service]=examples658[width];
    await q('#rc-area').selectOption(region);await q('#rc-kind').selectOption(kind);
    assert((await q('#rc-heading').innerText()).includes(name));
    assert.equal(await q('#rc-service').getAttribute('href'),service);
    assert.equal(await q('#rc-contact').getAttribute('href'),'/contact?type='+kind+'#mail-form');
    assert(await q('#rc-cases').isHidden());
    row.selected=region;await fit();
    if(width===390)await snap('picker');
   }
   step='existing overview destination';
   await press(q('#r21-local-index a[href="#r16-area-overview"]'));
   await p.waitForURL(r.origin+path+'#r16-area-overview');
   // Poll from the runner also in the JS-disabled case. No programmatic scrolling.
   for(let i=0;i<25;i++){
    row.returned=await root.locator('dd span').first().evaluate(item=>{
     const a=item.getBoundingClientRect();
     return item.contains(document.elementFromPoint(a.left+a.width/2,a.top+a.height/2));
    });
    if(row.returned)break;
    await p.waitForTimeout(100);
   }
   assert(row.returned,'overview destination hidden');
   if(width===390&&js){
    step='enlarged text';
    await p.evaluate(()=>{
     const ns=[...document.querySelectorAll('.town658 h1,.town658 h1 span,#r16-area-overview :is(h2,span,dt,dd,p,strong)')];
     const sizes=ns.map(n=>parseFloat(getComputedStyle(n).fontSize));
     ns.forEach((n,i)=>n.style.setProperty('font-size',sizes[i]*2+'px','important'));
    });
    await fit();
    row.clips=await root.evaluate(scope=>[...scope.querySelectorAll('dt,dd,dd span,h2,p')].filter(n=>{
     const a=n.getBoundingClientRect();return a.left<-1||a.right>innerWidth+1||n.scrollWidth>n.clientWidth+2&&getComputedStyle(n).display!=='inline';
    }).map(n=>n.tagName+' '+n.innerText.slice(0,35)));
    assert.deepEqual(row.clips,[]);await snap('double');
   }
  }catch(e){row.errors.push(step+' '+e.message.slice(0,260));await snap(js?'error':'native-error').catch(()=>{});}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  await c.close();
 }
}

// Included after const out=[]; try{ in qa/first-release-browser.mjs.
// Never scroll or focus from the test after activation. Measuring focus alone missed this regression.
if(/^r658-/.test(r.request_id)){
 const path='/contact?type=aircon&memo=paste#mail-form';
 for(const motion of ['reduce','no-preference']){
  for(const [width,delay] of [[320,200],[320,1600],[390,1600],[1280,1600]]){
   const height=width===320?700:860,mobile=width<700;
   const row={engine,width,height,path,js:true,mail658:true,motion,delay,samples:[],errors:[],failedLocal:[]};
   const ctx=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:motion});
   await ctx.route('**/*',route=>{
    const req=route.request(),url=new URL(req.url());
    if(req.url().includes('QA658DRAFT')){row.errors.push('draft in URL');return route.abort();}
    if(url.origin!==r.origin||url.pathname.startsWith('/cdn-cgi/'))return route.abort();
    if(!['GET','HEAD'].includes(req.method())){row.errors.push('unexpected local '+req.method());return route.abort();}
    return route.continue();
   });
   const p=await ctx.newPage();
   p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(30000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,130)));
   p.on('response',v=>{if(new URL(v.url()).origin===r.origin&&v.status()>=400)row.failedLocal.push([v.status(),new URL(v.url()).pathname]);});
   const screenshot=()=>p.screenshot({path:dir+'/'+engine+'-'+width+'-mail658-'+motion+'-'+delay+'.png'});
   let step='load';
   try{
    const res=await p.goto(r.origin+path,{waitUntil:'domcontentloaded'});
    assert.equal(res.status(),200);
    if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
    const btn=p.locator('#pasteNote656 button'),field=p.locator('#kdc-detail');
    await btn.waitFor();await p.waitForTimeout(delay);
    assert.equal(await field.inputValue(),'');
    // One case starts with a saved local draft in the textarea, without moving focus.
    const draft=width===390&&motion==='no-preference'?'QA658DRAFT':'';
    if(draft)await field.evaluate((el,text)=>{el.value=text;},draft);
    step='activate';
    if(mobile)await btn.tap();else await btn.click();
    const start=Date.now();
    for(const ms of width===320&&motion==='reduce'?[800,3500]:[800]){
     step='position '+ms;
     await p.waitForTimeout(Math.max(0,start+ms-Date.now()));
     const sample=await field.evaluate(el=>{
      const box=el.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
      const v=window.visualViewport;
      return {top:Math.round(box.top),bottom:Math.round(box.bottom),scroll:Math.round(scrollY),
       focus:document.activeElement===el,hit:document.elementFromPoint(x,y)===el,
       visible:!v||y>=v.offsetTop&&y<v.offsetTop+v.height};
     });
     row.samples.push({...sample,ms:Date.now()-start});
     assert(sample.focus&&sample.hit&&sample.visible,'field not reachable '+JSON.stringify(sample));
     assert.equal(await field.inputValue(),draft);
     assert.equal(p.url(),r.origin+path);
    }
    if(motion==='reduce'&&delay===1600)await screenshot();
   }catch(e){
    row.errors.push(step+' '+String(e.message).slice(0,210));
    await screenshot().catch(()=>{});
   }
   await ctx.close();
   row.pass=!row.errors.length&&!row.failedLocal.length;
   out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));
  }
 }
}

// Confirm R657's existing indices plus every new district on a real same-tab handoff.
// No user message, analytics request, POST, external navigation or contact submission.
if(/^r65[89]-/.test(r.request_id)){
 const towns=[
  ['yahatanishi','八幡西区','aircon','mail'],
  ['nakama','中間市','drum','mail'],
  ['nogata','直方市','refrigerator','memo'],
  ['mizumaki','遠賀郡水巻町','aircon','multi'],
  ['onga','遠賀郡遠賀町','refrigerator','memo',true],
  ['ashiya','遠賀郡芦屋町','drum','mail'],
  ['okagaki','遠賀郡岡垣町','aircon','pair'],
  ['wakamatsu','若松区','refrigerator','memo'],
  ['yahatahigashi','八幡東区','aircon','memo',true],
  ['kokurakita','小倉北区','refrigerator','mail'],
  ['kokuraminami','小倉南区','aircon','multi'],
  ['tobata','戸畑区','drum','memo'],
  ['moji','門司区','aircon','mail'],
  ['kurate','鞍手郡鞍手町','aircon','memo'],
  ['kotake','鞍手郡小竹町','refrigerator','memo'],
  ['miyawaka','宮若市','drum','mail',true],
  ['munakata','宗像市','aircon','pair'],
  ['iizuka','飯塚市','drum','memo']
 ];
 const valueOf=(ac,town)=>town[ac?0:1];
 const product={aircon:'/aircon',refrigerator:'/refrigerator',drum:'/drum-washing-machine'};
 for(const [idx,[id,name,kind,route,via=false]] of towns.entries()){
  const width=[390,320,1280][idx%3],height=width===320?700:844,mobile=width<700;
  const ac=kind==='aircon',path=product[kind];
  const row={engine,width,height,js:true,path,region658:true,id,kind,route,via,errors:[],failedLocal:[]};
  const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
  await c.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin!==r.origin||u.pathname.startsWith('/cdn-cgi/'))return route.abort();
   if(!['GET','HEAD'].includes(req.method())||req.url().includes('QA658LOCAL')){row.errors.push('unexpected local request');return route.abort();}
   return route.continue();
  });
  const p=await c.newPage();p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(35000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,190)));
  p.on('response',x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)row.failedLocal.push([x.status(),new URL(x.url()).pathname]);});
  const q=s=>p.locator(s),val=s=>q(s).inputValue();
  const snap=tag=>p.screenshot({path:dir+'/'+engine+'-'+width+'-region658-'+id+'-'+tag+'.png'});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  const press=async s=>{
   const f=q(s);
   await f.evaluate(x=>x.scrollIntoView({block:'center',behavior:'instant'}));
   if(mobile)await f.tap();else await f.click();
  };
  const arrive=async where=>{
   await p.waitForURL(u=>u.origin===r.origin&&u.pathname===where,{timeout:12000});
   await p.waitForLoadState('load');await fit();
   const url=new URL(p.url());
   assert(![...url.searchParams.keys()].some(k=>/region|district|area|town/i.test(k)));
   assert(!decodeURIComponent(url.href).includes(name));
  };
  let step='open';
  try{
   const res=await p.goto(r.origin+(via?'/areas#area-find':path));assert.equal(res.status(),200);
   if(!production)assert.match(res.headers()['x-robots-tag']||'',/noindex/i);
   const area=ac?'#ac-mail-region':'#v-area',target=valueOf(ac,towns[idx]);
   const full=name.endsWith('区')?'北九州市'+name:name;
   if(via){
    step='from service area page';
    await q('#rc-area').selectOption(id);await q('#rc-kind').selectOption(kind);
    await press('#rc-service');await arrive(path);
    assert.equal(await val(area),target);
   }else{
    assert.equal(await val(area),'');
    await q(area).selectOption({index:idx+1});
   }
   step='select list';
   assert.deepEqual(await q(area+' option').evaluateAll(es=>es.map(e=>e.value)),['',...towns.map(t=>valueOf(ac,t))]);
   assert.equal(await val(area),target);row.index=await q(area).evaluate(e=>e.selectedIndex);assert.equal(row.index,idx+1);
   if(ac){
    step='AC draft';
    if(id==='kurate'){
     step='unknown manufacturer';
     await press('#kdc-lookup-estimate');await arrive('/estimate-prep');
     assert.equal(await val('#prep61-area'),full);
     for(const id of ['brand','model','year'])assert.equal(await val('#prep61-'+id),'');
     row.bare=true;
     await p.goto(r.origin+path);
     await q(area).selectOption(target);
     step='catalogue selection on same page';
     await q('#unit-key').fill('RASJT22RE4');
     await press('#unit-options button:first-child');
     assert.equal(await val('#unit-key'),'RAS-JT22RE4');row.model=true;
    }else{
     await q('#kdc-lookup-brand').selectOption('日立');
     await q('#kdc-lookup-cap').selectOption({index:1});
    }
    await q('#kdc-lookup-year').selectOption('2024年製');
    if(!await q('#ag-memo').evaluate(el=>el.open))await press('#ag-memo > summary');
    if(route==='pair')await press('#ag-memo .ac-pair button:nth-of-type(2)');
    assert((await val('#ag-memo textarea')).includes('地域：'+full));
    if(route==='multi'){
     step='AC to multiple';
     await press('#ag-multi');await arrive('/aircon-multiple');
     assert.equal(await val('[data-town]'),name);
     assert((await val('.mq-send textarea')).includes('地域：'+name));
     row.multi=true;
    }
   }else{
    step='appliance year';
    await q('#v-year').selectOption('2024');
    assert.equal(await val(area),target);
   }
   await fit();
   if(via){await q(area).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await snap('selected');}
   if(route==='memo'){
    step='photo and LINE draft';
    await press(ac?'#kdc-lookup-estimate':'#v-next');await arrive('/estimate-prep');
    assert.equal(await val('#prep61-type'),kind);
    assert.equal(await val('#prep61-area'),full);assert.equal(await val('#prep61-year'),'2024年製');
    if(row.model)assert.equal(await val('#prep61-model'),'RAS-JT22RE4');
    assert((await val('#prep61-output')).includes('お住まいの地域：'+full));
    if(via){await q('#prep61-area').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await snap('received');}
    if(via)await q('#prep61-area').fill('QA658LOCAL');
    await q('#prep61-type').selectOption('washing');
    assert.equal(await val('#prep61-area'),via?'QA658LOCAL':'');
    assert(!(await val('#prep61-output')).includes('お住まいの地域：'+full));
   }else{
    step='email draft';
    const fridge=kind==='refrigerator';
    if(id==='moji'){
     assert.equal(await q('.ag-hours a[href*="contact"]').getAttribute('href'),'/contact?type=aircon#mail-form');
     row.topMail=true;
    }
    await press(id==='moji'?'.ag-hours a[href*="contact"]':ac?'#ac-mail-go':fridge?'.fixed-mail':'#v-mail');await arrive('/contact');
    const expected=ac&&(id==='yahatanishi'||route==='multi')?name:full;
    assert.equal(await val('#kdc-area'),expected);
    assert.equal(await val('#kdc-detail'),'');
    assert.equal(await q('#kdc-inquiry-form input[type=checkbox]:checked').count(),0);
    if(ac){
     if(route!=='multi')assert.equal(await val('#kdc-count'),route==='pair'?'2台':'1台');
     assert.match(await val('#kdc-condition'),/日立/);
    }else if(fridge){
     assert.equal(await val('#kdc-type'),'冷蔵庫');
     for(const f of ['year','condition','model'])assert.equal(await val('#kdc-'+f),'');
    }else assert.match(await val('#kdc-condition'),/ドラム式洗濯機/);
    if(via){await q('#kdc-area').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await snap('received');}
    if(via)await q('#kdc-area').fill('QA658LOCAL');
    await press(fridge?'#rc-review button':'.ac-mail-review button');
    assert.equal(await val('#kdc-area'),via?'QA658LOCAL':'');
    assert.equal(await val('#kdc-condition'),'');
   }
   await fit();
   assert(await p.evaluate(()=>!JSON.stringify([window.dataLayer,location.href,localStorage,sessionStorage]).includes('QA658LOCAL')));
   row.received=true;
  }catch(e){row.errors.push(step+' '+e.message.slice(0,300));await snap('failure').catch(()=>{});}
  row.pass=!row.errors.length&&!row.failedLocal.length;out.push(row);console.log('BROWSER_CASE '+JSON.stringify(row));await c.close();
 }
}

}finally{await b.close();fs.writeFileSync(dir+'/browser-'+engine+'.json',JSON.stringify({engine,total:out.length,pass:out.filter(x=>x.pass).length,rows:out},null,2));}
if(!out.length||out.some(x=>!x.pass))process.exitCode=1;

