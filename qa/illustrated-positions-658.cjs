// Public preview only. Check actual tap, in-viewport hit targets and off-screen transition after a named section.
const {webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const origin='https://fc388b00.kitakyushu-kaden.pages.dev';
const report={origin,scope:'preview: service area, real cases, visit steps',runs:[],errors:[],frames:{}};
async function run(b,width,motion,route){
 const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:motion,serviceWorkers:'block'});
 await c.route('**/*',t=>{
  const q=t.request(),u=new URL(q.url());
  return u.origin!==origin||!['GET','HEAD'].includes(q.method())||u.pathname.startsWith('/cdn-cgi/')?t.abort():t.continue();
 });
 const p=await c.newPage();p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(25000);
 const q=s=>p.locator(s).first(),row={width,motion,route,result:[],pass:false};
 p.on('pageerror',ex=>report.errors.push(ex.message.slice(0,115)));
 report.runs.push(row);
 const watch=async (selector,tag,center=false)=>{
  if(center)await q(selector).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await p.waitForFunction(sel=>{
   const n=document.querySelector(sel);
   const items=n.matches('img')?[n]:[...n.querySelectorAll('img')];
   return items.length>0&&items.every(i=>i.complete&&i.naturalWidth>0);
  },selector);
  await p.waitForTimeout(1250);
  const probe=()=>q(selector).evaluate(el=>{
   const box=(el.querySelector('dl.towns658')||el).getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
   const node=document.elementFromPoint(x,y);
   return {top:Math.round(box.top),center:Math.round(y),scroll:Math.round(scrollY),hit:el.contains(node),visible:Math.round(visualViewport.pageTop),node:node?.tagName};
  });
  const before=await probe();await p.waitForTimeout(350);
  const stationary=await probe();
  const control=motion==='reduce'&&tag==='cases';
  if(control)await p.waitForTimeout(2300);
  const pic=control?null:await p.screenshot(),s=await probe();
  if(control){
   assert(s.scroll===before.scroll&&s.hit&&s.center>66&&s.center<774,'without taking a screenshot');
  }
  const digest=pic?createHash('sha256').update(pic).digest('hex'):null;
  const record={tag,before,stationary,after:s,digest,control};row.result.push(record);
  if(pic&&width===390&&(motion==='no-preference'||route==='direct'))report.frames[route+'-'+tag]=pic.toString('base64');
  assert(s.hit&&before.hit&&stationary.hit&&s.center>66&&s.center<774&&Math.abs(before.scroll-s.scroll)<=1&&Math.abs(s.scroll-s.visible)<=1);
 };
 try{
  const response=await p.goto(origin+(route==='direct'?'/#how-it-works':'/'));
  assert.equal(response.status(),200);assert.match(response.headers()['x-robots-tag']||'',/noindex/i);
  if(route==='tap'){
   await q('.reach658').tap();await p.waitForURL(origin+'/#service-nearby');
   await watch('#service-nearby','towns');
   await watch('main .mosaic654','cases',true);
   const jump=q('main a[href="#how-it-works"]');
   if(await jump.isVisible()){
    await jump.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await p.waitForTimeout(500);await jump.tap();await p.waitForURL(origin+'/#how-it-works');row.jump=true;
   }
  }
  await watch('main #how-it-works img.flow658','steps',route==='tap'&&!row.jump);
  assert.equal(row.result.length,new Set(row.result.map(t=>t.digest)).size);
  if(route==='tap'){
   assert(row.jump);
   await q('main .mosaic654').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await p.waitForTimeout(1400);
   await q('main .mosaic654').tap();
   await p.waitForURL(origin+'/results?region=yahatanishi#case15-filter-top');
   row.casesPressed=true;
  }
  row.pass=true;
 }catch(err){report.errors.push([width,route,motion,err.message.slice(0,205)])}finally{await c.close()}
}
(async()=>{
 const b=await webkit.launch();
 try{
  for(const width of [390,320,430])for(const motion of ['reduce','no-preference'])await run(b,width,motion,'tap');
  await run(b,390,'no-preference','direct');
 }finally{await b.close()}
 report.pass=report.runs.length===7&&report.runs.every(t=>t.pass)&&!report.errors.length;
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify(report));
 console.log('ILLUSTRATED_POSITIONS '+JSON.stringify({...report,frames:Object.keys(report.frames)}));
 if(!report.pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});
