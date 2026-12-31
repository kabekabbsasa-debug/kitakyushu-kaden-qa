// WebKit read-only position check. No screenshots or submissions during the exercise.
const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://4e55cc64.kitakyushu-kaden.pages.dev';
const rows=[];
(async()=>{
 const b=await webkit.launch();
 try{
  for(const width of [320,390])for(const reducedMotion of ['reduce','no-preference']){
   const height=width===320?640:844;
   const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'ja-JP',serviceWorkers:'block',reducedMotion});
   await c.route('**/*',t=>{let x=t.request(),u=new URL(x.url());return u.origin===origin&&x.method()==='GET'&&!/^\/(api|cdn-cgi)\//.test(u.pathname)?t.continue():t.abort()});
   const row={engine:'webkit',width,height,reducedMotion,screenshots:0,errors:[],failedLocal:[],positions:{}},p=await c.newPage(),q=s=>p.locator(s);
   p.setDefaultTimeout(6500);p.setDefaultNavigationTimeout(30000);
   p.on('pageerror',e=>row.errors.push(e.message.slice(0,180)));
   p.on('response',s=>{const u=new URL(s.url());if(u.origin===origin&&s.status()>=400)row.failedLocal.push([u.pathname,s.status()])});
   const open=async path=>{const r=await p.goto(origin+path);assert(r.status()===200&&/noindex/i.test(r.headers()['x-robots-tag']));await p.evaluate(()=>document.fonts.ready.then(()=>true))};
   const center=async s=>{await q(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(240)};
   const tap=async s=>{await center(s);await q(s).tap()};
   const measure=async (s,key)=>{
    await center(s);const arr=row.positions[key]=[];
    for(const ms of [0,420,1050]){
     await p.waitForTimeout(ms);let rect=await q(s).boundingBox();
     arr.push([Math.round(rect.y),Math.round(rect.y+rect.height)]);
     assert(rect.y+rect.height/2>80&&rect.y+rect.height/2<height-86,key+' center');
    }
    assert(Math.abs(arr[0][0]-arr[2][0])<5,key+' changed during reading');
   };
   try{
    await open('/about#payout-check');await measure('.visit660','visit');
    await q('#gross659').fill('22000');await tap('#offer659 [value="separate"]');await q('#fees659').fill('3500');
    await tap('#compare661 summary');await q('#gross661').fill('19500');await q('#mode661').selectOption('b-net');
    await tap('#items661');await tap('#scope661');assert.match(await q('#diff661').innerText(),/1,000円多く/);
    await measure('#balance661','difference');
    await open('/model/aircon/toshiba/ras-h221m');await q('select[name="access"]').selectOption('high');
    await tap('.price a[href$="#kdc-aircon-price-lookup"]');
    await p.waitForURL(/\/aircon\?.*#kdc-aircon-price-lookup/);await p.waitForLoadState('load');
    await q('#unit-note strong').waitFor({state:'visible'});assert.match(await q('#kdc-lookup-result').innerText(),/高所.*対象外/);
    await measure('#kdc-lookup-result','high');
   }catch(e){row.errors.push(e.message.slice(0,190))}
   row.pass=!row.errors.length&&!row.failedLocal.length&&Object.keys(row.positions).length===3;
   rows.push(row);console.log('POSITION '+JSON.stringify(row));await c.close();
  }
 }finally{await b.close()}
 const pass=rows.length===4&&rows.every(x=>x.pass);
 fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/summary.json',JSON.stringify({origin,pass,rows,frames:{}}));
 if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,120));process.exitCode=1});
