"""Cragmuff, a grumpy boulder: everything is stone.

Its warnings have the shapes every boss's share (docs/audio/game-sounds.md,
"The plan for warnings"), each as long as its wind-up, so its end is the blow:
Lane gallops faster and faster, Jump is one rise that snaps up, Circle is two
knocks and then what is coming, Together a warm toll once a second."""
import numpy as np

from skill_sheet import bell, noise, tone
from skill_sheets.recordings import BANGS, BREAKING, CREATURES, SPELLS
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import BOOM
from .warning_shapes import double, falling, grow, quickening, snap_up, trembling

IMPACT_STONE = "impact/qubodupImpact.x/qubodupImpact/qubodupImpactStone.flac"


class Stones:
    """The recordings Cragmuff is made of."""

    def __init__(self, cut):
        self.hoof = highpass(cut.load(IMPACT_STONE, 0, 0.16), 130)
        self.knock = highpass(cut.load(SPELLS + "stones_04.ogg", 0, 0.18), 250)
        self.pebbles = [highpass(cut.load(BREAKING + f"bfh1_rock_falling_0{i}.ogg", 0, 0.3), 300) for i in (2, 4, 7, 8)]
        self.breaking = cut.load(BREAKING + "bfh1_rock_breaking_01.ogg")
        self.tumble = cut.load(BREAKING + "bfh1_rock_falling_01.ogg")
        self.crumble = cut.load(BREAKING + "bfh1_rock_falling_03.ogg")
        self.boom = highpass(cut.load(BOOM, 0, 1.6), 90)
        self.bang = cut.load(BANGS + "bang_07.ogg", 0, 0.8)
        self.voice = cut.load(CREATURES + "troll_02.ogg", 0, 0.75)
        self.grumble = cut.load(CREATURES + "monster_03.ogg", 0, 0.7)

    def double_knock(self, rate):
        """ "Knock-knock": a circle under somebody."""
        body = tone(430 * rate, 260 * rate, 0.08, 0.002, 0.07, "soft")
        one = mix((speed(self.knock, rate), 0, 0.9), (speed(self.hoof, 1.5 * rate), 0, 0.6), (body, 0, 0.6))
        return double(one)

    def grind(self, n, low, high, to):
        """Stone dragged over stone."""
        t = np.arange(int(n * SR)) / SR
        rough = 0.62 + 0.38 * np.sin(2 * np.pi * 23 * t) * np.sin(2 * np.pi * 7.3 * t)
        return noise(low, high, n, 0.02, 1e6, to=to) * rough


def gallop(stones, n, first, last):
    """Lane: hooves faster and faster over a growl that climbs."""
    growl = grow(tone(150, 330, n, 0.03, 1e6, "reed", (24, 0.05)), 0.4)
    beats = [
        (speed(stones.hoof, 1.15 + 0.35 * at / n), at, 0.75 + 0.25 * at / n)
        for at in quickening(n, first, last)
    ]
    return mix((growl, 0, 0.19), (grow(stones.grind(n, 260, 900, 1.9), 0.35), 0, 0.17), *beats)


def warnings(sheet, stones):
    sheet.warning("charge", gallop(stones, 1.52, 0.34, 0.07))
    sheet.warning("charge-back", gallop(stones, 0.9, 0.2, 0.06))
    # Lane too, but a rattle of pebbles: a cone of them.
    n = 1.33
    rattle = [
        (speed(stones.pebbles[i % 4], 1.5 + 0.5 * at / n)[: int(0.09 * SR)], at, 0.6 + 0.4 * at / n)
        for i, at in enumerate(quickening(n, 0.2, 0.045))
    ]
    sheet.warning("volley", mix(
        *[(fade(y, 0, 0.03), at, level) for y, at, level in rattle],
        (grow(tone(240, 620, n, 0.03, 1e6, "reed", (17, 0.03)), 0.35), 0, 0.05),
        (grow(stones.grind(n, 700, 1900, 1.6), 0.3), 0, 0.12),
    ))
    # Jump: no beats at all, one breath in that snaps up where to leap.
    n = 1.25
    heave = snap_up(n, 170, 420, 620)
    sheet.warning("slam", mix(
        (heave, 0, 0.42), (grow(noise(300, 1100, n, 0.05, 1e6, to=2.2), 0.25), 0, 0.3),
        (speed(stones.grumble, 1.1), 0, 0.35),
    ))
    # Circle, from above: knock-knock, and a rock whistles down.
    n = 1.38
    sheet.warning("debris", mix(
        (stones.double_knock(1.15), 0, 0.9),
        (falling(n - 0.36, 1500, 520), 0.36, 0.34),
        *[(speed(stones.pebbles[i % 4], 1.7)[: int(0.12 * SR)], 0.45 + 0.21 * i, 0.22) for i in range(4)],
    ))
    # Circle, from below: knock-knock, and the ground shakes.
    for name, n, start in (("eruption", 1.25, 0.34), ("eruption-next", 0.75, 0.3)):
        m = n - start
        rumble = grow(trembling(tone(210, 260, m, 0.03, 1e6, "reed") * 0.5 + noise(240, 800, m, 0.03, 1e6) * 0.7), 0.45)
        sheet.warning(name, mix((stones.double_knock(0.8), 0, 0.9), (rumble, start, 0.55)))
    # Together: a warm toll each second, nearer each time.
    toll = mix(
        (bell(294, 0.95, 0.4), 0, 0.7), (bell(440, 0.8, 0.25), 0, 0.42), (speed(stones.hoof, 0.8), 0, 0.5),
    )
    fall = grow(noise(260, 900, 3.0, 0.4, 1e6, to=1.5), 0.15)
    sheet.warning("share", mix((toll, 0, 0.75), (toll, 1.0, 0.87), (toll, 2.0, 1.0), (fall, 0, 0.16)))


