import requests,json,re,hashlib,concurrent.futures
from bs4 import BeautifulSoup
from pathlib import Path
from urllib.parse import urljoin
req=json.loads(Path('qa/start556-request.json').read_text())
headers={'User-Agent':'Mozilla/5.0'}
def get(u):
 r=requests.get(u,headers=headers,timeout=20);r.raise_for_status();return r,BeautifulSoup(r.content,'html.parser')
known=set(req['known'])
new={}
for u in ['https://jp.sharp/reizo/lineup/','https://jp.sharp/reizo/compare/']:
 try:
  r,s=get(u)
  for a in s.find_all('a',href=True):
   m=re.search(r'SJ-[A-Z0-9]+',a.get_text(' ',strip=True))
   if m and re.search(r'/reizo/products/',a['href']):new[m[0]]=urljoin(r.url,a['href'])
 except Exception as e:print('INDEX_ERROR '+str(e))
print('DISCOVERY '+json.dumps(new,ensure_ascii=False))
def fetch(m):
 base='https://jp.sharp/reizo/products/'+m.lower().replace('-','')+'/'
 out={'model':m,'pages':[]}
 for u in [base+'spec/',base,'https://jp.sharp/support/refrigerator/product/'+m.lower().replace('-','')+'.html']:
  try:
   r,s=get(u)
   title=s.title.get_text(' ',strip=True) if s.title else ''
   if m not in title.upper() and not any(m in h.get_text(' ',strip=True).upper() for h in s.find_all(['h1','h2'])):continue
   rows=[[c.get_text(' ',strip=True) for c in tr.find_all(['th','td'],recursive=False)] for tr in s.find_all('tr')]
   for el in s(['script','style','noscript','header','footer']):el.decompose()
   txt=s.get_text(' ',strip=True)
   out['pages'].append(dict(url=r.url,title=title,sha256=hashlib.sha256(r.content).hexdigest(),rows=rows[:150],text=txt[:20000]))
   if len(out['pages'])>=2:break
  except Exception as e:out.setdefault('errors',[]).append([u,str(e)])
 return out
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
 for x in ex.map(fetch,list(dict.fromkeys(req['models']+[m for m in new if m not in known]))):print('SHARP '+json.dumps(x,ensure_ascii=False),flush=True)
