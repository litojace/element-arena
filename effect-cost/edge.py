import json,sys,collections
import numpy as np
import os; S=os.environ.get("D",".")+"/"
F=sys.argv[1:]; X=[];Y=[];rows={}
for f in F:
  for l in open(S+f):
    d=json.loads(l); R=[r for r in d["rows"] if "by" in r]; rows[f,d["squad"]]=R
    for r in R:
      v=list(r["by"].values()); X.append([sum(a[0] for a in v)/1e6,sum(a[3] for a in v)/1e6,sum(a[4] for a in v)/1e6,1]); Y.append(r["t_all"])
X=np.array(X);Y=np.array(Y); ok=Y<np.percentile(Y,99)
c,*_=np.linalg.lstsq(X[ok],Y[ok],rcond=None); e=Y[ok]-X[ok]@c
print("ms = %.1f/Mpx area + %.1f/M edge px across + %.1f/M edge px down + %.1f"%tuple(c),"R2 %.3f"%(1-e.var()/Y[ok].var()),len(Y),"err sd %.1f"%e.std())
for k,R in rows.items():
  o=collections.defaultdict(lambda:np.zeros(3))
  for r in R:
    for q,a in r["by"].items():
      p=q.split("|"); w=(p[4].split(" < ")[-1].split(".")[0] if len(p)>4 else p[0]+" "+(p[3] or p[1])); o[w]+=np.array([a[0],a[3],a[4]])/1e6/len(R)
  tot=sum(o.values()); print(k,"paint %.1f"%np.mean([r["t_all"] for r in R]),"predicted area %.1f across %.1f down %.1f"%tuple(tot*c[:3]))
  for w,a in sorted(o.items(),key=lambda x:-(x[1]@c[:3]))[:22]: print("   %-34s %5.2f ms = area %5.2f + edges %5.2f"%(w,a@c[:3],a[0]*c[0],a[1:]@c[1:3]))
