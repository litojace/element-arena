"""own-long.py MAIN.jsonl OURS.jsonl: the same fight stepped several times: each frame's script (ms), the least of its repeats
(its own cost) and the median. How many frames are long in every repeat, and which."""
import json,sys
import numpy as np
S=[{} for _ in sys.argv[1:]]
for p,s in zip(sys.argv[1:],S):
    for d in map(json.loads,open(p)): s.setdefault(d["squad"],[]).append([sum(r["js"]) for r in d["rows"]])
for q in S[0]:
    for name,s in zip(("main","2.0"),S):
        a=np.array(s[q]); lo=a.min(0); md=np.median(a,0)
        print(f"{q:9}{name:5}{len(a)} repeats {a.shape[1]} frames | least: mean {lo.mean():.2f} p95 {np.percentile(lo,95):.2f} most {lo.max():.1f} | median: mean {md.mean():.2f} p95 {np.percentile(md,95):.2f} most {md.max():.1f} | any repeat's most {a.max():.0f}, over 16.7: {(a>16.7).sum()} of {a.size}, in every repeat {(lo>16.7).sum()}")
        t=np.argsort(-lo)[:8]; print("    longest of their own (s: ms): "+", ".join(f"{(i+1)/30:.2f}: {lo[i]:.1f}" for i in t))
