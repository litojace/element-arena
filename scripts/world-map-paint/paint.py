"""The story's world, painted over the render (step 2 of 2).

Run it from scene.py's work folder:  python <repo>/scripts/world-map-paint/paint.py atlas|diorama
Pen, light, haze and paper over beauty.png; writes
  world.webp           the world with every land awake (the eighth in its mist)
  veil-<land>.webp     what lies over a land while it is closed: the same land
                       asleep, under mist, clear round its edge
  world.json           where the pins stand and where each veil goes, in percent
"""
import json
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

from layout import REGIONS

LOOK = sys.argv[1]
SKY = LOOK == "diorama"
F = np.float32


def hx(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], F)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    t = t[..., None] if np.ndim(t) == 2 else t
    return a * (1 - t) + b * t


def blur(a, s):
    return cv2.GaussianBlur(a.astype(F), (0, 0), float(s))


base = np.asarray(Image.open("beauty.png").convert("RGB")).astype(F) / 255
H, W, _ = base.shape
K = W / 2640  # every width below is for the full-size picture


def blur3(a, s):
    return np.stack([blur(a[..., i], s) for i in range(3)], -1)


def shot(name):
    return np.load(name).astype(F)


def fbm(sx, seed, octaves=5):
    r, out, amp, tot = np.random.default_rng(seed), np.zeros((H, W), F), 1.0, 0.0
    for i in range(octaves):
        g = r.random((int(sx * H / W * 2 ** i) + 3, int(sx * 2 ** i) + 3)).astype(F)
        out += amp * cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC)
        tot += amp
        amp *= 0.5
    return out / tot


N = shot("normal.npy") * 2 - 1
ident, depth, kind = np.moveaxis(shot("ids.npy"), -1, 0)
P = shot("place.npy") - 100
land = np.load("land.npz")
half, gw = float(land["half"]), land["w"].shape[1]
gx = np.clip((P[..., 0] + half) / (2 * half) * (gw - 1), 0, gw - 1)
gy = np.clip((P[..., 1] + half) / (2 * half) * (gw - 1), 0, gw - 1)
share = np.stack([cv2.remap(q.astype(F), gx, gy, cv2.INTER_LINEAR) for q in land["w"]])
wet = cv2.remap(land["water"].astype(F), gx, gy, cv2.INTER_LINEAR)
cloud, sea = np.round(kind) == 3, np.round(kind) == 2
ground = np.round(kind) == 1
solid = ~cloud & ~sea
off = (np.abs(P[..., 0]) > half) | (np.abs(P[..., 1]) > half)
share[:, off | cloud | (sea & (wet < 0.4))] = 0
soft = np.stack([blur(s, 5 * K) for s in share])


# ------------------------------------------------------------- the pen
def jump(a, f):
    out = np.zeros((H, W), F)
    for ax in (0, 1):
        d = f(a, np.roll(a, 1, ax))
        d[0], d[:, 0] = 0, 0
        out = np.maximum(out, d)
    return out


def stroke(mask, width):
    return np.clip((width * K / 2 + 0.6 - nd.distance_transform_edt(~mask)) / 1.0, 0, 1) if mask.any() else np.zeros((H, W), F)


d_depth = jump(depth, lambda a, b: np.abs(a - b))
d_id = jump(ident, lambda a, b: np.abs(a - b)) > 1e-4
bend = np.maximum(1 - (N * np.roll(N, 1, 0)).sum(-1), 1 - (N * np.roll(N, 1, 1)).sum(-1))
px = 44.0 / W
built = solid & ~ground
near_built = nd.binary_dilation(built, iterations=1)
outline = (d_depth > 0.30) & near_built & d_id
inner = (d_depth > 0.05) & near_built & d_id & ~outline
fold = (bend > 0.6) & built & ~d_id
edge = nd.binary_dilation(solid, iterations=1) & (nd.binary_dilation(cloud, iterations=1) | (nd.binary_dilation(sea, iterations=1) & (d_depth > 0.25))) & (d_depth > 0.2)
ink = np.maximum.reduce([stroke(outline, 2.0) * 0.85, stroke(inner, 1.3) * 0.55, stroke(fold, 1.0) * 0.38, stroke(edge, 2.6)])
ink_cloud = np.zeros((H, W), F) if SKY else stroke(d_id & nd.binary_dilation(cloud, iterations=1), 2.0) * 0.55


