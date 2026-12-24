import json,numpy as np,glob,re,sys
S="/tmp/claude-0/s/880914153974/scratchpad/cut/"
for l in("low","high"):
    R=[r for r in json.loads(open(S+f"cover-{l}.jsonl").readline())['rows'] if 'abl' in r]
    on=np.array([any('coveredBurn' in k for k in r['by']) for r in R]); px=[sum(a[0] for k,a in r['by'].items() if 'coveredBurn' in k) for r in R]
    if not on.any(): sys.exit(f"{l}: the skip matched nothing, no proof")
    d=np.array([r['abl']["coveredBurn"]-r['abl']["@none"] for r in R]); a=np.array([r['abl']["@none"] for r in R])
    f=lambda d:f"{d.mean():+.2f} ±{1.96*d.std(ddof=1)/len(d)**.5:.2f}"
    m=[]
    for p in glob.glob(S+f"shots-cover-{l}/*-0-*.raw"):
        m.append(np.abs(np.fromfile(p,np.uint8).astype(int)-np.fromfile(re.sub(r"-0-(\d+x)",r"-1-\1",p),np.uint8)).max())
    print(l,len(R),"frames, covered burns in",on.sum(),"| all",f(d),"of %.1f"%a.mean(),"| where there are any",f(d[on]),"| fill skipped there %.0fk px"%(np.mean([p for p,o in zip(px,on) if o])/1e3),"| pixels: worst level over",len(m),"frames",max(m))
