import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as cheerio from 'cheerio';
const production=process.env.KDC_QA_MODE==='production';
const r=JSON.parse(fs.readFileSync(production?'qa/first-release-production-request.json':'qa/first-release-request.json','utf8'));
assert.deepEqual(Object.keys(r).sort(),['expected_models','origin','public_safe','request_id'].sort());
assert.equal(r.public_safe,true);
if(production)assert.equal(r.origin,'https://kitakyushu-kaden.jp');else assert.match(r.origin,/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/);
const restored=r.expected_models===6981;
if(!restored)assert.equal(r.expected_models,2501);
import {createHash} from 'node:crypto';
const pins=restored?{"/sitemap.xml": "8e78b86f107b19e177b4c366bf09ac849497468eacca2b04017fe77fdd719414", "/assets/model-index.js": "4c1d5deea646d130f87b40d8a9387f9ac21a6d620b70ce625a4798a575532018", "/assets/model-search-v11-lazy.js": "505926a695310671cb627d00f3bf198e5d92fcb3f762c07121196b47ea7107ac", "/model/aircon/corona/csh-b22cr": "3eec8f8cf3e6ccded340fffb4f7ea78fb8a1b511c05bac83f006c22534bb6704", "/model/aircon/mitsubishi-heavy/srk2223r": "5dcfc886294be23e24a7f9d86ff3ba025687e09f0ed778d4d139d0d3152cd8b3", "/model/aircon/haier/jaa-cs224a": "1a3323a0bf5010f2a92978e3881a344eebb58fc4fb2c04de60501eace2044898", "/model/aircon/hisense/ha-s40g2-w": "d50a838cb8e467e64878cb98cc9e43b49a68e4f319d65ac72e9ed3fa062c02f2", "/model/television/hisense/75u98s": "e914e003129e8b86111cde49b6e35a7f162a26fd573c471e6f98df380f16b67f", "/model/microwave/hitachi/mro-s7ca": "75ec8991668e9fe2b6436fdf137cb7658132dc0024aca67fa9d51e527cff13ad", "/model/blu-ray-recorder/panasonic/dmr-4x410": "9f06a0f97298140755370fa05066f1ca1f08e28e87c437dac034b768e7a7db4b", "/model/drum-washing-machine/hisense/hwf-b90ss-w": "603afdeb45444f9068a990fd9a8e3da06453a59f9c8c35e711048d54e724e417", "/model/aircon/mitsubishi/msz-gv2223": "e0f8f65dc2a919fbd24e74cd19a22cf577e546100597c05d37bed5767d2cefdf", "/case-aqua-aqw-s7e4-yahatanishi": "92dc88f7de2a07c4132d10ba78ea3e75fdc035664ed874f28d149b912986c043", "/case-hitachi-ras-wm40k2e8-yahatanishi": "5f8cdf71e1a091c52a813d1b6f60e9528d3d138746e23b4e865c4ff3496299d2", "/case-toshiba-ras-e221e1d-yahatanishi": "b51f9e9c7832c02f3583ada3dcd2ac1657bc9ca0e2d2f2334e9bc8c4da872336"}:{};
const verify=(p,t)=>{if(pins[p])assert.equal(createHash('sha256').update(t).digest('hex'),pins[p],p+' content mismatch')};
const origin=r.origin, canonicalOrigin='https://kitakyushu-kaden.jp';
const dir='first-release-evidence';fs.mkdirSync(dir,{recursive:true});
const results=[],assets=[],problems=[],pageCache=new Map(),assetPaths=new Set();
function check(ok,label){if(!ok)throw Error(label)}
async function fetchExact(p,method='GET'){
 for(let attempt=0;attempt<2;attempt++){
  const res=await fetch(origin+p,{method,redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'KDC owner authorized release QA'}});
  if([429,503].includes(res.status)&&attempt===0){await new Promise(r=>setTimeout(r,1200));continue}
  return res;
 }
}
function local(h,from){
 try{let u=new URL(h,canonicalOrigin+from);if(u.origin!==canonicalOrigin&&u.origin!==origin)return null;
 if(!['https:','http:'].includes(u.protocol))return null;
 return {path:u.pathname.replace(/\.html$/,'').replace(/\/index$/,'/')||'/',raw:u.pathname,fragment:decodeURIComponent(u.hash.slice(1))};
 }catch{return null}
}
if(production){for(const p of ['/model-pilot-test','/model-pilot-test.html']){const x=await fetchExact(p);check(x.status===404,'removed test route still served '+p)}}
const ns=await fetchExact('/sitemap.xml');check(ns.status===200,'sitemap HTTP');
const sitemap=await ns.text();verify("/sitemap.xml",sitemap);const xml=cheerio.load(sitemap,{xmlMode:true});
const urls=xml('url > loc').map((_,x)=>xml(x).text().trim()).get();
check(restored?urls.length===7154:production?urls.length===2671:urls.length>2501&&urls.length<4000,'sitemap size');
check(new Set(urls).size===urls.length,'duplicate sitemap');
const paths=urls.map(u=>{check(u.startsWith(canonicalOrigin+'/'),'foreign sitemap URL');return new URL(u).pathname});
const modelPaths=paths.filter(p=>p.startsWith('/model/'));
check(modelPaths.length===r.expected_models,'model count');
const modelSet=new Set(modelPaths);
const ix=await fetchExact('/assets/model-search-v11-lazy.js');check(ix.status===200,'search registry HTTP');
const source=await ix.text(),match=source.match(/const pilotRoutes=Object\.freeze\((\{[\s\S]*?\})\);/);
check(!!match,'route registry missing');
const mapping=JSON.parse(match[1]);const routes=Object.values(mapping);
if(restored){
 verify('/assets/model-search-v11-lazy.js',source);
 const basePath='/assets/model-index.js';const bs=await fetchExact(basePath);assert.equal(bs.status,200);verify(basePath,await bs.text());
 assert(Object.keys(pins).filter(p=>!p.startsWith('/assets/')&&p!='/sitemap.xml').every(p=>paths.includes(p)));
 assert.equal(modelPaths.filter(p=>p.startsWith('/model/aircon/mitsubishi-heavy/')).length,141);
 assert.equal(modelPaths.filter(p=>p.startsWith('/model/aircon/corona/')).length,62);
 for(const [k,v] of Object.entries(mapping)){assert.equal(JSON.parse(k).length,4);assert(modelSet.has(v))}
}
check(routes.length===(restored?7027:2501)&&new Set(routes).size===r.expected_models&&routes.every(p=>modelSet.has(p)),'registry/sitemap mismatch');
async function pool(items,fn,n=6){let cursor=0;await Promise.all(Array.from({length:n},async()=>{while(cursor<items.length){const index=cursor++;await fn(items[index],index)}}))}
const weightPattern=/(?:\d+(?:[.,]\d+)?)\s*(?:kg|㎏)/i;
function weightInfo($,p){
 const rows=$('tr').map((_,el)=>({key:$(el).find('th').first().text().trim(),value:$(el).find('td').first().text().trim()})).get().filter(x=>/質量|重量|重さ/.test(x.key)&&weightPattern.test(x.value));
 const attr=$('[data-kdc-check]').attr('data-weight')||'';
 const positive=Number.isFinite(Number(attr))&&Number(attr)>0;
 if(p.startsWith('/model/aircon/')){
  const inside=rows.some(x=>/室内/.test(x.key)),outside=rows.some(x=>/室外/.test(x.key));
  const combined=rows.some(x=>/室内.*室外|室内外/.test(x.key)&&(x.value.match(/\d+(?:[.,]\d+)?\s*(?:kg|㎏)/gi)||[]).length>=2);
  return {status:(inside&&outside)||combined?'complete':inside||outside||rows.length?'partial':'missing',rows:rows.length,assessmentWeightPresent:positive};
 }
 return {status:rows.length?'complete':positive?'attribute-only':'missing',rows:rows.length,assessmentWeightPresent:positive};
}
await pool(paths,async(p,index)=>{
 const row={path:p,checks:{},errors:[]};try{
  const res=await fetchExact(p);row.checks.http=res.status===200;
  row.checks.expectedRobotsHeader=production?!/noindex/i.test(res.headers.get('x-robots-tag')||''):/noindex/i.test(res.headers.get('x-robots-tag')||'');
  if(!row.checks.http)throw Error('HTTP '+res.status);
  const body=await res.text();verify(p,body);const $=cheerio.load(body);
  row.checks.canonical=$('link[rel="canonical"]').length===1&&$('link[rel="canonical"]').attr('href')===canonicalOrigin+p;
  row.checks.title=!!$('title').text().trim();row.checks.h1=$('h1').length===1;
  row.checks.indexable=!/noindex/i.test($('meta[name="robots"]').attr('content')||'');
  const ids=new Set($('[id],[name]').map((_,e)=>$(e).attr('id')||$(e).attr('name')).get());
  const refs=[];
  $('a[href],link[href],script[src],img[src],source[src]').each((_,e)=>{
   const a=$(e),h=a.attr('href')||a.attr('src');if(a.is('link[rel="canonical"]'))return;
   const u=local(h,p);if(!u)return;
   if(a.is('a'))refs.push(u);else assetPaths.add(u.raw);
  });
  pageCache.set(p,{ids,refs});
  if(modelSet.has(p)){
   row.checks.noPreviewCopy=!/検証用プレビュー・本番公開前/.test(body);
   row.checks.assessment=$('[data-kdc-check]').length===1;
   row.checks.contact=$('a[href^="/contact"],a[href^="/estimate-prep"],a[href^="tel:"],a[href*="lin.ee"]').length>0;
   row.weight=weightInfo($,p);
   row.category=p.split('/')[2];row.brand=p.split('/')[3];
  }
 }catch(e){row.errors.push(String(e.message).slice(0,160))}
 row.pass=Object.values(row.checks).every(Boolean)&&row.errors.length===0;
 results.push(row);
 if((index+1)%500===0)console.log('HTTP_PROGRESS',index+1,'/',paths.length);
},6);
const extra=new Set();
for(const [p,page] of pageCache)for(const q of page.refs){
 if(!pageCache.has(q.path)&&!paths.includes(q.path))extra.add(q.raw);
 else if(q.fragment&&pageCache.has(q.path)&&!pageCache.get(q.path).ids.has(q.fragment))problems.push({page:p,path:q.path,fragment:q.fragment,kind:'anchor-unresolved'});
}
for(const p of extra)assetPaths.add(p);
await pool([...assetPaths].sort(),async p=>{
 try{let res=await fetchExact(p,'HEAD');if([405,501].includes(res.status))res=await fetchExact(p);
  const ok=res.status===200||([301,302,307,308].includes(res.status)&&(()=>{try{const u=new URL(res.headers.get('location'),origin+p);return u.origin===origin&&paths.includes(u.pathname)}catch{return false}})());
  assets.push({path:p,status:res.status,pass:ok});
 }catch(e){assets.push({path:p,pass:false,error:String(e.message).slice(0,120)})}
},6);
const weights={};
for(const x of results.filter(x=>x.weight)){
 const k=x.category==='aircon'?x.category+'/'+x.brand:x.category;
 const a=weights[k]??={complete:0,partial:0,missing:0,'attribute-only':0};
 a[x.weight.status]++;
}
const failed=results.filter(x=>!x.pass),badAssets=assets.filter(x=>!x.pass);
const summary={sitemap:paths.length,models:modelPaths.length,pagesChecked:results.length,pageFailures:failed.length,assetsChecked:assets.length,assetFailures:badAssets.length,unresolvedAnchors:problems.length,weightCoverage:weights,weightPagesNotMeasured:modelPaths.length-results.filter(x=>x.weight).length,scope:production?'production HTTP verification; optional weights not release failures':'published preview only; static missing anchors need review; optional weights not release failures'};
fs.writeFileSync(dir+'/http.json',JSON.stringify({summary,failed,assetFailures:badAssets,unresolvedAnchors:problems,weightMissing:results.filter(x=>x.weight&&x.weight.status!=='complete').map(x=>({path:x.path,status:x.weight.status}))},null,2));
console.log('HTTP_SUMMARY '+JSON.stringify(summary));
if(failed.length||badAssets.length||problems.length)process.exitCode=1;
