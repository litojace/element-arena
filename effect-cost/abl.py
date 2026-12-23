import json,sys,statistics as st
for f in sys.argv[1:]:
 for l in open(f):
  d=json.loads(l); R=[r for r in d["rows"] if "abl" in r]; n=len(R)
  base=[st.mean([r["abl"][k] for k in("@@","@@again","@@third")]) for r in R]; order=sorted(range(n),key=lambda i:-base[i]); top=order[:max(3,n//6)]
  print(f,d["squad"],d["level"],n,"frames: paint mean %.1f, slowest sixth %.1f"%(st.mean(base),st.mean(base[i] for i in top)))
  for k in sorted(R[0]["abl"],key=lambda k:st.mean(r["abl"][k] for r in R)):
    s=[b-r["abl"][k] for b,r in zip(base,R)]; m=st.mean(s)
    if abs(m)>.12 or k[0]=="@": print(f"  {k:18} {m:6.2f} ms (±{st.stdev(s)/n**.5:.2f})  slowest {st.mean(s[i] for i in top):6.2f}")
