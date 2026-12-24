"""parts-of.py OURS.jsonl [N] [ACROSS DOWN FILL]: the shapes that cost most to paint, by the function that drew them, over the squads."""
import collections,json,re,sys
N=int(sys.argv[2]) if len(sys.argv)>2 else 30
fill,ac,dn=12.3,48,8.6
for l in open(sys.argv[1]):
    d=json.loads(l); R=[r for r in d["rows"] if "by" in r]; o=collections.defaultdict(lambda:[0,0,0,0])
    for r in R:
        for k,a in r["by"].items():
            p=k.split("|"); w=p[4] if len(p)>4 and p[4] else p[0]+" "+(p[3] or p[1]); q=o[w]
            m=(a[0]*fill/1e6,(a[3]*ac+a[4]*dn)/1e6); q[0]+=m[0]/len(R); q[1]+=m[1]/len(R); q[2]+=a[1]/len(R); q[3]+=1
    print("\n"+d["squad"],d["level"],"paint by the fit %.1f"%sum(q[0]+q[1] for q in o.values()))
    for w,q in sorted(o.items(),key=lambda t:-t[1][0]-t[1][1])[:N]: print(f"  {q[0]+q[1]:5.2f} ms  fill {q[0]:4.2f} edges {q[1]:4.2f}  {q[2]:6.0f} v  in {q[3]:3} frames  {w}")
