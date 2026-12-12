"""Extract numeric specification facts from public manufacturer manuals only."""
import json,re,hashlib,unicodedata,time
from pathlib import Path
from urllib.parse import urlparse
import requests,fitz
from playwright.sync_api import sync_playwright
T=json.loads(Path("qa/mhi-spec/targets.json").read_text())
OUT=Path("mhi-manual-results.json")
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
def safe(u):
    return urlparse(u).scheme=="https" and urlparse(u).hostname in {"www.mhi-mth.co.jp","mhi-mth.co.jp"}
def norm(s):
    return unicodedata.normalize("NFKC",s or "").replace("−","-").replace("‐","-")
def compact(s):
    return re.sub(r"\s+","",norm(s))
codes=re.compile(r"SR[KC][0-9A-Z]+(?:-[A-Z0-9]+)?")
labels=re.compile(r"冷房|暖房|消費電力|運転電流|電源|外形寸法|質量|通年エネルギー消費効率|APF|室内|室外|高さ|幅|奥行|標準|最大|能力|項目|単位|区分|形式|kg|mm|kW|[WAV]",re.I)
def fact(s):
    s=norm(s).strip()
    if len(s)<=65 and (codes.search(compact(s)) or labels.search(s) or re.search(r"\d",s)):
        return s
    return " ".join(codes.findall(compact(s))+labels.findall(s)+re.findall(r"\d+(?:\.\d+)?",s))
def getpdf(url,browser):
    if not safe(url): raise ValueError("domain")
    try:
        r=requests.get(url,headers={"User-Agent":UA,"Referer":"https://www.mhi-mth.co.jp/manual/?action=manual&category=hc_room"},timeout=22)
        if safe(r.url) and r.content.startswith(b"%PDF"): return r.content,r.url,"http"
    except requests.RequestException: pass
    ctx=browser.new_context(accept_downloads=True,user_agent=UA)
    try:
        res=ctx.request.get(url,timeout=25000)
        body=res.body()
        if safe(res.url) and body.startswith(b"%PDF"): return body,res.url,"browser request"
    except Exception: pass
    finally: ctx.close()
    return None,None,None
def analyze(body,models):
    with fitz.open(stream=body,filetype="pdf") as doc:
        found=set()
        pages=[]
        for i,p in enumerate(doc):
            raw=compact(p.get_text())
            present=sorted(set(codes.findall(raw)))
            found.update(present)
            exact=[m for m in models if m in present or m+"-W" in present]
            if not exact or not ("質量" in raw and "外形寸法" in raw and "消費電力" in raw): continue
            tables=[]
            try:
                for t in p.find_tables().tables:
                    tables.append({"bbox":[round(x,2) for x in t.bbox],"rows":[[fact(c or "") for c in row] for row in t.extract()]})
            except Exception: pass
            facts=[]
            for b in p.get_text("dict")["blocks"]:
                if b.get("type")!=0: continue
                for line in b.get("lines",[]):
                    for span in line.get("spans",[]):
                        val=fact(span.get("text",""))
                        if val:
                            facts.append({"x":round(span["bbox"][0],2),"y":round(span["bbox"][1],2),"x1":round(span["bbox"][2],2),"y1":round(span["bbox"][3],2),"v":val})
            pages.append({"page":i+1,"exact_models":exact,"tables":tables,"positioned_facts":sorted(facts,key=lambda d:(d["y"],d["x"]))})
        return {"sha256":hashlib.sha256(body).hexdigest(),"pdf_pages":len(doc),"model_codes":sorted(found),"specification_candidates":pages,"exact_models_with_spec_page":sorted(set(m for p in pages for m in p["exact_models"]))}
out=[]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    for t in T:
        r={**t,"status":"failed"}
        try:
            body,url,method=getpdf(t["url"],browser)
            if body is None: raise ValueError("no PDF")
            r.update(analyze(body,t["models"]))
            r.update({"status":"pdf-retrieved","pdf_url":url,"method":method})
        except Exception as e: r["error"]=str(e)[:150]
        out.append(r);OUT.write_text(json.dumps(out,ensure_ascii=False,indent=2))
        print(t["file"],r["status"],r.get("exact_models_with_spec_page",[]),flush=True)
        time.sleep(0.6)
    browser.close()
