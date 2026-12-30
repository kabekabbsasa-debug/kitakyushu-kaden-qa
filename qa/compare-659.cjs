// Two preview sites only, identical mobile viewport, no submissions.
const {webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const origins={before:'https://fc388b00.kitakyushu-kaden.pages.dev',after:'https://1f9d1c7e.kitakyushu-kaden.pages.dev'};
const report={origins,scope:'R658 and R659 preview evidence at 390px',runs:[],errors:[],frames:{}};
(async()=>{
 const b=await webkit.launch();
 try{
  for(const [version,origin] of Object.entries(origins)){
   const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ja-JP',deviceScaleFactor:1,reducedMotion:'no-preference',serviceWorkers:'block'});
   await c.route('**/*',t=>{const q=t.request(),u=new URL(q.url());return u.origin!==origin||!['GET','HEAD'].includes(q.method())||u.pathname.startsWith('/cdn-cgi/')?t.abort():t.continue()});
   for(const [label,path,sel] of [['case','/case-hitachi-ras-wm40k2e8-yahatanishi','main h1'],['faq','/faq','main h1'],['records','/#actual-results','#actual-results h2'],['operator','/about#r16-operator-proof','#r34-operator-heading'],['fee','/faq#r07-faq-2','#r07-faq-2 summary']]){
    const p=await c.newPage();p.setDefaultTimeout(10000);p.setDefaultNavigationTimeout(24000);
    const row={version,label,path};report.runs.push(row);
    try{
     const resp=await p.goto(origin+path);assert.equal(resp.status(),200);assert.match(resp.headers()['x-robots-tag']||'',/noindex/i);
     await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(1900);
     const el=p.locator(sel).first();
     const measure=async()=>el.evaluate(e=>{const a=e.getBoundingClientRect();return {top:Math.round(a.top),bottom:Math.round(a.bottom),overflow:document.documentElement.scrollWidth-innerWidth,heading:e.innerText.slice(0,58),open:e.tagName==='SUMMARY'?e.parentElement.open:null}});
     row.view=await measure();
     const buf=await p.screenshot();row.end=await measure();
     assert(row.view.top>=42&&row.view.bottom<=764&&row.view.overflow<=1,JSON.stringify(row.view));
     assert(Math.abs(row.view.top-row.end.top)<3);
     if(version==='after'&&label==='fee')assert(row.view.open);
     row.digest=createHash('sha256').update(buf).digest('hex');report.frames[version+'-'+label]=buf.toString('base64');row.pass=true;
    }catch(e){report.errors.push([label,version,e.message.slice(0,130)]);}
    await p.close();
   }
   await c.close();
  }
 }finally{await b.close()}
 report.pass=report.runs.every(t=>t.pass)&&!report.errors.length;
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify(report));
 console.log('PREVIEW_COMPARISON '+JSON.stringify({...report,frames:Object.keys(report.frames)}));
 if(!report.pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,160));process.exitCode=1});