# ----------------------------------------------- light, land by land
def light(rgb, asleep=False):
    """The painter's light: warm where the sun falls, each land's own air."""
    lum = rgb.mean(-1, keepdims=True)
    out = lum + (rgb - lum) * (1.16 if SKY else 1.10)
    sun = np.clip(-N[..., 0] * 0.60 + N[..., 1] * -0.10 + N[..., 2] * 0.55, -1, 1)
    sun = blur(sun, 1.4 * K)[..., None] * solid[..., None]
    out = out * (1 + np.clip(sun - 0.35, 0, 1) * np.array([0.42, 0.27, 0.06], F)) + np.clip(0.2 - sun, 0, 1) * solid[..., None] * np.array([0.02, 0.00, 0.06], F)
    if SKY:  # multiply, lift: vale, shallows, gardens, heights, promenade, peaks, coilworks, hidden, meadow
        air = (("#fff0cf", "#1a0f00"), ("#e8ffff", "#001414"), ("#a59cf2", "#0c0630"), ("#ffd6ea", "#1a0a20"), ("#e6c4ff", "#120828"),
               ("#ffc79a", "#240a00"), ("#8fa8ee", "#040a26"), ("#7f6ad0", "#080420"), ("#f6fff0", "#040a00"))
        amount = (0.9, 0.7, 0.85, 0.7, 0.85, 0.9, 0.9, 1.0, 0.6)
    else:
        air = (("#fff2d0", "#120a00"), ("#fbffef", "#000c0a"), ("#d6c8ff", "#0a0418"), ("#ffeef6", "#0e0610"), ("#fbe6ff", "#0c0414"),
               ("#ffdcb8", "#180800"), ("#c9d6ff", "#04081a"), ("#b3a0ee", "#080420"), ("#fffbe4", "#060800"))
        amount = (0.8,) * 9
    lamps = np.clip(rgb.max(-1) - 0.86, 0, 0.14)[..., None] / 0.14 * np.clip((rgb.max(-1) - rgb.min(-1)) * 3 - 0.4, 0, 1)[..., None]
    m, a = np.zeros_like(rgb), np.zeros_like(rgb)
    total = soft.sum(0)[..., None]
    for s, (mul, add), k in zip(soft, air, amount):
        m += s[..., None] * (1 - k + k * hx(mul))
        a += s[..., None] * k * hx(add)
    m, a = m + (1 - total), a
    lit = out * m + a
    out = lit * (1 - lamps * 0.8) + out * lamps * 0.8
    return np.clip(out, 0, 1)


def sky_clouds(rgb):
    """Cotton: warm lit tops, lilac shade, rose bellies, paling into the haze."""
    v = np.linspace(0, 1, H, dtype=F)[:, None] * np.ones((1, W), F)
    lum = 0.25 * blur(rgb.mean(-1), 1.5 * K) + 0.75 * blur(rgb.mean(-1), 7 * K)
    t = smooth(0.50, 0.97, lum)
    ramp = np.stack([np.interp(t, (0, 0.35, 0.7, 1), [hx(c)[i] for c in ("#7a63c4", "#b18be0", "#f3b8d6", "#ffeedd")]) for i in range(3)], -1).astype(F)
    far = smooth(0.42, 0.0, v)[..., None]
    haze = np.stack([np.interp(v, (0, 0.10, 0.3, 1), [hx(c)[i] for c in ("#4a379c", "#8a5cc6", "#e79cc8", "#f5b4c8")]) for i in range(3)], -1).astype(F)
    out = mix(ramp, haze, far * 0.80)
    low = smooth(0.75, 1.0, v)[..., None]
    out = mix(out, out * hx("#c9a8f0"), low * 0.55)
    side = smooth(0.62, 1.0, np.linspace(0, 1, W, dtype=F))[None, :, None]
    return mix(out, out * hx("#b79cf0"), side * 0.35)


