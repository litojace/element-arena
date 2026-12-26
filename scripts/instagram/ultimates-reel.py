#!/usr/bin/env python3
"""Four ultimates, one real free-for-all (Wed 30 Dec Reel).

    python3 scripts/instagram/ultimates-reel.py pvp-video instagram/ultimates-reel.mp4 [music.wav]

Each ultimate is filmed as a phone held sideways shows it, following its
caster (scripts/pvp-video/record.spec.ts VIEW=phone PLAYER=<seat>, one pass
each into pvp-video/u-<id>/), and the whole phone screen sits across the
Reel: the owner found the cut-in Reels too close (25 Dec: "góc quay gần
quá"), so the attack, where it lands and who runs all stay in the picture.
Each shot holds 3.5 s (no shot under 2.5 s), its card in the fighter's own
colour with the ultimate's name and what it does, from the game's text
(packages/shared/src/characters.ts). Then the end card, "Play free".
"""
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("make_reel", HERE / "make-reel.py")
look = importlib.util.module_from_spec(spec)
spec.loader.exec_module(look)
W, H, INK, WHITE, HOT = look.W, look.H, look.INK, look.WHITE, look.HOT
anton, archivo, halftone, plate, chip, logo = (
    look.anton, look.archivo, look.halftone, look.plate, look.chip, look.logo)

FPS = 30
# The cast reaches the snapshots 2.5 s into each pass (FROM = cast - 2.5).
CAST_AT = 2.5
# (pass, fighter, colour (characters.ts color), ultimate, what it does
#  (characters.ts, shortened), seconds of the pass shown)
SHOTS = [
    ("tidefin", "TIDEFIN", "#4fd6e6", "RIPTIDE WAVE",
     "Two walls of water roll across the court, carrying enemies.", (CAST_AT - 0.5, CAST_AT + 3.0)),
    ("pangrove", "PANGROVE", "#7fcf6a", "LEAF STORM",
     "Leaf blades circle, slowing and shoving enemies, then burst.", (CAST_AT - 0.5, CAST_AT + 3.0)),
    ("duskveil", "DUSKVEIL", "#9c6bff", "WRAITH HUNT",
     "A wraith hunts the nearest enemy for 3 seconds, through walls.", (CAST_AT - 0.5, CAST_AT + 3.0)),
    ("coilemur", "COILEMUR", "#f2c94c", "ELECTROMAGNET",
     "For 2 seconds, drag every nearby enemy in and shock them.", (CAST_AT - 0.5, CAST_AT + 3.3)),
]
END_SECONDS = 2.8
# The phone screen: the recording is 956 x 440 at SCALE 3, its camera on the
# caster. A sixth is trimmed off each side (the scoreboard and the caster
# stay whole in the middle), so the court reads at a Reel's size while the
# attack, where it lands and who runs stay in the picture.
TRIM = 0.165
WIN_W = 1040
# The crop's middle, as a share of the phone screen's width, per pass.
CENTRE = {"tidefin": 0.56, "pangrove": 0.66}
WIN_TOP = 600


def card(fighter: str, colour: str, ult: str, line: str, win_h: int) -> Image.Image:
    img = halftone(colour)
    logo(img, 84, 210)
    chip(img, 84, 322, "ULTIMATE", archivo(28), INK, WHITE)
    _, bottom = plate(img, 84, 388, ult, anton(92), INK, colour, pad=(30, 14),
                      shadow=((10, 10), (0, 0, 0, 90)))
    chip(img, 92, bottom + 18, fighter, archivo(26), WHITE, INK)
    side = (W - WIN_W) // 2
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle((side - 12 + 14, WIN_TOP - 12 + 14, side + WIN_W + 11 + 14, WIN_TOP + win_h + 11 + 14),
                fill=(0, 0, 0, 90))
    d.rectangle((side - 12, WIN_TOP - 12, side + WIN_W + 11, WIN_TOP + win_h + 11), fill=INK)
    # What it does: bare ink words on the light colour (no box: only read).
    y = WIN_TOP + win_h + 64
    for row in textwrap.wrap(line, 30):
        d.text((84, y), row, font=archivo(50, 760), fill=INK)
        y += 66
    return img


