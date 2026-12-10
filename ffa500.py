#!/usr/bin/env python3
# ffa500.py <dir> [N] : FFA win% per champion from raw shard rows, matches m<N only (4 shards: m = s + 4k)
import json,glob,sys,math,os,re
d=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 10**9
files=sorted(glob.glob(d+"/*-[0-9]*.json"))
shards=len([f for f in files if os.path.basename(f).startswith("expert-")])
g={};w={}
for f in files:
    s=int(re.search(r"-(\d+)\.json$",f)[1]); rows=json.load(open(f))
    for k,r in enumerate(rows):
        m=s+shards*k
        if m>=N: continue
        for i,c in enumerate(r["picks"]):
            g[c]=g.get(c,0)+1
            if r["winner"]==i: w[c]=w.get(c,0)+1
rates={c:100*w.get(c,0)/g[c] for c in g}
v=list(rates.values()); rms=math.sqrt(sum((x-25)**2 for x in v)/len(v))
mel={"cindrake","auralynx","terradon","coilemur","astrabun","wombolder","shadopus","pangrove"}
bm=sum(w.get(c,0) for c in mel)/sum(g[c] for c in mel)*100
print(f"{d.split('/')[-1]} N<{N}: range {min(v):.1f}-{max(v):.1f} RMS {rms:.2f} brawlers {bm:.1f}%  ", " ".join(f"{c[:4]}{rates[c]:.0f}" for c in sorted(rates,key=rates.get)))
