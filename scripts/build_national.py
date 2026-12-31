# Makes site/national/ from data/national/: index.js (which places have numbers, and the latest ones) and one JSON file per place.
# Stops if a series and its numbers do not match up.
import csv,json,re,os,collections
src='data/national/';out='site/national/';os.makedirs(out,exist_ok=True)
ORDER=['inflation','unemployment','gdp-growth','wages','population','births','deaths','life-expectancy']
S=json.load(open(src+'national-series.json'));V=collections.defaultdict(list)
for r in csv.DictReader(open(src+'national.csv')):
    assert re.fullmatch(r'\d{4}(-Q[1-4]|-(0[1-9]|1[0-2]))?',r['period']),r
    V[r['place'],r['measure']].append([r['period'],float(r['value'])])
missing=collections.defaultdict(list)
for r in csv.DictReader(open(src+'national-missing.csv')): missing[r['place']].append(r['reason'])
P=collections.defaultdict(list);seen=set()
for s in S:
    k=(s['place'],s['measure']);assert k not in seen,k;seen.add(k)
    v=sorted(V.get(k,[]));assert v,('no numbers',k);assert len({x[0] for x in v})==len(v),('repeated period',k);assert len({len(x[0]) for x in v})==1,('mixed periods',k)
    for f in('office','title','unit','definition','page','license','license_url','retrieved'): assert s.get(f),('missing '+f,k)
    assert all(isinstance(x,str) for x in s.values()),('not text',k,[f for f in s if not isinstance(s[f],str)])
    assert s['page'].startswith('https://') and s['license_url'].startswith('https://'),k
    u=s['unit']
    if u.startswith('thousand '): u=u[9:];v=[[p,round(x*1000,6)] for p,x in v]
    assert u in('%','people','years') or re.fullmatch(r'[A-Z]{3} per (hour|week|month|year)',u),(u,k)
    if u=='people': v=[[p,round(x)] for p,x in v]
    P[k[0]].append({**{f:s.get(f,'') for f in('measure','office','title','definition','adjusted','frequency','page','license','license_url','credit','computed','note','retrieved')},'unit':u,'v':v})
assert set(V)==seen,('numbers without a series',set(V)-seen)
key=lambda s:(ORDER.index(s['measure']) if s['measure'] in ORDER else 99,s['measure'])
index={}
for f in os.listdir(out): os.remove(out+f)
for c,l in sorted(P.items()):
    l.sort(key=key);json.dump({'series':l,'missing':missing[c]},open(out+c.lower()+'.json','w'),ensure_ascii=False,separators=(',',':'))
    office=collections.Counter(s['office'] for s in l).most_common(1)[0][0]
    index[c]=[office,{s['measure']:[s['unit'],*s['v'][-1]] for s in l}]
open(out+'index.js','w').write('// Made by scripts/build_national.py. Places with numbers from their own statistics office: [office, {measure: [unit, period, latest value]}]\nconst NATIONAL='+json.dumps(index,ensure_ascii=False).replace('], "','],\n"')+';\n// Why some places without numbers have none\nconst NATIONAL_WHY='+json.dumps({c:' '.join(r) for c,r in sorted(missing.items()) if c not in P},ensure_ascii=False)+';\n')
print(len(index),'places,',len(S),'series,',sum(map(len,V.values())),'numbers')
