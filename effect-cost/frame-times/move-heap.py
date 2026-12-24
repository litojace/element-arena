"""move-heap.py DIR FILE [LEVEL...]: KB a frame that one move's file allocates, by the function that did it, in the after tree."""
import collections,glob,json,re,sys
d,move=sys.argv[1:3]; short=lambda u:re.split(r"/apps/client/src/|/node_modules/(?:\.vite/deps/)?",re.sub(r"\?.*","",u))[-1]
for level in sys.argv[3:] or ["low","high"]:
    own=collections.Counter(); n=0
    for f in glob.glob(f"{d}/after-{level}-*.heap.json"):
        j=json.load(open(f)); mine=collections.Counter()
        def walk(x,stack):
            c=x["callFrame"]; stack=stack+[(c["functionName"] or "(anonymous)",short(c["url"]),c["lineNumber"]+1)]
            if x["selfSize"] and any(u.endswith(move) for _,u,_ in stack): mine["%s %s:%d"%stack[-1]+"  < %s"%(stack[-2][0] if len(stack)>1 else "")]+=x["selfSize"]/1024
            for y in x["children"]: walk(y,stack)
        sys.setrecursionlimit(9999); walk(j["profile"]["head"],[])
        if mine: n+=len(j["raw"]["step"]); own+=mine
    if n:
        print(f"{level}: {move} {sum(own.values())/n:.0f} KB a frame over {n} frames"); [print(f"  {v/n:6.1f}  {k}") for k,v in own.most_common(16)]
