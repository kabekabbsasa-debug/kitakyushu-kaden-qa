"""Read public manufacturer manuals. Never upload PDFs or copy raw manual text."""
import json, re, time, hashlib
from pathlib import Path
from urllib.parse import urljoin, urlparse, urlencode
import requests, fitz
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

TARGETS=json.loads(Path("qa/manual-spec/targets.json").read_text())
OUT=Path("manual-probe-results.json")
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
def safe(url):
    return urlparse(url).scheme=="https" and urlparse(url).hostname in {"www.toshiba-living.jp","toshiba-living.jp"}
def get(session,url,**kwargs):
    if not safe(url): raise ValueError("unapproved domain")
    r=session.get(url,timeout=18,**kwargs)
    if not safe(r.url): raise ValueError("unexpected redirect")
    return r
def pdf_links(html,url):
    soup=BeautifulSoup(html,"html.parser")
    links=[]
    for a in soup.select("a[href]"):
        href=urljoin(url,a["href"])
        if safe(href) and ("manual.pdf" in href or urlparse(href).path.lower().endswith(".pdf")):
            links.append(href)
    return list(dict.fromkeys(links))
def find_landing(model):
    # Use the manufacturer's public model-search endpoint and require an exact row.
    url="https://www.toshiba-living.jp/search_name_list.php?"+urlencode({"C":2,"I":0,"S":1,"m[0]":2,"q[0]":model})
    with requests.Session() as s:
        s.headers["User-Agent"]=UA
        r=get(s,url)
        soup=BeautifulSoup(r.text,"html.parser")
        for tr in soup.select("tr"):
            cells=[c.get_text(" ",strip=True) for c in tr.select("td")]
            if model not in cells: continue
            for a in tr.select("a[href]"):
                href=urljoin(r.url,a["href"])
                if safe(href) and "rev.php?" in href: return href
        # Alternate markup: exact model text, limited ancestor lookup.
        for node in soup.find_all(string=lambda t:t and t.strip()==model):
            for parent in list(node.parents)[:4]:
                links=[urljoin(r.url,a["href"]) for a in parent.select("a[href]") if "rev.php?" in a["href"]]
                if len(set(links))==1 and safe(links[0]): return links[0]
    return None
def http_probe(url):
    with requests.Session() as s:
        s.headers["User-Agent"]=UA
        r=get(s,url); soup=BeautifulSoup(r.text,"html.parser")
        links=pdf_links(r.text,r.url)
        if not links:
            form=next((f for f in soup.select("form") if f.select_one("input[name=YN]")),None)
            if form:
                action=urljoin(r.url,form.get("action",""))
                if not safe(action): raise ValueError("unexpected form destination")
                data={i["name"]:i.get("value","") for i in form.select("input[name]") if i.get("type","").lower() not in ("submit","button","checkbox","radio")}
                data["YN"]="Y"
                r=s.post(action,data=data,headers={"Referer":r.url},timeout=18)
                if not safe(r.url): raise ValueError("unexpected consent redirect")
                links=pdf_links(r.text,r.url)
        for link in links:
            try:
                p=get(s,link,headers={"Referer":r.url})
                if p.content.startswith(b"%PDF"): return link,p.content
            except Exception: pass
    return None,None
def browser_probe(browser,url):
    context=browser.new_context(accept_downloads=True,user_agent=UA)
    try:
        page=context.new_page(); page.set_default_timeout(9000)
        page.goto(url,wait_until="domcontentloaded",timeout=18000)
        chk=page.locator('input[name="YN"]')
        if chk.count():
            chk.first.check()
            form=page.locator('form').filter(has=chk.first)
            submit=form.locator('input[type="submit"],button[type="submit"]').first
            submit.click()
            page.wait_for_load_state("domcontentloaded")
        links=pdf_links(page.content(),page.url)
        for link in links:
            try:
                res=context.request.get(link,headers={"Referer":page.url},timeout=18000)
                body=res.body()
                if body.startswith(b"%PDF"): return link,body
            except Exception: pass
        for link in links[:2]:
            try:
                a=page.locator("a[href]").filter(has_text=re.compile("取扱説明書|据付説明書")).first
                with page.expect_download(timeout=9000) as d:
                    a.click()
                body=Path(d.value.path()).read_bytes()
                if body.startswith(b"%PDF"): return link,body
            except Exception: pass
        return None,None
    finally: context.close()
