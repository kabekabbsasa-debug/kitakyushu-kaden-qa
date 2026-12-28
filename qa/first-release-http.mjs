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
const pins=restored?{"/sitemap.xml": "8e78b86f107b19e177b4c366bf09ac849497468eacca2b04017fe77fdd719414", "/assets/model-index.js": "4c1d5deea646d130f87b40d8a9387f9ac21a6d620b70ce625a4798a575532018", "/assets/model-search-v11-lazy.js": "505926a695310671cb627d00f3bf198e5d92fcb3f762c07121196b47ea7107ac", "/model/aircon/corona/csh-b22cr": "3eec8f8cf3e6ccded340fffb4f7ea78fb8a1b511c05bac83f006c22534bb6704", "/model/aircon/mitsubishi-heavy/srk2223r": "5dcfc886294be23e24a7f9d86ff3ba025687e09f0ed778d4d139d0d3152cd8b3", "/model/aircon/haier/jaa-cs224a": "1a3323a0bf5010f2a92978e3881a344eebb58fc4fb2c04de60501eace2044898", "/model/aircon/hisense/ha-s40g2-w": "d50a838cb8e467e64878cb98cc9e43b49a68e4f319d65ac72e9ed3fa062c02f2", "/model/television/hisense/75u98s": "e914e003129e8b86111cde49b6e35a7f162a26fd573c471e6f98df380f16b67f", "/model/microwave/hitachi/mro-s7ca": "75ec8991668e9fe2b6436fdf137cb7658132dc0024aca67fa9d51e527cff13ad", "/model/blu-ray-recorder/panasonic/dmr-4x410": "9f06a0f97298140755370fa05066f1ca1f08e28e87c437dac034b768e7a7db4b", "/model/drum-washing-machine/hisense/hwf-b90ss-w": "603afdeb45444f9068a990fd9a8e3da06453a59f9c8c35e711048d54e724e417", "/model/aircon/mitsubishi/msz-gv2223": "e0f8f65dc2a919fbd24e74cd19a22cf577e546100597c05d37bed5767d2cefdf", "/case-aqua-aqw-s7e4-yahatanishi": "92dc88f7de2a07c4132d10ba78ea3e75fdc035664ed874f28d149b912986c043", "/case-hitachi-ras-wm40k2e8-yahatanishi": "5f8cdf71e1a091c52a813d1b6f60e9528d3d138746e23b4e865c4ff3496299d2", "/case-toshiba-ras-e221e1d-yahatanishi": "b51f9e9c7832c02f3583ada3dcd2ac1657bc9ca0e2d2f2334e9bc8c4da872336", "/about": "29faaf35dfddb2fb68fdd4c8f6f0458f89d30b6df864f4e33ff66c0ea101c1c7", "/aircon-moving-sell-guide": "6677e92c955a71a3bbc7ff0a4283936ad58858c6209052aa36607b1535dc24d6", "/aircon-multiple": "50959900be19c866ec8a81cf3e38d6d7a40d75fb4b6084916bc5e3375b5ed521", "/aircon-removal": "d85bf2db990444d4c2b01221e24489fd7dd3bc6ae2d7098db7400d4cd183a8f9", "/aircon": "784c28699324e6d7ebd92fbc47fc6e454bcaf3914eb8744c6a0a3bf406cf0e5f", "/areas": "084fbd8ff1d8bbda9de9abace45ae9f50e4e204e33f45ff226cf936ebc559693", "/assets/case-filters-v3.js": "238591a529a8cbcd2b8a4c13a32d313150722b93613a066472af56eccf3b30eb", "/assets/ga4.js": "bad489d04590d9b33fc21ba3e5be7b6e72cd4e1b330f1ce6164b5abdd898a193", "/assets/kdc-aircon-actual-records-v1.js": "cf94d58241438a3dd2f65f0a82e411047dd3df80ec4584731b62547d2438ce8e", "/assets/kdc-yahatanishi-evidence-r1.js": "43a931070d5f2df95170a4588a302d3964daf7203b01c108e7207863447c4d21", "/assets/model-condition-v1.js": "95d3bae4e6507963c41ac62448f3f7e3c3fa0d42a177f5b1080e0c7cae8fa1de", "/assets/round210-model-case-handoff.js": "48b0a1bc8305907e2c64872283fdb2515bdb5f61908a2b8f1f5530f434bc42ba", "/assets/round90-real-case-model-search.js": "d6bb372cbcbb471d849df7a4732012f836cd7e5787fb3374240a49b8b47614da", "/broken-aircon": "c66c806a4e345fe12cb3c5486bc32d1ab6f64ef7511362f6fe437b5478b3a9e0", "/home-appliances": "db3b24d52d25248f7f1ca2423f4cd6b1db60957f90d76e1c5f33c1d938e70630", "/": "39a6e571011acbf6892b4ea45064deff218d78f3fb8e18e2e2b7743d0218acb3", "/nakama-aircon": "891fb0ed63990d5043f6b007350ea56fa44349f6730fe916f76e6559505eb5a6", "/nakama-kaden": "2af87cba6b69a8cfd1ea41da13d77c9185f71c22370d6d5391e9752b66e38ad7", "/refrigerator": "e7d42855236961ea017ca7a8c084bf4273d6f1488957fb63bc3ce64f21b95465", "/results": "8e55d8068f4a1210df32c2db2afd95c164b79dbed83e71cbb80803413c7eada7", "/wakamatsu-aircon": "ac08741ca0592d5e24783a04c8e3df6ad21fd7306971707849e6ed16bf47d70b", "/washing-machine": "a2008b1ac94a55fdfc4c046b8c39c2a2dd9bd41a9ceab303d06c27f6d74f3d32", "/yahatanishi-aircon": "efb7b61620579327e7cc1a1b41af062b09eadc2a7840a8ceb5c9974bc45de0f7", "/yahatanishi-kaden": "7e6896a29ff489ee77561553069f2475ba3f8bdd15f74c74b2d168bd8b0b8cda", "/yahatanishi-washing-machine": "8c34875f042ce0981fe84e334ae5784b3b7f44c55c497740c5bde828ab1b45e4", "/assets/ga4-config.js": "7e857edd8d27126d7ca897a50e87b64f4f8582cd77b1d9f626b1cbb4db5abb43"}:{};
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
 for(const path of Object.keys(pins).filter(x=>x.startsWith('/assets/')&&x!==basePath&&x!=='/assets/model-search-v11-lazy.js')){
  const a=await fetchExact(path);assert.equal(a.status,200);verify(path,await a.text());
 }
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
   if(restored)row.checks.modelMeasurement=$('script[src="/assets/model-condition-v1.js"]').length===1&&$('script[src="/assets/ga4.js"]').length===0;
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

