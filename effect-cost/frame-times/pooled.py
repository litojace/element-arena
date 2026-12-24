"""pooled.py DIR: every pair of runs (same squad, level and round) together: the mean change in ms with its 95% range by
resampling, and how many pairs went down. A look across squads: the pass rule stays per squad (rounds.py)."""
import glob,json,random,re,sys
R={}
for f in glob.glob(sys.argv[1]+"/*-*-*-*.log"):
    m=re.search(r"BATTLE_PROFILE (\{.*\})",open(f,errors="ignore").read()); side,*k=f.split("/")[-1][:-4].split("-")
    if m: R.setdefault(tuple(k),{})[side]=json.loads(m[1])
random.seed(1)
for level in("low","high","all"):
    P=[v for k,v in R.items() if len(v)==2 and level in(k[0],"all")]
    if not P: continue # a run of one level
    for what in("frameStepMs","frameIntervalMs"):
        for q in("mean","p50","p95"):
            if q not in P[0]["before"][what]: continue
            D=[p["after"][what][q]-p["before"][what][q] for p in P]; b=sum(p["before"][what][q] for p in P)/len(P)
            B=sorted(sum(random.choices(D,k=len(D)))/len(D) for _ in range(10000)); m=sum(D)/len(D)
            print(f"{level:4} {what:16}{q:5}{b:7.2f} ms {m:+6.2f} [{B[250]:+.2f}, {B[9750]:+.2f}] ({100*m/b:+.1f}%)  down in {sum(d<0 for d in D)} of {len(D)}")
