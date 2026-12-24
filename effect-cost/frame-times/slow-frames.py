"""slow-frames.py DIR LEVEL SQUAD [OVER_MS]: every frame whose script took longer than OVER_MS (16.7), when it came in
the sample and what its time went on: by part, by move, and by the dearest functions."""
import collections,glob,json,re,sys
d,level,squad=sys.argv[1:4]; over=float(sys.argv[4]) if len(sys.argv)>4 else 16.7
short=lambda u:re.split(r"/apps/client/src/|/node_modules/(?:\.vite/deps/)?|/scratchpad/(?:main|joined)/(?=packages/)",re.sub(r"\?.*","",u))[-1]
C=collections.Counter
for side in("before","after"):
    for f in sorted(glob.glob(f"{d}/{side}-{level}-{squad}-*.cpu.json")):
        j=json.load(open(f)); p=j["profile"]; N={x["id"]:x for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}
        info={}
        for i in N:
            S=[];k=i
            while k: c=N[k]["callFrame"]; S.append((c["functionName"] or "(anonymous)",short(c["url"]))); k=up.get(k)
            info[i]=(S,any(n in("step","stepLimitFPS") and "phaser" in u for n,u in S))
        t=0; frames=[]; cur=None
        for s,dt in zip(p["samples"],p["timeDeltas"]):
            dt/=1000; t+=dt; S,inside=info[s]; name=S[0][0]
            # The collector and the browser's own work have no caller: inside a frame they belong to it.
            if inside:
                if cur is None: cur=[t,C(),C(),C(),0]
                cur[4]=t
            elif cur is not None and name in("(garbage collector)","(program)") : pass
            elif cur is not None: frames.append(cur); cur=None
            if cur is not None:
                part="collector" if name=="(garbage collector)" else "program" if name=="(program)" else "GPU" if any("graphics-render" in u or "draw-commands" in u or (n=="render" and "phaser" in u) for n,u in S) else "effects" if any(re.match(r"(skill-|ultimate-|fx-)",u) for _,u in S) else "rest"
                cur[1][part]+=dt; mv=[u for _,u in S if re.match(r"(skill|ultimate)-fx/",u)]
                if mv: cur[2][mv[-1].split("/")[-1][:-3]]+=dt
                cur[3][f"{name} {S[0][1].split('/')[-1]}"]+=dt
        step=j["raw"]["step"]; slow=[(i,v) for i,v in enumerate(step) if v>over]
        print(f"== {side} {f.split('-')[-1][:1]}: {len(slow)} of {len(step)} frames over {over} ms:",", ".join(f"#{i} {v:.0f}" for i,v in slow))
        top=lambda c,n:", ".join(f"{k} {v:.1f}" for k,v in c.most_common(n))
        big=sorted((x for x in frames if sum(v for k,v in x[1].items() if k!="program")>over*.8),key=lambda x:-sum(x[1].values()))[:8]
        for x in sorted(big): print(f"   at {x[0]/1000:5.2f} s: {top(x[1],6)} | moves: {top(x[2],4)} | {top(x[3],4)}")
