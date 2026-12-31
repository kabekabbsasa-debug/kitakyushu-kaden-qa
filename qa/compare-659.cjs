// Public read-only production checks. Keep screenshots out of mobile input checks.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const origin='https://kitakyushu-kaden.jp';
const report={origin,scope:'R659 production payout WebKit without screenshots, Chromium photo after decode',runs:[],errors:[],frames:{}};
(async()=>{
 const b=await webkit.launch();
 try{
 for(const [width,height]of [[320,640],[360,740]])for(const motion of ['reduce','no-preference']){
 const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:motion,serviceWorkers:'block'});
 const row={engine:'webkit',width,height,motion,camera:false,errors:[],failed:[],positions:{},screens:{},pass:false};report.runs.push(row);
 await c.route('**/*',t=>{const q=t.request(),u=new URL(q.url());return u.origin!==origin||!['GET','HEAD'].includes(q.method())||/^\/(api|cdn-cgi)\//.test(u.pathname)?t.abort():t.continue()});
 const p=await c.newPage();p.setDefaultTimeout(6000);p.setDefaultNavigationTimeout(25000);
 const q=s=>p.locator(s).first(),delay=t=>p.waitForTimeout(t);
 const read=async()=>q('#read659').evaluate(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,f=document.querySelector('.mobile-fixed').getBoundingClientRect();return {text:e.textContent,top:Math.round(r.top),bottom:Math.round(r.bottom),fixed:Math.floor(f.top),scroll:Math.round(scrollY),visible:r.top>55&&r.bottom<f.top&&e.contains(document.elementFromPoint(x,y))}});
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,130)));
 try{
 const page=await p.goto(origin+'/about#payout-check');assert.equal(page.status(),200);assert.doesNotMatch(page.headers()['x-robots-tag']||'',/noindex/i);
 await delay(1300);
 
 await q('#gross659').fill('１２，０００');await q('input[value="separate"]').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await delay(380);await q('input[value="separate"]').tap();await q('#fees659').fill('1,500');
 assert.equal(await q('#read659').innerText(),'受取額の計算結果　10,500円');
 await delay(550);row.positions.focused=await read();await delay(850);row.positions.typingEnd=await read();
 await q('#fees659').blur();await delay(430);row.positions.afterInput=await read();
 await q('#read659').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await delay(400);
 row.positions.before=await read();
 await delay(1500);row.positions.after=await read();await delay(800);row.positions.end=await read();
 row.stable=['before','after','end'].every(k=>row.positions[k].visible);
 if(!row.stable){
  await q('#read659').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await delay(1000);
  row.positions.revisit=await read();
 }
 row.pass=row.stable&&!row.errors.length&&row.positions.afterInput.visible&&row.positions.typingEnd.visible;
 }catch(e){row.errors.push(e.message.slice(0,180))}
 console.log('MATH '+JSON.stringify(row));await c.close();
 }
 }finally{await b.close()}
 const chrome=await chromium.launch();
 try{
  const c=await chrome.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ja-JP',serviceWorkers:'block'});
  await c.route('**/*',t=>{const q=t.request(),u=new URL(q.url());return u.origin!==origin||!['GET','HEAD'].includes(q.method())||/^\/(api|cdn-cgi)\//.test(u.pathname)?t.abort():t.continue()});
  const p=await c.newPage();
  const resp=await p.goto(origin+'/case-hitachi-r-v32tv-yahatanishi',{waitUntil:'domcontentloaded',timeout:25000});assert.equal(resp.status(),200);
  const im=p.locator('img[src$="5752.webp"]').first();
  await im.waitFor({state:'visible',timeout:6500});
  report.photo=await im.evaluate(async el=>{await el.decode();const r=el.getBoundingClientRect();return {width:el.naturalWidth,height:el.naturalHeight,top:r.top,bottom:r.bottom,visible:r.top>=60&&r.bottom<innerHeight-64&&r.width>40&&r.height>40}});
  const buf=await p.screenshot();report.frames.photo=buf.toString('base64');report.photo.sha=createHash('sha256').update(buf).digest('hex');
  console.log('PHOTO '+JSON.stringify(report.photo));await c.close();
 }finally{await chrome.close()}
 report.pass=report.photo.visible&&report.photo.width===1152&&report.photo.height===1536&&report.runs.length===4&&report.runs.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify(report));if(!report.pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,140));process.exitCode=1});
