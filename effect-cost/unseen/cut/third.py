import json,numpy as np,sys
S="/tmp/claude-0/s/880914153974/scratchpad/cut/"
for l in("low","high"):
    R=[r for r in json.loads(open(S+f"third-{l}.jsonl").readline())['rows'] if 'abl' in r]
    base=np.array([np.median([r['abl'][k] for k in("@@","@@again","@@third")]) for r in R]); n=np.array([r['abl']['@@again']-r['abl']['@@'] for r in R])
    f=lambda d:f"{d.mean():5.2f} ±{1.96*d.std(ddof=1)/len(d)**.5:.2f}"
    print(l,len(R),"frames of %.1f ms, same frame twice"%base.mean(),f(n)); D={}
    for s in [k for k in R[0]['abl'] if not k.startswith("@@")]: D[s]=base-np.array([r['abl'][s] for r in R])
    D["leaf-storm+broad-leaf"]=D["leaf-storm"]+D["broad-leaf"]
    for s,d in sorted(D.items(),key=lambda t:-t[1].mean()):
        on=sum(any(any(q in k.split('|')[4] for q in s.split('+')) for k in r['by'] if k.count('|')>3) for r in R)
        print(f"   {s:26s} {f(d)}  drawn in {on}")
