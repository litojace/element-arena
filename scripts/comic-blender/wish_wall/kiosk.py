"""The festival's kiosk by the Wall at dawn: the year's lanterns taken down and
stood in rows, so not one wish is creased (festival-kiosk). Its parts lie where
the painter has them (scenery/paint/festival-kiosk.ts), in its box's units."""
import trailkit  # noqa: F401
import kit
from hearth_town import festival, stuff
from houses import Make, Size
from kinds import THING
from kit import Shape, hue
from peaks_hours import DAWN
from roofing import tiled_roof

from .views import PANEL

BOX, MIDDLE, FOOT = (2060, 90), 450, 716
AWAY = PANEL.away_at(BOX[1] + FOOT)
K = AWAY / PANEL.focal
HALF, COUNTER, EAVE, RIDGE = 310 * K, (FOOT - 492) * K, (FOOT - 178) * K, 122 * K
DEEP = 0.46
SHELVES = ((298, 0.30), (404, 0.24), (492, 0.05))   # each one's top, how far back its lanterns stand
# On each: across, how tall, which paper.
LANTERNS = (((223, 62, 1), (286, 62, 2), (350, 72, 2), (414, 62, 1), (486, 64, 4), (552, 64, 5), (611, 60, 1), (676, 60, 0)),
            ((224, 70, 0), (303, 64, 2), (378, 60, 3), (449, 58, 4), (523, 70, 6), (596, 70, 1), (674, 58, 4)),
            ((222, 90, 1), (314, 86, 4), (407, 90, 0), (495, 90, 7), (586, 76, 3), (676, 88, 1)))


def across(px):
    return (px - MIDDLE) * K


def frame(s):
    pale, brown = stuff.wood("#c08a50"), stuff.wood("#94623c")
    n = 12
    for i in range(n):  # the counter's front, board by board
        a, b = (-HALF + 2 * HALF * (i + q) / n for q in (0, 1))
        s.use(stuff.wood(("#a06c42", "#94623c", "#ab7648")[i % 3])).box(((a + b) / 2, 0.02 + 0.003 * (i % 2), COUNTER / 2), (b - a - 0.006, 0.03, COUNTER), 0.005)
    for side in (-1, 1):
        s.use(brown).box((side * (HALF - 0.012), DEEP / 2, COUNTER / 2), (0.026, DEEP, COUNTER), 0.005)
        for y in (0.03, DEEP - 0.03):
            s.use(pale).box((side * (HALF - 0.026), y, (EAVE + 0.04) / 2), (0.062, 0.062, EAVE + 0.04), 0.009)
    m = 11
    for i in range(m):  # its back
        a, b = (-HALF + 2 * HALF * (i + q) / m for q in (0, 1))
        s.use(brown).box(((a + b) / 2, DEEP - 0.01, (COUNTER + EAVE) / 2), (b - a - 0.004, 0.022, EAVE - COUNTER + 0.06), 0.003)
    s.use(pale).box((0, DEEP / 2 - 0.05, COUNTER + 0.002), (2 * HALF + 0.06, DEEP + 0.10, 0.048), 0.010)
    for px, _ in SHELVES[:2]:
        s.box((0, DEEP - 0.10, (FOOT - px) * K - 0.013), (2 * HALF - 0.08, 0.19, 0.026), 0.006)
    s.box((0, 0.03, EAVE - 0.01), (2 * HALF + 0.02, 0.05, 0.050), 0.008)


def roof(at):
    body = stuff.wood("#94623c")
    tile, older = (hue(a, second=b, mottle=0.16, worn=0.3, vary=0) for a, b in (("#84566e", "#6a4260"), ("#6a4260", "#84566e")))
    s = Shape("kiosk-roof", 5)
    tiled_roof(s, Size(2 * HALF + 0.05, DEEP + 0.10, EAVE, RIDGE, eaves=0.12), Make(wall=body, trim=stuff.wood("#c08a50"), roof=tile, ridge=older, door=body, glass=body, tile=(0.110, 0.098)), older, gone=0)
    kit.stand(s.mesh(), (at[0], at[1] + DEEP / 2, 0), index=THING)


def build(camera, look_only=False):
    at = (*camera.spot(BOX[0] + MIDDLE, AWAY), 0)
    s = Shape("kiosk", 9)
    frame(s)
    kit.stand(s.mesh(), at, index=THING)
    roof(at)
    papers = [festival.paper(i, shades=("#f6e6bf", "#f0bd7c", "#eaa392"), stood=True)[0] for i in range(9)]
    for (px, back), row in zip(SHELVES, LANTERNS):
        z = (FOOT - px) * K + (0.026 if px == 492 else 0)
        for x, tall, which in row:
            q = tall * K / 0.74
            kit.stand(papers[which], (at[0] + across(x), at[1] + back + 0.06, z + 0.89 * q), q, 0.7 * which, THING)
    DAWN.light()
    return camera
