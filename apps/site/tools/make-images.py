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
# The hero's gallery: the game's loading paintings, shown in turn after the
# hero (index.html, .hero-slide), whole: the page scales each just enough
# to fill the frame (owner, 29 Nov). The numbers record where the fighters'
# middle is, as a share of the painting's width.
GALLERY = {
    "duel-corsairs": 0.48,
    "rest-sky-harbour": 0.23,
    "ffa-ember-forge": 0.54,
    "rest-hoi-an": 0.355,
    "ffa-tide-pools": 0.505,
    "rest-aurora": 0.285,
    "ffa-shifting-ruins": 0.525,
    "rest-market": 0.49,
    "rest-moonlit-ruins": 0.27,
    "rest-ring-toss": 0.605,
    "rest-vanguard-hill": 0.30,
    "rest-picnic": 0.36,
}
BOSSES = ["grumblecrag", "tidewyrm", "gloomshade", "somnara", "prismatail", "emberwing", "storm-twins"]
# Real gameplay captures (docs/app-store-screenshots.md): the Mobile
# section's phone shows the duel first.
SCREENS = ["2-duel"]
# Its picture is a duel with both ultimates going off at once (owner, 8 Dec:
# "chụp những cảnh xài skill sống động hoành tráng"): Instagram's whole-screen
# capture of the duels scene (scripts/instagram/battles.spec.ts, SCENE=duels),
# frame 14, Skyline Lance's beam through Electromagnet's lightning. Without
# it, the App Store's calmer duel.
PHONE_DUEL = ROOT / "instagram-clips/battles/duels/014.png"
# Then, in turn, a raid, the Plaza and a 2v2, from the README's pictures
# (docs/readme, the same phone held sideways; scripts/readme retakes them).
README = ROOT / "docs/readme"
PHONE = ["raid", "plaza", "teams"]


def save(im: Image.Image, path: Path, webp_q=78, avif_q=55):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path.with_suffix(".webp"), "WEBP", quality=webp_q, method=6)
    im.save(path.with_suffix(".avif"), "AVIF", quality=avif_q)


def fit_width(im: Image.Image, w: int) -> Image.Image:
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def gallery():
    out = OUT / "gallery"
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    for name in GALLERY:
        im = Image.open(ART / f"loading-art/startup-art-{name}.webp").convert("RGB")
        for w in (960, im.width):
            save(fit_width(im, w) if w != im.width else im, out / f"{name}-{w}", webp_q=80, avif_q=58)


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
        # The raid stage shows each boss's real fight now (make-scenes.py
        # raids; owner, 4 Dec), not this splash.

    creatures = OUT / "creatures"
    creatures.mkdir(parents=True, exist_ok=True)
    for d in sorted((PUBLIC / "assets/fighters").iterdir()):
        shutil.copyfile(d / "portrait.svg", creatures / f"{d.name}.svg")

    if SHOTS.is_dir() or PHONE_DUEL.exists():
        (OUT / "shots").mkdir(parents=True, exist_ok=True)
        for name in SCREENS:
            src = PHONE_DUEL if name == "2-duel" and PHONE_DUEL.exists() else SHOTS / f"{name}.png"
            im = Image.open(src).convert("RGB")
            for w in (720, 1280):
                fit_width(im, w).save(OUT / f"shots/{name}-{w}.webp", "WEBP", quality=74, method=6)
    else:
        print(f"skipped screenshots: {SHOTS} missing (run scripts/app-store first)", file=sys.stderr)

    for name in PHONE:
        im = Image.open(README / f"{name}.webp").convert("RGB")
        for w in (720, 1280):
            fit_width(im, w).save(OUT / f"shots/phone-{name}-{w}.webp", "WEBP", quality=74, method=6)

    icon = Image.open(PUBLIC / "icons/arena-512.png").convert("RGBA")
    icon.resize((32, 32), Image.LANCZOS).save(OUT.parent / "favicon-32.png")
    icon.resize((192, 192), Image.LANCZOS).save(OUT.parent / "icon-192.png")
    icon.save(OUT.parent / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    shutil.copyfile(PUBLIC / "icons/apple-touch-icon.png", OUT.parent / "apple-touch-icon.png")


if __name__ == "__main__":
    # `make-images.py gallery` remakes only the hero's gallery.
    gallery() if sys.argv[1:] == ["gallery"] else main()
