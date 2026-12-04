#!/usr/bin/env python3
"""The broadcast cut of a recorded round (scripts/pvp-video/README.md).

    python3 scripts/pvp-video/direct.py pvp-video/round.json pvp-video/wide-60fps.mp4 pvp-video/cut.mp4

A virtual camera, as an esports observer would hold one, moves over the wide
recording (record.spec.ts, VIEW=wide): it frames where the fight is (recent
hits and ultimates, and the fighters near them), never tighter than CLOSE of
the court, and eases there. It knows the whole round in advance, so it is on
a fight a moment before it starts. Every pixel is the game's own; the camera
only crops and scales.

Options (environment): SIZE=1920x1080 (the cut's size, 16:9 or 9:16),
CLOSE=0.5 (the tightest framing, as a share of the court's width),
FPS=60 (the recording's).
"""
import json
import math
import os
import subprocess
import sys

from PIL import Image

round_file, master, out = sys.argv[1:4]
W, H = (int(v) for v in os.environ.get("SIZE", "1920x1080").split("x"))
CLOSE = float(os.environ.get("CLOSE", "0.5"))
FPS = int(os.environ.get("FPS", "60"))

dump = json.load(open(round_file))
snaps = dump["snaps"]
TICK = dump["tick"]
probe = subprocess.run(
    ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
     "stream=width,height,nb_read_packets", "-count_packets", "-of", "csv=p=0",
     master], capture_output=True, text=True, check=True).stdout.strip().split(",")
MW, MH, FRAMES = int(probe[0]), int(probe[1]), int(probe[2])

# World (1600 x 900 court, its stands above) to master pixels: the desktop
# camera fits the court's width, with the stands in the band above it.
ZOOM = MW / 1600
TOP = MH - 900 * ZOOM


def to_px(x, y):
    return x * ZOOM, TOP + y * ZOOM


# Where the fight is, tick by tick: hits and ultimates, then the fighters
# standing near them.
seen = set()
hits = []  # (tick, x, y, weight)
for i, s in enumerate(snaps):
    for e in s.get("events", []):
        if e["id"] in seen:
            continue
        seen.add(e["id"])
        if e["kind"] in ("hit", "beam", "burst", "cast", "impact"):
            w = 3.0 if e["kind"] == "cast" else 1.0
            hits.append((i, e["x"], e["y"], w))
ult_ticks = [round(dump["before"] + s * TICK) for s, _ in dump["round"]["ults"]]


def fighters(i):
    """The fighters standing at tick i, and for 1.2 s after a knockout the
    one who fell: the camera stays on the blow."""
    was = {p["id"] for p in snaps[max(0, i - round(1.2 * TICK))]["players"]
           if not p.get("out") and p["hp"] > 0}
    return [p for p in snaps[i]["players"]
            if (not p.get("out") and p["hp"] > 0) or p["id"] in was]


def action(i, prev):
    """Where the fight is around tick i (looking ahead a little): the
    busiest spot of hits and casts, not their average, which with two fights
    apart would be the empty ground between them. It stays on the fight it
    was on (prev) until another is clearly busier."""
    # (Weights fall to nothing at both ends, so the point glides.)
    near = [(x, y, w * (1.0 - abs(t - i - 4) / 34))
            for t, x, y, w in hits if -30 < t - i < 38]
    if not near:
        return None

    def mass(cx, cy):
        return sum(w for x, y, w in near if math.hypot(x - cx, y - cy) < 400)

    best = max(near, key=lambda h: mass(h[0], h[1]))[:2]
    c = prev if prev and mass(*prev) * 1.5 >= mass(*best) else best
    pts = [(x, y, w) for x, y, w in near if math.hypot(x - c[0], y - c[1]) < 400]
    tw = sum(w for *_, w in pts)
    if tw <= 0:
        return c
    return (sum(x * w for x, _, w in pts) / tw, sum(y * w for _, y, w in pts) / tw)


actions = []
for i in range(len(snaps)):
    actions.append(action(i, actions[-1] if actions else None))


def target(i):
    """What the camera wants at tick i: the points to frame (the action and
    the fighters in it) and the room to leave around them (world units)."""
    standing = fighters(i)
    if len(standing) <= 2 or i < dump["before"] or not actions[i]:
        pts = [(p["x"], p["y"]) for p in standing] or [(800, 450)]
    else:
        ax, ay = actions[i]
        # The fighters near it: all of one within 420, none past 620, and
        # in between, pulled in towards the action, so one stepping in or
        # out widens the framing smoothly rather than at once.
        pts = [(ax, ay)]
        for p in standing:
            d = math.hypot(p["x"] - ax, p["y"] - ay)
            k = min(1.0, max(0.0, (620 - d) / 200))
            if k > 0:
                pts.append((ax + k * (p["x"] - ax), ay + k * (p["y"] - ay)))
    # An ultimate about to go off or going off: wider, to see all of it.
    margin = 210
    if any(-20 <= i - t <= 45 for t in ult_ticks):
        margin = 300
    return pts, margin


def box(pts, margin, top=60):
    xs = [x for x, _ in pts]
    ys = [y for _, y in pts]
    return (min(xs) - margin, min(ys) - margin - top,
            max(xs) + margin, max(ys) + margin)


def fit(box):
    """The box as a crop of the master at the cut's aspect, inside it."""
    x0, y0, x1, y1 = box
    (px0, py0), (px1, py1) = to_px(x0, y0), to_px(x1, y1)
    cx, cy = (px0 + px1) / 2, (py0 + py1) / 2
    aspect = W / H
    w = max(px1 - px0, (py1 - py0) * aspect, MW * CLOSE)
    w = min(w, MW, MH * aspect)
    h = w / aspect
    cx = min(max(cx, w / 2), MW - w / 2)
    cy = min(max(cy, h / 2), MH - h / 2)
    return cx, cy, w


