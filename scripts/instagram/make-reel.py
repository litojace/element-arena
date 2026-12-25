#!/usr/bin/env python3
"""The skins Reel and post 8's stills, from the fitting room recordings.

    npx playwright test --config scripts/instagram/playwright.config.ts   # skins and music
    python3 scripts/instagram/make-reel.py          # from the repo root
    npx tsx scripts/instagram/make-posts.mjs        # post 8 uses the stills

scripts/instagram/skins.spec.ts records each Mythical at Stage III in the
game's fitting room, in Poster, 30 frames a second: standing, then its
Entrance, Victory and Ultimate. This cuts each play to its effect, frames it
in Poster's look (docs/ui-themes.md: the fighter's colour with its
halftone, ink plates, a white clipping
with a hard shadow, Anton and Archivo), adds an end card, and writes:

- instagram/08-skins-reel.mp4: 1080 x 1920, 30 fps, H.264 (Instagram's
  Reel format), with the game's Lobby music (music.spec.ts renders it to
  instagram-clips/music.wav; without it the Reel is silent).
- instagram/08-skins-reel-cover.jpg: the Reel's cover (the Ultimate's peak).
- instagram-clips/<skin>/still.jpg: each skin at its Ultimate's peak, the
  pictures on post 8 (make-posts.mjs).

Needs Pillow (with WOFF2 support, as Ubuntu's) and ffmpeg with libx264.
"""
from pathlib import Path
import json
import math
import os
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parents[2]
CLIPS = ROOT / "instagram-clips"
OUT = ROOT / "instagram"
FONTS = ROOT / "apps/client/public/assets/fonts"
ICON = ROOT / "apps/client/public/icons/arena-512.png"
W, H, FPS = 1080, 1920, 30
INK, WHITE, HOT = "#0d0d0f", "#ffffff", "#ff2e4d"
SKEW = math.tan(math.radians(10))  # Poster's plates lean 10 degrees

# The Reels this makes, by REEL (default "skins", post 8). Each: its skins
# in Reel order [skin, name, fighter, the fighter's colour], the chip over
# each skin's name, the end card's title and lines, its slab colour, and the
# file name. The names are the game's (packages/shared/src/shop.ts); the
# colour is the fighter's own (packages/shared/src/characters.ts color).
REELS = {
    "skins": {
        "skins": [
            ("pyranda-harvest-moon", "Ashen Warlord", "Pyranda", "#ff8a3d"),
            ("tidefin-moontide", "Abyssal Reaver", "Tidefin", "#4fd6e6"),
            ("cindrake-sunforged", "Hellforge", "Cindrake", "#ff7a4f"),
        ],
        "chip": "THE SHOP · MYTHICAL SKIN",
        "title": ("WALK IN", "A LEGEND."),
        "lines": ("Their own entrance, victory and ultimate.", "All cosmetic, never stronger."),
        "slab": "#ffd84a",
        "name": "08-skins-reel",
    },
    "goldmend": {
        "skins": [
            ("pyranda-goldmend", "Emberkiln", "Pyranda", "#ff8a3d"),
            ("glacelle-goldmend", "Frostglaze", "Glacelle", "#9fe8ff"),
            ("halcyra-goldmend", "Halo Herald", "Halcyra", "#6f8dff"),
        ],
        "chip": "GOLDMEND · MYTHICAL SKIN",
        "title": ("PORCELAIN.", "GOLD. HALO."),
        "lines": ("Every champion's second Mythical.", "All cosmetic, never stronger."),
        "slab": "#ffd84a",
        "name": "29-goldmend-reel",
        # Slow pacing (owner, 21 Dec): each play held as long as it was
        # recorded (skins.spec.ts PLAYS), the standing pose a full second.
        "cuts": [
            ("idle", None, 0.8, 1.8),
            ("entrance", "Entrance", 0.0, 3.0),
            ("victory", "Victory", 0.0, 3.0),
        ],
        # No Ultimate (owner, 25 Dec: "hành động ultimate ko có gì đặc biệt
        # nên thôi đừng cho vào reel"): the cover is a scene at its fullest,
        # (skin, play, seconds from that play's press).
        "cover": ("pyranda-goldmend", "victory", 1.6),
        "end": 3.5,
    },
}
REEL = REELS[os.environ.get("REEL", "skins")]
SKINS = REEL["skins"]
# What of each recording goes in, in seconds from that play's press:
# [play, label, from, to]. The idle is the last half second before the
# Entrance, so the Reel opens on the fighter standing.
CUTS = [
    ("idle", None, 1.3, 1.8),
    ("entrance", "Entrance", 0.0, 2.4),
    ("victory", "Victory", 0.0, 2.4),
    ("ultimate", "Ultimate", 0.0, 3.0),
]
# The part of each 1200 x 1500 frame kept: the fighter, its rune circle,
# what rises above it and the ring on the ground (x0, y0, x1, y1).
CROP = (0, 280, 1200, 1480)
CLIP_W = 912  # the stage inside its white clipping, on the Reel
CLIP_TOP = 640
# Recorded on the whole 2000 x 2500 stage (REEL_CLIP=0,0,2000,2500), so a
# skin's Lobby scenes (a moon jar, a mended plate) fit whole: the idle,
# Entrance and Victory keep the whole scene; the Ultimate keeps the close
# square above, moved by where the old 1200 x 1500 box sat in the stage.
FULL_W, OLD_AT = 2000, (400, 200)
WIDE = (0, 70, 2000, 2070)
WIDE_PLAYS = {"idle", "entrance", "victory"}


