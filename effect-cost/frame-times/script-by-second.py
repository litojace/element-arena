"""script-by-second.py DIR LEVEL SQUAD [SIDE]: script ms a frame in each second of the fight: writing to the GPU, the
effects' own code, and the dearest moves of that second (own code only)."""
import collections,glob,json,re,sys
d,level,squad=sys.argv[1:4]; side=sys.argv[4] if len(sys.argv)>4 else "after"; C=collections.Counter
short=lambda u:re.split(r"/apps/client/src/|/node_modules/(?:\.vite/deps/)?",re.sub(r"\?.*","",u))[-1]
P,M,n=collections.defaultdict(C),collections.defaultdict(C),C()
for f in sorted(glob.glob(f"{d}/{side}-{level}-{squad}-*.cpu.json")):
    j=json.load(open(f)); p=j["profile"]; N={x["id"]:x for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}; of={}
    for i in N:
        S=[];k=i
        while k: c=N[k]["callFrame"]; S.append((c["functionName"],short(c["url"]))); k=up.get(k)
        if not any(a in("step","stepLimitFPS") and "phaser" in u for a,u in S): of[i]=None; continue
        mv=[u for _,u in S if re.match(r"(skill|ultimate)-fx/",u)]
        gpu=any("graphics-render" in u or "draw-commands" in u or (a in("render","preRender","postRender") and "phaser" in u) for a,u in S)
        of[i]=("gpu" if gpu else "effects" if any(re.match(r"(skill-|ultimate-|fx-)",u) for _,u in S) else "rest",mv[-1].split("/")[-1][:-3] if mv else None)
    t=0
    for s,dt in zip(p["samples"],p["timeDeltas"]):
        t+=dt/1e6
        if of[s]: P[int(t)][of[s][0]]+=dt/1000; M[int(t)][of[s][1]]+=dt/1000 if of[s][1] else 0
    t=0
    for dt in j["raw"]["frames"]: t+=dt/1000; n[int(t)]+=1
for k in sorted(P):
    if n[k]: print(f"  {k:2} s  gpu {P[k]['gpu']/n[k]:4.1f}  effects {P[k]['effects']/n[k]:4.1f}  rest {P[k]['rest']/n[k]:4.1f} | "+", ".join(f"{a} {b/n[k]:.2f}" for a,b in M[k].most_common(5) if a))