def keep(cx, cy, w, pts):
    """The crop moved (and widened if it must) so the fighters it follows,
    their names and health bars above them, are all inside it."""
    aspect = W / H
    x0, y0, x1, y1 = box(pts, 70, top=50)  # a nameplate sits ~110 above
    (px0, py0), (px1, py1) = to_px(x0, y0), to_px(x1, y1)
    w = max(w, min(px1 - px0, MW), min((py1 - py0) * aspect, MH * aspect))
    w = min(w, MW, MH * aspect)
    h = w / aspect
    # Too big to fit: centre on them (where the two limits meet, so the
    # crop does not jump when they come to fit).
    cx = min(max(cx, px1 - w / 2), px0 + w / 2) if px1 - px0 <= w else (px0 + px1) / 2
    cy = min(max(cy, py1 - h / 2), py0 + h / 2) if py1 - py0 <= h else (py0 + py1) / 2
    cx = min(max(cx, w / 2), MW - w / 2)
    cy = min(max(cy, h / 2), MH - h / 2)
    return cx, cy, w


# The camera, frame by frame: the target eased (a critically damped
# spring), so it glides and settles rather than jerks.
# Every frame of the recording, its held ending (record.spec.ts, HOLD) too:
# past the dump's last snapshot, the camera keeps to that moment.
frames = FRAMES
def aim(f):
    """target() at frame f, between two ticks: the client draws fighters
    moving smoothly between snapshots, so the camera's points do too."""
    t = f / FPS * TICK
    i = min(len(snaps) - 1, int(t))
    (a, margin), (b, _) = target(i), target(min(len(snaps) - 1, i + 1))
    if len(a) != len(b):
        return a, margin
    u = t - int(t)
    return [(x0 + u * (x1 - x0), y0 + u * (y1 - y0))
            for (x0, y0), (x1, y1) in zip(a, b)], margin


aims = [aim(f) for f in range(frames)]
want = [fit(box(pts, margin)) for pts, margin in aims]
# Widen early, narrow late: the widest framing of the next 0.75 s, so the
# camera is already out when a fight spreads, never chasing it.
ahead = int(FPS * 0.75)
want = [(cx, cy, max(want[k][2] for k in range(f, min(frames, f + ahead + 1))))
        for f, (cx, cy, _) in enumerate(want)]
# Smooth the wish itself over half a second first: no twitching on each hit.
half = FPS // 4
smooth = []
for f in range(frames):
    lo, hi = max(0, f - half), min(frames, f + half + 1)
    n = hi - lo
    smooth.append(tuple(sum(want[k][j] for k in range(lo, hi)) / n for j in range(3)))
cam = [list(smooth[0])]
vel = [0.0, 0.0, 0.0]
omega = 3.2  # the spring's stiffness (1/s)
dt = 1 / FPS
for f in range(1, frames):
    c = cam[-1][:]
    for j in range(3):
        a = omega * omega * (smooth[f][j] - c[j]) - 2 * omega * vel[j]
        vel[j] += a * dt
        c[j] += vel[j] * dt
    cam.append(c)

# Keeping the followed fighters in frame, eased: each frame's correction
# (keep) spread over the 0.4 s either side, its largest first, so the camera
# leans over in time rather than snapping when a fighter joins the fight.
corr = [tuple(a - b for a, b in zip(keep(*cam[f], aims[f][0]), cam[f]))
        for f in range(frames)]
win = int(FPS * 0.4)


def spread(values):
    peak = [max(values[max(0, f - win):f + win + 1], key=abs) for f in range(frames)]
    return [sum(peak[max(0, f - win):f + win + 1]) / len(peak[max(0, f - win):f + win + 1])
            for f in range(frames)]


eased = list(zip(*(spread([c[j] for c in corr]) for j in range(3))))
cam = [tuple(a + b for a, b in zip(cam[f], eased[f])) for f in range(frames)]

if os.environ.get("DRY"):
    # DRY=1: how the camera moves, without making the video.
    path = [keep(*cam[f], aims[f][0]) for f in range(frames)]
    pushed = sum(1 for f in range(frames)
                 if max(abs(a - b) for a, b in zip(path[f], cam[f])) > 2)
    for j, name in enumerate(("x", "y", "width")):
        step = max(abs(path[f][j] - path[f - 1][j]) for f in range(1, frames))
        jolt = max(abs(path[f][j] - 2 * path[f - 1][j] + path[f - 2][j])
                   for f in range(2, frames))
        print(f"{name}: largest move {step:.1f} px/frame, change {jolt:.2f}")
    print(f"{pushed} of {frames} frames moved to keep the fighters in")
    sys.exit()

dec = subprocess.Popen(
    ["ffmpeg", "-loglevel", "error", "-i", master, "-f", "rawvideo",
     "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(
    ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
     "-s", f"{W}x{H}", "-framerate", str(FPS), "-i", "-", "-c:v", "libx264",
     "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-movflags",
     "+faststart", out], stdin=subprocess.PIPE)
size = MW * MH * 3
aspect = W / H
for f in range(frames):
    raw = dec.stdout.read(size)
    if len(raw) < size:
        break
    cx, cy, w = keep(*cam[f], aims[f][0])
    h = w / aspect
    img = Image.frombytes("RGB", (MW, MH), raw)
    img = img.resize((W, H), Image.LANCZOS,
                     box=(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2))
    enc.stdin.write(img.tobytes())
enc.stdin.close()
enc.wait()
dec.terminate()
print(f"{out}: {frames} frames, {W}x{H}")
