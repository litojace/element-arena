"""ratios.py A B DIR...: B against A in %, each pair of runs (same scene, level, round) weighing the same however fast the machine
was that round: the mean ratio (geometric) with its 95% range by resampling, the median pair, and how many pairs were slower."""
import glob,json,math,random,re,statistics,sys
a,b=sys.argv[1:3]; random.seed(1)
per=lambda k:lambda j:j["mainThreadMs"][k]/j["frameStepMs"]["n"]
W={"between p50":lambda j:j["frameIntervalMs"]["p50"],"between mean":lambda j:j["frameIntervalMs"]["mean"],"between p95":lambda j:j["frameIntervalMs"]["p95"],
   "browser's work":per("TaskDuration"),"script p50":lambda j:j["frameStepMs"]["p50"],"script p95":lambda j:j["frameStepMs"]["p95"],"style+layout":lambda j:per("RecalcStyleDuration")(j)+per("LayoutDuration")(j)}
for d in sys.argv[3:]:
    R={}
    for f in glob.glob(d+"/*-*-*-*.log"):
        m=re.search(r"BATTLE_PROFILE (\{.*\})",open(f,errors="ignore").read()); s,lv,q,r=f.split("/")[-1][:-4].split("-")
        if m: R.setdefault((lv,q,r),{})[s]=json.loads(m[1])
    for lv in("low","high"):
        P=[v for k,v in R.items() if k[0]==lv and a in v and b in v]
        for w,g in W.items():
            if not P: continue
            L=[math.log(g(p[b])/g(p[a])) for p in P]; B=sorted(sum(random.choices(L,k=len(L)))/len(L) for _ in range(10000)); pc=lambda x:100*(math.exp(x)-1)
            print(f"{d:16} {lv:4} {w:15} {pc(sum(L)/len(L)):+5.1f}% [{pc(B[250]):+.1f}, {pc(B[9750]):+.1f}]  median pair {pc(statistics.median(L)):+5.1f}%  slower in {sum(x>0 for x in L)} of {len(L)}")
