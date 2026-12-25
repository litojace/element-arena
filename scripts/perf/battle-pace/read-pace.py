"""read.py FILE [layers N]: medians per run, and the biggest layers (screens filled a frame)."""
import json,sys,statistics as st,re
from collections import defaultdict
rows=[json.loads(l) for l in open(sys.argv[1])]
med=st.median; mean=st.mean
print(f"{'tag':10}{'court':17}{'mode':6}{'lvl':7}{'worn':6}{'q':7}{'draws':>6}{'tris':>8}{'area':>7}{'ms':>7}{'js':>6}{'step':>6}{'binds':>6}{'tgt':>5}{'upl':>5}{'livUp':>6}{'shown':>6}{'top':>5}{'glow':>6}{'part':>5}")
layers={}
for r in rows:
    R=r['rows']; g=lambda f: mean(f(x) for x in R)
    area=g(lambda x:sum(v[0] for v in x['by'].values())); tri=g(lambda x:sum(v[1] for v in x['by'].values()))
    L=defaultdict(lambda:[0,0])
    for x in R:
        for k,v in x['by'].items():
            k=re.sub(r'\|[-\d.]+\|',lambda m:m.group(0),k); L[k][0]+=v[0]/len(R); L[k][1]+=v[1]/len(R)
    layers[(r['tag'],r['court'],r['mode'],r['level'],r['worn'],len(layers))]=L
    print(f"{r['tag']:10}{r['court']:17}{r['mode']:6}{r['level']:7}{r['worn']:6}{R[0].get('quality') or '?':7}{g(lambda x:x['draws']):6.0f}{tri:8.0f}{area:7.2f}{med(x['ms'] for x in R):7.2f}{med(x['js'] for x in R):6.2f}{med(s for x in R for s in x['steps']):6.2f}{g(lambda x:x['binds']):6.0f}{g(lambda x:x['targets']):5.0f}{g(lambda x:x['uploads']):5.1f}{g(lambda x:(x['live'] or {}).get('uploads',0)):6.1f}{g(lambda x:x['shown']):6.0f}{g(lambda x:x['top']):5.0f}{g(lambda x:(x.get('fx') or {}).get('glowCover',0)):6.2f}{g(lambda x:(x.get('fx') or {}).get('particles',0)):5.0f}")
if len(sys.argv)>3:
    for k,L in layers.items():
        print('\n',*k[:5])
        for n,v in sorted(L.items(),key=lambda t:-t[1][0])[:int(sys.argv[3])]: print(f"  {v[0]:7.3f} screens {v[1]:7.0f} tris  {n}")
