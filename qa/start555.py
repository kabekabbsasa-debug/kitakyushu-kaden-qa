import json,requests,concurrent.futures,hashlib,re,subprocess,tempfile
from bs4 import BeautifulSoup
from pathlib import Path
from urllib.parse import urljoin,urlparse
req=json.loads(Path('qa/start555-request.json').read_text())
def get(x):
 m=x['model'];u=x['manual'];out={'model':m,'url':u}
 try:
  with requests.Session() as s:
   s.headers.update({'User-Agent':'Mozilla/5.0'})
   r=s.get(u,timeout=20);r.raise_for_status()
   soup=BeautifulSoup(r.content,'html.parser')
   form=next((f for f in soup.find_all('form') if f.find('input',attrs={'name':'YN'})),None)
   if form is None:return dict(out,error='no download form')
   # Use the published document download form, without changing its access settings.
   data={i.get('name'):i.get('value','') for i in form.find_all('input') if i.get('name') and i.get('type')=='hidden'}
   data['YN']='Y'
   r=s.post(urljoin(r.url,form.get('action')),data=data,headers={'Referer':u},timeout=25)
   r.raise_for_status()
   out['landing']=r.url
   if not r.content.startswith(b'%PDF'):
    soup=BeautifulSoup(r.content,'html.parser')
    links=[(a.get_text(' ',strip=True),urljoin(r.url,a['href'])) for a in soup.find_all('a',href=True)]
    out['links']=links
    out['title']=soup.title.get_text(' ',strip=True) if soup.title else ''
    pdfs=[v for k,v in links if re.search(r'\.pdf(?:\?|$)|説明書をダウンロード|PDFを開く',v+' '+k,re.I) and urlparse(v).hostname in {'www.toshiba-living.jp','toshiba-living.jp','www.toshiba-lifestyle.com'}]
    if not pdfs:return out
    r=s.get(pdfs[0],timeout=25);r.raise_for_status()
   if not r.content.startswith(b'%PDF'):return dict(out,error='not PDF')
   with tempfile.TemporaryDirectory() as d:
    p=Path(d)/'a.pdf';p.write_bytes(r.content)
    raw=subprocess.run(['pdftotext','-layout',str(p),'-'],capture_output=True,timeout=25).stdout.decode('utf-8','replace')
   pages=[{'page':i+1,'text':v[:22000]} for i,v in enumerate(raw.split('\f')) if re.search(r'定格内容積|製品質量|本体質量|外形寸法|定格内容積',v) and ('仕様' in v or 'kg' in v)]
   out.update(pdf=r.url,sha256=hashlib.sha256(r.content).hexdigest(),pages=pages[:10])
   return out
 except Exception as e:return dict(out,error=str(e))
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
 for a in ex.map(get,req):print('MANUAL '+json.dumps(a,ensure_ascii=False),flush=True)
