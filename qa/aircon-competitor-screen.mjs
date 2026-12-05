import {chromium} from 'playwright';
import fs from 'node:fs';
const targets={preview:'https://573ae216.kitakyushu-kaden.pages.dev/aircon',treasure:'https://kitakyu-kaitori.com/buy',hands:'https://www.handscraft.jp/eakonkaitori-lp/',max:'https://www.aircon-kaitori-max.com/room/'};
const target=process.env.TARGET,url=targets[target];if(!url)throw Error('Unknown fixed target');
const browser=await chromium.launch({headless:true});
try{
const rows=[];
for(const width of [320,390,430]){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 await context.route('**/*',route=>{const req=route.request(),u=new URL(req.url());return req.method()!=='GET'&&req.method()!=='HEAD'||/google-analytics|googletagmanager|doubleclick|formsubmit/.test(u.hostname)?route.abort():route.continue()});
 const page=await context.newPage();
 try{
 const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 if(!res||res.status()!==200||new URL(page.url()).origin!==new URL(url).origin)throw Error('HTTP or origin mismatch');
 await page.waitForTimeout(750);
 const d=await page.evaluate(()=>{
 const body=document.body.innerText;
 const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
 const nodes=[...document.querySelectorAll('a,button,summary')].filter(visible);
 const describe=e=>{const r=e.getBoundingClientRect();return {text:(e.innerText||e.getAttribute('aria-label')||e.querySelector('img')?.alt||'').trim().slice(0,100),href:e.getAttribute('href'),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};
 const links=nodes.map(describe).filter(e=>/査定|買取|価格|相場|電話|LINE|取り外し|取外し|お問い合わせ|TEL/i.test(e.text+' '+e.href));
 return {title:document.title,h1:[...document.querySelectorAll('h1')].map(e=>e.innerText),bodySample:body.slice(0,250),bodyLength:body.length,challenge:/just a moment|attention required|verify you are human|checking your browser|人間であることを確認/i.test(document.title+' '+body.slice(0,500)),acContent:/エアコン/.test(body),viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,firstViewLinks:links.filter(e=>e.y>=0&&e.y<844&&e.x>=0&&e.x+e.w<=innerWidth).slice(0,25),priceLinks:links.filter(e=>/価格|相場|実績/.test(e.text)).slice(0,12),contactLinks:links.filter(e=>/LINE|電話|査定|お問い合わせ|tel:/i.test(e.text+' '+e.href)).slice(0,12)};
 });
 if(d.challenge||!d.acContent||d.bodyLength<150)throw Error('Challenge or missing AC content');
 rows.push({width,...d});
 }catch(e){rows.push({width,error:String(e.message).slice(0,200)})}finally{await context.close()}
}
fs.mkdirSync('speed-evidence',{recursive:true});fs.writeFileSync('speed-evidence/screen.json',JSON.stringify({target,url,rows},null,2));console.log('COMPETITOR_SCREEN '+JSON.stringify({target,url,rows}));if(rows.some(x=>x.error))process.exitCode=1;
}finally{await browser.close()}
