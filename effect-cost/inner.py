import json,sys,collections
import os; S=os.environ.get("D",".")+"/"
for l in open(S+sys.argv[1]):
  d=json.loads(l); R=[r for r in d["rows"] if "by" in r]; K=collections.defaultdict(lambda:[0,0,0,0]); W=collections.defaultdict(lambda:[0,0,0,0])
  for r in R:
    for q,a in r["by"].items():
      p=q.split("|"); w=p[4] if len(p)>4 else p[0]+(p[3] and " picture"); k=w.split("#")[-1]
      for D,n in((K,k),(W,w)):
        for i,v in enumerate((a[0]*11.5/1e6,(a[3]*39.2+a[4]*27.8)/1e6,a[5] if len(a)>5 else 0,a[1])): D[n][i]+=v/len(R)
  print(d["squad"],"ms: area, all edges, of them inside, vertices"); 
  for D,n in((K,12),(W,26)):
    for k,v in sorted(D.items(),key=lambda x:-x[1][2])[:n]: print("   %5.2f %5.2f %5.2f %6.0f  %s"%(*v,k))
