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
     "stream=width,height", "-of", "csv=p=0", master],
    capture_output=True, text=True, check=True).stdout.strip().split(",")
MW, MH = int(probe[0]), int(probe[1])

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
    return [p for p in snaps[i]["players"] if not p.get("out") and p["hp"] > 0]


def target(i):
    """The world box the camera wants at tick i (x0, y0, x1, y1)."""
    standing = fighters(i)
    if len(standing) <= 2 or i < dump["before"]:
        pts = [(p["x"], p["y"]) for p in standing] or [(800, 450)]
    else:
        # Action in the second around this tick (looking ahead a little).
        near = [(x, y, w * (1.0 - abs(t - i - 8) / 38))
                for t, x, y, w in hits if -30 <= t - i <= 38]
        if near:
            tw = sum(w for *_, w in near)
            ax = sum(x * w for x, _, w in near) / tw
            ay = sum(y * w for _, y, w in near) / tw
        else:
            ax = sum(p["x"] for p in standing) / len(standing)
            ay = sum(p["y"] for p in standing) / len(standing)
        pts = [(ax, ay)] + [
            (p["x"], p["y"]) for p in standing
            if math.hypot(p["x"] - ax, p["y"] - ay) < 520
        ]
    # An ultimate about to go off or going off: wider, to see all of it.
    margin = 210
    if any(-20 <= i - t <= 45 for t in ult_ticks):
        margin = 300
    xs = [x for x, _ in pts]
    ys = [y for _, y in pts]
    return (min(xs) - margin, min(ys) - margin - 60,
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


# The camera, frame by frame: the target eased (a critically damped
# spring), so it glides and settles rather than jerks.
frames = int(len(snaps) / TICK * FPS)
want = [fit(target(min(len(snaps) - 1, int(f / FPS * TICK)))) for f in range(frames)]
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
    cx, cy, w = cam[f]
    w = min(w, MW, MH * aspect)
    h = w / aspect
    cx = min(max(cx, w / 2), MW - w / 2)
    cy = min(max(cy, h / 2), MH - h / 2)
    img = Image.frombytes("RGB", (MW, MH), raw)
    img = img.resize((W, H), Image.LANCZOS,
                     box=(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2))
    enc.stdin.write(img.tobytes())
enc.stdin.close()
enc.wait()
dec.terminate()
print(f"{out}: {frames} frames, {W}x{H}")
