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
const is630=r.request_id.startsWith('r630-');
const is629=is630||r.request_id.startsWith('r629-');
const integrated=is629||r.request_id.startsWith('r622-');
const changed=(integrated||r.request_id.startsWith('r611-'))?['/','/aircon','/yahatanishi-aircon','/refrigerator','/washing-machine','/drum-washing-machine','/television']:[];
const out=[];
try{
 for(const width of [320,390,430,1280]){
  const ctx=await b.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,locale:'ja-JP',serviceWorkers:'block'});
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
  const p=await ctx.newPage();
  for(const path of width===390?paths:['/','/television','/blu-ray-recorder','/models','/contact','/model/aircon/mitsubishi/msz-gv2223',...changed.slice(3,6),...(restored?['/aircon',direct,'/results','/yahatanishi-aircon']:[])]){
   const row={engine,width,path,errors:[]},errors=[],failed=[];
   const err=e=>errors.push(String(e.message).slice(0,160)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)failed.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',err);p.on('response',resp);
   try{
    const response=await p.goto(r.origin+path+(restored&&path.startsWith('/model/')?'?q=QA_INPUT_SENTINEL#QA_INPUT_SENTINEL':''),{waitUntil:'load',timeout:45000});
    assert.equal(response.status(),200);if(production)assert.doesNotMatch(response.headers()['x-robots-tag']||'',/noindex/i);else assert.match(response.headers()['x-robots-tag']||'',/noindex/i);
    assert(await p.title());assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
    if(restored){
    p.setDefaultTimeout(7500);
    if(changed.includes(path)){
      const hero=p.locator('main > section').first();
      await p.evaluate(()=>document.fonts.ready.then(()=>true));
      const photos={'/refrigerator':['case-yahatanishi-hitachi-r-v32tv-img_5752.webp','11,000円','/case-hitachi-r-v32tv-yahatanishi'],'/television':['case-moji-sharp-4t-c50ch1-img_5754.webp','5,000円','/case-sharp-4t-c50ch1-moji'],'/washing-machine':['aqua-front.webp','5,000円','/case-aqua-aqw-s7e4-yahatanishi']};
      if(photos[path]){
       const [file,price,to]=photos[path];
       const img=hero.locator('.subhero-image img');
       assert(await img.evaluate((el,f)=>el.naturalWidth>0&&el.currentSrc.endsWith('/'+f),file));
       const proof=hero.locator('a.kk-example');
       assert.equal(await proof.getAttribute('href'),to);assert((await proof.innerText()).includes(price));row.photo=true;
      }
      const faq=hero.locator('nav.kk-choices a');
      assert.equal(await faq.count(),path==='/'?4:2);
      const first=await hero.evaluate(el=>{
       const find=s=>el.querySelector(s),pos=e=>Math.round(e.getBoundingClientRect().bottom);
       return {tel:pos(find('a[href^="tel:"]')),line:pos(find('a[href^="https://lin.ee/"]')),nav:pos(find('nav.kk-choices')),body:document.body.scrollHeight,folds:document.querySelectorAll('.kk-extra').length}
      });row.first=first;
      if(width===390||width===320||width===1280)await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+(path.slice(1)||'home')+'.png'});
      for(const el of await hero.locator('nav.kk-choices a,a:not(.visit-open-line)[href^="tel:"],a:not(.visit-open-line)[href^="https://lin.ee/"]').all()){
       const box=await el.boundingBox();assert(box&&box.height>=44,'tap size '+await el.innerText());
       const href=await el.getAttribute('href');
       if(href.startsWith('#'))assert(await p.evaluate(id=>!!document.getElementById(id),href.slice(1)),href);
      }
      if(width===390)assert(Math.max(first.line,first.tel,first.nav)<776,JSON.stringify(first));
      for(const d of await p.locator('main details.kk-extra').all()){
       const sum=d.locator(':scope > summary');assert(await sum.isVisible());await sum.evaluate(el=>el.click());
       assert(await d.evaluate(el=>el.open&&document.documentElement.scrollWidth<=innerWidth+1),'fold overflow '+await sum.innerText());
       await sum.evaluate(el=>el.click());assert(!await d.evaluate(el=>el.open));
      }
      row.quick=true;
    }
    if(ac.includes(path)){
      const panel=p.locator('.ac-start'),editor=is629&&path==='/aircon'?p.locator('#kdc-aircon-price-lookup'):panel;
      assert.equal(await panel.count(),1);assert(await panel.isVisible());
      for(const prefix of ['tel:','https://lin.ee/']){
        const a=panel.locator('.ac-ways a[href^="'+prefix+'"]');assert(await a.isVisible());
        assert((await a.boundingBox()).height>=44);
      }
      if(width===390&&['/aircon','/yahatanishi-aircon'].includes(path)){
       await panel.scrollIntoViewIfNeeded();await p.screenshot({path:dir+'/'+engine+'-'+path.slice(1)+'.png'});
      }
      await editor.locator('details.ac-template > summary').click();
      const box=editor.locator('textarea');assert(await box.isVisible());
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__localCopy=text}}}));
      if(integrated&&path==='/yahatanishi-aircon'){
       await panel.locator('#visit-power').selectOption('planned');
       await panel.locator('#visit-district').selectOption({label:'永犬丸'});
       await panel.locator('.ac-pair button').nth(1).click();
       await panel.locator('.ac-positions select').nth(0).selectOption({index:1});
       await panel.locator('.ac-positions select').nth(1).selectOption({index:3});
       for(const term of ['永犬丸周辺','停止予定あり','停止予定日','1台目　室外機：地面置き','2台目　室外機：高所・屋根・壁面'])assert((await box.inputValue()).includes(term),term);
       const line=panel.locator('.visit-open-line');assert(await line.isVisible()&&(await line.boundingBox()).height>=44);
       assert(await p.evaluate(()=>!JSON.stringify(window.dataLayer||[]).includes('永犬丸')));
       row.visit=true;
      }
      await editor.locator('.ac-copy').click();
      await p.waitForFunction(()=>window.__localCopy?.length>10,undefined,{timeout:3000});
      assert.equal(await p.evaluate(()=>window.__localCopy),await box.inputValue());
      assert(await p.evaluate(()=>!JSON.stringify(window.dataLayer||[]).includes(window.__localCopy)));
      await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')}});
      await editor.locator('.ac-copy').click();
      assert(await box.evaluate(b=>b.selectionStart===0&&b.selectionEnd===b.value.length));
      await editor.locator('details.ac-template > summary').click();row.consult=true;
    }
    if(integrated&&path==='/aircon-multiple'){
      const q=p.locator('#multi-estimate'),totals=q.locator('.mq-totals');
      const choose=async(i,values)=>{for(const [j,index] of values.entries())await q.locator('fieldset').nth(i).locator('select').nth(j).selectOption({index})};
      await choose(0,[6,2,1,1,1]);await choose(1,[3,3,5,1,2]);
      assert.match(await totals.innerText(),/35,000〜37,000円/);assert.match(await totals.innerText(),/概算合計/);
      await choose(1,[3,3,5,1,4]);assert.match(await totals.innerText(),/取り外し対象外 1台/);
      assert.doesNotMatch(await totals.innerText(),/概算合計|35,000/);
      await q.locator('[data-add]').click();await choose(2,[10,3,1,1,2]);
      assert.match(await totals.innerText(),/17,000〜22,000円/);assert.match(await totals.innerText(),/小計/);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));row.multi=true;
    }
    if(integrated&&path==='/contact')assert.match(await p.locator('body').innerText(),/9:00〜19:30/);
    if(is629 && ['/refrigerator','/drum-washing-machine'].includes(path)){
      const fridge=path==='/refrigerator',code=fridge?'R-V32TV':'ES-7S1';
      const box=p.locator('#visit-check');
      await p.locator('.kk-choices [href="#visit-check"]').click();
      await box.locator('#v-code').fill(code);
      await box.locator('#v-found button').first().click({timeout:15000});
      await box.locator('#v-year').selectOption('2024');
      await box.locator('#v-area').selectOption({index:1});
      for(const [i,index] of [1,1,0,fridge?1:4].entries())await box.locator('select[data-to]').nth(i).selectOption({index});
      assert.match(await box.locator('#v-result').innerText(),/円/);
      await box.locator('select[data-to]').last().selectOption({index:fridge?5:1});
      assert.doesNotMatch(await box.locator('#v-result').innerText(),/円/);
      assert.match(await box.locator('#v-result').innerText(),fridge?/原則対応できません/:/室内階段/);
      await box.locator('#v-next').click();
      await p.waitForURL('**/estimate-prep?*#line-memo');
      assert.deepEqual([...new URL(p.url()).searchParams.keys()].sort(),['brand','model','type']);
      await p.locator('.v-received').waitFor();
      const memo=await p.locator('#prep61-output').inputValue();
      for(const expected of [code,'北九州市八幡西区','2024年製',fridge?'メゾネット':'室内階段'])assert(memo.includes(expected),expected);
      await p.evaluate(()=>document.fonts.ready.then(()=>true));
      const size=await p.evaluate(()=>({w:innerWidth,doc:document.documentElement.scrollWidth,items:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(el=>[el.id||el.className||el.tagName,Math.round(el.getBoundingClientRect().right)])}));
      if(size.doc>size.w+1){
        const trace=await p.evaluate(()=>{
          const w=()=>document.documentElement.scrollWidth, narrow=[];
          const probes=['.mobile-menu','header','main','.subhero','.prep61','#photo-guide','#carry-check','#line-memo','#prep61-output','#r86-appliance-condition','select','input','textarea','footer','.v-short','#r27-received','#prep61-photos','.prep61-grid','.r86-appliance-fields','.prep61-related','.prep61-field','.prep61-actions'];
          for(const e of document.querySelectorAll('body *')){
            if(e.clientWidth>0&&e.scrollWidth>e.clientWidth+1)narrow.push([e.id||e.className||e.tagName,e.clientWidth,e.scrollWidth,getComputedStyle(e).overflowX]);
          }
          const tests={};
          const test=(key,css)=>{let x=document.createElement('style');x.textContent=css;document.head.append(x);tests[key]=w();x.remove()};
          for(const q of probes)test(q,q+'{display:none!important}');
          const mobile='.v-mode .mobile-menu nav{right:0!important}';
          const rules=[
            '*{overflow-wrap:anywhere!important;word-break:break-all!important;white-space:normal!important}',
            'select{-webkit-appearance:none!important;appearance:none!important;text-overflow:ellipsis}',
            '.prep61 *{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}',
            '.prep61 .prep61-card{padding:6px!important}',
            'main input,main textarea,main select{font-size:16px!important}',
            '.r86-appliance-fields select{width:0!important;min-width:100%!important}',
            'main :is(details,summary){display:block!important}',
            '.prep61 select{white-space:normal!important;overflow-wrap:anywhere!important}',
            '.prep61 :is(p,li,label,a,button,span,strong,h2,h3,summary){white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-all!important}',
            'main :is(input,textarea){inline-size:0!important;min-inline-size:100%!important}',
            'main .prep61-grid{display:block!important}',
            'main *{max-width:100%!important;min-width:0!important;box-sizing:border-box!important}'
          ];
          rules.forEach((r,i)=>test('rule'+i,mobile+r));
          test('together',mobile+rules.join(''));
          return {narrow:narrow.slice(0,30),tests,final:w()};
        });
        console.log('NARROW_LAYOUT_TRACE '+JSON.stringify({path,trace}));
      }
      assert(size.doc<=size.w+1,JSON.stringify(size));
      row.worksheetWidth=size.doc;
      await p.locator('#prep61-model').fill('OTHER');
      for(const id of ['area','year'])assert.equal(await p.locator('#prep61-'+id).inputValue(),'');
      row.transfer=true;
    }
    if(path===filterPath){assert.match(await p.locator('#case-result-count').textContent(),/^43件/);row.filtered=true;}
    const examples=[
     ['RAS-WM40K2E8(W)','12,000円','case-hitachi-ras-wm40k2e8-yahatanishi'],
     ['RAS-E221E1D(W)','500円','case-toshiba-ras-e221e1d-yahatanishi'],
     ['AQW-S7E4(W)','5,000円','case-aqua-aqw-s7e4-yahatanishi']];
    if(path.startsWith('/model/')){
     await p.waitForFunction(()=>window.__kdcGa4Ready===true,undefined,{timeout:5000});
     const measurement=await p.evaluate(()=>{
      const queue=()=>Array.from(window.dataLayer,x=>Array.from(x));
      const config=queue().filter(x=>x[0]==='config');
      const before=queue().length;
      document.addEventListener('click',e=>{if(e.target.closest('a[href]'))e.preventDefault()},{capture:true});
      for(const prefix of ['tel:','https://lin.ee/','/contact','/estimate-prep']){
       const a=document.querySelector('a[href^="'+prefix+'"]');
       if(a)a.click();
      }
      const events=queue().slice(before).filter(x=>x[0]==='event');
      return {single:config.length===1&&config[0][1]===window.KITAKYUSHU_GA4_MEASUREMENT_ID&&config[0][2].page_location===location.origin+location.pathname,
       tags:document.querySelectorAll('script[src^="https://www.googletagmanager.com/gtag/js?id="]').length,
       types:events.map(e=>e[2].contact_method||e[1]),
       valid:events.every(([cmd,name,payload])=>payload.page_group==='model_detail'&&payload.page_path===location.pathname&&Object.keys(payload).every(k=>['page_group','page_path','contact_method','cta_position'].includes(k))),
       form:!!document.querySelector('a[href^="/contact"]'),prep:!!document.querySelector('a[href^="/estimate-prep"]'),
       clean:!JSON.stringify(queue()).includes('QA_INPUT_SENTINEL')};
     });
     assert(measurement.single&&measurement.tags===1&&measurement.valid&&measurement.clean,JSON.stringify(measurement));
     assert.deepEqual(measurement.types,['phone','line',...(measurement.form?['contact_form_open']:[]),...(measurement.prep?['assessment_prep_click']:[])]);
     row.ga4=measurement.types;
     const block=p.locator('.local-trade,.trade-more');
     assert.equal(await block.count(),1);assert(await block.isVisible());
     const kind=await block.getAttribute('data-relation')||'list';
     const first=p.locator('.trade-row,.trade-more').first();
     if(path===direct){
       assert.equal(kind,'exact');assert.match(await block.innerText(),/4,000円/);
       assert.equal(await first.getAttribute('href'),'/results#km-toshiba-h221m');
     }
     if(path.endsWith('/ras-jt22ne3')){
       assert.equal(kind,'comparable');const s=await block.innerText();
       for(const x of ['2.2kW','12,000円','7,000円','型番未確認','この型番での成約は確認できていません'])assert(s.includes(x));
     }
     if(path.endsWith('/aqw-p7a')){assert.equal(kind,'comparable');assert.match(await block.innerText(),/5,000円/);}
     if(path.endsWith('/aqw-s7r')){assert.equal(kind,'base');assert.match(await block.innerText(),/4,000円/);}
     if(path.endsWith('/msz-gv2223')){assert.equal(kind,'list');assert.equal(await first.getAttribute('href'),filterPath);}
     if(width===390&&[direct,'/model/aircon/hitachi/ras-jt22ne3'].includes(path)){
       await block.scrollIntoViewIfNeeded();await p.screenshot({path:dir+'/'+engine+'-'+path.split('/').pop()+'.png'});
     }
     const event=await first.evaluate(a=>{const n=window.dataLayer.length;a.click();return Array.from(window.dataLayer).slice(n).find(e=>e[1]==='model_case_click')?.[2]});
     assert.equal(event?.case_relation,kind);assert.equal(event.page_path,path);
     row.relation=kind;
    }
    if(path==='/results'){
     assert.equal(await p.locator('a.trade-return[href^="/model/"]').count(),20);
     const cards=p.locator('article.case-card');
     assert.equal(await cards.count(),90);
     const count=p.locator('#case-result-count');
     assert.match(await count.textContent(),/^全90件/);
     const checkCount=async n=>assert((await count.textContent()).startsWith(n+'件'),await count.textContent());
     await p.selectOption('#case-area-filter','八幡西区');await checkCount(33);
     await p.selectOption('#case-type-filter',{label:'エアコン'});await checkCount(17);
     await p.selectOption('#case-type-filter',{label:'洗濯機'});await checkCount(5);
     await p.locator('#case-filter-clear').click();
     await p.selectOption('#case-photo-filter','with');await checkCount(23);
     await p.selectOption('#case-photo-filter','without');await checkCount(67);
     await p.locator('#case-filter-clear').click();
     for(const [q,amount,id] of examples){
      await p.fill('#case-word-filter',q.replaceAll('-','').toLowerCase());await checkCount(1);
      const card=p.locator('#'+id);assert(await card.isVisible(),id);
      assert.equal(await card.locator('.case-price strong').textContent(),amount);
      assert.equal(await card.locator('a.case-link').getAttribute('href'),'/'+id);
      await card.locator('button.case-compare-toggle').click();
     }
     const table=p.locator('#case-compare-table-scroll table');
     assert.equal(await table.locator('thead th').count(),4);
     for(const [q,amt] of examples){assert((await table.innerText()).includes(q));assert((await table.textContent()).includes(amt));}
     await p.locator('#case-compare-clear').click();
     await p.locator('#case-filter-clear').click();assert.match(await count.textContent(),/^全90件/);
     row.compare=true;
    }
    if(path==='/yahatanishi-aircon'){
     const count=p.locator('#kdc-y-r1-result-count');
     for(const [q,price] of examples.slice(0,2)){
      await p.fill('#kdc-y-r1-word',q);
      assert.match(await count.textContent(),/^17件中 1件/);
      assert((await p.locator('#kdc-y-r1-table tbody tr:not([hidden])').textContent()).includes(price));
     }
     await p.locator('#kdc-y-r1-reset').click();assert.match(await count.textContent(),/^17件中 17件/);
    }
    if(path==='/models'&&width===390){
     for(const [q,amount,id] of examples){
      await p.fill('#model-query',q);
      const a=p.locator('#kdc-actual-model-records a[href="/'+id+'"]');
      await a.waitFor({timeout:4000});assert((await p.locator('#kdc-actual-model-records').innerText()).includes(amount));
     }
     for(const [q,id] of [['RAS-H221M','km-toshiba-h221m'],['40V35N','yahatanishi-regza40']]){
       await p.fill('#model-query',q);
       await p.locator('#kdc-actual-model-records a[href="/results#'+id+'"]').first().waitFor({timeout:4000});
       await p.locator('#kdc-actual-model-records a[href^="/model/"]').first().waitFor({timeout:4000});
     }
     await p.fill('#model-query','');
    }
    }
    if(path==='/'&&width<600){const m=p.locator('details.ref-mobile-menu').first();await m.locator('summary').click();assert(await m.evaluate(e=>e.open));await m.locator('summary').click();assert(!(await m.evaluate(e=>e.open)));}
    if(['/television','/blu-ray-recorder'].includes(path)){
     const prices=p.locator('.kdc-public-price .kdc-price-year');assert.equal(await prices.count(),6);
     for(let i=0;i<6;i++){const d=prices.nth(i),s=d.locator('summary');if(!(await d.evaluate(e=>e.open)))await s.click();assert(await d.evaluate(e=>e.open));assert.equal(await d.locator('tbody tr').count(),path==='/television'?9:5);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await s.click();assert(!(await d.evaluate(e=>e.open)));}
    }
    if(path==='/models'){
     const input=p.locator('#model-query');for(const [q,expected] of [['MSZ-GV2223','/model/aircon/mitsubishi/msz-gv2223'],['4T-C50CH1','/model/television/sharp/4t-c50ch1'],['2B-C10GW1','/model/blu-ray-recorder/sharp/2b-c10gw1'],['NR-E41EX1','/model/refrigerator/panasonic/nr-e41ex1'],['ES-GE5K','/model/washing-machine/sharp/es-ge5k'],...(restored&&width===390?[["CSH-B22CR","/model/aircon/corona/csh-b22cr"],["SRK2223R","/model/aircon/mitsubishi-heavy/srk2223r"],["JAA-CS224A","/model/aircon/haier/jaa-cs224a"],["HA-S40G2-W","/model/aircon/hisense/ha-s40g2-w"],["75U98S","/model/television/hisense/75u98s"],["MRO-S7CA","/model/microwave/hitachi/mro-s7ca"],["DMR-4X410","/model/blu-ray-recorder/panasonic/dmr-4x410"],["HWF-B90SS-W","/model/drum-washing-machine/hisense/hwf-b90ss-w"]]:[])]){
      await input.fill(q);await p.locator('.model-result-primary[href="'+expected+'"]').first().waitFor({timeout:45000});
     }
     await input.fill('ZZZ-NONEXISTENT-TEST');await p.waitForFunction(()=>document.querySelector('#model-status').textContent.includes('一致する掲載型番はありません'));
     await input.fill('');await p.waitForFunction(()=>!document.querySelector('.model-result-item'));
    }
    if(path==='/contact'){
     const f=p.locator('#kdc-inquiry-form');assert.equal(await f.count(),1);assert(!(await f.evaluate(e=>e.checkValidity())));assert.equal(await p.locator('#mail-form').count(),1);
    }
    if(path.startsWith('/model/')){
     assert.equal(await p.locator('meta[name="robots"]').getAttribute('content'),'index,follow');
     const x=p.locator('[data-kdc-check]');assert(await x.locator('button[type=submit]').isEnabled());
     if(restored&&width===390&&/mro-s7ca|75u98s|dmr-4x410|csh-b22cr/.test(path)){
       await x.locator('button[type=submit]').click();assert((await x.locator('textarea').inputValue()).includes(path.split('/').pop().toUpperCase()));await x.getByRole('button',{name:'1件目を削除'}).click();assert.equal(await x.locator('textarea').inputValue(),'');
     }
     if(path.endsWith('/msz-gv2223')){
      for(const [k,v] of Object.entries({year:'2026',state:'good',parts:'yes',access:'normal',region:'yahatanishi'}))await x.locator('select[name="'+k+'"]').selectOption(v);
      assert((await x.locator('[data-result]').innerText()).includes('14,000円'));
      await x.locator('select[name=access]').selectOption('high');assert((await x.locator('[data-result]').innerText()).includes('高所の取り外しは対応不可'));
      await x.locator('button[type=submit]').click();assert((await x.locator('textarea').inputValue()).includes('MSZ-GV2223'));await x.getByRole('button',{name:'1件目を削除'}).click();assert.equal(await x.locator('textarea').inputValue(),'');
     }
    }
    if(width===390&&['/','/models','/television','/blu-ray-recorder','/contact'].includes(path))await p.screenshot({path:dir+'/'+engine+'-'+(path.slice(1)||'home')+'.png'});
   }catch(e){row.errors.push(String(e.message).slice(0,400))}
   p.off('pageerror',err);p.off('response',resp);
   row.errors.push(...errors);row.failedLocal=failed;row.pass=!row.errors.length&&!failed.length;out.push(row);
   console.log('BROWSER_CASE '+JSON.stringify(row));
  }
  await ctx.close();
 }
}finally{await b.close();fs.writeFileSync(dir+'/browser-'+engine+'.json',JSON.stringify({engine,total:out.length,pass:out.filter(x=>x.pass).length,rows:out},null,2));}
if(!out.length||out.some(x=>!x.pass))process.exitCode=1;

