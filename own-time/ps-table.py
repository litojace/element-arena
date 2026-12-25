"""ps-table.py DIR: main and 2.0, the fight and standing still: ms of script a frame, by who asked for it (inclusive, one owner each)."""
import collections,glob,json,re,statistics as st,sys
d=sys.argv[1]; C=collections.Counter
def short(u): return re.split(r"/apps/client/src/|/packages/|/node_modules/(?:\.vite/deps/)?",re.sub(r"\?.*","",u))[-1]
def owner(S):
    """S: innermost first, (function, file)."""
    names={f for f,_ in S}; files=[x for _,x in S]
    if not(names&{"step","stepLimitFPS"} and any("phaser" in x for x in files)): return "outside the frame (snapshots, HUD, timers)"
    ult=[x for x in files if re.match(r"(ultimate-fx/|skill-fx-ultimates)",x)]
    if any("overgrowth" in x or "garden" in x for x in files): return "Overgrowth (2.0's files only)"
    draw=any(f in("renderWebGL","render") and "phaser" in x or "graphics-list/" in x and "vertices" in x or "graphics-render" in x or "draw-commands" in x for f,x in S)
    if draw: return "drawer: writing lists and pictures to the GPU"
    for x in reversed(files):
        if x.startswith("animation/") or x.startswith("champion-redesign/"): return "fighters' bodies (animation/)"
    if ult: return "ultimates' drawing code"
    if any(re.match(r"(skill-fx|fx-|battle/fx-)",x) for x in files): return "moves' drawing code and the effects engine"
    if any(x.startswith("skins/") for x in files): return "auras and skin effects"
    return "the scene's own (shadows, names, camera, rest)"
def read(f):
    j=json.load(open(f)); p=j["profile"]; n=len(j["raw"]["step"]); N={x["id"]:x["callFrame"] for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}
    own=C()
    for s,t in zip(p["samples"],p["timeDeltas"]): own[s]+=t/1000
    part,fn,inc=C(),C(),C()
    for i,t in own.items():
        S=[];k=i
        while k: S.append((N[k]["functionName"] or "(anonymous)",short(N[k]["url"]))); k=up.get(k)
        if S[0][0] in("(idle)","(program)","(root)"): part[S[0][0]]+=t; continue
        if S[0][0]=="(garbage collector)": part["garbage collector"]+=t; continue
        o=owner(S); part[o]+=t; part["ALL SCRIPT"]+=t
        if "outside" in o: continue
        fn[S[0]]+=t
        for x in set(S): inc[x]+=t
    return [{k:v/n for k,v in c.items()} for c in(part,fn,inc)],n,j["stage"]
def load(side,mode): return {f.split("-")[-1].split(".")[0]:read(f) for f in sorted(glob.glob(f"{d}/{side}-low-{mode}-*.cpu.json"))}
top=int(sys.argv[2]) if len(sys.argv)>2 else 14
for mode in("fight","still"):
    B,A=load("before",mode),load("after",mode); R=sorted(set(A)&set(B)); print(f"\n== {mode}: {len(R)} pairs, frames main {[B[r][1] for r in R]} 2.0 {[A[r][1] for r in R]}")
    for i,name in enumerate(("BY OWNER","OWN TIME","WITH WHAT IT CALLS")):
        K=set().union(*(x[r][0][i] for x in(A,B) for r in R)); m=lambda X,k:st.mean(X[r][0][i].get(k,0) for r in R)
        K=sorted(K,key=lambda k:-abs(m(A,k)-m(B,k))) if i else sorted(K,key=lambda k:-m(A,k)); print(name)
        for k in K[:99 if not i else top]:
            D=[A[r][0][i].get(k,0)-B[r][0][i].get(k,0) for r in R]
            print(f"  {m(B,k):7.3f} -> {m(A,k):7.3f}  {st.mean(D):+7.3f}  up in {sum(x>0 for x in D)}/{len(R)}  {k if isinstance(k,str) else ' '.join(k)}")
