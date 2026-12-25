"""ps-inside.py DIR MODE: inside the parts of ps-table.py: effects by the move that draws, the scene's own by the call it is in, the drawer by function."""
import importlib.util,sys,statistics as st,collections,re,json,glob
src=open("/tmp/claude-0/s/880914153974/scratchpad/ps-table.py").read().split("def load(")[0]
sys.argv=[sys.argv[0],*sys.argv[1:]]; exec(src)
mode=sys.argv[2]
def label(S):
    o=owner(S)
    if "effects engine" in o or "ultimates" in o or "Overgrowth" in o:
        fx=[(f,x) for f,x in S if re.match(r"(ultimate-fx/|skill-fx)",x) and f!="(anonymous)"]
        return "effects: "+(" ".join(fx[-1]) if fx else "engine "+S[0][0]+" "+S[0][1])
    if o.startswith("the scene"):
        out=S[::-1]; i=next((k for k,(f,x) in enumerate(out) if f in("update","observeSnapshot") and "arena-scene" in x),None)
        if i is None: return "scene, elsewhere: "+" ".join(next(((f,x) for f,x in out if x and "phaser" not in x and "frame-cap" not in x and f!="(anonymous)"),S[0]))
        r=out[i+1:]; return "scene: "+(" ".join(r[0]) if r else "update itself")
    if o.startswith("drawer"): return "drawer: "+" ".join(S[0])
    return None
def one(f):
    j=json.load(open(f)); p=j["profile"]; n=len(j["raw"]["step"]); N={x["id"]:x["callFrame"] for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}
    own=C(); o=C()
    for s,t in zip(p["samples"],p["timeDeltas"]): own[s]+=t/1000
    for i,t in own.items():
        S=[];k=i
        while k: S.append((N[k]["functionName"] or "(anonymous)",short(N[k]["url"]))); k=up.get(k)
        if S[0][0][0]=="(" and S[0][0]!="(anonymous)": continue
        l=label(S)
        if l: o[l]+=t/n
    return o
g=lambda s:[one(f) for f in sorted(glob.glob(f"{d}/{s}-low-{mode}-*.cpu.json"))]
B,A=g("before"),g("after"); m=lambda X,k:st.mean(x[k] for x in X); K=set().union(*A,*B)
for part,top in(("effects",34),("scene",22),("drawer",16)):
    print(part); 
    for k in sorted((k for k in K if k.startswith(part)),key=lambda k:-max(m(A,k),m(B,k)))[:top]: print(f"  {m(B,k):6.3f} -> {m(A,k):6.3f} {m(A,k)-m(B,k):+7.3f}  up {sum(a[k]>b[k] for a,b in zip(A,B))}/{len(A)}  {k.split(': ',1)[1]}")
print("BY MOVE (outermost file on 2.0, outermost named function's group on main)")
def bymove(f):
    j=json.load(open(f)); p=j["profile"]; n=len(j["raw"]["step"]); N={x["id"]:x["callFrame"] for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}
    own=C(); o=C()
    for s,t in zip(p["samples"],p["timeDeltas"]): own[s]+=t/1000
    for i,t in own.items():
        S=[];k=i
        while k: S.append((N[k]["functionName"] or "(anonymous)",short(N[k]["url"]))); k=up.get(k)
        if S[0][0][0]=="(" and S[0][0]!="(anonymous)": continue
        l=label(S)
        if not l or not l.startswith("effects"): 
            continue
        fx=[(f,x) for f,x in S if re.match(r"(ultimate-fx/|skill-fx)",x) and f!="(anonymous)"]
        if not fx: o["the effects engine and its particles"]+=t/n; continue
        F,X=fx[-1]
        o["Overgrowth" if "overgrowth" in X or "garden" in X or F.startswith("garden") else X if "/" in X else F+" "+X]+=t/n; o["ALL"]+=t/n
    return o
g=lambda s:[bymove(f) for f in sorted(glob.glob(f"{d}/{s}-low-{mode}-*.cpu.json"))]
B,A=g("before"),g("after"); K=set().union(*A,*B)
for s,X in(("main",B),("2.0",A)):
    print(s); [print(f"  {m(X,k):6.3f}  [{min(x[k] for x in X):.3f}..{max(x[k] for x in X):.3f}]  {k}") for k in sorted(K,key=lambda k:-m(X,k))[:17] if m(X,k)>.002]