def pen_waves(img):
    """Short pen marks on the open sea, in rows that follow the swell."""
    r = np.random.default_rng(5)
    layer = np.zeros((H, W), F)
    for _ in range(420):
        x, y = r.uniform(0, W), r.uniform(0, H)
        if not sea[int(y), int(x)] or solid[max(0, int(y - 40 * K)):int(y + 40 * K), max(0, int(x - 60 * K)):int(x + 60 * K)].any():
            continue
        w, h = r.uniform(12, 26) * K, r.uniform(3, 5) * K
        n = r.integers(1, 4)
        pts = np.array([(x + (i / 6 + j) * w, y - h * np.sin(np.pi * i / 6) ** 0.8) for j in range(n) for i in range(7)])
        cv2.polylines(layer, [np.round(pts * 16).astype(np.int32)], False, 1.0, max(1, round(1.8 * K)), cv2.LINE_AA, 4)
    return mix(img, np.ones(3, F), layer * 0.42)


rgb = light(base)
if SKY:
    puffs = sky_clouds(base)
    rgb = np.where(cloud[..., None], puffs, rgb)
    v = np.linspace(0, 1, H, dtype=F)[:, None]
    # the land's foot sinks into the clouds' light, far lands pale a little
    foot = smooth(-0.6, -4.2, P[..., 2]) * solid
    rgb = mix(rgb, np.broadcast_to(hx("#c79be6"), rgb.shape), foot * 0.75)
    rgb = mix(rgb, np.broadcast_to(hx("#c08ad8"), rgb.shape), smooth(8, 13, P[..., 1]) * solid * ~off * 0.30)
    far_isle = solid & ((np.abs(P[..., 0]) > 13.2))
    rgb = mix(rgb, np.broadcast_to(hx("#b48ade"), rgb.shape), far_isle * 0.42)
else:
    rgb = np.where(cloud[..., None], mix(np.broadcast_to(hx("#cfc3ee"), rgb.shape), np.broadcast_to(hx("#fffaf0"), rgb.shape), smooth(0.55, 0.95, base.mean(-1))), rgb)
    rgb = pen_waves(rgb)
    rgb = mix(rgb, rgb * hx("#fff0d2"), np.full((H, W), 0.55, F))

wob = 1.3 * K
u, vv = np.meshgrid(np.arange(W, dtype=F), np.arange(H, dtype=F))
mapx, mapy = u + (fbm(170, 31, 3) - 0.5) * wob * 5, vv + (fbm(170, 32, 3) - 0.5) * wob * 5


