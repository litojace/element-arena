"""saved-by.py DIR: processor time a frame (ms) in the functions each small saving touches, without (before) and with
(after) them, from script.sh's profiles (KINDS=cpu): own time, and with everything they call."""
import collections,glob,json,re,sys
import numpy as np
WHAT={"cutting concave shapes (earcut, kept cuts)":r"earcut|kept-cuts\.ts|linkedList@|signedArea|eliminateHole|isEarHashed|indexCurve|sortLinked",
      "writing vertices (quads, lists)":r"vertices\.ts|draw-commands\.ts|graphics-render\.ts",
      "Whiteout":r"whiteout\.ts|fighter-spots\.ts",
      "a snapshot looks for a menu":r"snapshot-intake\.ts|pwa\.ts",
      "collector":r"garbage"}
R=collections.defaultdict(list)
for f in glob.glob(sys.argv[1]+"/*.cpu.json"):
    side,level,*_=f.split("/")[-1].split("-"); j=json.load(open(f)); p=j["profile"]; n=len(j["raw"]["step"]); N={x["id"]:x for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}
    name={i:f"{x['callFrame']['functionName']}@{x['callFrame']['url'].split('/')[-1].split('?')[0]}" for i,x in N.items()}
    chain={}
    for i in N:
        c=[];k=i
        while k: c.append(name[k]);k=up.get(k)
        chain[i]=c
    own,all_=collections.Counter(),collections.Counter()
    for s,dt in zip(p["samples"],p["timeDeltas"]):
        for w,rx in WHAT.items():
            if re.search(rx,chain[s][0]): own[w]+=dt/1000/n
            if any(re.search(rx,c) for c in chain[s]): all_[w]+=dt/1000/n
    for w in WHAT: R[level,w,side].append((own[w],all_[w]))
for level in("low","high"):
    for w in WHAT:
        a,b=(np.array(R[level,w,s]) for s in("before","after"))
        print(f"{level:4} {w:44} own {a[:,0].mean():.3f} -> {b[:,0].mean():.3f}   with callees {a[:,1].mean():.3f} -> {b[:,1].mean():.3f}   (runs {np.round(a[:,1],2)} -> {np.round(b[:,1],2)})")
