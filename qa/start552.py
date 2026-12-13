import json,requests,re,concurrent.futures,hashlib
from bs4 import BeautifulSoup
from pathlib import Path
from urllib.parse import urljoin
req=json.loads(Path('qa/start552-request.json').read_text())
def fetch(x):
 m=x['model']; out={'model':m}
 try:
  r=requests.get(x['manual'],timeout=15,headers={'User-Agent':'Mozilla/5.0'})
  soup=BeautifulSoup(r.content,'html.parser')
  out['official']={'url':r.url,'status':r.status_code,'title':soup.title.get_text(strip=True) if soup.title else '', 'forms':[{'action':f.get('action'),'method':f.get('method'),'inputs':[(i.get('name'),i.get('value'),i.get('type')) for i in f.find_all('input')]} for f in soup.find_all('form')], 'links':[(a.get_text(' ',strip=True),urljoin(r.url,a.get('href',''))) for a in soup.find_all('a',href=True) if re.search(r'同意|PDF|説明書|download',a.get_text(' ',strip=True)+' '+a['href'],re.I)][:12]}
 except Exception as e:out['officialError']=str(e)
 if x['kakaku']:
  try:
   r=requests.get(x['kakaku'],timeout=15,headers={'User-Agent':'Mozilla/5.0'});s=BeautifulSoup(r.content,'html.parser')
   out['retail']={'url':r.url,'status':r.status_code,'title':s.title.get_text(' ',strip=True) if s.title else '', 'sha256':hashlib.sha256(r.content).hexdigest(),'rows':[[c.get_text(' ',strip=True) for c in tr.find_all(['th','td'])] for tr in s.find_all('tr')][:100]}
  except Exception as e:out['retailError']=str(e)
 return out
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
 for r in pool.map(fetch,req):print('RESEARCH '+json.dumps(r,ensure_ascii=False),flush=True)
