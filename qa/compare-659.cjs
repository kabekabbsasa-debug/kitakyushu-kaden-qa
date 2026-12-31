// WebKit. Only public static resources from the selected preview, no form submission or phone/LINE use.
const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://f60d7646.kitakyushu-kaden.pages.dev';
const rows=[];
(async()=>{
 const b=await webkit.launch();
 try{
  for(const width of [320,390,430])for(const reducedMotion of ['reduce','no-preference']){
   const height=width===320?640:width===390?844:932;
   const c=await b.newContext({viewport:{width,height},locale:'ja-JP',isMobile:true,hasTouch:true,reducedMotion,serviceWorkers:'block'});
   await c.route('**/*',t=>{
    const q=t.request(),u=new URL(q.url());
    return u.origin===origin&&['GET','HEAD'].includes(q.method())&&!/^\/(cdn-cgi|api)\//.test(u.pathname)?t.continue():t.abort()
   });
   const p=await c.newPage();p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(25000);
   let row;
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,140)));
   p.on('response',r=>{if(r.status()>=400&&new URL(r.url()).origin===origin)row.errors.push(String(r.status()))});
   for(const path of ['/yahatanishi-kaden','/broken-aircon','/yahatanishi-aircon','/refrigerator','/model/refrigerator/toshiba/gr-a460fz']){
    row={width,height,path,reducedMotion,errors:[],trace:{}};
    const hop=async path=>{const r=await p.goto(origin+path);assert.equal(r.status(),200);assert.match(r.headers()['x-robots-tag']||'',/noindex/i)};
    const measure=async phase=>{row.trace[phase]=await p.evaluate(()=>{
     const f=document.querySelector('.mobile-fixed'),r=document.querySelector('main>section:first-child :is(.ac-ways,.kk-call)');
     const v=r.getBoundingClientRect(),visible=Math.max(0,Math.min(v.bottom,innerHeight-90)-Math.max(v.top,66))/v.height;
     const shown=s=>f.querySelector(s).getBoundingClientRect().width>0;
     return {y:Math.round(scrollY),ratio:+visible.toFixed(3),mail:shown('.fixed-mail'),tel:shown('.fixed-call'),line:shown('.fixed-line'),elapsed:Math.round(performance.now())}
    })};
    const stable=phase=>{
     const a=row.trace[phase];assert(a.mail,phase);assert.equal(a.tel,a.line,phase);
     if(a.ratio>=.96)assert(!a.tel,phase);
     if(a.ratio<=.92)assert(a.tel,phase);
    };
    try{
     await hop(path);
     if(path.startsWith('/model/')){
      const state=p.locator('#kdc-state'),access=p.locator('#kdc-access');
      await state.selectOption('good');await access.selectOption('normal');
      const value=async()=>p.evaluate(()=>['kdc-state','kdc-access'].map(id=>{
       const el=document.getElementById(id),face=el.parentNode.querySelector('.choice664');
       return [el.value,face.textContent,el.selectedOptions[0].textContent.trim()]
      }));
      row.trace.start=await value();
      assert(row.trace.start[0][1].endsWith('臭いなし'));
      await hop('/about');await p.goBack();await p.waitForTimeout(400);
      assert.equal(p.url(),origin+path);
      row.trace.back=await value();
      for(const [val,label,original] of row.trace.back)assert.equal(label,val==='unknown'?'':original);
     }else{
      await measure('load');
      await p.evaluate(()=>new Promise(y=>requestAnimationFrame(()=>requestAnimationFrame(()=>y()))));
      await measure('frames');
      await p.waitForTimeout(400);await measure('settled');stable('settled');
      await p.evaluate(()=>scrollTo({top:1400,behavior:'instant'}));await p.waitForTimeout(375);
      await measure('away');stable('away');assert.equal(row.trace.away.ratio,0);
      await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(375);
      await measure('back');stable('back');assert.equal(row.trace.back.y,0);
     }
    }catch(e){row.errors.push(e.message.slice(0,190))}
    row.pass=!row.errors.length;rows.push(row);console.log('POSITION '+JSON.stringify(row));
   }
   await c.close();
  }
 }finally{await b.close()}
 const pass=rows.length===30&&rows.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify({origin,pass,rows,frames:{}}));
 if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,120));process.exitCode=1});
