import requests,bs4,re,json,hashlib,concurrent.futures,os
from urllib.parse import urlparse
q=json.load(open("qa/toshiba-refrigerator-supplement.json"))
allowed={"www.toshiba-lifestyle.com","toshiba-lifestyle.com","www.japanet.co.jp","www.yamada-denkiweb.com","kakaku.com"}
def get(url):
 try:
  r=requests.get(url,timeout=20,headers={"User-Agent":"Mozilla/5.0"})
  if r.status_code==200 and urlparse(r.url).hostname in allowed:return r
 except requests.RequestException:pass
def clean(s):return re.sub(r"\s+"," ",s).strip()
def exact(s,m):return bool(re.search(r"(?<![A-Z0-9-])"+re.escape(m)+r"(?![A-Z0-9-])",s,re.I))
def retrieve(m,u):
 r=get(u)
 if not r:return dict(model=m,url=u,status="unavailable")
 s=bs4.BeautifulSoup(r.content,"html.parser")
 title=clean(s.title.get_text()) if s.title else ""
 headings=" ".join(clean(h.get_text(" ",strip=True)) for h in s.select("h1"))
 rows=[]
 for tr in s.select("tr"):
  a=[clean(x.get_text(" ",strip=True)) for x in tr.find_all(["td","th"],recursive=False)]
  if a:rows.append(a)
 texts=[]
 for t in s.stripped_strings:
  v=clean(t)
  if len(v)<300 and re.search(r"\bGR-[A-Z0-9]+\b|左開き|右開き|共通仕様|同じです|本体サイズ|据付必要寸法|重量[:：]|総有効内容量|冷蔵室容量|冷凍室容量|製氷室容量|野菜室容量|ドア数[:：]|ドアタイプ|年間消費電力量[:：]",v,re.I):texts.append(v)
 return dict(model=m,url=r.url,title=title,headings=headings,exact=exact(title+" "+headings,m),sha256=hashlib.sha256(r.content).hexdigest(),rows=rows,texts=list(dict.fromkeys(texts))[:100])
def work(pair):
 m,u=pair
 return retrieve(m,u)
tasks=list(q["retail"].items())
for m in q["new_models"]:
 k=m[:-1] if m.endswith("L") else m
 for base in dict.fromkeys([m,k]):
  for suffix in ["/spec/","/"]:tasks.append((m,"https://www.toshiba-lifestyle.com/jp/refrigerators/"+base.lower()+suffix))
for m in q["paired"]:
 k=m[:-1]
 tasks.append((m,"https://www.toshiba-lifestyle.com/jp/refrigerators/"+k.lower()+"/spec/"))
 tasks.append((m,"https://www.toshiba-lifestyle.com/jp/refrigerators/"+k.lower()+"/"))
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:out=list(ex.map(work,tasks))
for x in out:print("TOSHSUP "+json.dumps(x,ensure_ascii=False,separators=(",",":")),flush=True)
os.makedirs("harvest",exist_ok=True)
json.dump(out,open("harvest/supplement.json","w"),ensure_ascii=False)
print("SUMMARY",len(out),sum(bool(a.get("rows")) for a in out),flush=True)
