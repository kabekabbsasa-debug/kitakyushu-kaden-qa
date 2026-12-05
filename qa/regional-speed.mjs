import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import fs from 'node:fs';
const paths=['/','/aircon','/yahatanishi-aircon','/nakama-aircon','/nogata-aircon','/refrigerator','/washing-machine','/drum-washing-machine','/television','/blu-ray-recorder','/models','/contact','/kitakyushu-refrigerator-disposal'];
const path=process.env.QA_PATH;
if(!paths.includes(path))throw Error('Path not allowed');
const origin=process.env.QA_ORIGIN;
if(origin!=='https://kitakyushu-kaden.jp'&&!/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/.test(origin??''))throw Error('Origin not allowed');
if(!['/aircon','/yahatanishi-aircon','/nakama-aircon','/nogata-aircon'].includes(path))throw Error('Comparison path not allowed');
if(origin!=='https://kitakyushu-kaden.jp'){
 const res=await fetch(origin+path,{redirect:'manual'});
 if(!res.ok||!(/noindex/i.test(res.headers.get('x-robots-tag')??'')))throw Error('Preview HTTP/noindex check failed');
}
const url=origin+path;
const rows=[];
for(let trial=1;trial<=3;trial++){
 const chrome=await chromeLauncher.launch({chromeFlags:['--headless','--no-sandbox','--disable-dev-shm-usage']});
 try{
 const {lhr}=await lighthouse(url,{port:chrome.port,logLevel:'error',onlyCategories:['performance'],output:'json',formFactor:'mobile',throttlingMethod:'simulate',blockedUrlPatterns:['*://*.google-analytics.com/*','*://*.googletagmanager.com/*','*://*.analytics.google.com/*','*://*.doubleclick.net/*','*://formsubmit.co/*']});
 if(lhr.runtimeError)throw Error(lhr.runtimeError.code);
 if(new URL(lhr.finalDisplayedUrl??lhr.finalUrl).origin!==origin)throw Error('Unexpected final origin');
 const a=lhr.audits;
 const num=id=>Number.isFinite(a[id]?.numericValue)?a[id].numericValue:null;
 const resources=(a['resource-summary']?.details?.items??[]).map(x=>({type:x.resourceType,count:x.requestCount,bytes:x.transferSize}));
 const opp=Object.entries(a).filter(([id,x])=>x.details?.type==='opportunity'&&Number.isFinite(x.details.overallSavingsMs)&&x.details.overallSavingsMs>0).map(([id,x])=>({id,ms:Math.round(x.details.overallSavingsMs),bytes:Math.round(x.details.overallSavingsBytes??0)})).sort((a,b)=>b.ms-a.ms).slice(0,8);
 const row={origin,path,trial,version:lhr.lighthouseVersion,score:Math.round(lhr.categories.performance.score*100),lcp:num('largest-contentful-paint'),fcp:num('first-contentful-paint'),cls:num('cumulative-layout-shift'),tbt:num('total-blocking-time'),speedIndex:num('speed-index'),bytes:num('total-byte-weight'),resources,opp};
 if([row.lcp,row.fcp,row.cls,row.tbt,row.score].some(x=>x===null||!Number.isFinite(x)))throw Error('Missing metric');
 rows.push(row); console.log('SPEED_TRIAL '+JSON.stringify(row));
 }catch(e){console.log('SPEED_ERROR '+JSON.stringify({path,trial,error:String(e.message).slice(0,200)}))}
 finally{await chrome.kill()}
}
const med=k=>rows.map(r=>r[k]).sort((a,b)=>a-b)[Math.floor(rows.length/2)];
if(rows.length){const summary={origin,path,n:rows.length,score:med('score'),lcp:med('lcp'),fcp:med('fcp'),cls:med('cls'),tbt:med('tbt'),bytes:med('bytes'),lcpRange:[Math.min(...rows.map(r=>r.lcp)),Math.max(...rows.map(r=>r.lcp))]};console.log('SPEED_SUMMARY '+JSON.stringify(summary));fs.mkdirSync('speed-evidence',{recursive:true});fs.writeFileSync('speed-evidence/result.json',JSON.stringify({summary,rows},null,2))}
if(rows.length!==3)process.exitCode=1;
