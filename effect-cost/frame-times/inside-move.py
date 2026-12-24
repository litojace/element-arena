"""inside-move.py DIR FILE [LEVEL]: the script time under one move's file, by function (own time; what the browser or
Phaser does for it counts for the function of ours that asked), ms a frame over all the runs of the after tree."""
import collections,glob,json,re,sys
d,move=sys.argv[1:3]; levels=sys.argv[3:] or ["low","high"]; C=collections.Counter
short=lambda u:re.split(r"/apps/client/src/|/node_modules/(?:\.vite/deps/)?",re.sub(r"\?.*","",u))[-1]
for level in levels:
    own,n=C(),0
    for f in glob.glob(f"{d}/after-{level}-*.cpu.json"):
        j=json.load(open(f)); p=j["profile"]; N={x["id"]:x for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}; of={}
        for i in N:
            S=[];k=i
            while k: c=N[k]["callFrame"]; S.append((c["functionName"] or "(anonymous)",short(c["url"]),c["lineNumber"]+1)); k=up.get(k)
            of[i]=None
            if any(u.endswith(move) for _,u,_ in S): of[i]=next(f"{a} {u}:{l}" for a,u,l in S if u and u!="phaser.js")
        if not any(of.values()): continue
        n+=len(j["raw"]["step"])
        for s,dt in zip(p["samples"],p["timeDeltas"]):
            if of[s]: own[of[s]]+=dt/1000
    print(f"{level}: {move} {sum(own.values())/n:.3f} ms a frame over {n} frames of the squads that have it")
    for k,v in own.most_common(16): print(f"   {v/n:.3f}  {100*v/sum(own.values()):3.0f}%  {k}")
