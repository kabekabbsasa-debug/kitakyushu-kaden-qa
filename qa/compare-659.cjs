// Public preview only. Separate result visibility from the effect of screenshots.
const {webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const origin='https://e9a0013d.kitakyushu-kaden.pages.dev';
const report={origin,scope:'R659 payout calculation, 320x640 WebKit',runs:[],errors:[],frames:{}};
(async()=>{
 const b=await webkit.launch();
 try{
 for(const [motion,camera]of [['reduce',false],['no-preference',false],['reduce',true],['no-preference',true]]){
 const c=await b.newContext({viewport:{width:320,height:640},isMobile:true,hasTouch:true,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:motion,serviceWorkers:'block'});
 const row={engine:'webkit',width:320,motion,camera,errors:[],failed:[],positions:{},screens:{},pass:false};report.runs.push(row);
 await c.route('**/*',t=>{const q=t.request(),u=new URL(q.url());return u.origin!==origin||!['GET','HEAD'].includes(q.method())||u.pathname.startsWith('/cdn-cgi/')?t.abort():t.continue()});
 const p=await c.newPage();p.setDefaultTimeout(6000);p.setDefaultNavigationTimeout(25000);
 const q=s=>p.locator(s).first(),delay=t=>p.waitForTimeout(t);
 const read=async()=>q('#read659').evaluate(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,f=document.querySelector('.mobile-fixed').getBoundingClientRect();return {text:e.textContent,top:Math.round(r.top),bottom:Math.round(r.bottom),fixed:Math.floor(f.top),scroll:Math.round(scrollY),visible:r.top>55&&r.bottom<f.top&&e.contains(document.elementFromPoint(x,y))}});
 p.on('pageerror',e=>row.errors.push(e.message.slice(0,130)));
 try{
 const page=await p.goto(origin+'/about#payout-check');assert.equal(page.status(),200);assert.match(page.headers()['x-robots-tag']||'',/noindex/i);
 await delay(1300);
 if(camera)await p.screenshot();
 await q('#gross659').fill('１２，０００');await q('input[value="separate"]').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await delay(380);await q('input[value="separate"]').tap();await q('#fees659').fill('1,500');
 assert.equal(await q('#read659').innerText(),'受取額の計算結果　10,500円');
 await q('#fees659').blur();await delay(430);row.positions.afterInput=await read();
 await q('#read659').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await delay(400);
 row.positions.before=await read();
 if(camera){
  const buf=await p.screenshot(),key='check-'+motion;report.frames[key]=buf.toString('base64');row.screens[key]=[createHash('sha256').update(buf).digest('hex')];
 }
 await delay(1500);row.positions.after=await read();await delay(800);row.positions.end=await read();
 row.stable=['before','after','end'].every(k=>row.positions[k].visible);
 if(!row.stable){
  await q('#read659').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await delay(1000);
  row.positions.revisit=await read();
 }
 row.pass=row.stable&&!row.errors.length;
 }catch(e){row.errors.push(e.message.slice(0,180))}
 console.log('MATH '+JSON.stringify(row));await c.close();
 }
 }finally{await b.close()}
 report.pass=report.runs.length===4&&report.runs.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify(report));if(!report.pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,140));process.exitCode=1});
