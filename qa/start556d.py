import requests,json,re,hashlib,concurrent.futures,subprocess,tempfile
from pathlib import Path
req=json.loads(Path('qa/start556d-request.json').read_text())
def fetch(x):
 m,u=x;out={'model':m,'url':u}
 try:
  r=requests.get(u,headers={'User-Agent':'Mozilla/5.0'},timeout=30);r.raise_for_status()
  if not r.content.startswith(b'%PDF'):return dict(out,error='not PDF')
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'a.pdf';p.write_bytes(r.content)
   t=subprocess.run(['pdftotext','-layout',str(p),'-'],capture_output=True,timeout=25).stdout.decode('utf8','replace')
  pages=[{'page':i+1,'text':v[:18000]} for i,v in enumerate(t.split('\f')) if re.search('定格内容積|外形寸法|全内容積|質量',v) and re.search(r'kg|㎏',v)]
  return dict(out,sha256=hashlib.sha256(r.content).hexdigest(),pages=pages[:5])
 except Exception as e:return dict(out,error=str(e))
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
 for x in ex.map(fetch,req):print('MANUAL '+json.dumps(x,ensure_ascii=False),flush=True)