MODEL=re.compile(r"RAS[-－][A-Z0-9]+(?:[-－][A-Z0-9]+)?",re.I)
import unicodedata
NUM=re.compile(r"(?<![A-Za-z0-9])\d+(?:[.,]\d+)?")
PAGES={"RAS-U221DRS":46,"RAS-U221DRKS":46,"RAS-U221DZKS":30,"RAS-U251DXKS":30,"RAS-U221XSY":24,"RAS-U221XKS":24,"RAS-U221XEX":24}
# Keep only factual specification labels, model identifiers, numbers, units, and their coordinates.
LABELS=re.compile(r"室内(?:ユニット|機)|室外(?:ユニット|機)|形\s*名|型\s*番|質\s*量|重\s*量|外形寸法|寸\s*法|高さ|幅|奥行(?:き)?|電\s*源|電\s*圧|単\s*相|冷\s*房|暖\s*房|能\s*力|消費電力|運転電流|電\s*流|通年エネルギー消費効率|APF|期間消費電力量|騒音|畳|定\s*格|最\s*大|最\s*小|周波数|運転音|力率|冷媒|適用床面積|鉄筋|木造|面積|kg|mm|kW|kWh|Hz|dB|[VWAm²㎡]",re.I)
def norm(s):
    return unicodedata.normalize("NFKC",s or "").replace("\u3000"," ")
def fact_fragment(s):
    s=norm(s)
    flat=re.sub(r"\s+","",s)
    if len(flat)<=45 and (MODEL.search(flat) or NUM.search(s) or LABELS.search(s) or flat in ("質","量","電","源","形","名","室","内","外","高","奥","行","冷","暖","房","能","力","寸","法","幅","×","-","~","〜","・","(",")")):
        # Only factual rows/labels from the known spec page; no general manual prose.
        return s.strip()
    vals=MODEL.findall(flat)+[m.group(0) for m in LABELS.finditer(s)]+NUM.findall(s)
    return " ".join(vals)
def analyze(body,model):
    with fitz.open(stream=body,filetype="pdf") as doc:
        all_models=set()
        for page in doc:
            text=norm(page.get_text())
            all_models.update(m.upper().replace("－","-") for m in MODEL.findall(text))
        eligible=[]
        for idx, candidate in enumerate(doc):
            raw=norm(candidate.get_text())
            flat=re.sub(r"\s+","",raw)
            score=sum(bool(re.search(p,flat)) for p in ["質量","外形寸法","通年エネルギー消費効率","標準消費電力","室内ユニット","室外ユニット"])
            if score>=4 and "質量" in flat and "外形寸法" in flat:
                eligible.append((int(model in flat.replace('‒','-').replace('−','-')),score,idx))
        if not eligible: raise ValueError("specification page not found")
        i=max(eligible)[2]
        page=doc[i]
        tables=[]
        try:
            for t in page.find_tables().tables:
                rows=[]
                for row in t.extract():
                    rows.append([fact_fragment(c or "") for c in row])
                tables.append({"bbox":[round(x,2) for x in t.bbox],"rows":rows})
        except Exception as e:
            tables.append({"error":type(e).__name__})
        lines=[]
        for block in page.get_text("dict")["blocks"]:
            if block.get("type")!=0: continue
            for line in block.get("lines",[]):
                for span in line.get("spans",[]):
                    val=fact_fragment(span.get("text",""))
                    if val:
                        lines.append({"x":round(span["bbox"][0],2),"y":round(span["bbox"][1],2),"x1":round(span["bbox"][2],2),"y1":round(span["bbox"][3],2),"v":val})
        lines.sort(key=lambda r:(r["y"],r["x"]))
        return {"pdf_pages":len(doc),"sha256":hashlib.sha256(body).hexdigest(),"model_codes":sorted(all_models),"exact_model_present":model in all_models or any(m.startswith(model+"-") for m in all_models),"specification_candidates":[{"page":i+1,"width":page.rect.width,"height":page.rect.height,"tables":tables,"positioned_facts":lines}]}
results=[]
def save():
    OUT.write_text(json.dumps(results,ensure_ascii=False,indent=2))
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    try:
        for target in TARGETS:
            result={**target,"status":"failed"}
            try:
                url=target.get("url") or find_landing(target["model"])
                if not url: raise ValueError("Exact model search link not found")
                result["resolved_url"]=url
                link,body=http_probe(url)
                method="http"
                if body is None:
                    link,body=browser_probe(browser,url);method="browser"
                if body is None: result["error"]="No PDF response obtained via ordinary download flow."
                else:
                    result.update(analyze(body,target["model"]))
                    result.update({"status":"pdf-retrieved","pdf_url":link,"method":method})
            except Exception as e:
                result["error"]=type(e).__name__
            results.append(result); save()
            print(json.dumps({"model":target["model"],"status":result["status"],"exact_model_present":result.get("exact_model_present"),"spec_pages":[x["page"] for x in result.get("specification_candidates",[])],"error":result.get("error")},ensure_ascii=False),flush=True)
            time.sleep(1.5)
    finally: browser.close()
print("PDF retrieved:",sum(x["status"]=="pdf-retrieved" for x in results),"/",len(TARGETS),flush=True)
