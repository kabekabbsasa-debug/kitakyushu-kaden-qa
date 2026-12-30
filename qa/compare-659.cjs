// Exercise entry, expansion, returning and choosing a different transaction using normal motion.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const origin='https://616a1026.kitakyushu-kaden.pages.dev';
const report={origin,scope:'R659 continuous mobile visits at normal motion without submissions',runs:[],errors:[],frames:{}};
(async()=>{
 for (const [engine,driver]of [['webkit',webkit],['chromium',chromium]]){
 const b=await driver.launch();
 try{
 for(const [width,height] of [[320,640],[390,844],[430,932]]){
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:'no-preference',serviceWorkers:'block'});
  const row={engine,width,height,errors:[],failed:[],positions:{},screens:{}};report.runs.push(row);
  await c.route('**/*',t=>{const q=t.request(),u=new URL(q.url());return u.origin!==origin||!['GET','HEAD'].includes(q.method())||u.pathname.startsWith('/cdn-cgi/')?t.abort():t.continue()});
  const p=await c.newPage();p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(28000);
  p.on('pageerror',e=>row.errors.push(e.message.slice(0,100)));
  p.on('response',x=>{if(new URL(x.url()).origin===origin&&x.status()>=400)row.failed.push(x.status())});
  const el=s=>p.locator(s).first(),wait=async(ms=1150)=>{await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(ms);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))};
  const inView=async (label,selector,needed=34)=>{
   let loc=el(selector);await loc.waitFor({state:'visible'});const box=await loc.boundingBox();
   const y=Math.round(box.y);row.positions[label]=[y,Math.round(box.height)];assert(y>=48&&y+needed<=height-70,label+' '+JSON.stringify(box));
  };
  const snap=async(label,selector)=>{
   if(engine!=='webkit'||width!==390)return;
   const y=(await el(selector).boundingBox()).y;const buf=await p.screenshot();
   const key='journey-'+label;report.frames[key]=buf.toString('base64');
   row.screens[key]=[createHash('sha256').update(buf).digest('hex'),Math.round(y),Math.round((await el(selector).boundingBox()).y)];
  };
  const tap=async(selector,path)=>{
   const link=el(selector);await link.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);await link.tap();await p.waitForURL(origin+path);await wait();
  };
  let step='start';
  try {
   const response=await p.goto(origin+'/');assert.equal(response.status(),200);assert.match(response.headers()['x-robots-tag']||'',/noindex/i);await wait();
   step='15k';await tap('.record651','/results#yahatanishi-hitachi-ac');
   const hit='#yahatanishi-hitachi-ac';await inView('hitachi',hit,110);const copy=(await el(hit).innerText()).replace(/\s+/g,'');
   for(const term of ['15,000円','3.6kW','日立','八幡西区','写真未掲載','取り外し込み','2023年製'])assert(copy.includes(term),term);
   await snap('hitachi',hit);
   step='back';await p.goBack();await p.waitForURL(origin+'/');await wait();row.backHome=true;
   step='jump';await tap('a.r12-jump[href="#actual-results"]','/#actual-results');
   await inView('records','#paid659');assert(row.positions.records[0]<208);await snap('records','#paid659');
   step='fridge';await tap('.journal659 a[href*="r-v32tv"]','/case-hitachi-r-v32tv-yahatanishi');
   assert.equal(await el('.txn-price strong').innerText(),'11,000円');await inView('fridge','.txn-price strong');
   step='another record';await p.goBack();await p.waitForURL(origin+'/#actual-results');await wait();
   row.returnY=Math.round((await el('.journal659 a[href*="r-v32tv"]').boundingBox()).y);
   await tap('.journal659 a[href*="f22dtes"]','/case-daikin-f22dtes-broken-yahatanishi');
   assert.equal(await el('.txn-price strong').innerText(),'500円');
   step='payout';await tap('.txn-store a','/about#payout-check');await inView('payout','#payout-title');
   step='docs';await tap('#payout-check a[href="/faq#r07-faq-3"]','/faq#r07-faq-3');
   assert(await el('#r07-faq-3').evaluate(e=>e.open));await inView('docs','#r07-faq-3 summary');await snap('docs','#r07-faq-3 summary');
   step='back to about';await p.goBack();await p.waitForURL(origin+'/about#payout-check');await wait();row.backPayout=true;
   row.pass=!row.errors.length&&!row.failed.length;
  }catch(e){row.pass=false;row.errors.push(step+' '+e.message.slice(0,205));await snap('issue','body').catch(()=>{})}
  await c.close();console.log('VISIT '+JSON.stringify(row));
 }
 }finally{await b.close()}
 }
 report.pass=report.runs.length===6&&report.runs.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify(report));if(!report.pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,140));process.exitCode=1});
