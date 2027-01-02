"""The story's world, painted over the render (step 2 of 2).

Run it from scene.py's work folder:  python <repo>/scripts/world-map-paint/paint.py [night]
Pen, light, haze and paper over beauty.png; writes into painted/:
  world.webp, world-large.webp  the world with every land awake
  veil-<land>.webp     what lies over a land while it is closed: the same land
                       asleep under mist (the eighth: mist alone, thick)
  mist-drift.webp      a thinner mist that moves over the eighth's
  cloud-<n>.webp, shadow-<n>.webp, smoke.webp, glint.webp  what moves on top
  world.json           where the pins stand and where everything goes
With `night`, only the comic's pictures (comic_night.py).
"""
import json
import os

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

from brush import F, blur, fbm, hx, jump, mix, ramp, save, smooth, stroke
from layout import OLD_FLOOR, REGIONS, SPIRE
import comic_night
import looks

OUT = "painted/"
os.makedirs(OUT, exist_ok=True)
base = np.asarray(Image.open("beauty.png").convert("RGB")).astype(F) / 255
H, W, _ = base.shape
LOOK = looks.asked()
SPAN = LOOK.width / looks.DAY.width  # how much more of the world it shows than the map
K = W / 2640 / SPAN  # every width below is for a map 2640 wide
PEN = K * LOOK.pen
SMALL = (2640, round(2640 * H / W))
SHAPE = (H, W)


def shot(name):
    return np.load(name).astype(F)


N = shot("normal.npy") * 2 - 1
ident, depth, kind = np.moveaxis(shot("ids.npy"), -1, 0)
P = shot("place.npy") - 100  # the point of the world each pixel shows
land = np.load("land.npz")
half, gw = float(land["half"]), land["w"].shape[1]
gx = np.clip((P[..., 0] + half) / (2 * half) * (gw - 1), 0, gw - 1)
gy = np.clip((P[..., 1] + half) / (2 * half) * (gw - 1), 0, gw - 1)
share = np.stack([cv2.remap(q.astype(F), gx, gy, cv2.INTER_LINEAR) for q in land["w"]])
wet = cv2.remap(land["water"].astype(F), gx, gy, cv2.INTER_LINEAR)
sea, ground = np.round(kind) == 2, np.round(kind) == 1
solid = ~sea
off = (np.abs(P[..., 0]) > 14.2) | (np.abs(P[..., 1]) > 14.2)
share[:, off | (sea & (wet < 0.4))] = 0
soft = np.stack([blur(s, 5 * K) for s in share])


def seen_at(x, y, z):
    """Where a point of the world shows, in percent of the picture."""
    d = (np.abs(P - np.array([x, y, z], F))).sum(-1)
    i, j = np.unravel_index(np.argmin(d), d.shape)
    return [round(float(j / W * 100), 2), round(float(i / H * 100), 2)]


def grain(across, seed, octaves=5, wide=1.0):
    """Cloudy noise as fine on the world in every look; `across` is the map's."""
    return fbm(SHAPE, across * SPAN, seed, octaves, wide)


# ------------------------------------------------------------- the pen
def pen_lines():
    d_depth = jump(depth, lambda a, b: np.abs(a - b))
    d_id = jump(ident, lambda a, b: np.abs(a - b)) > 1e-4
    bend = np.maximum(1 - (N * np.roll(N, 1, 0)).sum(-1), 1 - (N * np.roll(N, 1, 1)).sum(-1))
    built = solid & ~ground
    near = nd.binary_dilation(built, iterations=1)
    outline = (d_depth > 0.30) & near & d_id
    inner = (d_depth > 0.05) & near & d_id & ~outline
    fold = (bend > 0.6) & built & ~d_id
    edge = nd.binary_dilation(solid, iterations=1) & nd.binary_dilation(sea, iterations=1) & (d_depth > 0.25)
    # the tower is all small parts: a finer pen, or it goes dark
    tower = np.hypot(P[..., 0] - SPIRE[0], P[..., 1] - SPIRE[1]) < 2.5
    fine = 1 - 0.45 * blur(tower.astype(F), 2 * K) * (P[..., 2] > 0.6)
    small = np.maximum(stroke(inner, 1.15 * PEN) * 0.5, stroke(fold, 0.9 * PEN) * 0.34) * fine
    return np.maximum.reduce([stroke(outline, 1.7 * PEN) * 0.8 * (0.35 + 0.65 * fine), small, stroke(edge, 2.2 * PEN) * 0.9])


