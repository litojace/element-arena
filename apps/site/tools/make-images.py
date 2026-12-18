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
import json
import os
import shutil
import sys

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[3]
ART = ROOT / "apps/client/src/art"
PUBLIC = ROOT / "apps/client/public"
OUT = ROOT / "apps/site/img"
SHOTS = ROOT / "app-store-screenshots/raw/iphone-medium"

# The hero's paintings cover a whole window (owner, 18 Dec: "blown up it is
# really blurry"), so each is made in widths up to 3840, enough for a 1920 px
# window on a 2x screen. The game's copies are 1536 px: PAINTING_MASTERS
# names a folder of larger masters, each game painting upscaled 4x
# (startup-art-<name>.png, tools/upscale-paintings.py; docs/website.md,
# "Images"). Without it the game's own copies are used and the widths above
# them are skipped, so the page would ask for files that are not there.
PAINTING_MASTERS = os.environ.get("PAINTING_MASTERS")
PAINTING_WIDTHS = (960, 1536, 2048, 2560, 3072, 3840)
# WebP is for browsers without AVIF (old ones, on smaller screens): it stops
# at 2560, which keeps about 8 MB of files nobody would load out of the repo.
WEBP_MAX = 2560
# The hero art at the top of the page: the duel painting (Halcyra's Skyline
# Lance), the first of the hero's slides.
HEROES = {"hero-dusk": "duel-skyline-lance"}
# The hero's gallery: the game's loading paintings, shown in turn after the
# hero (index.html, .hero-slide), in this order. Each slide's framing is in
# its markup: --fx, --fy, --z, and --face and --right, where its leftmost
# fighter's face starts and its rightmost fighter ends as shares of the
# painting's width (site.css, "Hero gallery"; owner, 29 Nov and 18 Dec).
GALLERY = [
    "duel-corsairs",
    "rest-sky-harbour",
    "ffa-ember-forge",
    "rest-hoi-an",
    "ffa-tide-pools",
    "rest-aurora",
    "ffa-shifting-ruins",
    "rest-market",
    "rest-moonlit-ruins",
    "rest-ring-toss",
    "rest-vanguard-hill",
    "rest-picnic",
]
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


def save(im: Image.Image, path: Path, webp_q=78, avif_q=55, webp=True):
    path.parent.mkdir(parents=True, exist_ok=True)
    if webp:
        im.save(path.with_suffix(".webp"), "WEBP", quality=webp_q, method=6)
    im.save(path.with_suffix(".avif"), "AVIF", quality=avif_q)


def fit_width(im: Image.Image, w: int) -> Image.Image:
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def game_painting(art: str) -> Image.Image:
    """The game's own copy of a loading painting (1536 x 1024)."""
    return Image.open(ART / f"loading-art/startup-art-{art}.webp").convert("RGB")


def painting_master(art: str) -> Image.Image:
    """The largest copy of a painting there is: its master, else the game's."""
    if PAINTING_MASTERS:
        master = Path(PAINTING_MASTERS) / f"startup-art-{art}.png"
        if not master.exists():
            sys.exit(f"make-images: no master {master} (PAINTING_MASTERS)")
        return Image.open(master).convert("RGB")
    print(f"make-images: {art} from the game's 1536 px copy (no PAINTING_MASTERS)", file=sys.stderr)
    return game_painting(art)


def save_widths(im: Image.Image, base: Path, webp_q: int, avif_q: int):
    for w in PAINTING_WIDTHS:
        if w <= im.width:
            save(
                fit_width(im, w) if w != im.width else im,
                base.parent / f"{base.name}-{w}",
                webp_q,
                avif_q,
                webp=w <= WEBP_MAX,
            )


BLEED_SIZE = (480, 480)


def bleed(im: Image.Image) -> Image.Image:
    """A painting's bleed (site.css, .hero-slide): six copies in a 2 x 3
    block, the painting in the middle of the right column, mirrored to its
    left, above and below it and in the corners, so its edges run on past
    themselves; blurred well past any detail and a little darker, at a
    fraction of its size (the page stretches it). The painting's own copy
    lies under its edges' fade, so the sharp painting melts into a soft one
    of the same colours."""
    w, h = im.size
    flipped = ImageOps.flip(im)
    block = Image.new("RGB", (w * 2, h * 3))
    for y, row in ((0, flipped), (h, im), (h * 2, flipped)):
        block.paste(ImageOps.mirror(row), (0, y))
        block.paste(row, (w, y))
    soft = block.filter(ImageFilter.GaussianBlur(w / 28))
    return ImageEnhance.Brightness(soft.resize(BLEED_SIZE, Image.LANCZOS)).enhance(0.82)


def gallery():
    """Every slide of the hero: the hero art, then the gallery."""
    for name, art in HEROES.items():
        save_widths(painting_master(art), OUT / name, webp_q=82, avif_q=60)
    out = OUT / "gallery"
    out.mkdir(parents=True, exist_ok=True)
    for name in GALLERY:
        save_widths(painting_master(name), out / name, webp_q=80, avif_q=58)
    # Every slide's bleed, one row each in the slides' order, in one small
    # file the page loads with the first: index.html gives each slide its
    # row (--bleed), and bleed.json the order, which a test checks.
    slides = [*HEROES, *GALLERY]
    sheet = Image.new("RGB", (BLEED_SIZE[0], BLEED_SIZE[1] * len(slides)))
    for row, name in enumerate(slides):
        sheet.paste(bleed(game_painting(HEROES.get(name, name))), (0, row * BLEED_SIZE[1]))
    sheet.save(out / "bleed.webp", "WEBP", quality=72, method=6)
    (out / "bleed.json").write_text(json.dumps(slides, indent=2) + "\n")


def main():
    gallery()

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
    # `make-images.py gallery` remakes only the hero's paintings.
    gallery() if sys.argv[1:] == ["gallery"] else main()
