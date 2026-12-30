// Read-only production follow-up. No personal data, analytics, external requests or submissions.
const {chromium,webkit}=require('playwright');
const fs=require('node:fs');
const origin='https://kitakyushu-kaden.jp';
const report={scope:'navigation-and-contact-visibility',mail:[],menu:[],images:[],errors:[]};
async function context(b,width) {
 const mobile=width<700;
 const ctx=await b.newContext({viewport:{width,height:width===320?700:860},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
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
async function follow(engine,b) {
 for(const width of [390,1280,320]){
  const {ctx,page:p}=await context(b,width);
  try{
   for(const pause of [200,1600]){
    await check(engine,'contact '+width+' '+pause,async()=>{
     await visit(p,'/contact?type=aircon&memo=paste#mail-form');
     const btn=p.locator('#pasteNote656 button');
     await btn.waitFor();await p.waitForTimeout(pause);
     if(width<700)await btn.tap();else await btn.click();
     const row={engine,width,pause,samples:[]};
     const start=Date.now();
     for(const ms of [150,800,2200,3500]){
      await p.waitForTimeout(Math.max(0,start+ms-Date.now()));
      const s=await p.locator('#kdc-detail').evaluate(el=>{
       const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
       return {top:Math.round(r.top),bottom:Math.round(r.bottom),centerHit:document.elementFromPoint(cx,cy)===el,focused:el===document.activeElement,empty:el.value==='',scroll:Math.round(scrollY)};
      });
      row.samples.push({ms:Date.now()-start,...s});
     }
     row.pass=row.samples.slice(-2).every(s=>s.centerHit&&s.focused&&s.empty);
     report.mail.push(row);console.log('CONTACT_POSITION',JSON.stringify(row));
     await p.goto('about:blank');
    });
   }
  }finally{await ctx.close()}
 }
 const {ctx,page:p}=await context(b,390);
 try{
  for(const path of ['/case-daikin-f22dtes-broken-yahatanishi','/washing-machine-iris-ohyama','/washing-machine-nitori']){
   await check(engine,path,async()=>{
    await visit(p,path);
    const menu=p.locator('header details[data-nav654]'),toggle=menu.locator('summary');
    await toggle.waitFor();const box=await toggle.boundingBox(),tap=async()=>{await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);await p.waitForTimeout(160)};
    await tap();
    const opened=await menu.locator('.dismiss654').isVisible();await tap();
    const same=await menu.evaluate(m=>!m.open);
    if(same)await tap();
    const exit=menu.locator('.exit654');await exit.tap();await p.waitForTimeout(200);
    const bottom=await menu.evaluate(m=>!m.open);
    const row={engine,path,opened,same,bottom,pass:opened&&same&&bottom&&p.url()===origin+path};
    report.menu.push(row);console.log('MENU_RECHECK',JSON.stringify(row));
   });
  }
  for(const [path,sel]of [['/home-appliances','img[alt*="NH-D503"]'],['/yahatanishi-refrigerator','img[alt*="R-V32TV"]'],['/microwave','img[alt*="オーブンレンジ"]']]){
   await check(engine,path,async()=>{
    await visit(p,path);const imgs=p.locator(sel),count=await imgs.count();let ok=0,visible=0;
    for(let i=0;i<count;i++){
     const img=imgs.nth(i);if(!(await img.isVisible()))continue;
     visible++;await img.scrollIntoViewIfNeeded();
     const rendered=await img.evaluate(async el=>{try{await el.decode();return el.complete&&el.naturalWidth>0&&el.getBoundingClientRect().height>0}catch{return false}});
     if(rendered)ok++;
    }
    const row={engine,path,count,visible,ok,pass:ok>0&&ok===visible};
    report.images.push(row);console.log('IMAGE_RECHECK',JSON.stringify(row));
   });
  }
 }finally{await ctx.close()}
}
(async()=>{
 for(const [engine,type]of [['webkit',webkit],['chromium',chromium]]){
  const b=await type.launch();try{await follow(engine,b)}finally{await b.close()}
 }
 report.pass=report.mail.length===12&&report.menu.length===6&&report.images.length===6&&[...report.mail,...report.menu,...report.images].every(r=>r.pass)&&!report.errors.length;
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify(report,null,2));
 console.log('VISIBILITY_SUMMARY',JSON.stringify({pass:report.pass,errors:report.errors}));if(!report.pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});
