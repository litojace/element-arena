"""trace.py DIR LEVEL SQUAD A B [LEAST]: the browser's traces (trace.sh) of sides A and B: each job's own ms a frame, wall clock
(and processor, where the trace says), by thread, where the two differ by LEAST ms or more; then each thread's whole."""
import collections,glob,json,sys
d,level,squad,a,b=sys.argv[1:6]; least=float(sys.argv[6]) if len(sys.argv)>6 else .05
def read(f):
    E=json.load(open(f)); E=E["traceEvents"] if isinstance(E,dict) else E; n=int(open(f+".frames").read())
    pn,tn={},{}
    for e in E:
        if e.get("ph")=="M":
            if e["name"]=="process_name": pn[e["pid"]]=e["args"]["name"]
            if e["name"]=="thread_name": tn[e["pid"],e["tid"]]=e["args"]["name"]
    T=collections.defaultdict(list); W,C,K,whole=(collections.Counter() for _ in range(4))
    for e in E:
        if e.get("ph")=="X" and e.get("dur"): T[e["pid"],e["tid"]].append(e)
    # Only the page's own main thread: the one with most work.
    for k,L in T.items():
        name=f"{pn.get(k[0],'?')} {tn.get(k,'?')}".replace("ThreadPoolForegroundWorker","pool"); L.sort(key=lambda e:(e["ts"],-e["dur"])); S=[]
        for e in L:
            while S and S[-1]["ts"]+S[-1]["dur"]<=e["ts"]+.5: S.pop()
            key=(name,e["name"]+(" "+str(e["args"]["src_func"]) if "src_func" in e.get("args",{}) and False else ""))
            W[key]+=e["dur"]/1000; C[key]+=e.get("tdur",0)/1000; K[key]+=1
            if S: p=(name,S[-1]["name"]); W[p]-=e["dur"]/1000; C[p]-=e.get("tdur",0)/1000
            else: whole[name]+=e["dur"]/1000
            S.append(e)
    return [collections.Counter({k:v/n for k,v in c.items()}) for c in(W,C,K,whole)],n
def side(s):
    G=[read(f) for f in sorted(glob.glob(f"{d}/{s}-{level}-{squad}-*.trace"))]; tot=[collections.Counter() for _ in range(4)]
    for g,_ in G:
        for t,c in zip(tot,g): t.update({k:v/len(G) for k,v in c.items()})
    return tot,[n for _,n in G]
(A,na),(B,nb)=side(a),side(b); print(f"{a} -> {b}, {level} {squad}, frames",na,nb)
print("WHOLE THREADS (wall ms a frame)")
for k in sorted({*A[3],*B[3]},key=lambda k:-B[3][k])[:9]: print(f"  {A[3][k]:7.2f} -> {B[3][k]:7.2f} {B[3][k]-A[3][k]:+7.2f}  {k}")
print("JOBS, their own: wall, (processor), times a frame")
for k in sorted({*A[0],*B[0]},key=lambda k:-(B[0][k]-A[0][k])):
    x=B[0][k]-A[0][k]
    if abs(x)>=least: print(f"  {A[0][k]:7.2f} -> {B[0][k]:7.2f} {x:+7.2f}  ({A[1][k]:.2f} -> {B[1][k]:.2f})  {A[2][k]:.1f} -> {B[2][k]:.1f}  {k[0]} | {k[1]}")
