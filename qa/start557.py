import requests,json,re,hashlib,concurrent.futures
from bs4 import BeautifulSoup
from pathlib import Path
from urllib.parse import urljoin
req=json.loads(Path('qa/start557-request.json').read_text())
head={'User-Agent':'Mozilla/5.0'}
def get(u):
 r=requests.get(u,headers=head,timeout=15);r.raise_for_status();return r,BeautifulSoup(r.content,'html.parser')
new={}
for u in ['https://aqua-has.com/fridge/product/','https://aqua-has.com/product/product-series/refrigerator/']:
 try:
  r,s=get(u)
  for a in s.find_all('a',href=True):
   for m in re.findall(r'AQR-[A-Z0-9]+',a.get_text(' ',strip=True).upper()):
    link=urljoin(r.url,a['href'])
    if '/product/' in link or '/fridge/' in link:new[m]=link
 except Exception as e:print('INDEX_ERROR '+str(e))
print('DISCOVERY '+json.dumps(new,ensure_ascii=False),flush=True)
def fetch(m):
 out={'model':m,'pages':[]}
 stem=m[4:].lower()
 urls=list(dict.fromkeys(([new[m]] if m in new else [])+['https://aqua-has.com/product/'+stem+'/','https://aqua-has.com/fridge/'+stem+'/']+(['https://aqua-has.com/product/'+stem[:-1]+'/','https://aqua-has.com/fridge/'+stem[:-1]+'/'] if stem.endswith('l') else [])))
 for u in urls:
  try:
   r,s=get(u)
   title=s.title.get_text(' ',strip=True) if s.title else ''
   rows=[[c.get_text(' ',strip=True) for c in tr.find_all(['th','td'])] for tr in s.find_all('tr')]
   dl=[[dt.get_text(' ',strip=True),dt.find_next_sibling('dd').get_text(' ',strip=True)] for dt in s.find_all('dt') if dt.find_next_sibling('dd')]
   pdfs=[urljoin(r.url,a['href']) for a in s.find_all('a',href=True) if '.pdf' in a['href'].lower()]
   for el in s(['script','style','noscript','header','footer']):el.decompose()
   txt=s.get_text(' ',strip=True)
   if m not in txt.upper():continue
   out['pages'].append(dict(url=r.url,title=title,sha256=hashlib.sha256(r.content).hexdigest(),rows=rows[:150],dl=dl[:100],text=txt[:18000],pdfs=pdfs[:30]))
   if ('質量' in txt or '重量' in txt) and ('外形寸法' in txt or '外形サイズ' in txt):break
  except Exception as e:out.setdefault('errors',[]).append([u,str(e)])
 return out
with concurrent.futures.ThreadPoolExecutor(max_workers=14) as ex:
 for x in ex.map(fetch,list(dict.fromkeys(req['models']+[m for m in new if m not in req['known']]))):print('AQUA '+json.dumps(x,ensure_ascii=False),flush=True)
