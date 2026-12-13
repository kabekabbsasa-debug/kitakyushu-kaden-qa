import requests,bs4,re,json,hashlib,concurrent.futures,subprocess,tempfile,os
from urllib.parse import urlparse,urljoin
req=json.load(open("qa/toshiba-refrigerator-request.json"))
allowed={"www.toshiba-lifestyle.com","toshiba-lifestyle.com","www.toshiba-living.jp","toshiba-living.jp"}
def get(url):
 if urlparse(url).hostname not in allowed:return None
 try:
  r=requests.get(url,timeout=18,headers={"User-Agent":"Mozilla/5.0"})
  if r.status_code==200 and urlparse(r.url).hostname in allowed and len(r.content)<24000000:return r
 except requests.RequestException:pass
def clean(s):return re.sub(r"\s+"," ",s).strip()
def exact(s,m):return bool(re.search(r"(?<![A-Z0-9-])"+re.escape(m)+r"(?![A-Z0-9-])",s,re.I))
def parse(r):
 s=bs4.BeautifulSoup(r.content,"html.parser")
 rows=[]
 for tr in s.select("tr"):
  a=[clean(x.get_text(" ",strip=True)) for x in tr.find_all(["td","th"],recursive=False)]
  if a:rows.append(a)
 return s,rows
def index(url):
 r=get(url)
 if not r:return []
 s,_=parse(r);out=[]
 for tr in s.select("tr"):
  t=clean(tr.get_text(" ",strip=True))
  m=re.search(r"\bGR-[A-Z0-9]+\b",t)
  dt=re.search(r"(20\d{2})年\s*(\d{1,2})月",t)
  if not m or not dt:continue
  links=[urljoin(r.url,a["href"]) for a in tr.select("a[href]") if "説明書" in a.get_text(" ",strip=True) or ".pdf" in a["href"].lower()]
  out.append(dict(model=m.group(),year=int(dt.group(1)),month=int(dt.group(2)),url=r.url,manual_links=links,text=t))
 return out
def pdf(url,models):
 r=get(url)
 if not r:return None
 if not r.content.startswith(b"%PDF"):
  s=bs4.BeautifulSoup(r.content,"html.parser")
  for a in s.select("a[href],iframe[src]"):
   u=urljoin(r.url,a.get("href") or a.get("src"))
   if ".pdf" in u.lower():
    z=get(u)
    if z and z.content.startswith(b"%PDF"):r=z;break
 if not r.content.startswith(b"%PDF"):return None
 with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
  f.write(r.content);f.flush()
  txt=subprocess.run(["pdftotext","-layout",f.name,"-"],capture_output=True,timeout=30).stdout.decode("utf-8","replace")
 pages=[]
 for i,p in enumerate(txt.split("\f")):
  if re.search(r"定格内容積|外形寸法|質量|仕様\s*$",p,re.M) or i==0:pages.append(dict(page=i+1,text=p[:16000]))
 return dict(url=r.url,sha256=hashlib.sha256(r.content).hexdigest(),matched=[m for m in models if exact(re.sub(r"(?<=\w)\s+(?=\w)","",txt),m) or exact(txt,m)],pages=pages[:16])
urls=["https://www.toshiba-living.jp/search_name_list.php?C=3&I="+str(i)+"&S=2&m%5B0%5D=1&q%5B0%5D=GR" for i in range(0,750,25)]
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex: allindex=[v for a in ex.map(index,urls) for v in a]
lookup={}
for x in allindex:lookup.setdefault(x["model"],[]).append(x)
shared=[]
for u in req["discovery_urls"]:
 r=get(u)
 if not r:continue
 s,rows=parse(r)
 links=[dict(url=urljoin(r.url,a["href"]),text=clean(a.get_text(" ",strip=True))) for a in s.select("a[href]") if re.search(r"GR-[A-Z0-9]+",a.get_text(" ",strip=True),re.I)]
 shared.append(dict(url=r.url,models=sorted(set(re.findall(r"\bGR-[A-Z0-9]+\b",s.get_text(" ",strip=True),re.I))),links=links,rows=rows))
def collect(m):
 records=[]
 bases=[m]
 if m.endswith("L"):bases.append(m[:-1])
 for k in dict.fromkeys(bases):
  for path in ["/spec/","/"]:
   u="https://www.toshiba-lifestyle.com/jp/refrigerators/"+k.lower()+path
   r=get(u)
   if not r:continue
   s,rows=parse(r);title=clean(s.title.get_text()) if s.title else ""
   if not exact(title,k) and not exact(" ".join(x.get_text(" ",strip=True) for x in s.select("h1")),k):continue
   records.append(dict(url=r.url,title=title,sha256=hashlib.sha256(r.content).hexdigest(),rows=rows,model_mentions=sorted(set(re.findall(r"\bGR-[A-Z0-9]+\b",s.get_text(" ",strip=True),re.I))),dates=[clean(x) for x in s.stripped_strings if re.search(r"20\d{2}年.{0,15}発売",x)][:15]))
 manuals=[]
 for i in lookup.get(m,[]):
  for u in i["manual_links"][:2]:
   try:
    p=pdf(u,[m]+bases)
    if p:manuals.append(p)
   except Exception:pass
 return dict(model=m,index=lookup.get(m,[]),html=records,manuals=manuals)
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:out=list(ex.map(collect,req["models"]))
for x in out:print("TOSHIBA "+json.dumps(x,ensure_ascii=False,separators=(",",":")),flush=True)
for x in shared:print("TOSHIBASHARED "+json.dumps(x,ensure_ascii=False,separators=(",",":")),flush=True)
print("TOSHIBAINDEX "+json.dumps(allindex,ensure_ascii=False,separators=(",",":")),flush=True)
os.makedirs("harvest",exist_ok=True)
json.dump(dict(models=out,index=allindex,discovery=shared),open("harvest/toshiba.json","w"),ensure_ascii=False)
print("SUMMARY",len(out),sum(any(x["rows"] for x in a["html"]) for a in out),sum(bool(a["index"]) for a in out),sum(bool(a["manuals"]) for a in out),len(allindex),flush=True)
