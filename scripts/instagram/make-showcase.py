#!/usr/bin/env python3
"""The skin showcase Reel (post 24), from showcase.spec.ts's recordings.

    npx playwright test --config scripts/instagram/playwright.config.ts showcase music
    python3 scripts/instagram/make-showcase.py      # from the repo root

One skin from each set, on the champion it looks best on (owner, 9 Dec):
each turns front, side, back and round in the game's fitting room, slowly
enough to see it, then plays its Entrance or Victory; the Mythical at
Stage III ends on its Ultimate. Each skin sits on its champion's own colour
(packages/shared CHARACTERS color, the Lobby's --el), and one skin fades
into the next. Framed in Poster's look as make-reel.py
frames post 8 (it borrows that file's plates, chips, logo and ground), with
each skin's name, rarity and set, and the game's Lobby music under it.

Names with Vietnamese marks are set in Oswald, the face the game gives
Vietnamese headings (themes/poster/fonts.css, "Poster VI Display"): Anton
has no Vietnamese letters. Oswald ships in two subsets, so each letter is
drawn from the one that has it.

Writes instagram/24-showcase-reel.mp4 (1080 x 1920, 30 fps, H.264, AAC),
instagram/24-showcase-reel-cover.jpg and instagram/24-showcase-story.jpg.
"""
from pathlib import Path
import importlib.util
import json
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("reel", ROOT / "scripts/instagram/make-reel.py")
reel = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reel)
W, H, FPS, INK, WHITE, HOT = reel.W, reel.H, reel.FPS, reel.INK, reel.WHITE, reel.HOT
anton, archivo, plate, chip, halftone, logo = (
    reel.anton, reel.archivo, reel.plate, reel.chip, reel.halftone, reel.logo,
)

CLIPS = ROOT / "instagram-clips/showcase"
OUT = ROOT / "instagram"
OSWALD = ROOT / "apps/client/src/themes/poster/fonts"
NAME = "24-showcase"

# The skins in Reel order: [skin, name, rarity, set, champion, its colour],
# as packages/shared names them (shop.ts CHAMPION_SKINS, COLLECTION_NAMES;
# index.ts CHARACTERS name and color). Read from the code, 9 Dec.
SKINS = [
    ("tidefin-nova-vanguard", "Riptide Ranger", "legendary", "Nova Vanguard", "Tidefin", "#4fd6e6"),
    ("cindrake-sun-dynasty", "Phoenix Prince", "legendary", "Sun Dynasty", "Cindrake", "#ff7a4f"),
    ("duskveil-sky-pirates", "Ghost Ship Wisp", "legendary", "Sky Pirates", "Duskveil", "#9c6bff"),
    ("auralynx-alma-mexicana", "Mariachi", "legendary", "Alma Mexicana", "Auralynx", "#7f9cff"),
    ("lumoth-wa-no-kokoro", "Hotaru", "legendary", "Wa no Kokoro", "Lumoth", "#86f0c0"),
    ("mystowl-stars-stripes", "Lady Liberty", "legendary", "Stars & Stripes", "Mystowl", "#ff79d2"),
    ("halcyra-hon-viet", "Chim Lạc Đông Sơn", "legendary", "Hồn Việt", "Halcyra", "#6f8dff"),
    ("glacelle-polaris", "Rimebane", "mythical", "Void Knight", "Glacelle", "#9fe8ff"),
]
COVER = "halcyra-hon-viet"
FADE = 8  # frames of each skin fading in over the last one
# Rarity colours: the game's tokens (apps/client/src/ui/tokens.css --r-*).
RARITY = {"legendary": ("LEGENDARY", "#ffbf3c"), "mythical": ("MYTHICAL · STAGE III", "#ff9be0")}
# Seconds of each play kept, from its press.
PLAY_SECONDS = {"entrance": 1.7, "victory": 1.7, "ultimate": 1.8}
CROP = (0, 280, 1200, 1480)
CLIP_W, CLIP_TOP = 912, 700
END_SECONDS = 2.5


