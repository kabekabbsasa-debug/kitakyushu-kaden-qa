// Read-only production follow-up. No personal data, analytics, external requests or submissions.
const {chromium,webkit}=require('playwright');
const fs=require('node:fs');
const origin='https://kitakyushu-kaden.jp';
const report={scope:'webkit-contact-and-photo-diagnostic',mail:[],menu:[],images:[],errors:[]};
async function context(b,width,motion) {
 const mobile=width<700;
 const ctx=await b.newContext({viewport:{width,height:width===320?700:860},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:motion});
 await ctx.route('**/*',r=>{
  const req=r.request(),u=new URL(req.url());
  if(u.origin!==origin||!['GET','HEAD'].includes(req.method())||u.pathname.startsWith('/cdn-cgi/'))return r.abort();
  return r.continue();
 });
 const page=await ctx.newPage();
 page.setDefaultTimeout(8000);
 page.setDefaultNavigationTimeout(25000);
 return {ctx,page};
}
async function visit(p,path){
 const r=await p.goto(origin+path,{waitUntil:'domcontentloaded'});
 if(r.status()!==200||p.url()!==origin+path)throw Error('page did not load');
}
async function check(engine,what,fn) {
 try{await fn()}catch(e){report.errors.push({engine,what,message:e.message.slice(0,130)})}
}
async function position(p) {
 return p.locator('#kdc-detail').evaluate(el=>{
  const r=el.getBoundingClientRect(),v=visualViewport;
  return {focus:el===document.activeElement,top:Math.round(r.top),inView:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el,y:Math.round(scrollY),vy:Math.round(v.pageTop),height:Math.round(v.height),root:getComputedStyle(document.documentElement).scrollBehavior};
 });
}
async function field(browser,width,motion,delay){
 const {ctx,page:p}=await context(browser,width,motion);
 try{
  await visit(p,'/contact?type=aircon&memo=paste#mail-form');
  const btn=p.locator('#pasteNote656 button');
  await btn.waitFor();await p.waitForTimeout(delay);
  const row={width,motion,delay,before:await position(p)};
  if(width<700)await btn.tap();else await btn.click();
  await p.waitForTimeout(500);row.halfSecond=await position(p);
  await p.waitForTimeout(3000);row.final=await position(p);
  row.pass=row.final.focus&&row.final.inView;
  if(!row.pass){
   // Record whether ordinary scrolling still works, separately from the button result.
   await p.evaluate(()=>window.scrollBy({top:240,behavior:'instant'}));await p.waitForTimeout(450);row.manual=await position(p);
   await p.evaluate(()=>{const r=document.querySelector('#kdc-detail').getBoundingClientRect();window.scrollTo({top:scrollY+r.top+r.height/2-innerHeight/2,behavior:'instant'})});
   await p.waitForTimeout(450);row.absolute=await position(p);
  }
  report.mail.push(row);console.log('WEBKIT_FIELD',JSON.stringify(row));
 }finally{await ctx.close()}
}
async function images(browser,motion) {
 const {ctx,page:p}=await context(browser,390,motion);
 try{
  await visit(p,'/microwave');await p.waitForLoadState('load');
  const img=p.locator('#category-cases-microwave img');const count=await img.count();
  for(let i=0;i<count;i++){
   const item=img.nth(i);
   const row={motion,i,visible:await item.isVisible()};
   await item.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
   await p.waitForTimeout(600);
   row.rendered=await item.evaluate(el=>({ok:el.complete&&el.naturalWidth>0,top:Math.round(el.getBoundingClientRect().top)}));
   row.decode=await item.evaluate(async el=>{
    const t=Date.now();
    const status=await Promise.race([el.decode().then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),5500))]);
    return {ok:status&&el.complete&&el.naturalWidth>0,width:el.naturalWidth,elapsed:Date.now()-t,top:Math.round(el.getBoundingClientRect().top)};
   });
   row.pass=row.decode.ok;
   report.images.push(row);console.log('WEBKIT_PHOTO',JSON.stringify(row));
  }
 }finally{await ctx.close()}
}
(async()=>{
 const browser=await webkit.launch();
 try{
  for(const m of ['no-preference','reduce']){
   await check('webkit','microwave '+m,()=>images(browser,m));
   for(const [w,d] of [[320,200],[320,1600],[1280,1600]])await check('webkit','contact '+w+' '+m+' '+d,()=>field(browser,w,m,d));
  }
 }finally{await browser.close()}
 report.pass=report.mail.length===6&&report.images.length===4&&[...report.mail,...report.images].every(x=>x.pass)&&!report.errors.length;
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify(report,null,2));
 console.log('WEBKIT_DIAGNOSIS',JSON.stringify({pass:report.pass,errors:report.errors}));if(!report.pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});