# ----------------------------------------------- light, land by land
def light(rgb):
    """Warm where the sun falls, each land in its own air, far lands paler."""
    lum = rgb.mean(-1, keepdims=True)
    total = soft.sum(0)[..., None]
    keep = sum(s[..., None] * a[2] for s, a in zip(soft, LOOK.air)) + (1 - total)
    out = lum + (rgb - lum) * 1.08 * keep
    out = out * (0.95 + 0.10 * grain(7, 61, 3))[..., None]
    sun = np.clip(-N[..., 0] * 0.60 + N[..., 1] * -0.10 + N[..., 2] * 0.55, -1, 1)
    sun = blur(sun, 1.4 * K)[..., None] * solid[..., None]
    out = out * (1 + np.clip(sun - 0.35, 0, 1) * np.array(LOOK.sunlit, F)) + np.clip(0.2 - sun, 0, 1) * solid[..., None] * np.array(LOOK.shaded, F)
    bright = rgb.max(-1)
    lamps = np.clip(bright - 0.86, 0, 0.14)[..., None] / 0.14 * np.clip((bright - rgb.min(-1)) * 3 - 0.4, 0, 1)[..., None]
    m = sum(s[..., None] * (0.2 + 0.8 * hx(a[0])) for s, a in zip(soft, LOOK.air)) + (1 - total)
    lift = sum(s[..., None] * 0.8 * hx(a[1]) for s, a in zip(soft, LOOK.air))
    out = (out * m + lift) * (1 - lamps * 0.8) + out * lamps * 0.8
    far = smooth(5.0, 14.5, P[..., 1])  # haze lies on what is far
    out = mix(out, np.broadcast_to(hx(LOOK.haze[0]), out.shape), far * solid * LOOK.haze[1] + far * sea * LOOK.haze[2])
    if LOOK.sea:
        out = mix(out, np.broadcast_to(hx(LOOK.sea[0]), out.shape), sea * LOOK.sea[1])
    return np.clip(out, 0, 1)


# ------------------------------------------------------------- the waves
def waves(img):
    """Crests in groups that follow the swell, smaller the further away."""
    r = np.random.default_rng(12)
    white, dark = np.zeros(SHAPE, F), np.zeros(SHAPE, F)
    room = nd.distance_transform_edt(~nd.binary_dilation(solid | (wet > 0.3), iterations=2))
    groups, tries = [], 0
    while len(groups) < 17 and tries < 4000:
        tries += 1
        x, y = r.uniform(0.02, 0.98) * W, r.uniform(0.05, 0.98) * H
        if room[int(y), int(x)] < 90 * K or any(np.hypot((x - a) / 1.8, y - b) < 205 * K for a, b in groups):
            continue
        groups.append((x, y))
        size = (0.55 + 0.75 * y / H) * K
        for k in range(r.integers(2, 5)):
            cx = x + r.normal(0, 42) * size
            cy = y + (k - 1.5) * 15 * size + (cx - x) * -0.14
            w, thick = r.uniform(34, 74) * size, r.uniform(1.3, 2.1) * size
            t = np.linspace(0, 1, 25)
            swell = cy - (np.sin(np.pi * t) ** 0.7 * r.uniform(3, 6) + np.sin(t * 9 + k) * 0.8) * size - (t - 0.5) * w * 0.12
            body = thick * np.sin(np.pi * t) ** 0.6
            line = np.stack([cx + (t - 0.5) * w, swell], 1)
            shape = np.round(np.concatenate([line, (line + np.stack([0 * t, body], 1))[::-1]]) * 16).astype(np.int32)
            cv2.fillPoly(white, [shape], float(r.uniform(0.42, 0.72)), cv2.LINE_8, 4)
            cv2.fillPoly(dark, [shape + np.int32([0, round(2.6 * size * 16)])], 0.26, cv2.LINE_8, 4)
    # OpenCV smooths no edge on a float picture: soften the stairs ourselves.
    white, dark = blur(white, 0.62 * K), blur(dark, 0.8 * K)
    img = mix(img, np.broadcast_to(hx(LOOK.waves[1]), img.shape), dark * (1 - np.minimum(white * 2, 1)) * sea)
    return mix(img, hx(LOOK.waves[0]), white * sea)