class Mixed:
    """Oswald 700 from its latin and vietnamese subsets, letter by letter."""

    def __init__(self, size):
        self.faces = []
        # Named in full so tests/unit/font-subsets.test.ts sees the pair.
        for name in ("oswald-latin-700-normal.woff2", "oswald-vietnamese-700-normal.woff2"):
            path = OSWALD / name
            self.faces.append((set(TTFont(path).getBestCmap()), ImageFont.truetype(str(path), size)))

    def face(self, ch):
        for cmap, f in self.faces:
            if ord(ch) in cmap:
                return f
        raise ValueError(f"no Oswald glyph for {ch!r}")

    def draw(self, d, xy, text, fill):
        x, y = xy
        for ch in text:
            f = self.face(ch)
            d.text((x, y), ch, font=f, fill=fill)
            x += d.textlength(ch, font=f)

    def bbox(self, d, text):
        x, top, bottom = 0, 10**6, -(10**6)
        for ch in text:
            f = self.face(ch)
            l, t, r, b = d.textbbox((x, 0), ch, font=f)
            top, bottom = min(top, t), max(bottom, b)
            x += d.textlength(ch, font=f)
        return 0, top, x, bottom


def vietnamese(text):
    return any(ord(c) > 0x7F and c not in "·" for c in text)


def name_plate(img, x, y, text, size, fill, ink, pad, shadow, room=880):
    """plate() in Anton, or Oswald when the words carry Vietnamese marks,
    smaller until it fits the frame's width (room, with its padding)."""
    d = ImageDraw.Draw(img)
    while size > 50:
        if vietnamese(text):
            l, _, r, _ = Mixed(round(size * 0.95)).bbox(d, text)
        else:
            l, _, r, _ = d.textbbox((0, 0), text, font=anton(size))
        if r - l + 2 * pad[0] <= room:
            break
        size -= 4
    if not vietnamese(text):
        return plate(img, x, y, text, anton(size), fill, ink, pad=pad, shadow=shadow)
    f = Mixed(round(size * 0.95))
    d = ImageDraw.Draw(img, "RGBA")
    l, t, r, b = f.bbox(d, text)
    w, h = r - l + 2 * pad[0], b - t + 2 * pad[1]
    off = h * reel.SKEW
    poly = lambda dx, dy: [(x + off + dx, y + dy), (x + off + w + dx, y + dy), (x + w + dx, y + h + dy), (x + dx, y + h + dy)]
    d.polygon(poly(*shadow[0]), fill=shadow[1])
    d.polygon(poly(0, 0), fill=fill)
    f.draw(d, (x + off / 2 + pad[0] - l, y + pad[1] - t), text, ink)
    return x + w + off, y + h


def small_chip(img, x, y, text, size, fill, ink):
    if not vietnamese(text):
        return chip(img, x, y, text, archivo(size), fill, ink)
    # The same box as its Archivo neighbour, the Oswald words centred in it
    # (marks included), so the two chips read as one set.
    d = ImageDraw.Draw(img)
    al, at, ar, ab = d.textbbox((0, 0), "LEGENDARY", font=archivo(size))
    height = ab - at + 20
    f = Mixed(size)
    l, t, r, b = f.bbox(d, text)
    pad = 16
    d.rectangle((x, y, x + r - l + 2 * pad, y + height), fill=fill)
    f.draw(d, (x + pad - l, y + (height - (b - t)) / 2 - t), text, ink)
    return x + r - l + 2 * pad, y + height


def card(i, skin):
    _, name, rarity, collection, champion, colour = skin
    img = halftone(colour)
    logo(img, 84, 220)
    chip(img, 84, 330, f"{champion.upper()} · {i + 1}/{len(SKINS)}", archivo(28), INK, WHITE)
    _, bottom = name_plate(img, 84, 400, name.upper(), 100, INK, WHITE, (30, 18), ((10, 10), (0, 0, 0, 90)))
    word, rcolour = RARITY[rarity]
    x, _ = chip(img, 92, bottom + 22, word, archivo(26), rcolour, INK)
    small_chip(img, x + 10, bottom + 22, collection.upper(), 26, WHITE, INK)
    top, side = CLIP_TOP, (W - CLIP_W) // 2
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle((side - 19 + 16, top - 19 + 16, side + CLIP_W + 18 + 16, top + CLIP_W + 18 + 16), fill=(0, 0, 0, 90))
    d.rectangle((side - 19, top - 19, side + CLIP_W + 18, top + CLIP_W + 18), fill=INK)
    d.rectangle((side - 14, top - 14, side + CLIP_W + 13, top + CLIP_W + 13), fill=WHITE)
    # One dot a skin under the stage, this one in ink: where we are.
    for k in range(len(SKINS)):
        cx = W // 2 + (k - (len(SKINS) - 1) / 2) * 44
        cy = top + CLIP_W + 70
        d.ellipse((cx - 11, cy - 11, cx + 11, cy + 11), fill=INK if k == i else (255, 255, 255, 170), outline=INK, width=3)
    return img


