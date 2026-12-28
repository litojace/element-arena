#!/usr/bin/env python3
"""The website's pictures of the game itself: real moments, not paintings.

    npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/scenes.spec.ts scripts/site-clips/plaza.spec.ts scripts/site-clips/extras.spec.ts
    python3 apps/site/tools/make-scenes.py             # from the repo root
    python3 apps/site/tools/make-scenes.py raids       # one kind: plaza, extras, raids, modes

- Ways to play's modes: frames from scripts/site-clips/scenes.spec.ts (the
  real client and server simulation at four device pixels, every fighter's
  ultimate going off), picked by eye and cut 16:9 round the fight:
  img/modes/<name>-640/960/1440.
- The raid stage: each boss's own fight (RAID_SCENES), cut 3:2:
  img/raids/<boss>-fight-960/1440.
- The Plaza tab: one picture per place on the Plaza's map
  (scripts/site-clips/plaza.spec.ts): img/plaza/<id>-640/1280/1600, thumbs.
- The Shop's Pets and Dens tabs (extras.spec.ts): img/pets/, img/dens/.

WebP and AVIF of each; every size is checked against what the page draws
(tests/visual/website.spec.ts, "sharp"). Needs Pillow 11+. (The skins'
loops are make-skin-clips.py's.)
"""
from pathlib import Path
import sys

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SCENES = ROOT / "site-clips/scenes"
OUT = ROOT / "apps/site/img/modes"
# name: (source, frame, centre x, centre y, crop width), as shares of the capture.
PICKS = {
    # Picked again on 27 December for 2.0: its ultimates have a scene each.
    "duels": ("duels", 6, 0.57, 0.46, 0.44),
    "teams": ("teams", 14, 0.53, 0.38, 0.56),
    "ffa": ("ffa", 5, 0.56, 0.37, 0.52),
    "spire": ("spire", 22, 0.47, 0.61, 0.50),
}
# The Plaza's pictures (scripts/site-clips/plaza.spec.ts), scenes without
# their buttons: one per place on the Plaza's map (owner, 29 Nov), each a
# frame picked by eye and cut 3:2 round the player: name: (file, centre x,
# centre y, share of the width).
CLIPS = ROOT / "site-clips/plaza"
PLACES = {
    "fountain": ("place-fountain-01", 0.50, 0.50, 0.72),
    "runway": ("place-runway-01", 0.50, 0.42, 0.72),
    "photo": ("place-photo-01", 0.50, 0.50, 0.70),
    "cafe": ("place-cafe-01", 0.56, 0.42, 0.62),
    "pitch": ("place-pitch-02", 0.50, 0.50, 0.72),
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
    # Up to 1440 px: the mode tabs draw a picture about 640 CSS px wide on
    # a 2x desktop and 450 on a 3x phone (owner, 4 Dec: "sharper pictures";
    # the fights are captured at four device pixels).
    for w in (640, 960, 1440):
        if w > im.width:
            print(f"{name}: {im.width} px, short of {w}", file=sys.stderr)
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
    PLACES_OUT.mkdir(parents=True, exist_ok=True)
    for name, (file, cx, cy, share) in PLACES.items():
        src = CLIPS / f"{file}.png"
        if not src.exists():
            print(f"kept the {name} picture: {src} missing", file=sys.stderr)
            continue
        cut = crop32(Image.open(src).convert("RGB"), cx, cy, share)
        # Up to 1600 px (the cut is about 1840 of a 2x capture): sharp where
        # the Plaza tab draws it about 660 CSS px wide on a 2x desktop.
        for px in (640, 1280, 1600):
            small = cut.resize((px, round(px * 2 / 3)), Image.LANCZOS)
            small.save(PLACES_OUT / f"{name}-{px}.webp", "WEBP", quality=80, method=6)
            small.save(PLACES_OUT / f"{name}-{px}.avif", "AVIF", quality=58)
        # The picker's thumbnail, 3:2 too, sharp on a 3x phone.
        thumb = cut.resize((480, 320), Image.LANCZOS)
        thumb.save(PLACES_OUT / f"{name}-thumb.webp", "WEBP", quality=78, method=6)


# The Shop's Pets and Dens tabs on the website (scripts/site-clips/extras.spec.ts):
# each pet species on the Pets stage in its showcase skin, and the Lobby in
# each den, cut 3:2. name: (file, centre x, centre y, share of the width).
EXTRAS = ROOT / "site-clips/extras"
PETS = {
    # The pet alone: clear of the stage's power badge and its name, and
    # its whole height in (7 Dec: the Sproutling's halo and the comet
    # over Quillpup's crown sit higher than they did). 16 Dec: the Mythical
    # pets' own parts (#1284 to #1297) stand taller again: World Seed's
    # crown, Comet King's comet and the Leviathan's fan; the floor ring is
    # cut, as before.
    "sproutling": ("pet-pet-sproutling-worldseed", 0.50, 0.305, 1.0),
    "quillpup": ("pet-pet-quillpup-cometking", 0.50, 0.325, 1.0),
    "shellkin": ("pet-pet-shellkin-leviathan", 0.50, 0.345, 1.0),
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
            thumb = cut.resize((480, 320), Image.LANCZOS)
            thumb.save(out / f"{name}-thumb.webp", "WEBP", quality=78, method=6)


# The raid stage (owner, 4 Dec: "real, higher-resolution pictures for the
# raids"): each boss's fight from scripts/site-clips/scenes.spec.ts
# (RAID_SCENES, four device pixels), the frame where the boss shows with
# skills going off, cut 3:2 round the fight. boss: (frame, cx, cy, share).
RAIDS = {
    # The boss fighting back, cut close (owner, 4 Dec: "where the boss shows
    # clearly, using a big skill"): scene "boss-<id>" (BOSS_SKILL_SCENES), a
    # frame of its attack. Picked again on 27 December for the 2.0 bosses,
    # on the 28th Cragmuff, where his crown is clear of the names, Snoozaku,
    # a moon now, Lumiwick, a balloon with a marshmallow, and the Storm
    # Twins, umbrellas now.
    "grumblecrag": ("boss-grumblecrag", 68, 0.52, 0.54, 0.44),
    "tidewyrm": ("boss-tidewyrm", 68, 0.50, 0.56, 0.45),
    "emberwing": ("boss-emberwing", 32, 0.50, 0.49, 0.44),
    "storm-twins": ("boss-storm-twins", 18, 0.50, 0.55, 0.42),
    "somnara": ("boss-somnara", 46, 0.50, 0.53, 0.43),
    "prismatail": ("boss-prismatail", 48, 0.535, 0.48, 0.42),
    # Inkpurr turns its back in its own attack, so its picture is the four
    # climbers' ultimates going off (RAID_SCENES).
    "gloomshade": ("raid-gloomshade", 20, 0.50, 0.51, 0.46),
}


def raids():
    out = ROOT / "apps/site/img/raids"
    out.mkdir(parents=True, exist_ok=True)
    for boss, (scene, frame, cx, cy, share) in RAIDS.items():
        src = SCENES / scene / f"{frame:03d}.png"
        if not src.exists():
            print(f"kept the {boss} fight: {src} missing", file=sys.stderr)
            continue
        cut = crop32(Image.open(src).convert("RGB"), cx, cy, share)
        for px in (960, 1440):
            small = cut.resize((px, round(px * 2 / 3)), Image.LANCZOS)
            small.save(out / f"{boss}-fight-{px}.webp", "WEBP", quality=80, method=6)
            small.save(out / f"{boss}-fight-{px}.avif", "AVIF", quality=58)


def modes():
    if not SCENES.is_dir():
        print(f"kept the fights' pictures: {SCENES} missing", file=sys.stderr)
        return
    for name, (scene, frame, cx, cy, share) in PICKS.items():
        src = SCENES / scene / f"{frame:03d}.png"
        save(crop(Image.open(src).convert("RGB"), cx, cy, share), name)


KINDS = {"plaza": plaza, "extras": extras, "raids": raids, "modes": modes}


def main():
    for kind in sys.argv[1:] or KINDS:
        KINDS[kind]()


if __name__ == "__main__":
    main()
