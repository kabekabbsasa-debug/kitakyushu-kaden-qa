import requests,bs4,re,json,hashlib,concurrent.futures,subprocess,tempfile,os,threading
from urllib.parse import urlparse,urljoin
req=json.load(open("qa/panasonic-refrigerator-official-request.json"))
models=req["models"]
allowed={"panasonic.jp","www.panasonic.jp","sumai.panasonic.jp","news.panasonic.com"}
cache={}
lock=threading.Lock()
def get(url):
 if urlparse(url).hostname not in allowed:return None
 with lock:
  if url in cache:return cache[url]
 try:
  r=requests.get(url,timeout=14,headers={"User-Agent":"Mozilla/5.0"},stream=True)
  if r.status_code!=200 or urlparse(r.url).hostname not in allowed:return None
  data=b""
  for chunk in r.iter_content(65536):
   data+=chunk
   if len(data)>16000000:return None
  item=(r.url,data,r.headers.get("content-type",""))
  with lock:cache[url]=item
  return item
 except requests.RequestException:return None
def clean(s):return re.sub(r"\s+"," ",s).strip()
def exact(s,m):return bool(re.search(r"(?<![A-Z0-9-])"+re.escape(m)+r"(?![A-Z0-9-])",s))
def html(url):
 r=get(url)
 if not r or r[1].startswith(b"%PDF"):return None
 soup=bs4.BeautifulSoup(r[1],"html.parser")
 return r,soup
def record(r,soup):
 title=clean(soup.title.get_text()) if soup.title else ""
 h1=" ".join(clean(x.get_text(" ",strip=True)) for x in soup.select("h1"))
 rows=[]
 for t in soup.select("table"):
  for tr in t.select("tr"):
   c=[clean(x.get_text(" ",strip=True)) for x in tr.find_all(["th","td"],recursive=False)]
   if c:rows.append(c)
 dates=[]
 for s in soup.stripped_strings:
  if re.search(r"20[12]\d\s*年\s*\d{1,2}\s*月.{0,15}発売|発売日\s*[：:]?\s*20[12]\d",s):dates.append(clean(s))
 for a in re.finditer(r'"(?:releaseDate|datePublished)"\s*:\s*"([^"]+)"',soup.decode()):dates.append(a.group(0))
 return dict(url=r[0],sha256=hashlib.sha256(r[1]).hexdigest(),title=title,h1=h1,rows=rows,release_candidates=dates[:20])
def pdf(url,targets):
 r=get(url)
 if not r or not r[1].startswith(b"%PDF"):return None
 try:
  with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
   f.write(r[1]);f.flush()
   p=subprocess.run(["pdftotext","-layout",f.name,"-"],capture_output=True,timeout=25)
   txt=p.stdout.decode("utf-8","replace")
  pages=txt.split("\f")
  relevant=[]
  for i,page in enumerate(pages):
   if any(exact(page,m) for m in targets) or re.search(r"定格内容積|外形寸法|質量|仕様\s*$",page,re.M):
    relevant.append({"page":i+1,"text":page[:16000]})
  return dict(url=r[0],sha256=hashlib.sha256(r[1]).hexdigest(),matched_models=[m for m in targets if exact(txt,m)],pages=relevant[:14])
 except Exception as e:return dict(url=url,error=str(e))
def collect(m):
 bases=[m]
 if m.endswith("L"):bases.append(m[:-1])
 if m=="NR-J41SL":bases.append("NR-J41SC")
 if m=="NR-J41RL":bases.append("NR-J41RC")
 records=[];manual_links={}
 for k in dict.fromkeys(bases):
  for url in ["https://panasonic.jp/reizo/products/"+k+"/spec.html","https://panasonic.jp/reizo/products/"+k+".html","https://panasonic.jp/reizo/products/"+k+"/support.html","https://panasonic.jp/p-db/"+k+".html","https://panasonic.jp/p-db/"+k+"_spec.html","https://panasonic.jp/p-db/"+k+"_manualdl.html"]:
   h=html(url)
   if not h:continue
   r,s=h;rec=record(r,s)
   # retain exact or explicitly paired source; never assign specs automatically
   if exact(rec["title"]+" "+rec["h1"],k) or exact(s.get_text(" ",strip=True),m):
    records.append(rec)
   for a in s.select("a[href]"):
    u=urljoin(r[0],a["href"]);label=clean(a.get_text(" ",strip=True))
    if urlparse(u).hostname in allowed and (".pdf" in u.lower() or "manualdl" in u.lower()) and ("取扱説明書" in label or "manualdl" in u.lower()):
     manual_links[u]=label
 manuals=[]
 for u,label in list(manual_links.items())[:5]:
  d=pdf(u,[m]+bases)
  if d:d["link_label"]=label;manuals.append(d)
 return {"model":m,"html":records,"manuals":manuals,"exact_spec":any(exact(x["title"]+" "+x["h1"],m) and x["rows"] for x in records)}
shared=[]
for url in req["discovery_urls"]:
 h=html(url)
 if not h:continue
 r,s=h;rec=record(r,s)
 rec["models"]=sorted(set(re.findall(r"(?<![A-Z0-9-])NR-[A-Z0-9]{3,}(?![A-Z0-9-])",s.get_text(" ",strip=True))))
 rec["dated_model_text"]=[clean(a.get_text(" ",strip=True)) for a in s.select("li,tr") if re.search(r"NR-[A-Z0-9]{3,}",a.get_text(" ",strip=True)) and re.search(r"20[12]\d|発売",a.get_text(" ",strip=True))][:200]
 shared.append(rec)
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
 out=list(ex.map(collect,models))
for x in out:print("PANACOMP "+json.dumps(x,ensure_ascii=False,separators=(",",":")),flush=True)
for x in shared:print("PANASHARED "+json.dumps(x,ensure_ascii=False,separators=(",",":")),flush=True)
os.makedirs("harvest",exist_ok=True)
json.dump({"models":out,"discovery":shared},open("harvest/panasonic-complement.json","w"),ensure_ascii=False)
print("SUMMARY",len(out),sum(x["exact_spec"] for x in out),sum(bool(x["manuals"]) for x in out),len(shared),flush=True)
