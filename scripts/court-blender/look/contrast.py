"""How well what matters stands out from a court's floor, for two builds.

  python contrast.py <folder> <today's folder> <new folder> <court id>

A Spire zone's or a raid's floor goes by its texture's key (arena-floor-spire).

<folder> holds the champions' pictures (champions.spec.ts), the other two the
court's textures (textures.spec.ts, High). Printed for each floor, over the
part people fight on:

  busy       how much the ground's lightness (L*, 0 to 100) varies within a
             fighter's size: what a shot or a ring has to be found in
  the rest   the color difference (CIE76) between the ground and a warning,
             a team's ring or a champion's body: over 20 is plain to see
"""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

# Where fights are (px of the game): the floor less its margin.
FIELD = 120, 1480, 100, 800
FIGHTER = 24  # px: half a fighter's width
# battle/team-colors.ts, battle/scene-draw.ts and the bosses' danger red.
MARKS = {"blue ring": "#5ab0ff", "red ring": "#ff5d6c", "danger": "#ff4059", "white shot": "#ffffff"}


def lab(rgb):
    """sRGB (0 to 1) to CIE L*a*b*."""
    c = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    xyz = c @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]]) / (0.9505, 1.0, 1.089)
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def bodies(folder):
    """Each champion's average color, by id."""
    out = {}
    for path in sorted(glob.glob(os.path.join(folder, "champion-*.png"))):
        a = np.asarray(Image.open(path).convert("RGBA"), float) / 255
        out[os.path.basename(path)[9:-4]] = lab(a[..., :3][a[..., 3] > 0.9]).mean(0)
    return out


def floor(folder, court):
    key = court if court.startswith("arena-floor-") else f"arena-floor-court-{court}"
    image = Image.open(os.path.join(folder, f"{key}-high.png")).convert("RGB")
    k = image.width / 1600
    x0, x1, y0, y1 = (round(v * k) for v in FIELD)
    ground = lab(np.asarray(image, float)[y0:y1, x0:x1] / 255)
    light = ground[..., 0]
    broad = nd.gaussian_filter(light, FIGHTER * k)
    return ground.reshape(-1, 3), float((light - broad).std())


def main(cast, today, new, court):
    people = bodies(cast)
    by_light = sorted(people, key=lambda c: people[c][0])
    things = {name: lab(np.array([int(c[i : i + 2], 16) / 255 for i in (1, 3, 5)])) for name, c in MARKS.items()}
    things |= {f"darkest: {c}": people[c] for c in by_light[:2]} | {f"lightest: {c}": people[c] for c in by_light[-2:]}
    rows = {}
    for label, folder in (("today", today), ("new", new)):
        ground, busy = floor(folder, court)
        apart = lambda c: np.sqrt(((ground - c) ** 2).sum(-1))
        closest = min(people, key=lambda c: apart(people[c]).mean())
        rows[label] = {"busy": busy, **{n: float(apart(c).mean()) for n, c in things.items()}, "closest champion": float(apart(people[closest]).mean()), "": closest}
    for name in rows["today"]:
        print(f"{name or '  (which)':24}" + "".join(f"{r[name]:>12.1f}" if not isinstance(r[name], str) else f"{r[name]:>12}" for r in rows.values()))
    print(json.dumps(rows))


if __name__ == "__main__":
    main(*sys.argv[1:5])
