"""single-frames.py DIR SIDE...: every single frame of all rounds together, by level and squad: how many, and the share whose
script took over 8.3, 16.7 and 33 ms (from `steps`), and whose time to the next was over 100 and 200 ms (from `gaps`)."""
import collections,glob,json,re,sys
R=collections.defaultdict(lambda:([],[]))
for f in glob.glob(sys.argv[1]+"/*-*-*-*.log"):
    m=re.search(r"BATTLE_PROFILE (\{.*\})",open(f,errors="ignore").read()); side,lv,q,_=f.split("/")[-1][:-4].split("-")
    if m: j=json.loads(m[1]); R[lv,q,side][0].extend(j["steps"]); R[lv,q,side][1].extend(j["gaps"])
over=lambda L,t:f"{sum(x>t for x in L):4d} ({100*sum(x>t for x in L)/len(L):4.1f}%)"
print("| Squad | Level | Side | Frames | Script > 8.3 ms | > 16.7 ms | > 33 ms | Between > 100 ms | > 200 ms |\n|---|---|---|---|---|---|---|---|---|")
for lv in("low","high"):
    for q in sorted({k[1] for k in R}):
        for s in sys.argv[2:]:
            if (lv,q,s) not in R: continue # a run of one level
            a,b=R[lv,q,s]; print(f"| {q} | {lv} | {s} | {len(a)} | {over(a,8.3)} | {over(a,16.7)} | {over(a,33)} | {over(b,100)} | {over(b,200)} |")
