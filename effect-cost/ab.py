import json,sys,base64,collections
import numpy as np
from PIL import Image
D=sys.argv[1]; R=json.load(open(D+"/ab.json")); G=collections.OrderedDict()
for r in R:
  k=r["name"].split()[0]; G.setdefault(k,[]).append(r)
  z=r["paint"][2]; c=[x-z for x in r["paint"]]; X=r["any"],r["over8"],r["most"]
  T=G.setdefault("_"+k,[]); T.append((c[0],c[1],r["area"][0]/1e3,r["area"][1]/1e3,r["v"][0],r["v"][1],r["js"][0],r["js"][1],*X,r["seen"]))
rows=[]
for k in [k for k in G if k[0]=="_"]:
  T=np.array(G.pop(k)); m=T.mean(0)
  print(f"{k[1:]:8} paint {m[0]:.2f}->{m[1]:.2f} ms | area {m[2]:.0f}->{m[3]:.0f} kpx | vertices {m[4]:.0f}->{m[5]:.0f} | js {m[6]:.3f}->{m[7]:.3f} | seen at least {T[:,11].min():.0f} px | most px differing {T[:,8].max():.0f}, >8 {T[:,9].max():.0f}, step {T[:,10].max():.0f}")
for k,q in G.items():
  w=max(q,key=lambda r:(r["over8"]*1000+r["most"],r["seen"]))
  if "img" in w:
    a,b=[np.frombuffer(base64.b64decode(i),np.uint8).reshape(150,200,3) for i in w["img"]]
    d=np.minimum(255,np.abs(a.astype(int)-b).max(2)*4).astype(np.uint8); rows.append(np.hstack([a,b,np.repeat(d[:,:,None],3,2)])); print("picture row:",w["name"])
if rows: Image.fromarray(np.vstack(rows)).resize((600*3,150*len(rows)*3),0).save(D+"/ab.png")
