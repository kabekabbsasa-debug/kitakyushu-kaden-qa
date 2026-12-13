import requests,json,re,hashlib,concurrent.futures,subprocess,tempfile
from pathlib import Path
req=json.loads(Path('qa/start556c-request.json').read_text())
headers={'User-Agent':'Mozilla/5.0'}
def fetch(x):
 m=x['m'];out={'model':m,'sources':[],'attempts':[]}
 for stem in x['stems']:
  for base in ['https://jp.sharp/support/refrigerator/doc/','https://jp.sharp/restricted/support/manual/refrigerator/','https://cgi.jp.sharp/support/refrigerator/doc/']:
   u=base+stem+'_mn.pdf'
   try:
    r=requests.get(u,headers=headers,timeout=15)
    out['attempts'].append([u,r.status_code])
    if not r.content.startswith(b'%PDF'):continue
    with tempfile.TemporaryDirectory() as d:
     p=Path(d)/'a.pdf';p.write_bytes(r.content)
     t=subprocess.run(['pdftotext','-layout',str(p),'-'],capture_output=True,timeout=20).stdout.decode('utf8','replace')
    if m.replace('-','') not in re.sub(r'\s|-','',t.upper()):continue
    pages=[{'page':i+1,'text':v[:15000]} for i,v in enumerate(t.split('\f')) if re.search(r'定格内容積|全内容積|外形寸法|質量',v) and re.search(r'kg|㎏',v)]
    if pages:
     out['sources'].append(dict(url=r.url,sha256=hashlib.sha256(r.content).hexdigest(),pages=pages[:3]));return out
   except Exception as e:out['attempts'].append([u,str(e)])
 return out
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
 for x in ex.map(fetch,req):print('MANUAL '+json.dumps(x,ensure_ascii=False),flush=True)
