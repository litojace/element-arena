"""dearest.py DIR [LEVEL...]: ms a frame of each move in the after tree, own code and what it calls, over the frames of the squads that have it."""
import collections,glob,json,re,sys
d=sys.argv[1]; short=lambda u:re.split(r"/apps/client/src/",re.sub(r"\?.*","",u))[-1]
for level in sys.argv[2:] or ["low","high"]:
    C=collections.Counter(); n=collections.Counter()
    for f in glob.glob(f"{d}/after-{level}-*.cpu.json"):
        j=json.load(open(f)); p=j["profile"]; N={x["id"]:x for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}; of={}
        for i in N:
            k=i; m=None
            while k:
                u=short(N[k]["callFrame"]["url"]); m=u if re.match(r"(skill|ultimate)-fx/",u) else m; k=up.get(k)
            of[i]=m
        mine=collections.Counter()
        for s,dt in zip(p["samples"],p["timeDeltas"]):
            if of[s]: mine[of[s]]+=dt/1000
        for k,v in mine.items(): C[k]+=v; n[k]+=len(j["raw"]["step"])
    print("==",level); print("\n".join(f"  {C[k]/n[k]:.3f} {k}" for k in sorted(C,key=lambda k:-C[k]/n[k])[:20]))
