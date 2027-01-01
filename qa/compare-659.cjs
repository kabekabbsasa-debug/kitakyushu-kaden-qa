const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://kitakyushu-kaden.jp',engine='webkit',r={origin},out=[],production=true,restored=true;
(async()=>{
const b=await webkit.launch();
try{
 for(const mode of ['sequence','direct','repeat']){
  const width=430;
  const ctx=await b.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,locale:'ja-JP',serviceWorkers:'block'});
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===r.origin&&['GET','HEAD'].includes(route.request().method())?route.continue():route.abort());
  const p=await ctx.newPage();

  if(mode==='sequence')for(const pre of ['/','/television','/blu-ray-recorder']){
   const preResponse=await p.goto(origin+pre,{waitUntil:'load',timeout:45000});
   assert.equal(preResponse.status(),200);
  }
  for(const path of ['/models']){
   const row={engine,width,path,errors:[]},errors=[],failed=[];
   const err=e=>errors.push(String(e.message).slice(0,160)),resp=x=>{if(new URL(x.url()).origin===r.origin&&x.status()>=400)failed.push([x.status(),new URL(x.url()).pathname]);};
   p.on('pageerror',err);p.on('response',resp);
   const begin=Date.now(),active=new Map();row.mode=mode;row.found=0;
   p.on('request',req=>{if(req.url().startsWith(origin+'/'))active.set(req,new URL(req.url()).pathname)});
   for(const event of ['requestfinished','requestfailed'])p.on(event,req=>active.delete(req));
   try{
    const response=await p.goto(r.origin+path+(restored&&path.startsWith('/model/')?'?q=QA_INPUT_SENTINEL#QA_INPUT_SENTINEL':''),{waitUntil:'load',timeout:45000});
    row.loadMs=Date.now()-begin;
    assert.equal(response.status(),200);if(production)assert.doesNotMatch(response.headers()['x-robots-tag']||'',/noindex/i);else assert.match(response.headers()['x-robots-tag']||'',/noindex/i);
    assert(await p.title());assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
    if(restored){
    p.setDefaultTimeout(7500);
    }
    if(path==='/models'){
     const input=p.locator('#model-query');for(const [q,expected] of [['MSZ-GV2223','/model/aircon/mitsubishi/msz-gv2223'],['4T-C50CH1','/model/television/sharp/4t-c50ch1'],['2B-C10GW1','/model/blu-ray-recorder/sharp/2b-c10gw1'],['NR-E41EX1','/model/refrigerator/panasonic/nr-e41ex1'],['ES-GE5K','/model/washing-machine/sharp/es-ge5k'],...(restored&&width===390?[["CSH-B22CR","/model/aircon/corona/csh-b22cr"],["SRK2223R","/model/aircon/mitsubishi-heavy/srk2223r"],["JAA-CS224A","/model/aircon/haier/jaa-cs224a"],["HA-S40G2-W","/model/aircon/hisense/ha-s40g2-w"],["75U98S","/model/television/hisense/75u98s"],["MRO-S7CA","/model/microwave/hitachi/mro-s7ca"],["DMR-4X410","/model/blu-ray-recorder/panasonic/dmr-4x410"],["HWF-B90SS-W","/model/drum-washing-machine/hisense/hwf-b90ss-w"]]:[])]){
      await input.fill(q);await p.locator('.model-result-primary[href="'+expected+'"]').first().waitFor({timeout:45000});
      row.found++;
     }
     await input.fill('ZZZ-NONEXISTENT-TEST');await p.waitForFunction(()=>document.querySelector('#model-status').textContent.includes('一致する掲載型番はありません'));
     await input.fill('');await p.waitForFunction(()=>!document.querySelector('.model-result-item'));
    }
    assert.equal(row.found,5);row.cleared=true;
   }catch(e){row.errors.push(String(e.message).slice(0,400))}
   row.totalMs=Date.now()-begin;row.pending=[...active.values()].slice(0,10);
   p.off('pageerror',err);p.off('response',resp);
   row.errors.push(...errors);row.failedLocal=failed;row.pass=!row.errors.length&&!failed.length;out.push(row);
   console.log('BROWSER_CASE '+JSON.stringify(row));
  }
  await ctx.close();
 }

}finally{await b.close()}
const pass=out.length===3&&out.every(x=>x.pass);
fs.mkdirSync('evidence',{recursive:true});
fs.writeFileSync('evidence/summary.json',JSON.stringify({origin,pass,rows:out,frames:{}}));
if(!pass)process.exitCode=1;
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1});
