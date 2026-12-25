#!/usr/bin/env python3
"""The website's skin loops, from the fitting room recorded frame by frame
by scripts/site-clips/skins.spec.ts (docs/website.md, "Skins with their
effects").

    python3 apps/site/tools/make-skin-clips.py [name ...]   # from the repo root

For each recording (site-clips/skins/<name>/):

- the loop: one showcase cycle (4.4 s of the stage's clock) for each action
  recorded: a skin's victory or ultimate, or a Classic look's entrance and
  then its victory. Each action's first frames are faded in from what comes
  before them, so the loop wraps without a jump.
- media/skins/<name>.mp4: H.264, which every browser and phone plays,
  720 x 720 at 60 frames a second, no sound. (VP9 and AV1 came out larger
  than H.264 tuned for animation on these stages, so there is one file.)
- img/skins/<name>.webp: the poster (shown until the loop plays, in Low
  Power Mode, and when motion is paused), and <name>-thumb.webp for the
  skin strip, cut closer round the fighter.

Needs Pillow 11+, NumPy and ffmpeg with libx264.
"""
from pathlib import Path
import json
import subprocess
import sys

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
FRAMES = ROOT / "site-clips/skins"
SITE = ROOT / "apps/site"
SIZE = 720
THUMB = 384  # sharp where the picks draw it ~110 CSS px on a 3x phone
FPS = 60
# Where the poster is taken from, in seconds into the loop's first action: a
# skin's effect in full (the victory's sign, the ultimate after its flash),
# the Classic look in the ready stance its entrance ends on.
POSTER_AT = {"victory": 1.0, "ultimate": 0.9, "entrance": 2.6}
# Looks shown better at another moment, and its frame counted along the loop.
# The Classic looks cheer with their eyes shut, so each one's poster is a
# lively moment with them open (Sunbara, Duskveil and Shadopus keep theirs).
# Some skins' usual moment hides them: Shadopus fades to see-through as it steps through shadow,
# a pillar rises in front of an Earth Goldmend's body, and a light drifts past
# Glacelle's mouth.
POSTER_FRAME = {
    "shadopus-nova-vanguard": 83,
    "shadopus-sky-pirates": 50,
    "terradon-goldmend": 31,
    "wombolder-goldmend": 31,
    "glacelle-goldmend": 60,
    "voltkit": 494,
    "coilemur": 494,
    "cindrake": 102,
    "pyranda": 288,
    "lumoth": 96,
    "halcyra": 82,
    "auralynx": 313,
    "glacelle": 494,
    "tidefin": 494,
    "mystowl": 112,
    "astrabun": 494,
    "terradon": 122,
    "wombolder": 100,
    "pangrove": 219,
    "mossloth": 380,
}
# The strip's thumbnail is the figure standing (owner, 4 Dec: a victory's
# poster can catch it crouched mid-move): the first action's end, where
# every action settles back into the stance, a few frames before its last. An
# ultimate's is taken earlier: a Mythical's crystals circle it, and at the very
# end one passes over its mouth.
THUMB_FROM_END = {"victory": 6, "ultimate": 55, "entrance": 6}
THUMB_FRAME = {"glacelle-goldmend": 120}  # the lights are off its face, but one
# How much of the picture the thumbnail leaves out on each side, and less for a
# look too big for that: Auralynx floats high, crystals on its ears; Mossloth's
# cloud has a rainbow at its side.
THUMB_MARGIN = 0.17
BIG_THUMB_MARGIN = {
    "auralynx-goldmend": 0.13,
    "auralynx-celestial-sage": 0.13,
    "mossloth-nova-vanguard": 0.15,
}


def poster_at(name: str, seg: dict) -> int:
    """The poster's frame, counted along the loop."""
    if name in POSTER_FRAME:
        return POSTER_FRAME[name]
    return min(seg["length"] - 1, round(POSTER_AT[seg["action"]] * FPS))


def thumb_at(name: str, seg: dict) -> int:
    """The thumbnail's frame, counted the same way."""
    return THUMB_FRAME.get(name, seg["length"] - THUMB_FROM_END[seg["action"]])


def thumb_still(name: str) -> Image.Image:
    """A look's thumbnail shows it standing; a victory sold on its own, its scene."""
    src = FRAMES / name
    meta = json.loads((src / "meta.json").read_text())
    seg = meta["segments"][0]
    sells_scene = meta.get("section") == "collections"
    at = seg["start"] + (poster_at(name, seg) if sells_scene else thumb_at(name, seg))
    return Image.fromarray(load(src, at, SIZE).astype(np.uint8))


