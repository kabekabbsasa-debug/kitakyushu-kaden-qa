import json,requests,re,concurrent.futures,hashlib,subprocess,tempfile
from bs4 import BeautifulSoup
from pathlib import Path
req=json.loads(Path('qa/start553-request.json').read_text())
def get(pair):
 m,u=pair
 try:
  r=requests.get(u,timeout=18,headers={'User-Agent':'Mozilla/5.0'});r.raise_for_status()
  if r.content.startswith(b'%PDF'):
   with tempfile.TemporaryDirectory() as d:
    p=Path(d)/'a.pdf';p.write_bytes(r.content);s=subprocess.run(['pdftotext','-layout',str(p),'-'],capture_output=True,text=True,timeout=20).stdout
   return dict(model=m,url=r.url,sha256=hashlib.sha256(r.content).hexdigest(),text=s[:40000])
  s=BeautifulSoup(r.content,'html.parser')
  for t in s(['script','style','noscript']):t.decompose()
  return dict(model=m,url=r.url,sha256=hashlib.sha256(r.content).hexdigest(),title=s.title.get_text(' ',strip=True) if s.title else '',rows=[[c.get_text(' ',strip=True) for c in tr.find_all(['th','td'])] for tr in s.find_all('tr')][:150],text=s.get_text(' ',strip=True)[:24000])
 except Exception as e:return dict(model=m,url=u,error=str(e))
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
 for a in ex.map(get,[(m,u) for m,us in req.items() for u in us]):print('EVIDENCE '+json.dumps(a,ensure_ascii=False),flush=True)
