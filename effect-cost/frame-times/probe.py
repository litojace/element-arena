"""probe.py DIR [FROM TO]: what a live frame's time is made of, from probe.sh, for the frames between two server times."""
import json, glob, sys, re, numpy as np
from collections import defaultdict
d = sys.argv[1]; lo, hi = (float(x) for x in (sys.argv[2:4] or (4.5, 16.5)))
G = defaultdict(list)
for f in sorted(glob.glob(d + "/*.json")):
    side, key, run = re.match(r".*/(\w+?)-(.*)-(\d+)\.json", f).groups()
    G[key, side].append(np.array([r for r in json.load(open(f))["rows"]], float))
for key in sorted({k for k, _ in G}):
    print("##", key); T = {}
    for side in ("before", "after"):
        R = []
        for a in G[key, side]:
            m = np.where((a[:-1, 3] >= lo) & (a[:-1, 3] < hi))[0]; n = a[m + 1, 0]
            R.append(np.column_stack([n - a[m, 0], a[m, 1] - a[m, 0], a[m, 2] - a[m, 1], n - a[m, 2], a[m, 4], a[m, 5], a[m, 6] / 1e6, a[m, 7], a[m, 8], a[m, 3]]))
        T[side] = R
        iv = np.concatenate([r[:, 0] for r in R]); q = iv / (1000 / 60)
        print(f"  {side:6s} runs {len(R)} frames {len(iv)}; within 1.5 ms of a 16.7 ms step: {100*np.mean(abs(q-np.round(q))*16.7<1.5):.0f}% (chance 18%); steps:", dict(sorted((int(k), int(v)) for k, v in zip(*np.unique(np.round(q), return_counts=True)))))
    for i, n in enumerate(("between", "script", "paint wait", "rest", "draws", "vertices", "buffer MB", "tex uploads", "blend sets")):
        out = []
        for g in (np.mean, np.median):
            x, y = (np.mean([g(r[:, i]) for r in T[s]]) for s in ("before", "after"))
            out.append(f"{x:9.1f} {y:9.1f} {100*(y/x-1) if x else 0:+4.0f}%")
        print(f"  {n:12s} mean {out[0]}  median {out[1]}   runs' means", *(" ".join(f"{r[:, i].mean():.1f}" for r in T[s]) + " |" for s in ("before", "after")))
    print("  by server second, mean between (paint wait):")
    for s in range(int(lo), int(hi) + 1):
        v = []
        for side in ("before", "after"):
            z = np.concatenate([r[(r[:, 9] >= s) & (r[:, 9] < s + 1)] for r in T[side]])
            v.append((z[:, 0].mean(), z[:, 2].mean(), z[:, 5].mean()) if len(z) else (0, 0, 0))
        print(f"   {s:3d} s  {v[0][0]:6.0f} ({v[0][1]:4.0f}) -> {v[1][0]:6.0f} ({v[1][1]:4.0f})   vertices {v[0][2]/1e3:4.0f}k -> {v[1][2]/1e3:4.0f}k")
