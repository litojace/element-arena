"""pace.py PACE_DIR PROBE_DIR LEVEL SQUAD: the live fight's own frames, stepped (squad.spec.ts PACE=): paint by server second, live beside stepped, and by effect."""
import json, sys, glob, re, numpy as np
from collections import Counter
P, L, level, squad = sys.argv[1:]
C = (11.9, 63.3, -1.4, 5.0) if level == "high" else (11.6, 33.5, 24.1, 4.4)
cost = lambda a: (a[0]*C[0] + a[3]*C[1] + a[4]*C[2]) / 1e6
def name(k):
    p = k.split("|")
    if len(p) > 4: return p[4].split(" < ")[-1].split("#")[0].split(".")[0]
    return p[0] + " " + (p[3] if p[3].startswith("fx") else p[3].split("-")[0])
def stepped(side):
    out = []
    for f in sorted(glob.glob(f"{P}/{side}-*.jsonl")):
        for l in open(f):
            j = json.loads(l)
            if j["squad"] == squad: out.append([r for r in j["rows"] if "by" in r])
    return out
def live(side):
    out = []
    for f in sorted(glob.glob(f"{L}/{side}-{level}-{squad}-sync0-*.json")):
        a = np.array(json.load(open(f))["rows"], float); out.append(np.column_stack([a[:-1, 3], np.diff(a[:, 0]), a[:-1, 5]]))
    return np.concatenate(out)
A, B = stepped("before"), stepped("after"); la, lb = live("before"), live("after")
print("runs stepped", len(A), len(B), " paint ms a frame:", *(f"{np.mean([r['t_all'] for R in X for r in R if r['f'] >= 135]):.1f}" for X in (A, B)), " median", *(f"{np.median([r['t_all'] for R in X for r in R if r['f'] >= 135]):.1f}" for X in (A, B)), " vertices", *(f"{np.mean([sum(a[1] for a in r['by'].values()) for R in X for r in R if r['f'] >= 135]):.0f}" for X in (A, B)))
print("  s    live between          stepped paint        live vertices  stepped vertices  frames")
for s in range(4, 17):
    v = []
    for X, l in ((A, la), (B, lb)):
        F = [r for R in X for r in R if s <= r["f"]/30 < s+1]; m = l[(l[:, 0] >= s) & (l[:, 0] < s+1)]
        v.append((m[:, 1].mean() if len(m) else 0, np.mean([r["t_all"] for r in F] or [0]), m[:, 2].mean()/1e3 if len(m) else 0, np.mean([sum(a[1] for a in r["by"].values()) for r in F] or [0])/1e3, len(F)))
    print(f" {s:2d}  " + "   ".join(f"{v[0][i]:5.0f} -> {v[1][i]:5.0f} " for i in range(5)))
def by(X, f=lambda s: s >= 4.5):
    o = Counter(); n = 0
    for R in X:
        for r in R:
            if f(r["f"]/30):
                n += 1
                for k, a in r["by"].items(): o[name(k)] += cost(a)
    return {k: v/n for k, v in o.items()}
for title, f in (("whole sample", lambda s: s >= 4.5), ("seconds 5 to 7 and 11 to 13", lambda s: 5 <= s < 7 or 11 <= s < 13)):
    a, b = by(A, f), by(B, f); print("##", title, f"model {sum(a.values()):.1f} -> {sum(b.values()):.1f}")
    for k in sorted(set(a) | set(b), key=lambda k: -max(a.get(k, 0), b.get(k, 0)))[:18]: print(f"  {k:36s}{a.get(k,0):7.2f}{b.get(k,0):7.2f}")
