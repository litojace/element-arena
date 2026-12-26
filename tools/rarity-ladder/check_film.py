"""check_film.py <film.mp4> <clip folder>...: the film's clock, its seeks and its fighters' facings.

Each clip folder holds frames/NNNN.png and facings.json, as clips.spec writes them, in the film's order.
"""
import glob, json, subprocess, sys

FPS, TWITCH = 30, 0.25
film, clips = sys.argv[1], sys.argv[2:]
bad = []

times = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time", "-of", "csv=p=0", film], capture_output=True, text=True, check=True).stdout
at = sorted(float(t.strip(",")) for t in times.split())
bad += [f"step at {b:.3f} s" for a, b in zip(at, at[1:]) if abs(b - a - 1 / FPS) > 0.0005]

frames = [f for c in clips for f in sorted(glob.glob(f"{c}/frames/*.png"))]
if len(frames) != len(at):
    bad.append(f"{len(at)} pictures in the film, {len(frames)} filmed")

def grey(args):
    return subprocess.run(["ffmpeg", "-v", "error", *args, "-frames:v", "1", "-vf", "scale=422:195,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout

worst = 0.0
for second in range(1, int(len(at) / FPS), 3):
    i = second * FPS
    a, b = grey(["-ss", f"{i / FPS:.4f}", "-i", film]), grey(["-i", frames[i]])
    off = sum(abs(p - q) for p, q in zip(a, b)) / len(b)
    worst = max(worst, off)
    if len(a) != len(b) or off > 4:
        bad.append(f"a jump to {second} s shows another picture ({off:.1f} levels off)")

turns = 0
for c in clips:
    for who, seen in json.load(open(f"{c}/facings.json")).items():
        if not any(seen):
            bad.append(f"{c}: no facing read for {who}")
        for i in range(1, len(seen)):
            if seen[i] != seen[i - 1]:
                turns += 1
                if seen[i - 1] in seen[i + 1 : i + 1 + int(TWITCH * FPS)]:
                    bad.append(f"{c}: {who} twitches at {i / FPS:.2f} s")

print(f"{len(at)} pictures, jumps at most {worst:.2f} levels off, {turns} turns")
print("\n".join(bad) or "ok")
sys.exit(bool(bad))