def frames_of(skin_id):
    rec = CLIPS / skin_id
    meta = json.loads((rec / "marks.json").read_text())
    fps, marks, plays = meta["fps"], dict(meta["marks"]), meta["plays"]
    total = len(list(rec.glob("[0-9][0-9][0-9].jpg")))
    turn_end = round(marks[plays[0]] / 1000 * fps)
    out = [(None, None, rec / f"{i:03d}.jpg") for i in range(0, turn_end)]
    for play in plays:
        start = round(marks[play] / 1000 * fps)
        for i in range(start, min(total, start + round(PLAY_SECONDS[play] * fps))):
            out.append((play, play, rec / f"{i:03d}.jpg"))
    return out


def end_card():
    gold = "#ffd84a"
    img = halftone(INK, ink_dots=False)
    d = ImageDraw.Draw(img, "RGBA")
    d.polygon([(0, 0), (W, 0), (W, 1060), (0, 1160)], fill=gold)
    d.polygon([(0, 1170), (W, 1070), (W, 1084), (0, 1184)], fill=WHITE)
    logo(img, 84, 300, size=70, text_size=54)
    y = 470
    for line in ("FIND YOUR", "FIT."):
        d.text((84, y), line, font=anton(150), fill=INK)
        y += 160
    y = 1260
    for line in ("Try any skin on before you spend a coin.", "All cosmetic, never stronger."):
        d.text((84, y), line, font=archivo(38, 600), fill="#d8d8de")
        y += 54
    plate(img, 84, y + 60, "PLAY FREE · LINK IN BIO", anton(58), gold, INK, pad=(40, 20), shadow=((14, 12), HOT))
    return img


def main():
    for s in SKINS:
        if not (CLIPS / s[0] / "marks.json").exists():
            sys.exit(f"{CLIPS / s[0]} missing: run showcase.spec.ts first")
    OUT.mkdir(exist_ok=True)
    work = CLIPS / "reel"
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir()
    side = (W - CLIP_W) // 2
    n, cover, last, last_clip = 0, None, None, None
    for i, skin in enumerate(SKINS):
        base = card(i, skin)
        for k, (label, play, path) in enumerate(frames_of(skin[0])):
            frame = base.copy()
            clip = Image.open(path).convert("RGB").crop(CROP).resize((CLIP_W, CLIP_W), Image.LANCZOS)
            frame.paste(clip, (side, CLIP_TOP))
            if label:
                ult = label == "ultimate"
                plate(frame, side + 24, CLIP_TOP + 24, label.upper(), anton(50), INK,
                      RARITY[skin[2]][1] if ult else WHITE, pad=(26, 10),
                      shadow=((10, 8), HOT if ult else (0, 0, 0, 90)))
            if skin[0] == COVER and k == 5:
                cover = frame.copy()  # its front, as it first stands
            shown = frame
            if last_clip and k < FADE:
                # Only the stage fades; the words change at once, never
                # two names over each other.
                shown = frame.copy()
                box = (side, CLIP_TOP, side + CLIP_W, CLIP_TOP + CLIP_W)
                shown.paste(Image.blend(last_clip, frame.crop(box), (k + 1) / (FADE + 1)), box[:2])
            shown.save(work / f"{n:04d}.jpg", quality=93)
            n += 1
        last = frame
        last_clip = frame.crop((side, CLIP_TOP, side + CLIP_W, CLIP_TOP + CLIP_W))
    end = end_card()
    for k in range(round(END_SECONDS * FPS)):
        shown = Image.blend(last, end, (k + 1) / (FADE + 1)) if k < FADE else end
        shown.save(work / f"{n:04d}.jpg", quality=93)
        n += 1
    cover.save(OUT / f"{NAME}-reel-cover.jpg", quality=92)
    cover.save(OUT / f"{NAME}-story.jpg", quality=92)
    seconds = n / FPS
    music = ROOT / "instagram-clips/music.wav"
    if not music.exists():
        sys.exit("instagram-clips/music.wav missing: run music.spec.ts")
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS),
            "-i", str(work / "%04d.jpg"),
            "-i", str(music),
            "-af", f"afade=t=in:d=0.3,afade=t=out:st={seconds - 2:.2f}:d=2,loudnorm=I=-14:TP=-1.5:LRA=11",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest",
            "-c:v", "libx264", "-preset", "slow", "-crf", "18",
            "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart",
            str(OUT / f"{NAME}-reel.mp4"),
        ],
        check=True,
    )
    shutil.rmtree(work)
    size = (OUT / f"{NAME}-reel.mp4").stat().st_size
    print(f"{NAME}-reel.mp4: {n} frames, {seconds:.1f} s, {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
