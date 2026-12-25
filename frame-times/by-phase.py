"""by-phase.py MAIN.jsonl OURS.jsonl [N]: the stepped fight casts each slot every 6 s. Paint (ms, frozen frames) by where in that
6 s a frame is, main and ours, and for the dearest third of it what each side's drawings cost (ms by gap.py's sums)."""
import json,sys
import numpy as np
n=int(sys.argv[3]) if len(sys.argv)>3 else 14
FILL,EX,EY=11.9,32.3,21.6 # ms a Mpx, a M edge px across and down: gap.py's fit over all three squads
short=lambda k:(k.split("|")[4].split(".")[0].split("#")[0] if len(k.split("|"))>4 else k.split("|")[0]+" "+(k.split("|")[3] or k.split("|")[1]))
cost=lambda v:(v[0]*FILL+v[3]*EX+v[4]*EY)/1e6
for l1,l2 in zip(open(sys.argv[1]),open(sys.argv[2])):
    A,B=json.loads(l1),json.loads(l2); P=[]
    for d in(A,B):
        o={}
        for r in d["rows"]:
            if "t_all" in r: o.setdefault(r["f"]%180//24,[]).append(r)
        P.append(o)
    ks=sorted(P[0]); print("\n"+A["squad"]+"  frames a slot",[len(P[0][k]) for k in ks])
    m=[[np.mean([r["t_all"] for r in p[k]]) for k in ks] for p in P]
    print("  s into it",*[f"{k*.8:5.1f}" for k in ks]); print("  main     ",*[f"{x:5.1f}" for x in m[0]]); print("  ours     ",*[f"{x:5.1f}" for x in m[1]]); print("  extra    ",*[f"{y-x:+5.1f}" for x,y in zip(*m)])
    top=sorted(ks,key=lambda k:m[1][ks.index(k)]-m[0][ks.index(k)])[-2:]
    W=[]
    for p in P:
        w={}; R=[r for k in top for r in p[k]]
        for r in R:
            for k,v in r["by"].items(): w[short(k)]=w.get(short(k),0)+cost(v)/len(R)
        W.append(w)
    D=sorted(((W[1].get(k,0)-W[0].get(k,0),k) for k in {*W[0],*W[1]}),reverse=True)
    print("  in",[f"{k*.8:.1f}" for k in top],"s:"); print("   more:",", ".join(f"{k} {d:+.1f}" for d,k in D[:n])); print("   less:",", ".join(f"{k} {d:+.1f}" for d,k in D[::-1][:6]))
