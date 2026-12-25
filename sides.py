"""sides.py DIR A B [A B...]: side B against side A of one DIR's rounds, per squad: median and mean frame, script and the browser's work, in ms and %, with 95% ranges by resampling the rounds."""
import glob,json,math,random,re,statistics as s,sys
random.seed(1); D,*P=sys.argv[1:]; R={}
for f in glob.glob(D+"/*-*-*-*.log"):
    m=re.search(r"BATTLE_PROFILE (\{.*\})",open(f,errors="ignore").read()); a,lv,q,r=f.split("/")[-1][:-4].split("-")
    if m: R.setdefault((lv,q),{}).setdefault(r,{})[a]=json.loads(m[1])
W={"p50":lambda j:j["frameIntervalMs"]["p50"],"mean":lambda j:j["frameIntervalMs"]["mean"],"script p50":lambda j:j["frameStepMs"]["p50"],"browser":lambda j:j["mainThreadMs"]["TaskDuration"]/j["frameStepMs"]["n"]}
def rng(v): b=sorted(s.mean(random.choices(v,k=len(v))) for _ in range(10000)); return b[250],b[9750]
for (lv,q),rs in sorted(R.items()):
    for a,b in zip(P[::2],P[1::2]):
        T=[v for v in rs.values() if a in v and b in v]
        for w,g in W.items():
            d=[g(v[b])-g(v[a]) for v in T]; l=[math.log(g(v[b])/g(v[a])) for v in T]; x,y=rng(d); p=lambda t:100*(math.exp(t)-1); u,z=rng(l)
            print(f"{lv} {q:10} {a}->{b:7} {w:10} {s.mean(g(v[a]) for v in T):5.1f} -> {s.mean(g(v[b]) for v in T):5.1f}  {s.mean(d):+.2f} ms [{x:+.2f}, {y:+.2f}]  {p(s.mean(l)):+.1f}% [{p(u):+.1f}, {p(z):+.1f}]  higher in {sum(t>0 for t in d)} of {len(d)}")
