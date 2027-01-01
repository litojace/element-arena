"""What stands along the shed's walls, each where the painter has it."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks import props
from kinds import THING
from kit import Shape, hue

from .views import PANEL


def cabinets(seed):
    """Four steel cupboards of switches, a unit tall."""
    s = Shape("cabinets", seed)
    for i, col in enumerate(("#7f8ea6", "#7898a4", "#a39878", "#6f7ea2")):
        x = (i - 1.5) * 0.415
        s.use(hue(col, second="#a9b6c6", rough=0.42, metal=0.2, mottle=0.14, worn=0.5, vary=0)).box((x, 0, 0.52), (0.40, 0.34, 0.96), 0.018)
        s.box((x, -0.176, 0.52), (0.335, 0.016, 0.87), 0.012)
        s.use(P.iron()).box((x, 0, 0.03), (0.38, 0.32, 0.06), 0.008)
        s.box((x + 0.12, -0.192, 0.52), (0.022, 0.026, 0.13), 0.008)
        for j in range(5):
            s.box((x - 0.02, -0.186, 0.15 + j * 0.034), (0.20, 0.008, 0.012), 0.003)
        s.use(P.plain("#f4efe0")).box((x + 0.045, -0.186, 0.80), (0.15, 0.008, 0.055), 0.004)
        for j, lamp in enumerate(("#7dffb0", "#ffd36a")):
            s.use(P.lit(lamp, 1.0)).ball((x - 0.115 + j * 0.05, -0.188, 0.80), 0.016, (1, 0.6, 1), 2)
        s.use(P.iron()).tube([(x, 0.02, 0.99), (x, 0.02, 1.16)], 0.018, 8)
    return s.mesh()


def bottles(seed):
    """A rack of gas bottles, chained."""
    s = Shape("gas-bottles", seed)
    for i, col in enumerate(("#6fae9c", "#c9d0de", "#c9564a", "#7f9ac0")):
        x = (i - 1.5) * 0.185
        s.use(hue(col, second="#ffffff", rough=0.32, mottle=0.08, worn=0.4, vary=0)).lathe([(0.075, 0.0), (0.080, 0.02), (0.080, 0.58), (0.062, 0.66), (0.030, 0.70), (0.028, 0.74)], 22, (x, 0, 0.05))
        s.use(P.copper()).lathe([(0.034, 0.74), (0.038, 0.76), (0.030, 0.82)], 14, (x, 0, 0.05)).box((x, -0.02, 0.85), (0.085, 0.022, 0.022), 0.006)
    s.use(P.iron()).box((0, 0, 0.025), (0.82, 0.24, 0.05), 0.010)
    for z in (0.28, 0.55):
        s.tube([(-0.40, -0.10, z), (0.40, -0.10, z)], 0.011, 7)
    for x in (-0.40, 0.40):
        s.tube([(x, -0.10, 0.02), (x, -0.10, 0.64)], 0.016, 8)
    return s.mesh()


def crate(seed):
    """A tall wooden one, its boards nailed, a brace across it."""
    s = Shape("tall-crate", seed)
    for i in range(4):
        s.use(P.wood()).box(((i - 1.5) * 0.125, 0, 0.39), (0.120, 0.42, 0.74), 0.010)
    for z in (0.06, 0.40, 0.72):
        s.box((0, -0.225, z), (0.52, 0.030, 0.085), 0.008)
    s.box((0, -0.222, 0.23), (0.52, 0.022, 0.07), 0.008, (0, -0.55, 0))
    return s.mesh()


def transformer(seed):
    """A tall green tank of current: fins, an oil drum along its top, three
    bushings with their copper leads, a bolt on its sign."""
    s = Shape("tall-transformer", seed)
    green = lambda: hue("#5f8f86", second="#83b0a2", rough=0.42, metal=0.15, mottle=0.2, worn=0.45, vary=0)
    s.use(green()).box((0, 0, 0.56), (1.0, 0.44, 1.0), 0.022)
    s.box((0, -0.24, 0.35), (0.92, 0.05, 0.46), 0.010)
    for i in range(15):
        s.box(((i - 7) * 0.062, -0.285, 0.35), (0.024, 0.075, 0.44), 0.006)
    s.use(P.iron()).box((0, -0.02, 0.04), (1.06, 0.56, 0.08), 0.012)
    s.use(P.steel(1)).box((0, 0, 1.065), (1.06, 0.50, 0.045), 0.010)
    s.use(green()).move((0, 0.08, 1.17), (0, 1.5708, 0)).lathe([(0.001, -0.36), (0.07, -0.355), (0.085, -0.33), (0.085, 0.33), (0.07, 0.355), (0.001, 0.36)], 22).move()
    for u in (-1, 1):
        s.use(P.iron()).box((u * 0.30, 0.08, 1.10), (0.04, 0.10, 0.08), 0.006)
    for i in range(3):
        x = (i - 1) * 0.23
        s.use(hue("#c8703f", second="#e39a62", rough=0.25, mottle=0.1, worn=0.2, vary=0))
        s.lathe([(0.03, 1.08)] + [p for j in range(4) for p in ((0.062, 1.105 + j * 0.056), (0.062, 1.125 + j * 0.056), (0.032, 1.145 + j * 0.056))] + [(0.001, 1.32)], 18, (x, -0.14, 0))
        s.use(P.copper()).tube([(x, -0.14, 1.30), (x + 0.03, -0.12, 1.40), (x + 0.12, -0.02, 1.50), (x + 0.24, 0.10, 1.56)], 0.016, 9)
    s.tube([(-0.05, 0.10, 1.56), (0.50, 0.10, 1.56)], 0.022, 10)                # the bar that joins them
    s.use(P.plain("#f4efe0")).box((-0.25, -0.232, 0.80), (0.17, 0.012, 0.11), 0.005)
    s.use(P.plain("#8d8aa6"))
    for j in range(3):
        s.box((-0.25, -0.240, 0.828 - j * 0.028), (0.12, 0.004, 0.008), 0.001)
    s.use(P.plain("#f4c443")).slab([(0.18, 0.72), (0.36, 0.72), (0.27, 0.88)], -0.236, -0.215)
    s.use(P.plain("#2c2a3e")).slab([(0.282, 0.855), (0.244, 0.790), (0.268, 0.790), (0.258, 0.740), (0.298, 0.805), (0.274, 0.805)], -0.242, -0.23)
    return s.mesh()


BLUE, GOLD = (lambda: P.plain("#4f86ff")), (lambda: P.plain("#ffc53d"))
# what, its middle, its foot's row, how wide it shows, how wide it is made
ALONG = ((cabinets, 230, 600, 322, 1.65), (transformer, 580, 622, 232, 1.06), (props.cap_bank, 838, 606, 172, 0.60), (cabinets, 3278, 600, 322, 1.65),
         (transformer, 2942, 622, 232, 1.06), (bottles, 2718, 610, 126, 0.82), (crate, 3404, 690, 108, 0.52))
SPOOLS = ((BLUE, 300, 736, 132), (GOLD, 3230, 736, 132))


def put(mesh, unit, row, wide, made):
    away = PANEL.away_at(row)
    k = wide * away / PANEL.focal / made
    kit.stand(mesh, (*PANEL.spot(unit, away), 0), k, index=THING)


def stand():
    for i, (make, *where) in enumerate(ALONG):
        put(make(i), *where)
    for i, (cable, *where) in enumerate(SPOOLS):
        put(props.spool(cable, 40 + i, closed=True), *where, 0.48)