def blows(sheet, stones):
    """What lands: each with mids a phone can play over the boom."""
    boom = stones.boom
    run = [(speed(stones.hoof, 1.0 + 0.1 * (i % 2)), 0.13 * i, 0.9) for i in range(10)]
    sheet.once("charge-run", mix(*run, (stones.grind(1.3, 240, 800, 1.2), 0, 0.22)))
    sheet.once("pillar", mix(
        (stones.breaking, 0, 0.9), (fade(speed(boom, 1.5), 0, 0.5), 0, 0.6), (stones.tumble, 0.12, 0.5),
        (tone(420, 110, 0.2, 0.002, 0.18, "soft"), 0, 0.6),
    ))
    sheet.once("slam-hit", mix(
        (fade(speed(boom, 1.25), 0, 0.7), 0, 0.9), (tone(480, 90, 0.26, 0.002, 0.22, "soft"), 0, 0.8),
        (speed(stones.hoof, 0.7), 0, 0.8), (stones.crumble, 0.1, 0.3),
    ))
    # A cone of stones: a handful at once.
    spray = [(speed(stones.pebbles[i % 4], 1.0 + 0.13 * i), 0.028 * i, 0.8 - 0.07 * i) for i in range(7)]
    sheet.once("volley-hit", mix(*spray, (tone(520, 210, 0.12, 0.002, 0.1, "soft"), 0, 0.6), (speed(stones.hoof, 1.2), 0, 0.7)))
    for i, rate in enumerate((1.0, 1.14, 0.88)):
        sheet.once(f"debris-hit-{i + 1}", mix(
            (speed(stones.hoof, 0.95 * rate), 0, 0.9), (tone(400 * rate, 130, 0.14, 0.002, 0.12, "soft"), 0, 0.6),
            (speed(stones.pebbles[i], rate), 0.02, 0.6),
        ))
    # Each eruption of a chain bursts a step higher than the last.
    for i, rate in enumerate((0.9, 1.08, 1.3)):
        sheet.once(f"eruption-hit-{i + 1}", mix(
            (fade(speed(stones.bang, 1.05 * rate), 0, 0.3), 0, 0.8), (tone(230 * rate, 620 * rate, 0.16, 0.003, 0.14, "soft"), 0, 0.6),
            (speed(stones.pebbles[(i + 1) % 4], 1.3 * rate), 0.07, 0.5),
        ))
    sheet.once("share-hit", mix(
        (fade(boom, 0, 0.9), 0, 0.9), (tone(520, 80, 0.36, 0.002, 0.3, "soft"), 0, 0.8),
        (bell(294, 0.8, 0.4), 0, 0.35), (stones.tumble, 0.14, 0.4),
    ))


def voices(sheet, stones):
    ring = grow(stones.grind(1.5, 220, 800, 0.8), 0.7)
    sheet.once("ring", fade(mix((ring, 0, 0.9), (stones.crumble, 0.5, 0.3)), 0.12, 0.5))
    # A new chapter: it is cross now.
    sheet.once("chapter", mix(
        (speed(stones.voice, 0.8), 0, 0.9), (speed(stones.voice, 1.2), 0.02, 0.4),
        (grow(stones.grind(0.75, 300, 1000, 1.8), 0.3), 0, 0.4), (speed(stones.hoof, 0.8), 0.72, 0.9), (stones.tumble, 0.74, 0.5),
    ))
    # Beaten: a sulky moan, and it falls apart, piece by piece.
    moan = tone(330, 140, 0.6, 0.04, 0.6, "reed", (6, 0.03))
    pieces = [(speed(stones.hoof, 1.2 - 0.1 * i), 0.5 + (0.17 + 0.03 * i) * i, 0.9 - 0.1 * i) for i in range(5)]
    sheet.once("beaten", mix(
        (moan, 0, 0.4), (speed(stones.voice, 0.7), 0, 0.6), *pieces, (stones.tumble, 0.55, 0.6), (stones.crumble, 1.1, 0.35),
    ))


def ascendant(sheet, stones):
    """Its Ascendant form's own; the rest is the raid's."""
    # Jump, and jump again: two heaves, the second higher.
    n = 1.25
    first = snap_up(0.62, 190, 330, 260, (1, 0.5, 0.25))
    second = snap_up(n - 0.62, 250, 440, 480, (1, 0.5, 0.25))
    sheet.warning("twin", mix(
        (first, 0, 0.42), (second, 0.62, 0.5), (grow(noise(300, 1100, n, 0.05, 1e6, to=2.2), 0.25), 0, 0.26),
        (speed(stones.hoof, 0.9), 0.6, 0.5),
    )[: int(n * SR)])
    # The lane it ran splits: a crack that runs along it, and it bursts.
    sheet.once("fissure-hit", mix(
        *[(speed(stones.pebbles[i % 4], 0.8 + 0.12 * i), 0.055 * i, 0.5 + 0.08 * i) for i in range(5)],
        (stones.breaking, 0.2, 0.8), (fade(speed(stones.boom, 1.4), 0, 0.5), 0.2, 0.7), (tone(300, 640, 0.2, 0.004, 0.18, "reed"), 0.2, 0.4),
    ))


def make(cut):
    sheet, stones = BossSheet("cragmuff"), Stones(cut)
    warnings(sheet, stones)
    blows(sheet, stones)
    voices(sheet, stones)
    ascendant(sheet, stones)
    return sheet
