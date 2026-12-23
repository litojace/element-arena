"""sq.py out-main.jsonl out-ours.jsonl… : squads side by side; layers with a second argument --layers"""
import json,sys,statistics as st,collections
lay="--layers" in sys.argv; files=[a for a in sys.argv[1:] if a[0]!="-"]
D=[]
for f in files:
  d=collections.defaultdict(list)
  for l in open(f): r=json.loads(l); d[r["squad"],r["level"]].append(r["rows"])
  D.append(d)
def best(R): # lowest of the rounds, frame by frame
  out=[]
  for i in range(min(map(len,R))):
    rs=[r[i] for r in R]; o=dict(rs[0]); o["J"]=min(sum(r["js"]) for r in rs)
    if "by" in o:
      s=o["w"]*o["h"]; o["area"]=sum(v[0] for v in o["by"].values())/s; o["solid"]=sum(v[2] for v in o["by"].values())/s; o["v"]=sum(v[1] for v in o["by"].values())
      for k in("t_all","t_tiny","t_none"):
        if k in o: o[k]=min(r[k] for r in rs)
    out.append(o)
  return out
p=lambda v,q:sorted(v)[min(len(v)-1,int(len(v)*q))]
for k in D[0]:
  R=[best(d[k]) for d in D if k in d]; print(k,"rounds",[len(d[k]) for d in D])
  for n,key in(("JS",  "J"),("paint","t_all"),("no fill","t_tiny"),("screens","area"),("solid screens","solid"),("vertices","v"),("draws","draws")):
    V=[[r[key] for r in x if key in r] for x in R]
    if all(V): print(f"  {n:14}"," | ".join("mean %8.2f p95 %8.2f"%(sum(v)/len(v),p(v,.95)) for v in V)," ","%+.0f%% p95 %+.0f%%"%(100*(sum(V[-1])/len(V[-1])/(sum(V[0])/len(V[0]))-1),100*(p(V[-1],.95)/p(V[0],.95)-1)))
  if lay:
    C=[]
    for x in R:
      c=collections.Counter(); m=[r for r in x if "by" in r]
      for r in m:
        for q,v in r["by"].items():
          t,dep,bl,tex=q.split("|"); dep=float(dep); g=f"{t} {'floor' if dep<1 else 'fighters' if dep<3 else 'above'} {'add' if bl=='1' else ''} {tex if t=='Image' else ''}"; c[g]+=v[0]/r["w"]/r["h"]/len(m)
      C.append(c)
    for q in sorted(set().union(*C),key=lambda q:-abs(C[-1][q]-C[0][q]))[:14]: print("    %-60s"%q," | ".join("%.3f"%c[q] for c in C))
