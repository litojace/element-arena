"""gap.py MAIN.jsonl OURS.jsonl [N]: the stepped fight on both sides, one frame in EVERY with its real paint time. What each
squad's extra paint is made of (fill, edges, vertices, draws; the ms by a fit over both sides' frames), then by effect: the
layers drawn by one file, ours less main's where the file is the same, ranked by the ms a frame it adds."""
import collections,json,re,sys
import numpy as np
load=lambda p:{d["squad"]:[r for r in d["rows"] if "by" in r] for d in map(json.loads,open(p))}
A,B=load(sys.argv[1]),load(sys.argv[2]); N=int(sys.argv[3]) if len(sys.argv)>3 else 14
xy=lambda r:[sum(a[i] for a in r["by"].values())/1e6 for i in(0,3,4)]+[sum(a[1] for a in r["by"].values())/1e3,1]
F=[r for S in(A,B) for R in S.values() for r in R]; X=np.array([xy(r) for r in F]); Y=np.array([r["t_all"] for r in F]); ok=Y<np.percentile(Y,99)
def fit(cols):
    c=np.zeros(5); c[cols]=np.linalg.lstsq(X[ok][:,cols],Y[ok],rcond=None)[0]; e=Y[ok]-X[ok]@c; return c,1-e.var()/Y[ok].var()
c,r2=fit([0,1,2,3,4])
if min(c[:4])<0: c,r2=fit([0,1,2,4])
print("ms = %.1f/Mpx filled + %.1f/M edge px across + %.1f/M down + %.2f/1000 vertices + %.1f ; R2 %.3f over %d frames"%(*c,r2,len(Y)))
who=lambda k:(lambda p:re.sub(r"#.*","",p[4].split(" < ")[-1]).split(".")[0] if len(p)>4 and p[4] else p[0]+" "+(p[3] or p[1]))(k.split("|"))
for q in A:
    if q not in B: continue
    T=[np.mean([xy(r) for r in S[q]],0) for S in(A,B)]; P=[np.array([r["t_all"] for r in S[q]]) for S in(A,B)]; J=[np.mean([sum(r["js"]) for r in S[q]]) for S in(A,B)]
    print(f"\n{q}: {len(A[q])} and {len(B[q])} frames. Paint mean {P[0].mean():.1f} -> {P[1].mean():.1f} ms, p50 {np.median(P[0]):.1f} -> {np.median(P[1]):.1f}, p95 {np.percentile(P[0],95):.1f} -> {np.percentile(P[1],95):.1f}")
    for i,n in enumerate(("filled Mpx","edge M across","edge M down","1000 vertices")): print(f"  {n:14}{T[0][i]:8.3f} -> {T[1][i]:8.3f}  = {(T[1][i]-T[0][i])*c[i]:+.2f} ms")
    O=[]
    for S in(A,B):
        o=collections.defaultdict(lambda:np.zeros(4))
        for r in S[q]:
            for k,a in r["by"].items(): o[who(k)]+=np.array([a[0]/1e6,a[3]/1e6,a[4]/1e6,a[1]/1e3])/len(S[q])
        O.append(o)
    D={w:O[1].get(w,np.zeros(4))-O[0].get(w,np.zeros(4)) for w in {*O[0],*O[1]}}
    for w in sorted(D,key=lambda w:-(D[w]@c[:4]))[:N]: v=D[w]; print(f"    {v@c[:4]:+6.2f} ms  {w:26} fill {v[0]*c[0]:+.2f}  edges {v[1]*c[1]+v[2]*c[2]:+.2f}  vertices {v[3]*1000:+.0f}")
    print("    main's own that went:"); 
    for w in sorted(D,key=lambda w:D[w]@c[:4])[:5]: v=D[w]; print(f"    {v@c[:4]:+6.2f} ms  {w:26} fill {v[0]*c[0]:+.2f}  edges {v[1]*c[1]+v[2]*c[2]:+.2f}  vertices {v[3]*1000:+.0f}")
