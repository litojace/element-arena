#!/usr/bin/env python3
"""One film of moves before and after a change, from clips.spec.ts's frames.

  motif_film.py FRAMES_DIR OUT.mp4 "name=Title:seconds" ...

FRAMES_DIR holds before-<name>/frames and motif-<name>/frames. Before is
above, after is below; the words stand on their own bars, off the art. Each
move plays at full speed, then at half speed."""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FPS, W, H, BAR = 30, 1280, 592, 40
# The part of a frame shown, its own pixels: the caster at the left, the target.
NEAR = (560, 180, 1512, 620)
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
root, out, moves = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
ff = subprocess.Popen(
    ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
     "-s", f"{W}x{2 * (H + BAR)}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
     "-crf", "21", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out],
    stdin=subprocess.PIPE)
for move in moves:
    name, rest = move.split("=")
    title, seconds = rest.rsplit(":", 1)
    frames = [sorted((root / f"{side}-{name}/frames").glob("*.png"))[: int(float(seconds) * FPS)]
              for side in ("before", "motif")]
    for speed, times in (("", 1), (", half speed", 2)):
        for pair in zip(*frames):
            page = Image.new("RGB", (W, 2 * (H + BAR)), (24, 18, 16))
            draw = ImageDraw.Draw(page)
            for i, (label, path) in enumerate(zip(("BEFORE", "AFTER"), pair)):
                y = i * (H + BAR)
                draw.text((14, y + 7), f"{label}   {title}{speed}", fill=(255, 246, 226), font=FONT)
                page.paste(Image.open(path).convert("RGB").crop(NEAR).resize((W, H), Image.LANCZOS), (0, y + BAR))
            for _ in range(times):
                ff.stdin.write(page.tobytes())
ff.stdin.close()
sys.exit(ff.wait())
