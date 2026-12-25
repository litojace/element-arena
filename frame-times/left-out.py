"""left-out.py FILE.jsonl: squad.spec.ts with SKIPS: what each drawing costs a frozen frame (ms), by leaving it out of that very
frame: over all frames, and over those in the first 1.6 s of each 6 s cycle. "again": the same frame twice, the noise."""
import json,sys
import numpy as np
for l in open(sys.argv[1]):
    d=json.loads(l); R=[r for r in d["rows"] if "abl" in r]; B=[r for r in R if r["f"]%180<48]
    base=lambda r:min(r["abl"]["@@"],r["abl"]["@@again"],r["abl"]["@@third"])
    print(f"\n{d['squad']} {d['level']}: {len(R)} frames of {np.mean([base(r) for r in R]):.1f} ms; {len(B)} busy ones of {np.mean([base(r) for r in B]):.1f} ms")
    for k in R[0]["abl"]:
        if k=="@@": continue
        x=[r["abl"]["@@"]-r["abl"][k] for r in R] if k[0]=="@" else [base(r)-r["abl"][k] for r in R]
        y=[v for v,r in zip(x,R) if r["f"]%180<48]
        print(f"  {k:36} {np.mean(x):+6.2f} ms   busy {np.mean(y):+6.2f}   most {max(x):5.1f}")
