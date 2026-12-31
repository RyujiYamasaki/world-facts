import json,re
d=json.load(open('data/wdi.json'))
ART={'BHS':'Bahamas','BRN':'Brunei','CIV':"Côte d’Ivoire",'COD':'DR Congo','COG':'Republic of the Congo','CUW':'Curaçao','EGY':'Egypt','FSM':'Micronesia','GMB':'Gambia','HKG':'Hong Kong','IRN':'Iran','KGZ':'Kyrgyzstan','KOR':'South Korea','LAO':'Laos','MAC':'Macao','MAF':'Saint Martin (French part)','NRU':'Nauru','PRI':'Puerto Rico','PRK':'North Korea','RUS':'Russia','SOM':'Somalia','STP':'São Tomé and Príncipe','SVK':'Slovakia','SYR':'Syria','TUR':'Türkiye','VEN':'Venezuela','VIR':'U.S. Virgin Islands','VNM':'Vietnam','YEM':'Yemen','KNA':'Saint Kitts and Nevis','LCA':'Saint Lucia','VCT':'Saint Vincent and the Grenadines'}
cc=[[c[0],ART.get(c[0],c[2]),c[3]] for c in d['cc']]; ids={c[0] for c in cc}
D=d['data'];out=[]
def drop(k,c,test=lambda v:True):
    s=D[k].get(c,{})
    for y in [y for y,v in s.items() if test(v)]: out.append((k,c,y,s.pop(y)))
drop('GC.TAX.TOTL.GD.ZS','SOM'); [drop('GC.TAX.TOTL.GD.ZS',c,lambda v:v>50) for c in ids]; drop('SE.XPD.TOTL.GD.ZS','ZWE',lambda v:v>50); [drop('SE.XPD.TOTL.GD.ZS',c,lambda v:v==0) for c in ids]; drop('EN.GHG.CO2.PC.CE.AR5','PLW')
for c in ids: 
    s=D['EN.GHG.CO2.PC.CE.AR5'].get(c,{})
    if s and max(s.values())==0: drop('EN.GHG.CO2.PC.CE.AR5',c)
REG=['WLD','EAS','ECS','LCN','MEA','NAC','SAS','SSF'];Y=list(map(str,range(2000,2026)))
L=['measure,place,'+','.join(Y)]
f=lambda v:'' if v is None else ('%.8g'%v if abs(v)<1e5 else str(int(v)))
for k,m in D.items():
    for c in REG+[x[0] for x in cc]:
        s=m.get(c,{})
        if s:
            assert set(s)<=set(Y),(k,c,s.keys())
            v=[s.get(y) for y in Y]
            if k in('NY.GDP.MKTP.CD',): v=[None if x is None else x/1e6 for x in v]
            L.append(k+','+c+','+','.join('' if x is None else (str(int(x)) if k in('SP.POP.TOTL','NY.GDP.MKTP.CD') else f(x)) for x in v))
open('site/facts.csv','w').write('\n'.join(L)+'\n')
open('site/places.js','w').write('// [code, name, region]. Names shortened from the World Bank country list.\nconst PLACES='+json.dumps(sorted(cc,key=lambda c:c[1]),ensure_ascii=False).replace('], [','],\n[')+';\n')
print(len(L));print({(k,c) for k,c,_,_ in out})
