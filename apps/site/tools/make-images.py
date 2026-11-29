#!/usr/bin/env python3
"""Make the landing page's images from the game's own art (docs/website.md).

    python3 apps/site/tools/make-images.py            # from the repo root

Reads the game's art (loading art, raid splash, fighter portraits, app icon)
and the real gameplay captures that `scripts/app-store` writes to
`app-store-screenshots/raw/iphone-medium/`, and writes small WebP/AVIF copies
under apps/site/img/. Needs Pillow 11+ (WebP and AVIF). Run it again when the
game's art changes; the outputs are committed, so the site has no build step.
"""
from pathlib import Path
import os
import shutil
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
ART = ROOT / "apps/client/src/art"
PUBLIC = ROOT / "apps/client/public"
OUT = ROOT / "apps/site/img"
SHOTS = ROOT / "app-store-screenshots/raw/iphone-medium"

# The hero art at the top of the page. HERO_MASTER may name a larger master
# of it: the owner's lossless original (ultimate-halcyra-skyline-lance.png,
# 1536 x 1024) upscaled 2x with EDSR (docs/website.md, "Images"); without it
# the game's own copy is used, and the widths above it are skipped.
HERO_MASTER = os.environ.get("HERO_MASTER")
HEROES = {
    "hero-dusk": Path(HERO_MASTER) if HERO_MASTER else ART / "loading-art/startup-art-duel-skyline-lance.webp"
}
# The hero's gallery: loading paintings shown in turn after the hero
# (index.html, .hero-slide). Each is cut so its fighters sit in the middle
# of the frame (owner, 29 Nov): (cx, cy) is the middle of the fighters, as
# a share of the painting's width and height, and zoom how much of the
# width is cut away to bring a group that stands off to one side nearer
# the middle (1 = none; at most 1.25, or the painting goes soft). The cut
# is 1.8:1, the hero frame's tallest shape, so nothing it shows is lost.
# Paintings whose fighters stand far to one side (the calm aurora,
# moonlit ruins, sky harbour, vanguard hill and picnic) can't be centred
# without zooming 2x or more, so they stay out. The raid bosses' splash
# paintings (owner, 29 Nov: "there are more paintings") take turns with
# them; a boss is taller than the cut, so index.html shows each from the
# height of its face (--y on the slide).
GALLERY = {
    "duel-corsairs": (0.48, 0.36, 1),
    "boss-emberwing": (0.45, 0.33, 1),
    "rest-market": (0.49, 0.45, 1),
    "boss-tidewyrm": (0.55, 0.36, 1),
    "ffa-ember-forge": (0.54, 0.39, 1),
    "boss-gloomshade": (0.48, 0.33, 1),
    "rest-hoi-an": (0.36, 0.47, 1.25),
    "boss-prismatail": (0.47, 0.42, 1),
    "ffa-tide-pools": (0.505, 0.40, 1),
    "boss-somnara": (0.52, 0.36, 1),
    "rest-ring-toss": (0.605, 0.42, 1.2),
    "boss-grumblecrag": (0.45, 0.42, 1),
    "ffa-shifting-ruins": (0.52, 0.43, 1),
    "boss-storm-twins": (0.48, 0.41, 1),
}
GALLERY_ASPECT = 1.8
BOSSES = ["grumblecrag", "tidewyrm", "gloomshade", "somnara", "prismatail", "emberwing", "storm-twins"]
# Real gameplay captures (docs/app-store-screenshots.md): the Mobile
# section's phone shows the duel.
SCREENS = ["2-duel"]


def save(im: Image.Image, path: Path, webp_q=78, avif_q=55):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path.with_suffix(".webp"), "WEBP", quality=webp_q, method=6)
    im.save(path.with_suffix(".avif"), "AVIF", quality=avif_q)


def fit_width(im: Image.Image, w: int) -> Image.Image:
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def gallery_cut(im: Image.Image, cx: float, cy: float, zoom: float) -> Image.Image:
    """The painting cut to 1.8:1 around (cx, cy), never past its edges."""
    w = round(im.width / zoom)
    h = round(w / GALLERY_ASPECT)
    x0 = min(max(round(cx * im.width - w / 2), 0), im.width - w)
    y0 = min(max(round(cy * im.height - h / 2), 0), im.height - h)
    return im.crop((x0, y0, x0 + w, y0 + h))


def gallery():
    out = OUT / "gallery"
    shutil.rmtree(out, ignore_errors=True)
    for name, (cx, cy, zoom) in GALLERY.items():
        src = (
            ART / f"raid-splash/{name[5:]}.webp"
            if name.startswith("boss-")
            else ART / f"loading-art/startup-art-{name}.webp"
        )
        im = Image.open(src).convert("RGB")
        cut = gallery_cut(im, cx, cy, zoom)
        # The cut's own width (no upscaling) and a phone-sized copy.
        for w in (960, cut.width):
            save(fit_width(cut, w) if w != cut.width else cut, out / f"{name}-{w}", webp_q=80, avif_q=58)
        print(name, cut.size)


def main():
    gallery()
    for name, src in HEROES.items():
        im = Image.open(src).convert("RGB")
        for w in (960, 1536, 2048, 2560):
            if w > im.width:
                continue
            save(fit_width(im, w) if w != im.width else im, OUT / f"{name}-{w}", webp_q=82, avif_q=60)

    for boss in BOSSES:
        im = Image.open(ART / f"raid-splash/{boss}-portrait.webp").convert("RGB")
        im = im.resize((400, 600), Image.LANCZOS)
        (OUT / "bosses").mkdir(parents=True, exist_ok=True)
        im.save(OUT / f"bosses/{boss}.webp", "WEBP", quality=74, method=6)
        # The raid stage's wide splash: only the boss on show is downloaded.
        wide = Image.open(ART / f"raid-splash/{boss}-lower.webp").convert("RGB")
        for w in (768, 1280):
            save(fit_width(wide, w), OUT / f"raids/{boss}-{w}", webp_q=72, avif_q=50)

    creatures = OUT / "creatures"
    creatures.mkdir(parents=True, exist_ok=True)
    for d in sorted((PUBLIC / "assets/fighters").iterdir()):
        shutil.copyfile(d / "portrait.svg", creatures / f"{d.name}.svg")

    if SHOTS.is_dir():
        (OUT / "shots").mkdir(parents=True, exist_ok=True)
        for name in SCREENS:
            im = Image.open(SHOTS / f"{name}.png").convert("RGB")
            for w in (720, 1280):
                fit_width(im, w).save(OUT / f"shots/{name}-{w}.webp", "WEBP", quality=74, method=6)
    else:
        print(f"skipped screenshots: {SHOTS} missing (run scripts/app-store first)", file=sys.stderr)

    icon = Image.open(PUBLIC / "icons/arena-512.png").convert("RGBA")
    icon.resize((32, 32), Image.LANCZOS).save(OUT.parent / "favicon-32.png")
    icon.resize((192, 192), Image.LANCZOS).save(OUT.parent / "icon-192.png")
    icon.save(OUT.parent / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    shutil.copyfile(PUBLIC / "icons/apple-touch-icon.png", OUT.parent / "apple-touch-icon.png")


if __name__ == "__main__":
    # `make-images.py gallery` remakes only the hero's gallery.
    gallery() if sys.argv[1:] == ["gallery"] else main()
