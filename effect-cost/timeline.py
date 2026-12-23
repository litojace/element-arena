"""timeline.py MAIN.jsonl OURS.jsonl id [slot..]: each sampled frame of a move, main beside ours: extra ms of fill and of edges
(the model of table18.py), and the layers ours pays for most."""
import json,sys,collections
def load(p): return {(r['id'],str(r['slot'])):r['rows'] for r in map(json.loads,open(p))}
A,B=load(sys.argv[1]),load(sys.argv[2]); who=sys.argv[3]
def parts(x): v=x['by'].values(); return sum(a[0] for a in v)*11.5/1e6, sum(a[3]*39+a[4]*28 for a in v if len(a)>4)/1e6
for k in sorted(B):
    if k[0]!=who or (len(sys.argv)>4 and k[1] not in sys.argv[4:]): continue
    print(k)
    for n,R in(('main',A[k]),('ours',B[k])):
        i=parts(R[0]); e=[parts(r) for r in R[1:]]
        print(f"  {n} fill  "+' '.join(f"{a-i[0]:4.1f}" for a,_ in e)); print(f"  {n} edge  "+' '.join(f"{b-i[1]:4.1f}" for _,b in e))
    c=collections.Counter()
    for R,s in((B[k],1),):
        for r in R[1:]:
            for l,v in r['by'].items():
                if len(v)>4: c[l]+=(v[0]*11.5+v[3]*39+v[4]*28)/1e6/(len(R)-1)
        for l,v in R[0]['by'].items():
            if len(v)>4: c[l]-=(v[0]*11.5+v[3]*39+v[4]*28)/1e6
    print('  layers',', '.join(f"{l} {v:.2f}" for l,v in c.most_common(5)))