def end_card(colour: str) -> Image.Image:
    img = halftone(INK, ink_dots=False)
    d = ImageDraw.Draw(img, "RGBA")
    d.polygon([(0, 0), (W, 0), (W, 1060), (0, 1160)], fill=colour)
    d.polygon([(0, 1170), (W, 1070), (W, 1084), (0, 1184)], fill=WHITE)
    logo(img, 84, 300, size=70, text_size=54)
    y = 470
    for row in ("PICK YOUR", "ULTIMATE"):
        d.text((84, y), row, font=anton(170), fill=INK)
        y += 170
    y = 1260
    for row in ("18 fighters, each with an ultimate.", "Free on the App Store and in your browser."):
        d.text((84, y), row, font=archivo(38, 600), fill="#d8d8de")
        y += 54
    plate(img, 84, y + 60, "PLAY FREE · LINK IN BIO", anton(58), "#ffd84a", INK, pad=(40, 20),
          shadow=((14, 12), HOT))
    return img


def frames(video: Path, a: float, b: float, work: Path) -> list[Path]:
    out = work / video.parent.name
    out.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", str(video), "-t", f"{b - a:.3f}",
                    "-vf", f"fps={FPS}", str(out / "%04d.png")], check=True)
    return sorted(out.glob("*.png"))


def main():
    src, dest = Path(sys.argv[1]), Path(sys.argv[2])
    song = Path(sys.argv[3]) if len(sys.argv) > 3 else None
    work = dest.parent / "ultimates-work"
    shutil.rmtree(work, ignore_errors=True)
    (work / "out").mkdir(parents=True)
    n = 0
    cover = None
    for pass_id, fighter, colour, ult, line, (a, b) in SHOTS:
        shots = frames(src / f"u-{pass_id}" / "phone-30fps.mp4", a, b, work)
        first = Image.open(shots[0])
        fw, fh = first.size
        # Where the caster is: the camera stops at the court's edge, so a
        # caster near it sits off the middle (Pangrove, at the right wall).
        mid = CENTRE.get(pass_id, 0.5)
        half = fw * (0.5 - TRIM)
        left = min(max(0, round(fw * mid - half)), round(fw - 2 * half))
        box = (left, 0, round(left + 2 * half), fh)
        win_h = round(WIN_W * fh / (box[2] - box[0]))
        base = card(fighter, colour, ult, line, win_h)
        for i, p in enumerate(shots):
            frame = base.copy()
            frame.paste(Image.open(p).convert("RGB").crop(box).resize((WIN_W, win_h), Image.LANCZOS),
                        ((W - WIN_W) // 2, WIN_TOP))
            frame.save(work / "out" / f"{n:04d}.jpg", quality=93)
            # The cover: Electromagnet at full pull, 1.1 s after the cast.
            if pass_id == "coilemur" and i == round(1.6 * FPS):
                cover = frame
            n += 1
    end = end_card("#ffd84a")
    for _ in range(round(END_SECONDS * FPS)):
        end.save(work / "out" / f"{n:04d}.jpg", quality=93)
        n += 1
    length = n / FPS
    sound = []
    if song:
        sound = ["-i", str(song), "-af",
                 f"afade=t=in:d=0.05,afade=t=out:st={length - 1.0:.2f}:d=0.95,loudnorm=I=-14:TP=-1.5:LRA=11",
                 "-c:a", "aac", "-b:a", "192k", "-shortest"]
    dest.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(work / "out" / "%04d.jpg"),
                    *sound, "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
                    "-t", f"{length:.3f}", "-movflags", "+faststart", str(dest)], check=True)
    cover.save(dest.with_name(dest.stem + "-cover.jpg"), quality=93)
    print(f"{dest}: {n} frames, {length:.2f} s")


if __name__ == "__main__":
    main()
