import json,re,requests,concurrent.futures,hashlib,subprocess,tempfile
from bs4 import BeautifulSoup
from urllib.parse import urljoin
from pathlib import Path
req=json.loads(Path('qa/start556b-request.json').read_text())
head={'User-Agent':'Mozilla/5.0'}
idx='https://jp.sharp/support/refrigerator/download.html'
r=requests.get(idx,headers=head,timeout=30);r.raise_for_status()
s=BeautifulSoup(r.content,'html.parser')
links={}
for a in s.find_all('a',href=True):
 t=a.get_text(' ',strip=True).upper()
 for m in re.findall(r'SJ-[A-Z0-9]+',t):
  links.setdefault(m,[]).append(urljoin(idx,a['href']))
print('INDEX '+json.dumps({m:links.get(m,[]) for m in req},ensure_ascii=False),flush=True)
def fetch(m):
 out={'model':m,'sources':[]}
 for u in list(dict.fromkeys(links.get(m,[])))[:5]:
  try:
   r=requests.get(u,headers=head,timeout=25);r.raise_for_status()
   if not r.content.startswith(b'%PDF'):
    ss=BeautifulSoup(r.content,'html.parser')
    pdfs=[urljoin(r.url,a['href']) for a in ss.find_all('a',href=True) if '.pdf' in a['href'].lower() and re.search('取扱説明書|ダウンロード|PDF',a.get_text(' ',strip=True),re.I)]
    if not pdfs:continue
    r=requests.get(pdfs[0],headers=head,timeout=25);r.raise_for_status()
   if not r.content.startswith(b'%PDF'):continue
   with tempfile.TemporaryDirectory() as d:
    p=Path(d)/'a.pdf';p.write_bytes(r.content)
    text=subprocess.run(['pdftotext','-layout',str(p),'-'],capture_output=True,timeout=25).stdout.decode('utf-8','replace')
   pages=[{'page':i+1,'text':v[:17000]} for i,v in enumerate(text.split('\f')) if re.search('定格内容積|全内容積|外形寸法|質量',v) and re.search(r'kg|㎏',v)]
   out['sources'].append({'url':r.url,'sha256':hashlib.sha256(r.content).hexdigest(),'pages':pages[:5]})
  except Exception as e:out.setdefault('errors',[]).append([u,str(e)])
 return out
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
 for x in ex.map(fetch,req):print('MANUAL '+json.dumps(x,ensure_ascii=False),flush=True)
