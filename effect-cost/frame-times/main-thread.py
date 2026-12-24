"""main-thread.py DIR A B: the browser's own totals for its main thread (script, style, layout, all tasks), ms a frame,
side A -> side B in the same round, with the mean change's 95% range (rounds resampled)."""
import glob,json,random,re,sys
R={}
for f in glob.glob(sys.argv[1]+"/*-*-*-*.log"):
    m=re.search(r"BATTLE_PROFILE (\{.*\})",open(f,errors="ignore").read()); side,lv,q,r=f.split("/")[-1][:-4].split("-")
    if m: j=json.loads(m[1]); R.setdefault((lv,q,r),{})[side]={k:v/j["frameStepMs"]["n"] if isinstance(v,(int,float)) else v for k,v in j["mainThreadMs"].items()}
a,b=sys.argv[2:4]; random.seed(1)
for lv in("low","high"):
    P=[v for k,v in R.items() if k[0]==lv]
    if not P: continue # a run of one level
    for k in P[0][a]:
        D=[p[b][k]-p[a][k] for p in P]; M=sorted(sum(random.choices(D,k=len(D)))/len(D) for _ in range(4000))
        print(f"{lv:4} {k:14} {sum(p[a][k] for p in P)/len(P):7.2f} ms  {sum(D)/len(D):+.2f} [{M[100]:+.2f}, {M[3900]:+.2f}]  down in {sum(d<0 for d in D)} of {len(D)}")
