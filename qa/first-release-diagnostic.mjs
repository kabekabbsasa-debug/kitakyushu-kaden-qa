import fs from 'node:fs';
import crypto from 'node:crypto';
const origins={production:'https://kitakyushu-kaden.jp',deployment:'https://e4b5c1d3.kitakyushu-kaden.pages.dev',verifiedPreview:'https://db0750e8.kitakyushu-kaden.pages.dev'};
const paths={'home':'/','sitemap':'/sitemap.xml','tv':'/television','bd':'/blu-ray-recorder','model':'/model/aircon/mitsubishi/msz-gv2223','robots':'/robots.txt','removed':'/model-pilot-test','removed-html':'/model-pilot-test.html'};
const expected={home:'0a3a894b6ebc71b93fdc8fcdf8874a946ef5f64454dd1f265808ee2378090c7a',sitemap:'d589d05c5fe505371280474557d3c41e420de759ac5e9aac7b8096566a9029f6',tv:'bd86fbc20161f6d0936ff1668024a3a9df5e8a36a24022811c1d9fee98a0168d',bd:'bbfb27dd3ff906b4fc1871a6b139436cc52f2191e942737df4f30304e4f88a46',model:'0cbf806050f1ead0c6805bd569b4d71bc345c1758e390590fe37d0d39d88e64f',robots:'5de91881937bf7e4b88d6183506416adb20d5411ebbc246deca95fac3319d6c4'};
fs.mkdirSync('diagnostic',{recursive:true});const rows=[];
await Promise.all(Object.entries(origins).flatMap(([origin,base])=>Object.entries(paths).map(async ([id,path])=>{
 for(const variant of (origin==='production'&&['home','sitemap'].includes(id)?['normal','fresh']:['normal'])){
  const row={origin,id,variant,path};try{
   const u=base+path+(variant==='fresh'?'?kdc_release_verify=20261209_411':'');
   const r=await fetch(u,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache','User-Agent':'KDC release verification','Accept-Encoding':'identity'}});
   const b=Buffer.from(await r.arrayBuffer());const hash=crypto.createHash('sha256').update(b).digest('hex');
   Object.assign(row,{status:r.status,bytes:b.length,hash,exact:expected[id]?hash===expected[id]:r.status===404,headers:Object.fromEntries(['x-robots-tag','cf-cache-status','age','content-type','content-encoding','location','etag','last-modified'].map(k=>[k,r.headers.get(k)]))});
   fs.writeFileSync('diagnostic/'+origin+'-'+id+'-'+variant+'.body',b);
  }catch(e){row.error=String(e.message)}
  rows.push(row);console.log('DIAGNOSTIC_ROW '+JSON.stringify(row));
 }
})));
fs.writeFileSync('diagnostic/report.json',JSON.stringify(rows,null,2));
