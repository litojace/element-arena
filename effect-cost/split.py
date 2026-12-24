"""split.py MAIN.jsonl OURS.jsonl [N]: the same stepped fight on both sides. Its paint time a frame, split into fill (area)
and edges by a fit over both sides' frames, and the effects that differ most. Frames without counts are left out."""
import json,sys,collections
import numpy as np
def load(p): return {d['squad']:[r for r in d['rows'] if 'by' in r] for d in map(json.loads,open(p))}
S=[load(sys.argv[1]),load(sys.argv[2])]; N=int(sys.argv[3]) if len(sys.argv)>3 else 18
xy=lambda r:[sum(a[i] for a in r['by'].values())/1e6 for i in(0,3,4)]+[1]
X=np.array([xy(r) for s in S for R in s.values() for r in R]);Y=np.array([r['t_all'] for s in S for R in s.values() for r in R]); ok=Y<np.percentile(Y,99)
c,*_=np.linalg.lstsq(X[ok],Y[ok],rcond=None); e=Y[ok]-X[ok]@c
print("fit: %.1f ms/Mpx of fill, %.1f and %.1f ms/M px of edge across and down, %.1f fixed; R2 %.3f"%(*c,1-e.var()/Y[ok].var()))
for q in S[0]:
    P,W=[],[]
    for s in S:
        R=s[q]; x=np.mean([xy(r) for r in R],0); t=[r['t_all'] for r in R]; js=[sum(r['js']) for r in R]
        P.append((np.mean(t),np.percentile(t,50),np.percentile(t,95),x[0]*c[0],x[1]*c[1]+x[2]*c[2],np.mean(js),np.mean([sum(a[1] for a in r['by'].values()) for r in R]),len(R)))
        o=collections.defaultdict(lambda:np.zeros(2))
        for r in R:
            for k,a in r['by'].items():
                p=k.split('|'); w=(p[4].split(' < ')[-1].split('#')[0].split('.')[0] if len(p)>4 else p[0]+' '+p[3].split('-')[0]); o[w]+=np.array([a[0]*c[0],a[3]*c[1]+a[4]*c[2]])/1e6/len(R)
        W.append(o)
    print(f"\n{q}: {P[0][7]} and {P[1][7]} frames");
    for i,n in enumerate(('paint mean ms','paint p50','paint p95','  of it fill','  of it edges','script ms','vertices')): print(f"  {n:14}{P[0][i]:9.1f} -> {P[1][i]:9.1f}  {100*(P[1][i]/P[0][i]-1):+.0f}%")
    print("  ours most, by who drew it (fill + edges ms a frame)")
    for w,v in sorted(W[1].items(),key=lambda t:-sum(t[1]))[:N]: print(f"    {w:22}{v[0]:5.2f} + {v[1]:5.2f}")
    print("  main most"); 
    for w,v in sorted(W[0].items(),key=lambda t:-sum(t[1]))[:N]: print(f"    {w:22}{v[0]:5.2f} + {v[1]:5.2f}")
