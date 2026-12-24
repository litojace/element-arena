import json,numpy as np,glob,sys
S="/tmp/claude-0/s/880914153974/scratchpad/cut/"
names=["oldSoot+oldWarn","newSoot+newWarn","oldSoot+newWarn","newSoot+oldWarn"]
for l in("low","high"):
    R=[r for r in json.loads(open(S+f"light-{l}.jsonl").readline())['rows'] if 'abl' in r]
    g=lambda k:np.array([r['abl'][k] for r in R]); new,old,ns,nw=[g(k) for k in names]
    # ns: without oldSoot and newWarn = new soot, old warning; nw: old soot, new warning
    for t,a,b in(("both",old,new),("soot alone",old,ns),("warning alone",old,nw)):
        d=b-a; print(l,len(R),f"{t:14s} {a.mean():.2f} -> {b.mean():.2f}  {d.mean():+.2f} ±{1.96*d.std(ddof=1)/len(d)**.5:.2f}")
    m=[]
    for p in sorted(glob.glob(S+f"shots-{l}/*-0-*.raw")):
        a=np.fromfile(p.replace("-0-","-1-"),np.uint8).astype(int); q=[np.abs(np.fromfile(p.replace("-0-",f"-{n}-"),np.uint8).astype(int)-a).reshape(-1,4).max(1) for n in(0,3)]
        m.append([q[0].max(),(q[0]>8).mean()*100,q[1].max(),(q[1]>0).mean()*100])
    m=np.array(m); print("   pixels, both: worst level",m[:,0].max(),"share over 8 levels %.2f%% (most %.2f%%)"%(m[:,1].mean(),m[:,1].max()),"| warning alone: worst level",m[:,2].max())
