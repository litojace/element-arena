"""parts.py FILE.jsonl MOVE...: a move's drawings function by function: ms a frame by gap.py's sums (fill, edges), over all
sampled frames and over the first 1.6 s of each 6 s cycle, with the pieces it draws."""
import collections,json,sys
F,X,Y=11.9,32.3,21.6
for l in open(sys.argv[1]):
    d=json.loads(l); R=[r for r in d["rows"] if "by" in r]; B=[r for r in R if r["f"]%180<48]
    for m in sys.argv[2:]:
        t=collections.defaultdict(lambda:[0]*4)
        for r in R:
            for k,v in r["by"].items():
                p=k.split("|")
                if len(p)>4 and p[4].startswith(m):
                    q=t[p[4]]; f,e=v[0]*F/1e6,(v[3]*X+v[4]*Y)/1e6; q[0]+=f/len(R); q[1]+=e/len(R); q[2]+=v[1]/3/len(R)
                    if r["f"]%180<48: q[3]+=(f+e)/len(B)
        if not t: continue
        print(f"{d['squad']} {m}: all {sum(a[0]+a[1] for a in t.values()):.2f} ms, busy {sum(a[3] for a in t.values()):.2f}")
        for k,a in sorted(t.items(),key=lambda x:-x[1][0]-x[1][1])[:9]: print(f"   fill {a[0]:.2f} edges {a[1]:.2f}  triangles {a[2]:5.0f}  busy {a[3]:.2f}  {k}")
