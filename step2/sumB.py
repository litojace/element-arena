import json,sys,statistics as st,collections
R=[json.loads(l) for l in open("/tmp/claude-0/s/609618597061/scratchpad/"+sys.argv[1])]
names=list(dict.fromkeys(r["name"] for r in R))
def mk(r,n):
    m=[t for k,t in r["marks"] if k.startswith(n)]; return m[0] if m else None
for w in ("all","none"):
  for n in names:
    q=[r for r in R if r["wears"]==w and r["name"]==n]
    if not q: continue
    x=[r["ms"] for r in q]
    seg=lambda a,b:(lambda v:round(st.median(v)) if v else "-")([mk(r,b)-mk(r,a) for r in q if mk(r,a) is not None and mk(r,b) is not None])
    lift=round(st.median([r["open"]-mk(r,"settledAt") for r in q])) if mk(q[0],"settledAt") else "-"
    print(w,n,len(q),"mean",round(st.mean(x)),"median",round(st.median(x)),"min",min(x),"max",max(x),dict(collections.Counter(r["worn"] for r in q)),"| settle",seg("settle0","settledAt"),"settled>finish",seg("settledAt","finish"),"settled>open",lift,"paint",seg("paint0","painted"),"painted>stills",seg("painted","stills"))