# ------------------------------------------------------------ the finish
wander = 2.4 * K  # a hand, not a jelly: straight things stay straight
u, v = np.meshgrid(np.arange(W, dtype=F), np.arange(H, dtype=F))
mapx, mapy = u + (grain(170, 31, 3) - 0.5) * wander, v + (grain(170, 32, 3) - 0.5) * wander


def finish(img, ink):
    """The brush's wander, the pen, blooming lamps and the paper."""
    img = cv2.remap(img.astype(F), mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    img = np.clip(img + (img - blur(img, 2.2 * K)) * 0.40, 0, 1)
    img = mix(img, np.clip(img * 0.24 + np.array([0.12, 0.065, 0.09], F) * 0.75, 0, 1), ink)
    hot = np.clip(img.max(-1) - 0.88, 0, 1) * np.clip((img.max(-1) - img.min(-1)) * 2.5 - 0.3, 0, 1) * solid
    for s, g in ((5, 0.8), (18, 1.1)):
        glow = np.stack([blur(img[..., i] * hot, s * K) for i in range(3)], -1)
        img = 1 - (1 - np.clip(img, 0, 1)) * (1 - np.clip(glow * g, 0, 1))
    paper = 1 + (grain(420, 77, 3) - 0.5)[..., None] * 0.07 + (grain(12, 78, 4) - 0.5)[..., None] * 0.07
    return np.clip(img * paper, 0, 1)


def painted(render):
    """A render of the world, painted: the light, the waves, the wash, the pen."""
    img = waves(light(render))
    img = finish(mix(img, img * hx(LOOK.wash), np.full(SHAPE, 0.55, F)), pen_lines())
    if not LOOK.edge:
        return img
    # At its edges the sea turns one colour, which the screen carries on past them.
    rim = np.minimum(np.minimum(u, W - 1 - u), np.minimum(v, H - 1 - v)) / (0.02 * W)
    return mix(np.broadcast_to(hx(LOOK.edge), img.shape), img, smooth(0, 1, rim))


# ------------------------------------------------- the eighth land's mist
def billows(seed, across, wide=2.6):
    """Banks of mist: long, layered, curling at their tops."""
    wx, wy = grain(9, seed + 1, 3) - 0.5, grain(9, seed + 2, 3) - 0.5
    n = grain(across, seed, 6, wide)
    n = cv2.remap(n, u + wx * 190 * K, v + wy * 90 * K, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return np.clip((n - 0.5) * 2.1 + 0.5, 0, 1)


def hidden_mist():
    """Its colours, how thick it lies, and the thin mist that moves over it."""
    mine = share[7] * solid
    core = smooth(0.30, 0.75, blur(mine, 26 * K))
    wide = blur(np.maximum(mine, core), 42 * K)
    bank, thin = billows(51, 13), billows(71, 22)
    thick = wide * 1.45 + (bank - 0.5) * 1.05
    alpha = np.maximum(smooth(0.22, 1.05, thick) * smooth(0.0, 0.22, wide), smooth(0.72, 1.0, blur(core, 14 * K)) * 0.985)
    # lit from above: a bank's top is bright, its foot dark
    lit = blur(bank, 3 * K)
    lit = np.clip(0.5 + (lit - np.roll(lit, -int(16 * K), 0)) * 2.4, 0, 1) * 0.62 + bank * 0.38
    colour = ramp(lit, (0.15, 0.42, 0.66, 0.9), ("#2b2160", "#4d3f96", "#8878d2", "#cfc2f7"))
    ox, oy = seen_at(OLD_FLOOR[0], OLD_FLOOR[1], 0.4)
    near = np.exp(-(((u - ox / 100 * W) / (210 * K)) ** 2 + ((v - oy / 100 * H) / (105 * K)) ** 2))
    colour = 1 - (1 - colour) * (1 - (near * (0.30 + 0.45 * smooth(0.6, 0.25, bank)))[..., None] * hx("#b9a4ff"))
    r = np.random.default_rng(2)
    ys, xs = np.nonzero(core > 0.8)
    for k in r.choice(len(ys), 34, replace=False):  # a few small lights, far inside
        y0, x0, s = ys[k], xs[k], r.uniform(0.7, 1.6) * K
        w = int(6 * K) + 6
        sl = (slice(max(0, y0 - w), y0 + w + 1), slice(max(0, x0 - w), x0 + w + 1))
        g = np.exp(-((v[sl] - y0) ** 2 + (u[sl] - x0) ** 2) / (2 * s * s))[..., None] * r.uniform(0.35, 0.8)
        colour[sl] = 1 - (1 - colour[sl]) * (1 - g * hx("#efe8ff"))
    return colour, alpha, smooth(0.52, 0.86, thin) * smooth(0.25, 0.7, wide) * 0.55


# ------------------------------------------------------------ the pictures
if LOOK is looks.NIGHT:
    mist, thick_mist, _ = hidden_mist()
    comic_night.ship(painted(base), painted(comic_night.kindled()), mist, thick_mist)
    raise SystemExit

world = painted(base)
save(world, None, OUT + "world-large.webp", 82)
save(world, None, OUT + "world.webp", 86, SMALL)
print("world", W, H, flush=True)

places = {"sea": LOOK.edge, "spots": json.load(open("spots.json")), "veils": {}}


def keep_veil(img, alpha, name, quality=80):
    """Save what `alpha` shows, trimmed, and note where it goes."""
    ys, xs = np.nonzero(alpha > 0.015)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    small = (round((x1 - x0) / K), round((y1 - y0) / K))
    save(img[y0:y1, x0:x1], alpha[y0:y1, x0:x1], f"{OUT}{name}.webp", quality, small)
    return [round(float(q), 3) for q in (x0 / W * 100, y0 / H * 100, (x1 - x0) / W * 100, (y1 - y0) / H * 100)]


# ------------------------------------------------------ the closed lands
puff = np.asarray(Image.open("mist.png").convert("RGBA")).astype(F) / 255
whose = np.round(shot("mist-ids.npy")[..., 2]).astype(int) - 10
sleep = mix(np.broadcast_to(world.mean(-1, keepdims=True), world.shape), world, np.full(SHAPE, 0.62, F)) * (0.45 + 0.55 * hx("#a9b6dc"))
sleep = mix(sleep, np.broadcast_to(hx("#cfdcf0"), world.shape), 0.30 + 0.34 * smooth(0.35, 0.68, grain(9, 41)))
drift_x, drift_y = u + (grain(26, 43, 4) - 0.5) * 230 * K, v + (grain(26, 44, 4) - 0.5) * 170 * K
for i, reg in enumerate(REGIONS[:7]):
    # every land's border wanders the same way, so two mists still meet
    wanders = cv2.remap(share[i], drift_x, drift_y, cv2.INTER_LINEAR)
    a = np.where(share.sum(0) - share[i] > 0.02, wanders, share[i]) * (share.sum(0) > 0.2)
    a = smooth(0.08, 0.72, blur(a, 11 * K)) * 0.94
    mine = blur((whose == reg.order).astype(F), 0.6 * K)
    cotton = ramp(puff[..., :3].mean(-1), (0.3, 0.6, 0.95), ("#8fa0c4", "#c6d0e6", "#fbfaf4"))
    m = blur(puff[..., 3] * mine, 5 * K) * 0.78
    alpha = m + a * (1 - m)
    img = (cotton * m[..., None] + sleep * (a * (1 - m))[..., None]) / np.maximum(alpha, 1e-3)[..., None]
    places["veils"][reg.name] = keep_veil(img, alpha, "veil-" + reg.name)
print("veils", flush=True)


colour, alpha, wisp = hidden_mist()
places["veils"]["hidden"] = keep_veil(colour, alpha, "veil-hidden", 82)
places["drift"] = keep_veil(np.broadcast_to(hx("#d9cffb"), world.shape), blur(wisp, 2.5 * K), "mist-drift", 76)
print("mist", flush=True)


# ----------------------------------------------------- what moves on top
CLOUDS = ((215, 92, 3), (140, 74, 6), (262, 82, 9), (100, 52, 13))  # width, height, seed


def cloud(n):
    """Heaps of round billows on a soft flat foot, lit from the upper left,
    and the shadow it throws. Painted at twice its size, saved at half."""
    w, h, seed = CLOUDS[n][0] * 2, CLOUDS[n][1] * 2, CLOUDS[n][2]
    r = np.random.default_rng(seed)
    pad = 24
    box = (h + 2 * pad, w + 2 * pad)
    y, x = np.mgrid[0:box[0], 0:box[1]].astype(F)
    wob = fbm(box, 9, seed, 4)
    x, y = x + (wob - 0.5) * 22, y + (fbm(box, 9, seed + 1, 4) - 0.5) * 18
    heaps = np.linspace(0.12, 0.88, max(5, round(w / h * 2.6)))
    tops = [(0.36 + 0.60 * np.sin(np.pi * q) ** 0.9) * r.uniform(0.70, 1.0) for q in heaps]
    col, alpha = np.broadcast_to(hx("#eef0fa"), (*box, 3)), np.zeros(box, F)
    for back in (0.0, 0.34, 0.62):  # far billows first, low ones in front
        for q, top in sorted(zip(heaps, tops), key=lambda k: -k[1]):
            for side in (-1, 1):
                rad = h * (0.10 + 0.27 * top) * r.uniform(0.85, 1.15) * (1 - 0.2 * back)
                cx = pad + w * q + side * rad * r.uniform(0.35, 0.75) + (back - 0.3) * r.uniform(-0.2, 0.2) * h
                cx = np.clip(cx, pad + rad, pad + w - rad)
                cy = pad + h - max(rad * 0.75, h * top * (1 - back) - rad)
                nx, ny = (x - cx) / rad, (y - cy) / rad
                d = np.hypot(nx, ny)
                a = smooth(1.03, 0.90, d)
                light = 0.60 - 0.30 * nx - 0.42 * ny + (wob - 0.5) * 0.35 - 0.26 * back * (y - pad) / h
                shade = ramp(light, (0.05, 0.35, 0.62, 0.9), ("#a3b3de", "#cdd4f0", "#f3eff6", "#fffdf6"))
                col, alpha = mix(col, shade, a), np.maximum(alpha, a)
    col = mix(col, blur(col, 7), np.full(box, 0.6, F))  # one soft body, not a bunch of balls
    alpha = alpha * smooth(pad + h + 4, pad + h - h * 0.16, y)  # its foot thins into the air
    save(col, alpha, f"{OUT}cloud-{n}.webp", 84, (box[1] // 2, box[0] // 2))
    s = blur(cv2.resize(alpha, (box[1] // 4, box[0] // 6)), 1)
    s = blur(np.pad(s, 12), 5)
    save(np.broadcast_to(hx("#16305c"), (*s.shape, 3)), s * 0.42, f"{OUT}shadow-{n}.webp", 60)
    return [round(box[1] / 2 / 2640 * 100, 3), round(box[0] / 2 / 2640 * 100, 3)]


def smoke():
    n = 96
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1
    lump = fbm((n, n), 4, 7, 4)
    a = smooth(0.95, 0.25, np.hypot(x, y) + (lump - 0.5) * 0.7)
    c = ramp(0.5 - 0.35 * y - 0.25 * x + (lump - 0.5) * 0.8, (0.1, 0.5, 0.9), ("#8d86a6", "#d2cbd8", "#fff6ea"))
    save(c, (a * 0.82).astype(F), OUT + "smoke.webp", 80)


def glint():
    n = 48
    y, x = np.abs(np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1)
    a = np.clip(smooth(1.0, 0.0, x) ** 3 * smooth(0.10, 0.0, y / (1.05 - x)) + smooth(1.0, 0.0, y) ** 3 * smooth(0.10, 0.0, x / (1.05 - y)) + np.exp(-(x * x + y * y) / 0.02), 0, 1)
    save(np.ones((n, n, 3), F), a.astype(F), OUT + "glint.webp", 90)


places["clouds"] = [cloud(n) for n in range(len(CLOUDS))]
smoke()
glint()
places["smoke"] = {"peaks": seen_at(9.9, 2.9, 2.6), "coilworks": seen_at(9.74, -2.66, 2.2)}
json.dump(places, open(OUT + "world.json", "w"), indent=2)
print("painted", places["smoke"], places["clouds"], flush=True)
