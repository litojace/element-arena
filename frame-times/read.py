import re,json,statistics as st
S="/tmp/claude-0/s/880914153974/scratchpad/pairm/"
def get(n):
  try: d=json.loads(re.search(r"BATTLE_PROFILE (\{.*\})",open(S+n+".log").read())[1])
  except Exception: return None
  f=d["frameStepMs"]; return f["p50"],f["mean"],f["p95"]
for sc in ("low-first","low-heavy","high-first","high-heavy"):
  R=[{t:get(f"{t}-{sc}-{r}") for t in ("main","branch","late","again")} for r in range(1,6)]; R=[x for x in R if all(x.values())]
  if not R: continue
  print(sc,len(R),"rounds; ms per frame of the game's own work")
  for i,n in enumerate(("median","mean","p95")):
    M=[(x["main"][i]+x["again"][i])/2 for x in R]; m=st.median(M)
    print(f"  {n:7} main {m:5.2f}",*(f"| {t} {st.median(x[t][i] for x in R):5.2f} ({100*(st.median(x[t][i] for x in R)/m-1):+.0f}%), paired {st.median(x[t][i]-a for x,a in zip(R,M)):+.2f}" for t in ("branch","late")),"| main twice apart",[round(x["again"][i]-x["main"][i],2) for x in R])
