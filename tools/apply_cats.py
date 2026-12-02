import json, os, urllib.request
K=os.environ["K"]; B="https://cms.bali.day/api"
def req(method, path, body=None):
    r=urllib.request.Request(B+path, method=method, data=json.dumps(body).encode() if body is not None else None,
        headers={"Authorization":f"users API-Key {K}","Content-Type":"application/json"})
    with urllib.request.urlopen(r, timeout=60) as resp: return json.load(resp)
plan=json.load(open('/tmp/cat_plan.json'))
ids={}
for slug,title,desc,_ in plan["cats"]:
    found=req("GET", f"/categories?where[slug][equals]={slug}&limit=1&depth=0")["docs"]
    doc=found[0] if found else req("POST","/categories",{"title":title,"slug":slug,"description":desc})["doc"]
    ids[slug]=doc["id"]
print("categories:",ids)
n=0
for tid,slugs in plan["assign"].items():
    if not slugs: continue
    req("PATCH", f"/tours/{tid}?depth=0", {"categories":[ids[s] for s in slugs]}); n+=1
print("tours tagged:",n)