def load(src: Path, i: int, size: int) -> np.ndarray:
    im = Image.open(src / f"{i:03d}.jpg").convert("RGB")
    return np.asarray(im.resize((size, size), Image.LANCZOS), dtype=np.float32)


def encode(frames, out: Path):
    raw = ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{SIZE}x{SIZE}", "-r", str(FPS), "-i", "-"]
    # Fast start: it plays as it loads. "animation" keeps flat colour and
    # outlines clean at a lower rate.
    args = [*raw, "-c:v", "libx264", "-preset", "slower", "-crf", "28", "-tune", "animation",
            "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(out)]
    data = b"".join(np.clip(f, 0, 255).astype(np.uint8).tobytes() for f in frames)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], input=data, check=True)


def make(name: str):
    src = FRAMES / name
    meta = json.loads((src / "meta.json").read_text())
    tail, step = meta["tail"], meta["stepMs"]
    segments = meta["segments"]
    loop = []
    for n, seg in enumerate(segments):
        start, length = seg["start"], seg["length"]
        clocks = meta["clocks"][start : start + length + tail]
        steps = {b - a for a, b in zip(clocks, clocks[1:])}
        if steps != {step}:
            print(f"  {name}: uneven steps {sorted(steps)} (expected {step} ms)")
        frames = [load(src, start + i, SIZE) for i in range(length + tail)]
        part = frames[:length]
        # Where the loop comes round to this action. A loop of one action:
        # its next cycle's first frames (recorded past its end) fade into its
        # own, so effects that never repeat exactly don't jump. After another
        # action: that action's last frame, held, fades into this one.
        before = segments[n - 1]
        if before is seg:
            lead = frames[length:]
        else:
            last = load(src, before["start"] + before["length"] - 1, SIZE)
            lead = [last] * tail
        for i in range(tail):
            a = (i + 1) / (tail + 1)
            part[i] = lead[i] * (1 - a) + part[i] * a
        loop += part
    length = len(loop)
    mp4 = SITE / "media/skins" / f"{name}.mp4"
    mp4.parent.mkdir(parents=True, exist_ok=True)
    encode(loop, mp4)
    img = SITE / "img/skins"
    img.mkdir(parents=True, exist_ok=True)
    poster(name, img / f"{name}.webp")
    thumb(name, img / f"{name}-thumb.webp")
    kb = lambda p: p.stat().st_size // 1024
    print(f"{name}: {length} frames ({length / FPS:.2f} s), {kb(mp4)} KB")
    return mp4.stat().st_size


def poster(name: str, out: Path):
    """The picture shown until the loop plays: one recorded frame, whole."""
    src = FRAMES / name
    segments = json.loads((src / "meta.json").read_text())["segments"]
    at = poster_at(name, segments[0])
    for seg in segments:
        if at < seg["length"]:
            still = Image.fromarray(load(src, seg["start"] + at, SIZE).astype(np.uint8))
            still.save(out, "WEBP", quality=80, method=6)
            return
        at -= seg["length"]
    raise ValueError(f"{name}: its poster's frame is past the end of the loop")


def thumb(name: str, out: Path):
    """The strip's thumbnail: the fighter itself, cut closer."""
    m = round(SIZE * BIG_THUMB_MARGIN.get(name, THUMB_MARGIN))
    side = SIZE - 2 * m
    top = round(m * 0.9)
    thumb_still(name).crop((m, top, m + side, top + side)).resize(
        (THUMB, THUMB), Image.LANCZOS
    ).save(out, "WEBP", quality=80, method=6)


def main():
    # --thumbs: only cut the thumbnails again, from the recorded frames.
    if sys.argv[1:2] == ["--thumbs"]:
        img = SITE / "img/skins"
        posters = [p for p in sorted(img.glob("*.webp")) if not p.stem.endswith("-thumb")]
        for p in posters:
            thumb(p.stem, img / f"{p.stem}-thumb.webp")
        print(f"{len(posters)} thumbnails at {THUMB} px")
        return
    if not FRAMES.is_dir():
        sys.exit(f"{FRAMES} missing: run scripts/site-clips/skins.spec.ts first")
    # --posters: only cut the posters again.
    posters_only = sys.argv[1:2] == ["--posters"]
    names = sys.argv[1 + posters_only :] or sorted(p.name for p in FRAMES.iterdir() if (p / "meta.json").exists())
    if posters_only:
        for n in names:
            poster(n, SITE / "img/skins" / f"{n}.webp")
        print(f"{len(names)} posters")
        return
    total = sum(make(n) for n in names)
    print(f"{len(names)} loops, {total / 1024 / 1024:.1f} MB")


if __name__ == "__main__":
    main()
