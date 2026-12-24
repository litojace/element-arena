"""first-seconds.py DIR LEVEL SQUAD [UNTIL_S] SIDE...: our script a frame in the fight's first seconds (3.6) and after them,
all rounds together: median, 95th, and how many frames took over 14 and 16.7 ms."""
import glob,json,re,sys
import numpy as np
d,level,squad,*more=sys.argv[1:]; until=float(more.pop(0)) if re.match(r"[\d.]+$",more[0]) else 3.6
for side in more:
    A,B=[],[]; F=glob.glob(f"{d}/{side}-{level}-{squad}-*.log")
    for f in F:
        m=re.search(r"BATTLE_PROFILE (\{.*\})",open(f,errors="ignore").read())
        if not m: continue
        j=json.loads(m[1]); t=np.cumsum(j["gaps"])/1000
        for x,at in zip(j["steps"],t): (A if at<until else B).append(x)
    for n,L in(("first",A),("after",B)): L=np.array(L); print(f"{level:4} {side:7} {len(F)} runs, {n} {until} s: {len(L):5} frames  p50 {np.median(L):5.2f}  p95 {np.percentile(L,95):5.2f}  over 14 ms {np.sum(L>14):3}  over 16.7 {np.sum(L>16.7):3}")
