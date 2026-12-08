import json,runpy
base='apps/cms/src/i18n/translations'
C=runpy.run_path('tools/i18n-work/id_small.py')['C']
T={}; T.update(runpy.run_path('tools/i18n-work/id_tours_1.py')['T']); T.update(runpy.run_path('tools/i18n-work/id_tours_2.py')['T'])
C['tours']={s:{'title':t,**({'excerpt':e} if e else {})} for s,(t,e) in T.items()}
for coll,tr in C.items():
    en=json.load(open(f'{base}/en/{coll}.json')); out=[]; miss=[]
    for e in en:
        t=tr.get(e['slug'])
        if not t: miss.append(e['slug']); continue
        fields={k:t[k] for k in e['fields'] if k in t}
        lost=[k for k in e['fields'] if k not in t]
        if lost: print(coll,e['slug'],'missing fields',lost)
        entry={'id':e['id'],'slug':e['slug'],'hash':e['hash'],'fields':fields}
        if e.get('body'): entry['bodyLater']=True
        out.append(entry)
    json.dump(out,open(f'{base}/id/{coll}.json','w'),ensure_ascii=False,indent=1)
    print(coll,len(out),'of',len(en),'missing:',miss)
