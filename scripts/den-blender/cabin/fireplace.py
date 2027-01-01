"""The fieldstone fireplace: a chimney up through the boards, a timber mantel
on two corbels, an arched firebox, a raised hearth. Its fire is the Lobby's
own: pictures that flicker, over a firebox that is dark here."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import FIRE, PAVING, THING
from kit import hue
from pictures import places
from room import on_wall

from . import palette as P

FIRE_AT = places("cabin")["fire"]
MIDDLE = FIRE_AT["x"]
OUT, CHIMNEY_OUT = 62.0, 34.0              # how far it stands out from the wall
BODY, CHIMNEY = 172.0, 130.0               # half its width under the mantel, and over it
MANTEL = 192.0                             # the row of the mantel's top
THICK = 24.0
BOX, SPRING = 88.0, 330.0                  # the firebox: half its width, the row its arch starts at
HEARTH = 445.0                             # the row of the hearth's top, at the firebox


def _stones(s, x0, x1, row0, row1, front, course, opening=None):
    """Rough courses, no two stones alike. `opening(row0, row1)`: how far to
    each side of the middle nothing may lie between those rows."""
    row, k = row0, 0
    while row < row1 - 3:
        tall = min(course * s.rnd.uniform(0.86, 1.14), row1 - row)
        if row1 - row - tall < course * 0.4:
            tall = row1 - row
        clear = opening(row, row + tall) if opening else 0
        for start, end in ((x0, -clear), (clear, x1)) if clear else ((x0, x1),):
            _course(s, start, end, row, tall, front, course, k)
        row += tall
        k += 1


def _course(s, start, end, row, tall, front, course, k):
    x = start - (s.rnd.uniform(0, 14) if k % 2 else 0)
    while x < end - 5:
        wide = s.rnd.uniform(1.1, 2.2) * course
        a, b = max(x, start), min(x + wide, end)
        if end - b < course * 0.5:
            b = end
        s.use(P.stone(s.rnd.randrange(5)))
        s.box(((a + b) / 2, -front + 4 + s.rnd.uniform(-1.5, 1.5), -(row + tall / 2)), (b - a - 3.2, 14, tall - 3.2), 4.6, (0, s.rnd.uniform(-0.012, 0.012), 0))
        x = b


def _sides(s, half, row0, row1, front, course):
    """The stones of its right side, which we see from the middle of the room."""
    row = row0
    while row < row1 - 3:
        tall = min(course, row1 - row)
        s.use(P.stone(s.rnd.randrange(5))).box((half - 4, -front / 2 + 2, -(row + tall / 2)), (12, front - 6, tall - 3.2), 3.6)
        row += tall


def chimney():
    s = on_wall("chimney", MIDDLE, 0, 3)
    s.use(P.mortar()).box((0, -CHIMNEY_OUT / 2 + 2, -(MANTEL + 20) / 2), (2 * CHIMNEY - 5, CHIMNEY_OUT - 5, MANTEL - 20), 1)
    _stones(s, -CHIMNEY, CHIMNEY, 34, MANTEL, CHIMNEY_OUT, 25)
    _sides(s, CHIMNEY, 34, MANTEL, CHIMNEY_OUT, 25)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def _arch(row0, row1):
    """The firebox and its ring of stones, at its widest between two rows."""
    ring = BOX + 24
    if row1 > SPRING:
        return ring
    return math.sqrt(max(ring ** 2 - (SPRING - row1) ** 2, 0))


def body():
    s = on_wall("fireplace", MIDDLE, 0, 5)
    top, foot = MANTEL + THICK, 462.0
    arch = [(BOX * math.cos(a), -SPRING + BOX * math.sin(a)) for a in np.linspace(math.pi, 0, 25)]
    s.use(P.mortar())
    for side in (-1, 1):  # the wall of mortar the stones sit in, open at the firebox
        half = arch[:13] if side < 0 else arch[12:]
        ring = [(side * BODY + (2.5 if side < 0 else -2.5), -foot), (side * BOX, -foot), *half[:: 1 if side < 0 else -1], (0, -top), (side * BODY + (2.5 if side < 0 else -2.5), -top)]
        s.slab(ring if side < 0 else ring[::-1], -OUT + 5, 0)
    _stones(s, -BODY, BODY, top, foot, OUT, 21, _arch)
    _sides(s, BODY, top, foot, OUT, 21)
    for k in range(11):  # the voussoirs, the keystone proud of them
        a0, a1 = math.pi * k / 11, math.pi * (k + 1) / 11
        key = k == 5
        r0, r1 = BOX - 1, BOX + (33 if key else 25)
        gap = 0.012
        ring = [(r * math.cos(a), -SPRING + r * math.sin(a)) for r, a in ((r0, a0 + gap), (r1, a0 + gap), (r1, (a0 + a1) / 2), (r1, a1 - gap), (r0, a1 - gap), (r0, (a0 + a1) / 2))]
        s.use(P.stone(3 if key else (0, 1, 3, 1)[k % 4])).slab(ring, -OUT - (9 if key else 5), -OUT + 14)
    for side in (-1, 1):
        for k in range(4):  # the ring's legs
            tall = (HEARTH - SPRING) / 4
            s.use(P.stone((1, 0, 3, 0)[k])).box((side * (BOX + 12), -OUT + 3, -(SPRING + tall * (k + 0.5))), (25, 18, tall - 2.6), 3.6)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def firebox():
    """Sooty brick behind the flames."""
    s = on_wall("firebox", MIDDLE, 0, 6)
    s.use(P.soot())
    ring = [(BOX + 2, -HEARTH - 6), *(((BOX + 2) * math.cos(a), -SPRING + (BOX + 2) * math.sin(a)) for a in np.linspace(0, math.pi, 25)), (-BOX - 2, -HEARTH - 6)]
    s.sheet([[(x, y, z) for x, z in ring] for y in (-OUT + 12, -4)], both=True)
    s.slab(ring, -5, -3)
    for j in range(9):
        for i in range(-4, 5):
            x, row = i * 22 + (11 if j % 2 else 0), HEARTH - 9 - j * 15
            if math.hypot(x, max(SPRING - row + 7, 0)) < BOX - 12 and abs(x) < BOX - 11:
                s.use(hue(("#4b3835", "#54403b", "#433230")[(i + 2 * j) % 3], mottle=0.2, grain=20, bump=0.4, worn=0, vary=0, rough=1.0)).box((x, -7, -row), (20, 5, 13), 1.5)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def mantel():
    s = on_wall("mantel", MIDDLE, MANTEL, 7)
    half = BODY + 22
    s.use(P.dark()).box((0, -(OUT + 14) / 2, -THICK / 2), (2 * half, OUT + 14, THICK), 4.5)
    for side in (-1, 1):
        x = side * (BODY - 16)
        curve = [(0, 0), (0, -44), (-8, -42), (-16, -34), (-20, -22), (-22, -10), (-22, 0)]
        v = [(x + dx, -OUT + 2 + y, z - THICK) for dx in (-9, 9) for y, z in curve]
        n = len(curve)
        s.add(v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1)), *((i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)), *((n + i, n + (i + 1) % n, (i + 1) % n, i) for i in range(n))])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def hearth():
    """A slab of flagstones, one step up."""
    s = on_wall("hearth", MIDDLE, 462, 8)
    s.use(P.mortar()).box((0, -46, 7), (2 * BODY + 40, 92, 14), 1)
    x = -BODY - 24
    while x < BODY + 20:
        wide = min(s.rnd.uniform(52, 78), BODY + 24 - x)
        if BODY + 24 - x - wide < 30:
            wide = BODY + 24 - x
        s.use(P.stone(s.rnd.randrange(5))).box((x + wide / 2, -47, 10), (wide - 3, 100, 13), 3.5)
        x += wide
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def irons():
    """A stand of tools at the hearth's left end."""
    s = on_wall("fire-irons", MIDDLE - BODY + 2, 446, 9, out=78)
    s.use(P.iron()).lathe([(13, 0), (13, 2.5), (4, 5), (2, 6)], 24)
    s.tube([(0, 0, 4), (0, 0, 92)], 1.6, 10).ball((0, 0, 95), 4, n=3)
    s.tube([(-13, -2, 80), (13, -2, 80)], 1.3, 8)
    for x, kind in ((-11, "brush"), (0, "poker"), (11, "shovel")):
        s.use(P.iron()).tube([(x, -5, 84), (x, -5, 20)], 1.3, 8)
        s.use(P.brass()).ball((x, -5, 86), 2.8, (1, 1, 1.4), 3)
        if kind == "brush":
            s.use(P.wicker(1)).lathe([(1.5, 30), (4.5, 24), (6, 9), (5, 8)], 16, at=(x, -5, 0))
        elif kind == "shovel":
            s.use(P.iron()).slab([(x - 5, 8), (x + 5, 8), (x + 5.5, 22), (x + 1.5, 28), (x - 1.5, 28), (x - 5.5, 22)], -7, -4.5)
        else:
            s.use(P.iron()).tube([(x, -5, 21), (x + 1, -5, 13), (x + 6, -5, 12)], 1.5, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _split(s, a, b, r, lit):
    """One log for the fire, its cut end to the side."""
    s.use(hue("#6b452f", second="#4d2f20", mottle=0.25, grain=12, bump=0.6, worn=0.1, vary=0)).tube([a, b], r, 14)
    way = np.array(b) - np.array(a)
    way = way / np.linalg.norm(way)
    s.use(P.cut_end()).tube([tuple(np.array(b)), tuple(np.array(b) + way * 0.8)], r * 0.86, 14)
    if lit:
        s.use(hue("#ff9a3c", glow=1.6, worn=0, vary=0, bump=0, mottle=0.05))
        for t in (0.25, 0.45, 0.62):
            p = np.array(a) + (np.array(b) - np.array(a)) * t
            s.ball((p[0], p[1] - r * 0.80, p[2] + r * 0.35), r * 0.42, (2.2, 0.5, 0.45), 3, 0.2)


def logs():
    """The logs on their irons and the embers under them, in front of the
    flames: a picture of their own."""
    s = on_wall("fire-logs", MIDDLE, HEARTH + 2, 10, out=30)
    for k in range(46):
        x = s.rnd.uniform(-62, 62)
        hot = s.rnd.random()
        s.use(hue("#ffb347" if hot > 0.6 else "#ff7a2c" if hot > 0.25 else "#4a302c", glow=1.4 if hot > 0.25 else 0, worn=0, vary=0, bump=0, mottle=0.05))
        s.ball((x, s.rnd.uniform(-14, 10), 3 + 3 * (1 - abs(x) / 62)), s.rnd.uniform(3.2, 6.5), (1.2, 1, 0.8), 2, 0.25)
    _split(s, (-60, 4, 17), (62, 0, 14), 10.5, True)
    _split(s, (52, -8, 22), (-66, -14, 17), 10.0, True)
    _split(s, (-38, -2, 33), (46, -8, 30), 7.5, False)
    s.use(P.iron())
    for x in (-50, 50):
        s.tube([(x, -30, 0), (x, -29, 24), (x, -30, 32)], [3.0, 2.4, 2.4], 10).ball((x, -30, 36), 5, n=3)
        s.tube([(x, -30, 9), (x, 12, 9)], 2.2, 8)
        s.tube([(x - 9, -31, 0), (x - 5, -31, 7), (x, -30, 10), (x + 5, -31, 7), (x + 9, -31, 0)], 2.2, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


FLAMES = (  # colour, light, and its tongues: across, how tall, how wide, how it leans
    ("#d9382f", 0.9, ((-50, 92, 17, -9), (-24, 134, 23, 12), (16, 158, 26, -14), (50, 104, 18, 10))),
    ("#f58a2e", 1.15, ((-36, 86, 15, 9), (-2, 124, 21, -11), (34, 94, 16, 9))),
    ("#ffd45e", 1.6, ((-22, 66, 11, 6), (4, 92, 15, -8), (28, 62, 10.5, 6))),
)


def flames(k):
    """One layer of the fire: a row of tongues that share a foot."""
    colour, glow, tongues = FLAMES[k]
    s = on_wall(f"flames{k}", MIDDLE, HEARTH - 2, 11 + k, out=14 + 4 * k)
    s.use(hue(colour, glow=glow, worn=0, vary=0, mottle=0.02, bump=0))
    ts = np.linspace(0, 1, 26)
    for x, tall, wide, lean in tongues:
        line = [(x * (1 - 0.10 * t) + lean * math.sin(t * 5.2) * (0.35 + 0.65 * t) + lean * 0.6 * t * t, 0, 2 + tall * t) for t in ts]
        s.tube(line, [max(0.12, wide * math.sin(math.pi * min(1, 0.24 + 0.76 * t ** 0.85)) ** 0.95 * (1 - 0.42 * t)) for t in ts], 22)
    span = [x for x, *_ in tongues]
    s.ball(((span[0] + span[-1]) / 2, 0, 8), 1, ((span[-1] - span[0]) / 2 + 12, 8, 11), 4)
    kit.stand(s.mesh(), (0, 0, 0), index=FIRE)


def build():
    for part in (chimney, firebox, body, mantel, hearth, irons):
        part()


