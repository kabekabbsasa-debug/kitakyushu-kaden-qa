import requests,json,re,hashlib,concurrent.futures,subprocess,tempfile
from bs4 import BeautifulSoup
from pathlib import Path
from urllib.parse import urljoin
req=json.loads(Path('qa/start557i-request.json').read_text())
head={'User-Agent':'Mozilla/5.0'}
def get(u):
 r=requests.get(u,headers=head,timeout=20);r.raise_for_status();return r,BeautifulSoup(r.content,'html.parser')
def index(n):
 u='https://www.irisohyama.co.jp/products/manual/65?page='+str(n)
 try:
  r,s=get(u);out=[]
  for a in s.find_all('a',href=True):
   h=a['href']
   if '.pdf' not in h.lower() and '取扱説明書' not in a.get_text(' ',strip=True):continue
   for parent in a.parents:
    txt=parent.get_text(' ',strip=True)
    models=set(re.findall(r'IR(?:SN|SD|GN)-[A-Z0-9]+(?:-[A-Z0-9]+)?',txt.upper()))
    if len(models)==1:
     out.append([txt[:1200],urljoin(r.url,h)]);break
    if len(models)>1:break
  return out
 except Exception as e:return []
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
 links=sum(ex.map(index,range(1,19)),[])
print('INDEX '+json.dumps(links,ensure_ascii=False),flush=True)
def fetch(m):
 out={'model':m,'sources':[]}
 urls=[u for t,u in links if re.search(r'(?<![A-Z0-9])'+re.escape(m)+r'(?![A-Z0-9-])',t.upper())]
 for u in list(dict.fromkeys(urls))[:3]:
  try:
   r=requests.get(u,headers=head,timeout=20);r.raise_for_status()
   if not r.content.startswith(b'%PDF'):
    s=BeautifulSoup(r.content,'html.parser')
    pdfs=[urljoin(r.url,a['href']) for a in s.find_all('a',href=True) if '.pdf' in a['href'].lower() and re.search('説明書|PDF|ダウンロード',a.get_text(' ',strip=True),re.I)]
    if not pdfs:continue
    r=requests.get(pdfs[0],headers=head,timeout=25);r.raise_for_status()
   if not r.content.startswith(b'%PDF'):continue
   with tempfile.TemporaryDirectory() as d:
    p=Path(d)/'a.pdf';p.write_bytes(r.content)
    t=subprocess.run(['pdftotext','-layout',str(p),'-'],capture_output=True,timeout=25).stdout.decode('utf8','replace')
   pages=[{'page':i+1,'text':v[:15000]} for i,v in enumerate(t.split('\f')) if re.search('定格内容積|製品寸法|外形寸法',v) and re.search(r'kg|㎏',v)]
   out['sources'].append({'url':r.url,'sha256':hashlib.sha256(r.content).hexdigest(),'cover':t[:1500],'pages':pages[:5]})
  except Exception as e:out.setdefault('errors',[]).append([u,str(e)])
 return out
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
 for x in ex.map(fetch,req):print('IRIS '+json.dumps(x,ensure_ascii=False),flush=True)
