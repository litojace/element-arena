import sys, os, numpy as np
from PIL import Image
B, A = sys.argv[1], sys.argv[2]
rows = {}
for f in sorted(os.listdir(B)):
    if not os.path.exists(os.path.join(A, f)): print("missing", f); continue
    b = np.asarray(Image.open(os.path.join(B, f)).convert("RGB")).astype(int)
    a = np.asarray(Image.open(os.path.join(A, f)).convert("RGB")).astype(int)
    if a.shape != b.shape: print("size", f, a.shape, b.shape); continue
    d = np.abs(a - b).max(axis=2)
    den = f.split("-")[0]
    rows.setdefault(den, []).append((f, (d > 8).mean() * 100, (d > 40).mean() * 100, d.max()))
for den, r in rows.items():
    worst = max(r, key=lambda x: x[2])
    print(f"{den:7} px>8: max {max(x[1] for x in r):.3f}%  px>40: max {max(x[2] for x in r):.3f}%  (worst {worst[0]}, maxdiff {worst[3]})")
