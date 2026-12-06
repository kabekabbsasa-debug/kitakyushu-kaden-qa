import fs from 'node:fs';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
const r=JSON.parse(fs.readFileSync('qa/model-pilot-request.json','utf8')),path=process.env.QA_PATH;
if(!r.public_safe||!/^https:\/\/[a-f0-9]{8,32}\.kitakyushu-kaden\.pages\.dev$/.test(r.origin)||!/^\/model\/[a-z0-9/-]+$/.test(path))throw Error('unsafe target');
const url=r.origin+path,results=[];
fs.mkdirSync('pilot-evidence',{recursive:true});
for(let i=1;i<=3;i++){
 const chrome=await chromeLauncher.launch({chromeFlags:['--headless','--no-sandbox','--disable-dev-shm-usage']});
 try{
  const result=await lighthouse(url,{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['performance'],blockedUrlPatterns:['*google-analytics.com*','*googletagmanager.com*','*formsubmit.co*']});
  if(!result||result.lhr.runtimeError||new URL(result.lhr.finalDisplayedUrl).origin!==r.origin)throw Error('invalid lighthouse result '+JSON.stringify(result?.lhr.runtimeError));
  const l=result.lhr;
  const row={trial:i,score:Math.round(l.categories.performance.score*100),lcp:l.audits['largest-contentful-paint'].numericValue,cls:l.audits['cumulative-layout-shift'].numericValue,tbt:l.audits['total-blocking-time'].numericValue,fcp:l.audits['first-contentful-paint'].numericValue};
  results.push(row);console.log('PILOT_SPEED_TRIAL '+JSON.stringify({path,...row}));
  fs.writeFileSync('pilot-evidence/trial-'+i+'.json',JSON.stringify(l));
 }finally{await chrome.kill();}
}
const median=k=>results.map(x=>x[k]).sort((a,b)=>a-b)[1];
const summary={path,score:median('score'),lcp:median('lcp'),cls:median('cls'),tbt:median('tbt'),fcp:median('fcp'),trials:results};
summary.pass=summary.score>=90&&summary.lcp<=2500&&summary.cls<=.1;
fs.writeFileSync('pilot-evidence/speed.json',JSON.stringify(summary,null,2));console.log('PILOT_SPEED_SUMMARY '+JSON.stringify(summary));
if(!summary.pass)process.exitCode=1;
