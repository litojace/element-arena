"""The deck: waxed boards that run away from us, and four straw mats bound in
dark cloth where duelists stand."""
import trailkit  # noqa: F401
import kit
from kinds import LITTLE, PAVING, THING
from kit import Shape, hue, timber

import promenade_plan as plan

from .views import DECK_END, LOW

NEAR, OUT, BOARD = 3.6, 8.4, 74 / plan.UNIT
WIDE, M0, M1, BOUND = 392, 566, 1000, 17   # ground units (paint/dojo-deck.ts)
MATS, WEST = 4, -508                       # from the screen's side on past whoever stands at the right, whatever the panel's shape
WOODS = (("#c89a62", "#8a5c36"), ("#bd8c55", "#7f5230"), ("#d3a870", "#986a40"), ("#b5834e", "#744a2b"))


def boards():
    s = Shape("deck", 12)
    r, n = s.rnd, int(OUT / BOARD)
    for i in range(-n, n):
        y = NEAR - r.uniform(0, 3)
        while y < DECK_END:
            b = min(DECK_END, y + r.uniform(3.4, 5.8))
            a, c = WOODS[r.randrange(4)]
            s.use(timber(a, c, rough=0.34, bump=0.16, worn=0.15, mottle=0.14, vary=0.02))
            s.box(((i + 0.5) * BOARD, (y + b) / 2, -0.03), (BOARD - 0.008, b - y - 0.010, 0.06), 0.006)
            y = b
    s.use(hue("#3c2617", worn=0, vary=0)).box((0, (NEAR - 3 + DECK_END) / 2, -0.08), (2 * OUT, DECK_END - NEAR + 3, 0.05))
    s.use(timber("#9a6a40", "#6b4428", rough=0.5)).box((0, DECK_END - 0.05, (LOW - 0.04) / 2), (2 * OUT, 0.06, -LOW - 0.02), 0.006)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def mats(high=0.045, rush=0.030):
    (x0, y0, _), (x1, y1, _) = plan.at(WEST, M0), plan.at(WEST + MATS * WIDE, M1)
    wide, bound = WIDE / plan.UNIT, BOUND / plan.UNIT
    straw = [hue(c, second=d, mottle=0.14, grain=34, bump=0.35, worn=0, vary=0) for c, d in (("#d5d08c", "#e8dca0"), ("#cdc983", "#e2d898"), ("#dbd394", "#ece2ac"), ("#d1cc88", "#e5db9c"))]
    s, t = Shape("mats"), Shape("mat-cloth")
    for i in range(MATS):
        a = x0 + i * wide
        s.use(hue("#c9b878", worn=0, vary=0)).box((a + wide / 2, (y0 + y1) / 2, high / 2 - 0.004), (wide - 0.006, y1 - y0, high - 0.004), 0.008)
        s.use(straw[i])
        n = int((y1 - y0) / rush)
        for j in range(n):                   # rush after rush, across
            y = y0 + (j + 0.5) * rush
            s.sheet([[(a + 0.01, y + d, high + z), (a + wide - 0.01, y + d, high + z)] for d, z in ((-rush / 2, 0.0), (0, 0.005), (rush / 2, 0.0))], smooth=True)
        for side in (0, 1):
            mid = a + (bound / 2 if side == 0 else wide - bound / 2)
            t.use(hue("#33604a", second="#234636", mottle=0.18, grain=60, bump=0.2, worn=0, vary=0)).box((mid, (y0 + y1) / 2, high + 0.001), (bound - 0.002, y1 - y0 + 0.004, 0.016), 0.004)
            t.use(hue("#e0b352", second="#f3d78c", worn=0, vary=0))
            y, q = y0 + 0.14, bound * 0.30
            while y < y1:
                t.add([(mid - q, y, high + 0.0095), (mid, y - 2.1 * q, high + 0.0095), (mid + q, y, high + 0.0095), (mid, y + 2.1 * q, high + 0.0095)], [(0, 1, 2, 3)])
                y += 0.40
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    kit.stand(t.mesh(), (0, 0, 0), index=LITTLE)