def crop_of(img, play=None, box=CROP):
    """The box of a frame to keep, for both recording sizes."""
    if img.width != FULL_W:
        return box
    if play in WIDE_PLAYS:
        return WIDE
    dx, dy = OLD_AT
    return (box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy)


END_SECONDS = REEL.get("end", 2.5)
CUTS = REEL.get("cuts", CUTS)


class Checked(ImageFont.FreeTypeFont):
    """A font that refuses to draw a letter its file lacks (docs/ui-themes.md,
    "Fonts: no fallback"; owner, 8 Dec). Pillow has no fallback: a missing
    letter comes out as the font's empty box, so a Vietnamese Đ or ồ in
    these Latin files would ship as a box. Each letter is drawn alone, one
    code point at a time (Pillow's basic layout): a letter the file lacks
    draws the same box as U+FFFF."""

    _basic: dict[str, tuple] = {}

    @staticmethod
    def _look(font: ImageFont.FreeTypeFont, c: str) -> bytes:
        img = Image.new("L", (80, 80))
        ImageDraw.Draw(img).text((10, 10), c, font=font, fill=255)
        return img.tobytes()

    def getmask2(self, text, *args, **kwargs):
        path = str(self.path)
        if path not in Checked._basic:
            basic = ImageFont.truetype(path, 40, layout_engine=ImageFont.Layout.BASIC)
            Checked._basic[path] = (basic, Checked._look(basic, "\uffff"), {})
        basic, box, seen = Checked._basic[path]
        for c in set(text):
            if c not in seen:
                seen[c] = c.isspace() or Checked._look(basic, c) != box
        lacks = "".join(sorted(c for c in set(text) if not seen[c]))
        if lacks:
            raise ValueError(f"{Path(path).name} has no {lacks!r} (in {text!r}): load a font that has it")
        return super().getmask2(text, *args, **kwargs)


def anton(size: int) -> ImageFont.FreeTypeFont:
    return Checked(str(FONTS / "anton-latin-400-normal.woff2"), size)


def archivo(size: int, weight: int = 800) -> ImageFont.FreeTypeFont:
    f = Checked(str(FONTS / "archivo-latin-wght-normal.woff2"), size)
    f.set_variation_by_axes([weight])
    return f


def halftone(colour: str, ink_dots=True) -> Image.Image:
    """Poster's ground: the colour with its dots, fading toward the middle."""
    img = Image.new("RGB", (W, H), colour)
    dots = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(dots)
    dot = (0, 0, 0, 41) if ink_dots else (255, 255, 255, 15)
    for y in range(0, H, 18):
        for x in range(0, W, 18):
            d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=dot)
    fade = Image.new("L", (W, H), 255)
    ImageDraw.Draw(fade).ellipse((90, 520, 990, 1500), fill=0)
    fade = fade.filter(ImageFilter.GaussianBlur(160))
    img.paste(dots, (0, 0), Image.composite(dots.getchannel("A"), Image.new("L", (W, H), 0), fade))
    return img


def plate(img, x, y, text, fnt, fill, ink, pad=(28, 12), shadow=None):
    """A skewed block with upright words on it (the Lobby's tabs and PLAY)."""
    d = ImageDraw.Draw(img, "RGBA")
    l, t, r, b = d.textbbox((0, 0), text, font=fnt)
    w, h = r - l + 2 * pad[0], b - t + 2 * pad[1]
    off = h * SKEW
    poly = lambda dx, dy: [(x + off + dx, y + dy), (x + off + w + dx, y + dy), (x + w + dx, y + h + dy), (x + dx, y + h + dy)]
    if shadow:
        d.polygon(poly(*shadow[0]), fill=shadow[1])
    d.polygon(poly(0, 0), fill=fill)
    d.text((x + off / 2 + pad[0] - l, y + pad[1] - t), text, font=fnt, fill=ink)
    return x + w + off, y + h


