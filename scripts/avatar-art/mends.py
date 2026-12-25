#!/usr/bin/env python3
"""
Mend library avatars in place: one thing a redrawn champion no longer wears
painted over in the avatar's own style, the rest of the painting untouched.

Usage: python3 scripts/avatar-art/mends.py <old pictures> <out> [<avatar number> ...]
Then:  python3 scripts/import-avatars.py <out> --check

<old pictures> holds the avatars as they were before any mend
(ea-avatar-NNN.webp, from git), since a mend is never made twice over.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import mend_astrabun
import mend_coilemur
import mend_cragmuff
import mend_duskveil
import mend_halcyra
import mend_lumoth
import mend_pyranda
import mend_tidefin
import mend_voltkit
import mend_wombolder

MENDS = {
    1: mend_voltkit.soft,
    3: mend_tidefin.soft,
    5: mend_lumoth.soft,
    8: mend_duskveil.soft,
    9: mend_coilemur.soft,
    10: mend_pyranda.soft,
    12: mend_halcyra.soft,
    14: mend_astrabun.soft,
    15: mend_wombolder.soft,
    19: mend_cragmuff.soft,
    27: mend_voltkit.anime,
    29: mend_tidefin.anime,
    31: mend_lumoth.anime,
    34: mend_duskveil.anime,
    35: mend_coilemur.anime,
    36: mend_pyranda.anime,
    38: mend_halcyra.anime,
    40: mend_astrabun.anime,
    41: mend_wombolder.anime,
    45: mend_cragmuff.anime,
    53: mend_voltkit.gloss,
    55: mend_tidefin.gloss,
    62: mend_pyranda.gloss,
    64: mend_halcyra.gloss,
    66: mend_astrabun.gloss,
}


def main() -> None:
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    old, out = Path(sys.argv[1]), Path(sys.argv[2])
    numbers = [int(n) for n in sys.argv[3:]] or list(MENDS)
    unknown = [n for n in numbers if n not in MENDS]
    if unknown:
        raise SystemExit(f"no mend in MENDS for {unknown}")
    out.mkdir(parents=True, exist_ok=True)

    def painting(n: int) -> np.ndarray:
        return np.asarray(Image.open(old / f"ea-avatar-{n:03d}.webp").convert("RGBA")).astype(np.float32) / 255

    for n in numbers:
        before = painting(n)
        after = MENDS[n](before[..., :3], lambda other: painting(other)[..., :3])
        file = out / f"ea-avatar-{n:03d}.png"
        Image.fromarray((np.dstack([after, before[..., 3]]).clip(0, 1) * 255).round().astype(np.uint8), "RGBA").save(file)
        print(file)


if __name__ == "__main__":
    main()
