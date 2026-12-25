"""trace-by-second.py DIR LEVEL SQUAD WINDOW SIDE...: a frame's ms in every WINDOW seconds of the traced fight: frames drawn, the painter
(GpuMain) at work, the page's own script, and what the painter was handed (buffers, textures) as counts."""
import collections,glob,json,sys
import numpy as np
d,level,squad=sys.argv[1:4]; w=float(sys.argv[4])
def read(f):
    E=json.load(open(f)); E=E["traceEvents"] if isinstance(E,dict) else E; tn={(e["pid"],e["tid"]):e["args"]["name"] for e in E if e.get("name")=="thread_name" and e.get("ph")=="M"}
    fire=sorted(e["ts"] for e in E if e.get("name")=="FireAnimationFrame"); t0=fire[0]; n=int((fire[-1]-t0)/1e6/w)
    c=collections.Counter(int((t-t0)/1e6/w) for t in fire); R={"frames":c}
    for name,th in(("CommandBufferProxyImpl::WaitForGetOffset","CrRendererMain"),("FunctionCall","CrRendererMain"),("CommandBufferService:PutChanged","CrGpuMain")):
        k=collections.Counter()
        for e in E:
            if e.get("name")==name and e.get("ph")=="X" and tn.get((e["pid"],e["tid"]))==th: k[int((e["ts"]-t0)/1e6/w)]+=e["dur"]/1000
        R[name.split("::")[-1].split(":")[-1]]=k
    return R,n
for s in sys.argv[5:]:
    G=[read(f) for f in sorted(glob.glob(f"{d}/{s}-{level}-{squad}-*.trace"))]; n=min(g[1] for g in G); print(s)
    print("  ms a frame      ",*[f"{np.mean([1000*w/g['frames'][i] for g,_ in G]):6.1f}" for i in range(n)])
    for k in("PutChanged","WaitForGetOffset","FunctionCall"): print(f"  {k:16}",*[f"{np.mean([g[k][i]/g['frames'][i] for g,_ in G]):6.1f}" for i in range(n)])
