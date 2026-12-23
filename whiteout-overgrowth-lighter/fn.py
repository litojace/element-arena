"""fn.py <jsonl> <word> [n]: ms a frame by drawing function (A's model at Low), of those naming <word>; also the frames' own worst"""
import json,sys,collections
import numpy as np
R=[r for l in open(sys.argv[1]) for r in json.loads(l)["rows"] if "by" in r]; W=sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 14
o=collections.defaultdict(lambda:np.zeros(4)); per=[]
for r in R:
  s=0
  for q,a in r["by"].items():
    if W in q:
      k=q.split("|")[-1] if len(q.split("|"))>4 else q; m=np.array([a[0]/1e6*11.5,a[3]/1e6*39,a[4]/1e6*28,a[1]]); o[k]+=m/len(R); s+=m[:3].sum()
  per.append(s)
scr=np.mean([v for v in [sum(a[0] for q,a in r['by'].items() if W in q)/(r['w']*r['h']) for r in R] if v>0] or [0])
on=[p for p in per if p>.3]
print(f"{W}: mean {np.mean(per):.2f} ms a frame; {len(on)} of {len(R)} frames have it: mean {np.mean(on or [0]):.2f}, most {max(per):.2f}; covers {scr:.2f} screens; whole paint measured {np.mean([r.get('t_all',0) for r in R]):.1f}")
for q,a in sorted(o.items(),key=lambda x:-sum(x[1][:3]))[:n]: print("  %-62s area %.2f across %.2f down %.2f  vertices %d"%(q,*a))
