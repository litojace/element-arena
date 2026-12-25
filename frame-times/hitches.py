"""hitches.py DIR LEVEL SQUAD OVER SIDE...: when in the sample (s) each frame's script took longer than OVER ms, by round."""
import glob,json,re,sys
d,lv,q,over,*sides=sys.argv[1:]
for s in sides:
    for f in sorted(glob.glob(f"{d}/{s}-{lv}-{q}-*.log")):
        m=re.search(r"BATTLE_PROFILE (\{.*\})",open(f,errors="ignore").read())
        if not m: continue
        j=json.loads(m[1]); t=0; out=[]; g=j["gaps"]; off=len(j["steps"])-len(g)
        for i,x in enumerate(j["steps"]):
            if i-off>=0: t+=g[i-off]
            if x>float(over): out.append(f"{t/1000:.1f}s {x:.0f}ms")
        print(s,f.split("-")[-1][:-4],f"p50 {j['frameStepMs']['p50']}"," ".join(out))
