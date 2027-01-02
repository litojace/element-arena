"""The Conductor Ring's floors: long steel plates, riveted at their corners."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from kinds import PAVING
from kit import Shape, hue
from paved import lengths

COURSE, LONG = 0.95, 1.7
# A seam: its width between plates end to end, and, seen so low, between courses; its floor lies just under them: a line, never a black slot.
GAP, LONG_GAP, SUNK = 0.008, 0.024, 0.006
SEAM = "#5d6684"
WET, DRY = 0.36, 0.72       # how rough
# Wet with rain, so lighter than a wall's: each plate's two tones.
PLATES = (("#a2acc4", "#b8c2d6"), ("#949eb8", "#abb5cb"), ("#b2bbd0", "#c8d0e0"))


def plate(tone, second, rough):
    return hue(tone, second=second, rough=rough, metal=0.15, mottle=0.10, grain=30, bump=0.15, worn=0.35, vary=0.02)


def lay(area, seed=91, keep=None, end=None, rough=WET):
    """`area`: x0, x1, y0, y1; `keep(x, y)` leaves out what nobody sees;
    `end(y)`: where it stops on the right, if its end is cut askew."""
    x0, x1, y0, y1 = area
    s = Shape("steel-deck", seed)
    count = max(1, round((y1 - y0) / COURSE))
    deep = (y1 - y0) / count
    for j in range(count):
        y = y0 + (j + 0.5) * deep
        stop = end(y - deep / 2) if end else x1
        s.use(P.plain(SEAM)).box(((x0 + stop) / 2, y, -SUNK - 0.03), (stop - x0, deep, 0.06), 0)      # what the joints show
        for a, b in lengths(s.rnd, x0, x1, LONG, (0.8, 1.25)):
            a, b = max(a, x0), min(b, stop)                   # sawn off at the deck's edge
            if b - a < 0.2:
                continue
            if keep and not (keep(a, y) or keep(b, y)):
                continue
            s.use(plate(*s.rnd.choice(PLATES), rough)).box(((a + b) / 2, y, -0.02 + s.rnd.uniform(-0.001, 0.001)), (b - a - GAP, deep - LONG_GAP, 0.04), 0.004)
            s.use(P.steel(1))
            for x in (a + 0.07, b - 0.07):
                for v in (y - deep / 2 + 0.07, y + deep / 2 - 0.07):
                    s.ball((x, v, 0.001), 0.016, (1, 1, 0.4), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
