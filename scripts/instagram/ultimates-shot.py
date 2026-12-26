#!/usr/bin/env python3
"""One shot of the Wed 30 Dec ultimates Reel: the staged fight's film
(reels-2-0 record.spec.ts, full-height 9:16), the move's name at the top as
bare white words with a black outline (no box) till just after the cast, and
the fight's own game sound under the song.

    python3 scripts/instagram/ultimates-shot.py <raw.mp4> <game.wav> <warm s> "RIPTIDE WAVE" <until s> <song.wav> <song from> <out.mp4>
"""
import importlib.util
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("make_reel", HERE / "make-reel.py")
look = importlib.util.module_from_spec(spec)
spec.loader.exec_module(look)

raw, game, warm, name, until, song, song_from, out = sys.argv[1:9]
warm, until, song_from = float(warm), float(until), float(song_from)
words = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
d = ImageDraw.Draw(words)
fnt = look.anton(124)
l, t, r, b = d.textbbox((0, 0), name, font=fnt, stroke_width=9)
d.text(((1080 - (r - l)) / 2 - l, 210 - t), name, font=fnt, fill="white", stroke_width=9, stroke_fill="black")
png = Path(out).with_suffix(".words.png")
words.save(png)
length = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw]))
fade = 0.25
graph = (
    f"[1:v]format=rgba,fade=t=out:st={until - fade:.2f}:d={fade}:alpha=1[w];[0:v][w]overlay=0:0:shortest=1[v];"
    f"[2:a]atrim=start={warm:.3f},asetpts=PTS-STARTPTS,volume=1.0[g];"
    f"[3:a]atrim=start={song_from:.3f},asetpts=PTS-STARTPTS,volume=0.55[s];"
    f"[g][s]amix=inputs=2:normalize=0,afade=t=in:d=0.04,afade=t=out:st={length - 0.4:.2f}:d=0.4,"
    f"loudnorm=I=-14:TP=-2:LRA=11,aresample=48000,alimiter=limit=0.75:level=false[a]"
)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-loop", "1", "-t", f"{length:.3f}", "-i", str(png),
                "-i", game, "-i", song, "-filter_complex", graph, "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                "-t", f"{length:.3f}", "-movflags", "+faststart", out], check=True)
png.unlink()
print(out, length)
