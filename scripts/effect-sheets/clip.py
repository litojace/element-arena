#!/usr/bin/env python3
"""Joins films of one effect (clips.spec.ts) into a before-and-after clip.

  clip.py OUT.mp4 --part "Light court,High=<old>,<new>" --part "Low=,<new>" \
      --slow "Slow=<old>,<new>@20-45"

Each part plays its two films side by side at a phone's own size, with the
game's sound of the newer one (audio.wav in its folder, from
scripts/skill-sfx/play-match.spec.ts). --slow then plays a pair at a third of the
speed, closer and without sound (once for each time it is given); --close
plays it closer at full speed. A part may name one film only: it plays as the
newer one, alone across the whole page. "@20-45" at the end plays those frames
alone, for one moment of a long film. --insert 2.5 adds
that much closer a look, which follows the fighter, in each side's corner.
"""
import argparse, json, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FPS = 30
PANEL = (844, 700)  # one side, in the film's own pixels (a phone at 2x)
GAP = 8  # between the two sides
ALONE = (PANEL[0] * 2, PANEL[1])  # a film with nothing to stand beside
INSERT = (660, 380)  # the closer look, in the panel's upper left
EDGE = 3
BAR = 56
SLOW = 3
INK, CREAM, GOLD = (24, 18, 16), (255, 246, 226), (255, 194, 61)


def font(size):
    for path in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",):
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def around(im, at, size, zoom, shift, low, over=False):
    """The film's picture round its fighter: `size` pixels big, scaled by
    zoom, the fighter `low` of the way down; `over` keeps them there past the
    film's top edge too (dark above it)."""
    w, h = size[0] / zoom, size[1] / zoom
    x = at["x"] * 2 + shift[0] - w / 2
    y = at["y"] * 2 + shift[1] - h * low
    x = max(0, min(im.width - w, x))
    y = min(im.height - h, y if over else max(0, y))
    out = im.crop(tuple(round(v) for v in (x, y, x + w, y + h)))
    return out if zoom == 1 else out.resize(size, Image.LANCZOS)


def panel(film, i, zoom, shift, insert, size=PANEL):
    """Frame i of a film round its fighter, and closer in an insert above it."""
    frames = sorted((film / "frames").glob("*.png"))
    i = min(i, len(frames) - 1)
    im = Image.open(frames[i]).convert("RGB")
    at = json.loads((film / "places.json").read_text())[i]
    if not insert:
        return around(im, at, size, zoom, shift, 0.6)
    # Never under the insert, however high on the screen they stand.
    out = around(im, at, size, zoom, shift, 0.8, over=True)
    ImageDraw.Draw(out).rectangle(
        (12 - EDGE, 12 - EDGE, 11 + INSERT[0] + EDGE, 11 + INSERT[1] + EDGE), CREAM
    )
    out.paste(around(im, at, INSERT, insert, shift, 0.68), (12, 12))
    return out


def write(out_dir, n, films, i, title, zoom, shift, insert):
    page = Image.new("RGB", (PANEL[0] * 2 + GAP, PANEL[1] + BAR), INK)
    draw = ImageDraw.Draw(page)
    before, after = films
    sides = [(after, "AFTER", GOLD, GAP // 2, ALONE)]
    if before:
        sides = [
            (before, "BEFORE", CREAM, 0, PANEL),
            (after, "AFTER", GOLD, PANEL[0] + GAP, PANEL),
        ]
    for film, word, colour, x, size in sides:
        page.paste(panel(film, i, zoom, shift, insert, size), (x, BAR))
        draw.text((x + 16, 12), word, font=font(28), fill=colour)
        draw.text((x + size[0] - 16, 16), title, font=font(22), fill=CREAM, anchor="ra")
    page.save(out_dir / f"{n:05d}.png", compress_level=1)


def films_of(text):
    """(before, after); a film named alone is the newer one."""
    films = [Path(p) if p else None for p in text.split(",")]
    return films if len(films) > 1 else [None, *films]


def stretch(text):
    """("<films>", first, last) of "<films>@first-last"; last None: to the end."""
    films, _, frames = text.partition("@")
    first, _, last = (frames or "0-").partition("-")
    return films, int(first), int(last) if last else None


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("out", type=Path)
    ap.add_argument("--part", action="append", default=[], help="title=before,after")
    ap.add_argument("--slow", action="append", default=[], help="title=before,after")
    ap.add_argument("--close", action="append", default=[], help="title=before,after")
    ap.add_argument("--zoom", type=float, default=1.7, help="of --slow and --close")
    ap.add_argument("--insert", type=float, default=0, help="how close the parts' insert is; 0 for none")
    ap.add_argument("--shift", default="0,0", help="the crop's move, film pixels")
    a = ap.parse_args()
    shift = [float(v) for v in a.shift.split(",")]
    parts = [(*p.rsplit("=", 1), 1, 1) for p in a.part]
    parts += [(*p.rsplit("=", 1), 1, a.zoom) for p in a.close]
    parts += [(*p.rsplit("=", 1), SLOW, a.zoom) for p in a.slow]
    n, sounds = 0, []
    with tempfile.TemporaryDirectory(dir=a.out.parent) as tmp:
        tmp = Path(tmp)
        for title, films, slow, zoom in parts:
            films, first, last = stretch(films)
            films = films_of(films)
            newest = [f for f in films if f][-1]
            length = len(list((newest / "frames").glob("*.png"))[first:last])
            if slow == zoom == 1 and (newest / "audio.wav").exists():
                sounds.append((newest / "audio.wav", n / FPS, first / FPS, length / FPS))
            for i in range(length * slow):
                write(tmp, n, films, first + i // slow, title, zoom, shift, a.insert if slow == zoom == 1 else 0)
                n += 1
        seconds = n / FPS
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(tmp / "%05d.png")]
        for wav, *_ in sounds:
            cmd += ["-i", str(wav)]
        if sounds:
            lanes = "".join(
                f"[{k + 1}:a]atrim={at:.3f}:{at + d:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={d - 0.25:.3f}:d=0.25,adelay={round(s * 1000)}:all=1[a{k}];"
                for k, (_, s, at, d) in enumerate(sounds)
            )
            mix = "".join(f"[a{k}]" for k in range(len(sounds)))
            lanes += f"{mix}amix=inputs={len(sounds)}:normalize=0,apad[out]"
            cmd += ["-filter_complex", lanes, "-map", "0:v", "-map", "[out]", "-c:a", "aac", "-b:a", "160k", "-t", f"{seconds:.3f}"]
        cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", "-movflags", "+faststart", str(a.out)]
        subprocess.run(cmd, check=True)
    print(f"{a.out}: {seconds:.1f} s, {len(sounds)} parts with sound")


if __name__ == "__main__":
    main()
