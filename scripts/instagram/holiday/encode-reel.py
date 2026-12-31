"""Encode a holiday Reel from the frames christmas.spec.ts wrote (REEL=1):
9:16 at 30 fps, under the owner-approved song rendered by music.spec.ts
(instagram-clips/music.wav), faded in and out and levelled to -14 LUFS.

    python3 scripts/instagram/holiday/encode-reel.py <frames dir> <out.mp4>
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
frames, out = Path(sys.argv[1]), Path(sys.argv[2])
n = len(list(frames.glob("*.jpg")))
seconds = n / 30
music = ROOT / "instagram-clips/music.wav"
if not music.exists():
    sys.exit("instagram-clips/music.wav missing: run music.spec.ts (MUSIC_SONG=lobby)")
subprocess.run(
    [
        "ffmpeg", "-y", "-loglevel", "error", "-framerate", "30",
        "-i", str(frames / "%04d.jpg"), "-i", str(music),
        "-af", f"afade=t=in:d=0.3,afade=t=out:st={seconds - 1.6:.2f}:d=1.6,loudnorm=I=-14:TP=-1.5:LRA=11",
        "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
        "-profile:v", "high", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{seconds:.3f}",
        str(out),
    ],
    check=True,
)
print(f"{out.name}: {n} frames, {seconds:.1f} s, {out.stat().st_size / 1e6:.1f} MB")
