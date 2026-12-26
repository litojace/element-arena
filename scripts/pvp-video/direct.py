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
import os
import subprocess
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from camera import Camera, motion  # noqa: E402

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


frames = FRAMES  # every frame, the held ending (record.spec.ts, HOLD) too
ult_ticks = [round(dump["before"] + s * TICK) for s, _ in dump["round"]["ults"]]
camera = Camera(snaps, TICK, FPS, frames, to_px, (0, 0, MW, MH), W / H,
                MW * CLOSE, ult_ticks=ult_ticks, before=dump["before"])
cam = camera.path()

if os.environ.get("DRY"):
    # DRY=1: how the camera moves, without making the video.
    print("\n".join(motion(cam)))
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
    cx, cy, w = cam[f]
    h = w / aspect
    img = Image.frombytes("RGB", (MW, MH), raw)
    img = img.resize((W, H), Image.LANCZOS,
                     box=(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2))
    enc.stdin.write(img.tobytes())
enc.stdin.close()
enc.wait()
dec.terminate()
print(f"{out}: {frames} frames, {W}x{H}")