def chip(img, x, y, text, fnt, fill, ink, pad=(16, 10)):
    d = ImageDraw.Draw(img)
    l, t, r, b = d.textbbox((0, 0), text, font=fnt)
    d.rectangle((x, y, x + r - l + 2 * pad[0], y + b - t + 2 * pad[1]), fill=fill)
    d.text((x + pad[0] - l, y + pad[1] - t), text, font=fnt, fill=ink)
    return x + r - l + 2 * pad[0], y + b - t + 2 * pad[1]


def logo(img, x, y, size=58, text_size=44):
    """The game's name in its skewed ink block, the icon in a white frame."""
    fnt = anton(text_size)
    d = ImageDraw.Draw(img, "RGBA")
    l, t, r, b = d.textbbox((0, 0), "TUSSLETAILS", font=fnt)
    w, h = size + 16 + (r - l) + 40, size + 20
    off = h * SKEW
    poly = lambda dx: [(x + off + dx, y + dx), (x + off + w + dx, y + dx), (x + w + dx, y + h + dx), (x + dx, y + h + dx)]
    d.polygon(poly(8), fill=(0, 0, 0, 90))
    d.polygon(poly(0), fill=INK)
    icon = Image.open(ICON).convert("RGB").resize((size, size), Image.LANCZOS)
    ix, iy = int(x + off / 2 + 14), y + 10
    d.rectangle((ix - 3, iy - 3, ix + size + 2, iy + size + 2), fill=WHITE)
    img.paste(icon, (ix, iy))
    # TUSSLE in white, TAILS in the game title's gold (themes/poster/onboarding.css).
    tx, ty = ix + size + 16 - l, y + (h - (b - t)) / 2 - t
    d.text((tx, ty), "TUSSLE", font=fnt, fill=WHITE)
    d.text((tx + d.textlength("TUSSLE", font=fnt), ty), "TAILS", font=fnt, fill=(255, 214, 91))


def card(skin) -> Image.Image:
    """The Reel's frame for one skin, in the fighter's colour."""
    _, name, fighter, colour = skin
    img = halftone(colour)
    logo(img, 84, 250)
    chip(img, 84, 362, REEL["chip"], archivo(28), INK, WHITE)
    _, bottom = plate(img, 84, 428, name.upper(), anton(92), INK, colour, pad=(30, 14), shadow=((10, 10), (0, 0, 0, 90)))
    x, _ = chip(img, 92, bottom + 18, fighter.upper(), archivo(24), WHITE, INK)
    chip(img, x + 10, bottom + 18, "STAGE III", archivo(24), INK, WHITE)
    # The white clipping the stage sits in: ink rim, hard shadow.
    top, side = CLIP_TOP, (W - CLIP_W) // 2
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle((side - 19 + 16, top - 19 + 16, side + CLIP_W + 18 + 16, top + CLIP_W + 18 + 16), fill=(0, 0, 0, 90))
    d.rectangle((side - 19, top - 19, side + CLIP_W + 18, top + CLIP_W + 18), fill=INK)
    d.rectangle((side - 14, top - 14, side + CLIP_W + 13, top + CLIP_W + 13), fill=WHITE)
    return img


def cover_pick():
    """The (skin, play, seconds) the cover is taken from, if the Reel names
    one; REEL_COVER=skin:play:seconds tries another."""
    env = os.environ.get("REEL_COVER")
    if env:
        skin, play, at = env.split(":")
        return (skin, play, float(at))
    return REEL.get("cover")


def frames_of(skin_id: str):
    """[(label, play, frame path)] for one skin's cut, 30 a second."""
    rec = CLIPS / skin_id
    meta = json.loads((rec / "marks.json").read_text())
    fps, marks = meta["fps"], dict(meta["marks"])
    marks["idle"] = marks["entrance"]  # the idle cut counts back from the Entrance
    total = len(list(rec.glob("[0-9][0-9][0-9].jpg")))
    out = []
    for play, label, a, b in CUTS:
        base = marks[play] / 1000
        if play == "idle":
            base -= 1.8
        for i in range(round((base + a) * fps), round((base + b) * fps)):
            if 0 <= i < total:
                out.append((label, play, rec / f"{i:03d}.jpg"))
    return out


