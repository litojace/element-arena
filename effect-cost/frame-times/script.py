"""script.py DIR LEVEL SQUAD [cpu|heap] [TOP]: script ms (or KB allocated) a frame, before and after: by part, by the
move that asked for it (the outermost file of skill-fx/ or ultimate-fx/ on the stack) and by function (its own only)."""
import collections,glob,json,re,sys
d,level,squad=sys.argv[1:4]; kind=sys.argv[4] if len(sys.argv)>4 else "cpu"; top=int(sys.argv[5]) if len(sys.argv)>5 else 28
short=lambda u:re.split(r"/apps/client/src/|/node_modules/(?:\.vite/deps/)?|/scratchpad/(?:main|joined)/(?=packages/)",re.sub(r"\?.*","",u))[-1]
def read(f):
    j=json.load(open(f)); p=j["profile"]; n=len(j["raw"]["step"]); C=collections.Counter; part,move,fn,file=C(),C(),C(),C()
    if kind=="cpu":
        N={x["id"]:x for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}
        own=C()
        for s,t in zip(p["samples"],p["timeDeltas"]): own[s]+=t/1000
    else:
        N,up,own={},{},C()
        def walk(x,parent):
            N[x["id"]]=x
            if parent: up[x["id"]]=parent
            own[x["id"]]+=x["selfSize"]/1024
            for c in x["children"]: walk(c,x["id"])
        walk(p["head"],None)
    for i,t in own.items():
        S=[]; k=i
        while k: S.append((N[k]["callFrame"]["functionName"] or "(anonymous)",short(N[k]["callFrame"]["url"]),N[k]["callFrame"]["lineNumber"]+1)); k=up.get(k)
        me=S[0]
        if me[0] in("(idle)","(program)","(root)"): part[me[0]]+=t; continue
        if me[0]=="(garbage collector)": part["garbage collector"]+=t; fn["(garbage collector)"]+=t; continue
        names={s[0] for s in S}; files=[s[1] for s in S]
        if not(names&{"step","stepLimitFPS"} and any("phaser" in f for f in files)): part["outside the frame"]+=t; continue
        fx=[f for f in files if re.match(r"(skill|ultimate)-fx/",f)]
        # Main's moves live in skill-fx-<kind>.ts: any effect's code, wherever it lives, counts as effects.
        effect=any(re.match(r"(skill-|ultimate-|fx-)",f) for f in files)
        draw=any(s[0] in("renderWebGL","render","preRender","postRender") and "phaser" in s[1] or "graphics-render" in s[1] or "draw-commands" in s[1] for s in S)
        part["frame: writing to the GPU" if draw else "frame: effects' code, old and new" if effect else "frame: the rest"]+=t
        if fx: move[fx[-1]]+=t
        fn[f"{me[0]} {me[1]}"]+=t
        # What the browser does for a call (a rect, a path) counts for the file that asked.
        file[next((f for f in files if f),"")]+=t
    return [C({k:v/n for k,v in c.items()}) for c in(part,move,file,fn)],n
def side(s):
    F=sorted(glob.glob(f"{d}/{s}-{level}-{squad}-*.{kind}.json")); G=[read(f) for f in F]; tot=[collections.Counter() for _ in range(4)]
    for g,_ in G:
        for a,b in zip(tot,g):
            for k,v in b.items(): a[k]+=v/len(G)
    return tot,[n for _,n in G]
(b,bn),(a,an)=side("before"),side("after"); print(level,squad,kind,"frames",bn,an)
for name,B,A in zip(("BY PART","BY MOVE","BY FILE (its own)","BY FUNCTION (its own)"),b,a):
    print(name); K=sorted(set(A)|set(B),key=lambda k:-max(A[k],B[k]))[:top]
    if name!="BY PART": K=sorted(set(A)|set(B),key=lambda k:-abs(A[k]-B[k]))[:top]
    for k in K: print(f"  {B[k]:7.3f} -> {A[k]:7.3f}  {A[k]-B[k]:+7.3f}  {k}")
