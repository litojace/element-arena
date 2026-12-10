#!/usr/bin/env python3
# sum.py <prefix> [firstN]  -> per-champion win%, range, sd, round length
import json,glob,sys,statistics as st
pre=sys.argv[1]; firstN=int(sys.argv[2]) if len(sys.argv)>2 else None
rows=[]
for f in sorted(glob.glob(pre+".*.json")): rows+=json.load(open(f))
if firstN:
    seen={}; keep=[]
    for r in rows:
        k=tuple(sorted(r[:2])); seen[k]=seen.get(k,0)+1
        if seen[k]<=firstN: keep.append(r)
    rows=keep
w={};g={};und=0;rl=[];ml=[]
for a,b,win,rounds in rows:
    for c in (a,b): g[c]=g.get(c,0)+1
    if win is None: und+=1
    else: w[win]=w.get(win,0)+1
    rl+=rounds; ml.append(sum(rounds))
rates={c:100*w.get(c,0)/g[c] for c in g}
out={"n":len(rows),"undecided":und,"rates":rates,"round":st.mean(rl),"match":st.mean(ml),"rounds":len(rl)}
if __name__=="__main__" and len(sys.argv)<4:
    for c,r in sorted(rates.items(),key=lambda x:x[1]): print(f"{c:10} {r:5.1f}")
    v=list(rates.values())
    print(f"n={len(rows)} undecided={und} range {min(v):.1f}-{max(v):.1f} sd {st.pstdev(v):.1f}  round {st.mean(rl):.2f}s ({len(rl)} rounds) match {st.mean(ml):.1f}s")
else:
    print(json.dumps(out))
