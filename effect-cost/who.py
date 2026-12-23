import json,sys,collections
import os; S=os.environ.get("D",".")+"/"
f,sq,n=sys.argv[1],sys.argv[2],int(sys.argv[3])
for l in open(S+f):
  d=json.loads(l)
  if d["squad"]!=sq: continue
  R=[r for r in d["rows"] if "by" in r]; c=collections.Counter(); v=collections.Counter(); m=collections.Counter()
  T=[]
  for r in R:
    A=r["w"]*r["h"]; o=collections.Counter()
    for k,x in r["by"].items():
      p=k.split("|")
      if p[0]!="Graphics": continue
      w=p[4] if len(p)>4 else "(none)"; o[w]+=x[0]/A; v[w]+=x[1]/len(R)
    for w,a in o.items(): c[w]+=a/len(R); m[w]=max(m[w],a)
  print(f,sq,"drawn shapes, screens a frame",round(sum(c.values()),3))
  for w,a in c.most_common(n): print(f"  {a:.3f} max {m[w]:.2f} {v[w]:6.0f}v  {w}")