def finish(img, pen, bloom=True):
    """The brush's wander, the pen, blooming lamps and the paper."""
    img = cv2.remap(img.astype(F), mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    img = img + (img - blur(img, 2.2 * K)) * 0.45
    img = np.clip(img, 0, 1)
    if pen:
        warm = np.clip(img * 0.20 + np.array([0.13, 0.07, 0.10], F) * 0.75, 0, 1)
        img = mix(img, warm, ink)
        img = mix(img, hx("#8a6cc8") if SKY else hx("#6f86b8"), ink_cloud)
    if bloom:
        hot = np.clip(img.max(-1) - 0.88, 0, 1) * np.clip((img.max(-1) - img.min(-1)) * 2.5 - 0.3, 0, 1) * solid
        for s, g in ((5, 2.2), (18, 3.0)):
            glow = np.stack([blur(img[..., i] * hot, s * K) for i in range(3)], -1)
            img = 1 - (1 - np.clip(img, 0, 1)) * (1 - np.clip(glow * g * (1.0 if SKY else 0.35), 0, 1))
    paper = 1 + (fbm(420, 77, 3) - 0.5)[..., None] * (0.035 if SKY else 0.08) + (fbm(12, 78, 4) - 0.5)[..., None] * (0.05 if SKY else 0.08)
    return np.clip(img * paper, 0, 1)


world = finish(rgb, True)

# ------------------------------------------------------------- the mist
q = np.asarray(Image.open("mist.png").convert("RGBA")).astype(F) / 255
whose = np.round(shot("mist-ids.npy")[..., 2]).astype(int) - 10


def puffs_of(order):
    mine = blur((whose == order).astype(F), 0.6 * K)
    a = q[..., 3] * mine
    lum = q[..., :3].mean(-1)
    if order == 8:
        lo_, hi_ = np.percentile(lum[a > 0.9], (3, 98))
        c = np.stack([np.interp((lum - lo_) / (hi_ - lo_), (0, 0.4, 0.75, 1), [hx(k)[i] for k in ("#1c1444", "#30246a", "#4d3a95", "#8570cf")]) for i in range(3)], -1).astype(F)
        return blur3(c * a[..., None], 5 * K) / np.maximum(blur(a, 5 * K), 1e-3)[..., None], a
    lo, mid_, hi = ("#8d7fc4", "#c2b2e6", "#f6ecfb") if SKY else ("#8fa0c4", "#c6d0e6", "#fbfaf4")
    c = np.stack([np.interp(lum, (0.3, 0.6, 0.95), [hx(k)[i] for k in (lo, mid_, hi)]) for i in range(3)], -1).astype(F)
    return c, a


c8, a8 = puffs_of(8)
a8s = smooth(0.12, 0.8, blur(a8, 7 * K))
gone = smooth(0.25, 0.7, blur(share[7], 14 * K)) * solid  # nothing of the eighth shows between its puffs
world = mix(world, hx("#2b2060") * (0.85 + 0.3 * fbm(20, 9, 4)[..., None]), gone * 0.96)
glow8 = blur(np.maximum(a8, gone), 26 * K)
world = mix(world, np.broadcast_to(hx("#3a2b7c"), world.shape), np.clip(glow8 * 0.6, 0, 1) * (1 - gone))
world = mix(world, c8, a8s * 0.97)
r = np.random.default_rng(2)
ys, xs = np.nonzero(a8 > 0.9)
for k in r.choice(len(ys), 46, replace=False):  # a few far lights in the dark
    s = r.uniform(0.7, 1.9) * K
    y0, x0 = ys[k], xs[k]
    sl = (slice(max(0, y0 - 12), y0 + 13), slice(max(0, x0 - 12), x0 + 13))
    yy, xx = np.mgrid[sl[0].start:min(H, sl[0].stop), sl[1].start:min(W, sl[1].stop)]
    g = np.exp(-((yy - y0) ** 2 + (xx - x0) ** 2) / (2 * s * s))[..., None] * r.uniform(0.35, 0.9)
    world[sl] = 1 - (1 - world[sl]) * (1 - g * hx("#dcd0ff"))


def save(img, alpha, name, quality):
    a = [img] if alpha is None else [img, alpha[..., None]]
    im = Image.fromarray((np.clip(np.concatenate(a, -1), 0, 1) * 255 + 0.5).astype(np.uint8))
    im.save(name, quality=quality, method=6)


save(world, None, "world.webp", 88)
Image.fromarray((world * 255).astype(np.uint8)).save("world.png")

# ------------------------------------------------------- the closed lands
spots = json.load(open("spots.json"))
out = {"size": [W, H], "spots": spots, "veils": {}}
grey = world.mean(-1, keepdims=True)
air = hx("#8d7fd0" if SKY else "#a9b6dc")
drift = smooth(0.35, 0.68, fbm(9, 41, 5))  # the fog lies thicker here and there
sleep = mix(np.broadcast_to(grey, world.shape), world, np.full((H, W), 0.50 if SKY else 0.62, F)) * mix(np.ones(3, F), air, np.full((), 0.55))
sleep = mix(sleep, np.broadcast_to(air if SKY else hx("#cfdcf0"), world.shape), 0.30 + 0.34 * drift)
for i, reg in enumerate(REGIONS[:7]):
    a = smooth(0.15, 0.85, blur(share[i], 7 * K)) * np.clip(blur(solid | sea, 2 * K), 0, 1) * 0.94
    c, m = puffs_of(reg.order)
    m = blur(m, 5 * K) * 0.78
    alpha = m + a * (1 - m)
    img = np.where(alpha[..., None] > 1e-3, (c * m[..., None] + sleep * (a * (1 - m))[..., None]) / np.maximum(alpha, 1e-3)[..., None], 0)
    ys, xs = np.nonzero(alpha > 0.02)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    save(img[y0:y1, x0:x1], alpha[y0:y1, x0:x1], f"veil-{reg.name}.webp", 80)
    out["veils"][reg.name] = [round(float(v), 3) for v in (x0 / W * 100, y0 / H * 100, (x1 - x0) / W * 100, (y1 - y0) / H * 100)]
json.dump(out, open("world.json", "w"), indent=1)
print("painted", W, H)
