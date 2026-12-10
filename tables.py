#!/usr/bin/env python3
import subprocess,json,statistics as st,sys
S="/tmp/claude-0/s/532987454544/scratchpad"
br=sys.argv[1] if len(sys.argv)>1 else "v6"
def get(pre):
    return json.loads(subprocess.check_output(["python3",S+"/bin/sum.py",S+"/runs/"+pre,"0","json"]))
for lv in ("expert","hard"):
    d={}
    for v in ("main",br):
        for sd in (5000,91000):
            try: d[(v,sd)]=get(f"{v}-{lv}-{sd}")
            except Exception: pass
    if not d: continue
    base=d.get((br,5000)) or d.get(("main",5000))
    order=sorted(base["rates"],key=lambda c:base["rates"][c])
    print(f"\n### {lv}\n| Champion | Seed 5000: main → branch | Seed 91000: main → branch |\n| --- | --- | --- |")
    f=lambda v,sd,c: f'{d[(v,sd)]["rates"][c]:.1f}' if (v,sd) in d else "?"
    for c in order: print(f"| {c.capitalize()} | {f('main',5000,c)} → {f(br,5000,c)} | {f('main',91000,c)} → {f(br,91000,c)} |")
    def rng(v,sd):
        if (v,sd) not in d: return "?"
        x=list(d[(v,sd)]["rates"].values()); return f"{min(x):.1f} – {max(x):.1f}% (sd {st.pstdev(x):.1f})"
    print(f"| **Range** | {rng('main',5000)} → {rng(br,5000)} | {rng('main',91000)} → {rng(br,91000)} |")
    for v in ("main",br):
        for sd in (5000,91000):
            if (v,sd) in d: x=d[(v,sd)]; print(f"{lv} {v} {sd}: n={x['n']} undecided={x['undecided']} round {x['round']:.2f}s over {x['rounds']} rounds, match {x['match']:.1f}s")
