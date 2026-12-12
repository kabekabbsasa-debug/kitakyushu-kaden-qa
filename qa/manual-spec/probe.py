"""Read public manufacturer manuals. Never upload PDFs or copy raw manual text."""
import json, re, time, hashlib
from pathlib import Path
from urllib.parse import urljoin, urlparse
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
NUM=re.compile(r"(?<![A-Za-z0-9])\d+(?:[.,]\d+)?")
TAGS={"mass":re.compile("質量|重量"),"dimensions":re.compile("外形寸法|寸法|高さ|幅|奥行"),"voltage":re.compile("電源|電圧"),"cooling":re.compile("冷房能力|冷房消費電力"),"heating":re.compile("暖房能力|暖房消費電力"),"efficiency":re.compile("APF|通年エネルギー消費効率"),"annual":re.compile("期間消費電力量")}
def analyze(body,model):
    # Output only model codes, table coordinates, field types and numeric values.
    with fitz.open(stream=body,filetype="pdf") as doc:
        all_models=set(); candidates=[]
        for i,page in enumerate(doc):
            text=page.get_text()
            found=set(m.upper().replace("－","-") for m in MODEL.findall(text))
            all_models.update(found)
            if not (TAGS["mass"].search(text) or TAGS["dimensions"].search(text)): continue
            facts=[]
            for line in text.splitlines():
                fields=[k for k,p in TAGS.items() if p.search(line)]
                nums=NUM.findall(line)
                if fields and nums: facts.append({"fields":fields,"numbers":nums[:24]})
            tables=[]
            try:
                for t in page.find_tables().tables:
                    data=t.extract()
                    rows=[]
                    for row in data:
                        cells=[str(c or "") for c in row]
                        joined=" ".join(cells)
                        f=[k for k,p in TAGS.items() if p.search(joined)]
                        ids=MODEL.findall(joined)
                        if f or ids:
                            rows.append({"fields":f,"models":ids,"numbers_by_cell":[NUM.findall(c) for c in cells]})
                    if rows: tables.append(rows[:35])
            except Exception: pass
            if facts or tables:
                candidates.append({"page":i+1,"model_codes":sorted(found),"facts":facts[:24],"tables":tables[:3]})
        return {"pdf_pages":len(doc),"sha256":hashlib.sha256(body).hexdigest(),"model_codes":sorted(all_models),"exact_model_present":model in all_models or any(m.startswith(model+"-") for m in all_models),"specification_candidates":candidates[:8]}
results=[]
def save():
    OUT.write_text(json.dumps(results,ensure_ascii=False,indent=2))
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    try:
        for target in TARGETS:
            result={**target,"status":"failed"}
            try:
                link,body=http_probe(target["url"])
                method="http"
                if body is None:
                    link,body=browser_probe(browser,target["url"]);method="browser"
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
