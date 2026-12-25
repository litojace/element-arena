"""scenes.py DIR A B: each scene (squad, duel, raid) and level: side A and B in the same round, the time between frames, the
script and its 95th percentile, the browser's work all told (ms a frame), and the longest script and gap of any frame."""
import glob,json,re,sys
R={}
for f in glob.glob(sys.argv[1]+"/*-*-*-*.log"):
    m=re.search(r"BATTLE_PROFILE (\{.*\})",open(f,errors="ignore").read()); side,lv,q,r=f.split("/")[-1][:-4].split("-")
    if m: R.setdefault((lv,q),{}).setdefault(r,{})[side]=json.loads(m[1])
a,b=sys.argv[2:4]
W={"between p50":lambda j:j["frameIntervalMs"]["p50"],"task":lambda j:j["mainThreadMs"]["TaskDuration"]/j["frameStepMs"]["n"],
   "script p50":lambda j:j["frameStepMs"]["p50"],"script p95":lambda j:j["frameStepMs"]["p95"]}
print("| Level | Scene | "+" | ".join(W)+" | worst script | worst gap | rounds slower |\n|"+"---|"*(len(W)+5))
for (lv,q),rs in sorted(R.items(),key=lambda x:(x[0][0]!="low",x[0][1])):
    P=[v for v in rs.values() if a in v and b in v]
    if not P: continue
    c=[]
    for w in W.values():
        x,y=(sum(w(p[s]) for p in P)/len(P) for s in(a,b)); c.append(f"{x:.1f} → {y:.1f} ({100*(y/x-1):+.0f}%)")
    big=[" → ".join(f"{max(max(p[s][k]) for p in P):.0f}" for s in(a,b)) for k in("steps","gaps")]
    slow=sum(W["between p50"](p[b])>W["between p50"](p[a]) for p in P)
    print(f"| {lv} | {q} | "+" | ".join(c+big)+f" | {slow} of {len(P)} |")
