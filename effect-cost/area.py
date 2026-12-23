"""area.py <main.jsonl> <ours.jsonl> [id:slot] : pixels shaded above idle, per move. mean and peak in screens; Mpx = mean pixels a frame."""
import json,sys,collections
def load(p):
  d={}
  for l in open(p):
    r=json.loads(l); d[r["id"],str(r["slot"])]=r["rows"]
  return d
A,B=load(sys.argv[1]),load(sys.argv[2])
tot=lambda r:sum(v[0] for v in r["by"].values())/(r["w"]*r["h"])
vert=lambda r:sum(v[1] for v in r["by"].values())
def sm(rows):
  i=tot(rows[0]); e=[tot(r)-i for r in rows[1:]]
  return sum(e)/len(e),max(e),sum(vert(r) for r in rows[1:])/len(e),sum(r["draws"] for r in rows[1:])/len(e)
def layers(rows):
  c=collections.Counter()
  for n,r in enumerate(rows):
    s=r["w"]*r["h"]
    for k,v in r["by"].items(): c[k]+= (v[0]/s/(len(rows)-1)) if n else -v[0]/s
  return c
if len(sys.argv)>3:
  k=tuple(sys.argv[3].split(":")); a,b=layers(A[k]),layers(B[k])
  for q in sorted(set(a)|set(b),key=lambda q:-max(abs(a[q]),abs(b[q])))[:16]: print(f"{q:44} main {a[q]:+.3f}  ours {b[q]:+.3f}")
  sys.exit()
rows=[]
for k in B:
  if k in A:
    a,b=sm(A[k]),sm(B[k]); px=B[k][0]["w"]*B[k][0]["h"]; rows.append((b[0]-a[0],k,a,b,px))
print("move | mean screens main ours (diff) | peak main ours | vertices main ours | draws")
for d,k,a,b,px in sorted(rows,key=lambda r:-r[0]):
  print(f"{k[0]:10} {k[1]:6} {a[0]:6.3f} {b[0]:6.3f} ({d:+.3f}, {d*px/1e6:+.2f} Mpx) | {a[1]:5.2f} {b[1]:5.2f} | {a[2]:6.0f} {b[2]:6.0f} | {a[3]:4.1f} {b[3]:4.1f}")
