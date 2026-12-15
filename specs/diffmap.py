import sys, numpy as np
from PIL import Image
B, A, f, out = sys.argv[1:5]
b = np.asarray(Image.open(f"{B}/{f}").convert("RGB")).astype(int)
a = np.asarray(Image.open(f"{A}/{f}").convert("RGB")).astype(int)
d = np.abs(a - b).max(axis=2)
ys, xs = np.nonzero(d > 40)
print(f, "bbox of >40:", (xs.min(), ys.min(), xs.max(), ys.max()) if len(xs) else None)
heat = np.zeros_like(a); heat[..., 0] = np.clip(d * 4, 0, 255); heat[..., 1] = np.clip(d * 4, 0, 255) * 0
g = (b.mean(axis=2, keepdims=True) * 0.35).astype(int)
heat = np.clip(heat + g, 0, 255)
Image.fromarray(np.concatenate([b, a, heat], axis=0).astype("uint8")).resize((b.shape[1] // 2, b.shape[0] * 3 // 2)).save(out)
