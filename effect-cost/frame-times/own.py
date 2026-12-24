"""own.py DIR SIDE [TOP]: own ms a frame and KB a frame of the dearest functions of one side, by level, all squads together."""
import collections,glob,json,re,sys
d,side=sys.argv[1:3]; top=int(sys.argv[3]) if len(sys.argv)>3 else 30
short=lambda u:re.split(r"/apps/client/src/|/node_modules/(?:\.vite/deps/)?",re.sub(r"\?.*","",u))[-1]
name=lambda c:f"{c['functionName'] or '(anonymous)'} {short(c['url'])}:{c['lineNumber']+1}"
for level in("low","high"):
    ms,kb=collections.Counter(),collections.Counter(); n=m=0
    for f in glob.glob(f"{d}/{side}-{level}-*.cpu.json"):
        j=json.load(open(f)); p=j["profile"]; n+=len(j["raw"]["step"]); N={x["id"]:name(x["callFrame"]) for x in p["nodes"]}
        for s,t in zip(p["samples"],p["timeDeltas"]): ms[N[s]]+=t/1000
    for f in glob.glob(f"{d}/{side}-{level}-*.heap.json"):
        j=json.load(open(f)); m+=len(j["raw"]["step"]); todo=[j["profile"]["head"]]
        while todo: x=todo.pop(); kb[name(x["callFrame"])]+=x["selfSize"]/1024; todo+=x["children"]
    print(f"== {level}: {n} frames of cpu, {m} of heap; {sum(kb.values())/m:.0f} KB a frame")
    print("\n".join(f"  {kb[k]/m:6.0f} KB  {ms[k]/n:.3f} ms  {k}" for k,_ in kb.most_common(top)))
