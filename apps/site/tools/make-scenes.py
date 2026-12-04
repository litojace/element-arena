#!/usr/bin/env python3
"""The "Ways to play" card pictures: real moments from the game, not paintings.

    npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/scenes.spec.ts
    python3 apps/site/tools/make-scenes.py             # from the repo root

The combat scenes are frames from scripts/site-clips/scenes.spec.ts (the
real client and server simulation, every fighter's ultimate going off),
picked by eye and cropped to the fight. The Plaza card is its square around
the fountain during an Orb Shower, and the Plaza band has a picture for each
place on the Plaza's map (scripts/site-clips/plaza.spec.ts). Writes apps/site/img/modes/<name>-480/800.webp/avif. Needs Pillow 11+.
(The skins' loops, the Shop spotlight's too, are make-skin-clips.py's.)
"""
from pathlib import Path
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SCENES = ROOT / "site-clips/scenes"
OUT = ROOT / "apps/site/img/modes"
# name: (source, frame, centre x, centre y, crop width), as shares of the capture.
PICKS = {
    "duels": ("duels", 14, 0.53, 0.47, 0.42),
    "teams": ("teams", 14, 0.50, 0.36, 0.56),
    "ffa": ("ffa", 16, 0.57, 0.40, 0.46),
    "raids": ("raids", 12, 0.56, 0.46, 0.48),
    "spire": ("spire", 16, 0.47, 0.61, 0.48),
}
# The Plaza's pictures (scripts/site-clips/plaza.spec.ts), scenes without
# their buttons. The mode card: the square around the fountain during an Orb
# Shower ("plaza square", frame 3: every name readable, no pigeon on a
# face). The Plaza band turns through one picture per place on the Plaza's
# map (owner, 29 Nov), each a frame picked by eye and cut 3:2 round the
# player: name: (file, centre x, centre y, share of the width).
SQUARE = ROOT / "site-clips/plaza/square-03.png"
CLIPS = ROOT / "site-clips/plaza"
PLACES = {
    "fountain": ("place-fountain-01", 0.50, 0.50, 0.72),
    "runway": ("place-runway-01", 0.50, 0.42, 0.72),
    "photo": ("place-photo-01", 0.50, 0.50, 0.70),
    "cafe": ("place-cafe-01", 0.56, 0.42, 0.62),
    "pitch": ("place-pitch-01", 0.50, 0.50, 0.72),
    "track": ("place-track-00", 0.50, 0.55, 0.72),
    "leader": ("place-leader-01", 0.40, 0.46, 0.66),
    "pond": ("bite-clean", 0.40, 0.50, 0.78),
}
PLACES_OUT = ROOT / "apps/site/img/plaza"


def crop(im: Image.Image, cx: float, cy: float, share: float) -> Image.Image:
    """A 16:9 box `share` of the picture wide, centred on (cx, cy), kept inside it."""
    w = share * im.width
    h = w * 9 / 16
    x0 = min(max(0, cx * im.width - w / 2), im.width - w)
    y0 = min(max(0, cy * im.height - h / 2), im.height - h)
    return im.crop((round(x0), round(y0), round(x0 + w), round(y0 + h)))


def save(im: Image.Image, name: str):
    OUT.mkdir(parents=True, exist_ok=True)
    for w in (480, 800):
        small = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
        small.save(OUT / f"{name}-{w}.webp", "WEBP", quality=78, method=6)
        small.save(OUT / f"{name}-{w}.avif", "AVIF", quality=56)


def crop32(im: Image.Image, cx: float, cy: float, share: float) -> Image.Image:
    """A 3:2 box `share` of the picture wide, centred on (cx, cy), kept inside it."""
    w = share * im.width
    h = w * 2 / 3
    x0 = min(max(0, cx * im.width - w / 2), im.width - w)
    y0 = min(max(0, cy * im.height - h / 2), im.height - h)
    return im.crop((round(x0), round(y0), round(x0 + w), round(y0 + h)))


def plaza():
    if SQUARE.exists():
        # The card: the fountain and the players around it.
        save(crop(Image.open(SQUARE).convert("RGB"), 0.50, 0.50, 0.66), "plaza")
    else:
        print(f"kept the Plaza card: {SQUARE} missing", file=sys.stderr)
    PLACES_OUT.mkdir(parents=True, exist_ok=True)
    for name, (file, cx, cy, share) in PLACES.items():
        src = CLIPS / f"{file}.png"
        if not src.exists():
            print(f"kept the {name} picture: {src} missing", file=sys.stderr)
            continue
        cut = crop32(Image.open(src).convert("RGB"), cx, cy, share)
        for px in (640, 1280):
            small = cut.resize((px, round(px * 2 / 3)), Image.LANCZOS)
            small.save(PLACES_OUT / f"{name}-{px}.webp", "WEBP", quality=80, method=6)
            small.save(PLACES_OUT / f"{name}-{px}.avif", "AVIF", quality=58)
        # The picker's thumbnail, 3:2 too.
        thumb = cut.resize((240, 160), Image.LANCZOS)
        thumb.save(PLACES_OUT / f"{name}-thumb.webp", "WEBP", quality=78, method=6)


# The Shop's Pets and Dens tabs on the website (scripts/site-clips/extras.spec.ts):
# each pet species on the Pets stage in its showcase skin, and the Lobby in
# each den, cut 3:2. name: (file, centre x, centre y, share of the width).
EXTRAS = ROOT / "site-clips/extras"
PETS = {
    # The pet alone: clear of the stage's power badge and its name.
    "sproutling": ("pet-pet-sproutling-worldseed", 0.50, 0.42, 1.0),
    "quillpup": ("pet-pet-quillpup-cometking", 0.50, 0.42, 1.0),
    "shellkin": ("pet-pet-shellkin-leviathan", 0.50, 0.42, 1.0),
}
# The den right of the Lobby's rail edge and under its top bar's strip.
DENS = {
    d: (f"den-{d}", 0.56, 0.55, 0.72)
    for d in ("club", "locker", "tree", "dojo", "beach", "cabin", "roof", "space")
}


def extras():
    for folder, picks in (("pets", PETS), ("dens", DENS)):
        out = ROOT / "apps/site/img" / folder
        out.mkdir(parents=True, exist_ok=True)
        for name, (file, cx, cy, share) in picks.items():
            src = EXTRAS / f"{file}.png"
            if not src.exists():
                print(f"kept the {name} picture: {src} missing", file=sys.stderr)
                continue
            cut = crop32(Image.open(src).convert("RGB"), cx, cy, share)
            for px in (640, 1280):
                small = cut.resize((px, round(px * 2 / 3)), Image.LANCZOS)
                small.save(out / f"{name}-{px}.webp", "WEBP", quality=80, method=6)
                small.save(out / f"{name}-{px}.avif", "AVIF", quality=58)
            thumb = cut.resize((240, 160), Image.LANCZOS)
            thumb.save(out / f"{name}-thumb.webp", "WEBP", quality=78, method=6)


def main():
    if sys.argv[1:] == ["extras"]:
        extras()
        return
    plaza()
    extras()
    if not SCENES.is_dir():
        print(f"kept the fights' pictures: {SCENES} missing", file=sys.stderr)
        return
    for name, (scene, frame, cx, cy, share) in PICKS.items():
        src = SCENES / scene / f"{frame:03d}.png"
        save(crop(Image.open(src).convert("RGB"), cx, cy, share), name)


if __name__ == "__main__":
    main()