def peak(skin_id: str) -> Path:
    """The Ultimate's brightest frame: its rune flash at full strength."""
    rec = CLIPS / skin_id
    meta = json.loads((rec / "marks.json").read_text())
    start = round(meta["marks"][-1][1] / 1000 * meta["fps"])
    best, score = None, -1.0
    for i in range(start, start + 2 * meta["fps"]):
        p = rec / f"{i:03d}.jpg"
        if not p.exists():
            break
        im = Image.open(p)
        stat = ImageStat.Stat(im.convert("HSV").crop(crop_of(im, box=(300, 500, 900, 1300))))
        s = stat.mean[1] * stat.mean[2]  # saturated and bright: the effect
        if s > score:
            best, score = p, s
    return best


def end_card() -> Image.Image:
    """Ink, the slab's white stripe, the line and where to play."""
    gold = REEL["slab"]
    img = halftone(INK, ink_dots=False)
    d = ImageDraw.Draw(img, "RGBA")
    # A slab in the colour across the top, its slanted edge and white stripe.
    d.polygon([(0, 0), (W, 0), (W, 1060), (0, 1160)], fill=gold)
    d.polygon([(0, 1170), (W, 1070), (W, 1084), (0, 1184)], fill=WHITE)
    logo(img, 84, 300, size=70, text_size=54)
    y = 470
    for line in REEL["title"]:
        d.text((84, y), line, font=anton(170), fill=INK)
        y += 170
    y = 1260
    for line in REEL["lines"]:
        d.text((84, y), line, font=archivo(38, 600), fill="#d8d8de")
        y += 54
    plate(img, 84, y + 60, "PLAY FREE · LINK IN BIO", anton(58), gold, INK, pad=(40, 20), shadow=((14, 12), HOT))
    return img


def main():
    if not CLIPS.is_dir():
        sys.exit(f"{CLIPS} missing: run scripts/instagram/skins.spec.ts first")
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg missing")
    OUT.mkdir(exist_ok=True)
    work = CLIPS / "reel"
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir()
    side = (W - CLIP_W) // 2
    n = 0
    cover = None
    for skin in SKINS:
        skin_id, colour = skin[0], skin[3]
        # The still for post 8: a square round the fighter at its peak.
        top = peak(skin_id)
        im = Image.open(top)
        im.crop(crop_of(im, box=(100, 400, 1100, 1400))).resize((720, 720), Image.LANCZOS).save(
            CLIPS / skin_id / "still.jpg", quality=92
        )
        base = card(skin)
        want = cover_pick()
        want_path = None
        if want and want[0] == skin_id:
            meta = json.loads((CLIPS / skin_id / "marks.json").read_text())
            at = dict(meta["marks"])[want[1]] / 1000 + want[2]
            want_path = CLIPS / skin_id / f"{round(at * meta['fps']):03d}.jpg"
        for label, play, path in frames_of(skin_id):
            frame = base.copy()
            im = Image.open(path).convert("RGB")
            clip = im.crop(crop_of(im, play)).resize((CLIP_W, CLIP_W), Image.LANCZOS)
            frame.paste(clip, (side, CLIP_TOP))
            if label:
                ult = play == "ultimate"
                plate(
                    frame, side + 24, CLIP_TOP + 24, label.upper(), anton(50),
                    INK, colour if ult else WHITE, pad=(26, 10),
                    shadow=((10, 8), HOT if ult else (0, 0, 0, 90)),
                )
            frame.save(work / f"{n:04d}.jpg", quality=93)
            if path == (want_path or top) and cover is None:
                cover = frame
            n += 1
    end = end_card()
    for _ in range(round(END_SECONDS * FPS)):
        end.save(work / f"{n:04d}.jpg", quality=93)
        n += 1
    (cover or end).save(OUT / f"{REEL['name']}-cover.jpg", quality=92)
    # The game's own music under it (music.spec.ts), when it was rendered:
    # faded in and out, levelled to -14 LUFS, as social video plays.
    seconds = n / FPS
    music = CLIPS / "music.wav"
    sound = (
        [
            "-i", str(music),
            "-af", f"afade=t=in:d=0.3,afade=t=out:st={seconds - 2:.2f}:d=2,loudnorm=I=-14:TP=-1.5:LRA=11",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest",
        ]
        if music.exists()
        else []
    )
    if not sound:
        print("no instagram-clips/music.wav: the Reel is silent (run music.spec.ts)", file=sys.stderr)
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS),
            "-i", str(work / "%04d.jpg"),
            *sound,
            "-c:v", "libx264", "-preset", "slow", "-crf", "18",
            "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart",
            str(OUT / f"{REEL['name']}.mp4"),
        ],
        check=True,
    )
    shutil.rmtree(work)
    size = (OUT / f"{REEL['name']}.mp4").stat().st_size
    print(f"{REEL['name']}.mp4: {n} frames, {n / FPS:.1f} s, {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
