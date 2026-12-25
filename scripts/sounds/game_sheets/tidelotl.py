"""Tidelotl, all water: bubbles, splashes and a gulp for a voice.

Its warnings have the shapes every boss's share (warning_shapes.py)."""
from skill_sheet import bell, noise, tone
from skill_sheets.recordings import POPS, WATER
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import BOOM
from .warning_shapes import double, grow, snap_up, swelling, trembling, turning


class Water:
    """What Tidelotl is made of."""

    def __init__(self, cut):
        self.gurgle = highpass(cut.load(WATER + "bubble_02.ogg"), 250)
        self.bubbling = highpass(cut.load(WATER + "loop_bubbles_1.ogg"), 220)
        self.surf = highpass(cut.load(WATER + "loop_water_02.ogg"), 250)
        self.gush = highpass(cut.load(WATER + "splash_11.ogg"), 200)
        self.splash = lowpass(cut.load(WATER + "splash_07.ogg"), 7000)
        self.slap = lowpass(cut.load(WATER + "splash_02.ogg"), 6000)
        self.plunge = highpass(cut.load(WATER + "splash_04.ogg"), 160)
        self.boom = highpass(cut.load(BOOM, 0, 1.2), 90)
        self.pops = {i: cut.load(POPS + f"pop{i}.ogg") for i in (3, 7, 10)}

    def bubbles(self, n, rate=1.0, at=0.0):
        return fade(speed(self.bubbling[int(at * SR):], rate)[: int(n * SR)], 0.03, 0.05)


def blub(low, high, n=0.13):
    return tone(low, high, n, 0.008, n * 0.85, "soft")


def captain(sheet, water):
    """What its Spire captain borrows."""
    # A short one: "blub-blub-blub-BLUB", climbing out of the deep.
    n = 0.9
    blubs = [(blub(210 + 70 * i, 430 + 130 * i), 0.02 + 0.215 * i, 0.6 + 0.13 * i) for i in range(4)]
    sheet.warning("bubbles", fade(mix(
        *blubs, (fade(water.gurgle, 0.02, 0.1)[: int(n * SR)], 0, 0.4), (noise(400, 1300, n, 0.05, 1e6, to=1.6), 0, 0.12),
    ), 0.01, 0.04))
    for i, (pop, hz) in enumerate(((3, 520), (7, 600), (10, 460))):
        sheet.once(f"pop-{i + 1}", mix(
            (water.pops[pop], 0, 0.8), (tone(hz, hz * 1.9, 0.08, 0.002, 0.07, "soft"), 0, 0.6),
            (speed(water.gurgle, 1.8)[: int(0.1 * SR)], 0.01, 0.2),
        ))


def warnings(sheet, water):
    # Circle, from below: "bloop-bloop" under water, and it comes up at you.
    n = 1.93
    bloop = mix((tone(620, 210, 0.13, 0.004, 0.12, "soft"), 0, 1.0), (speed(water.pops[10], 0.8), 0, 0.5))
    under = trembling(tone(190, 420, n - 0.36, 0.05, 1e6, "soft") * 0.6 + water.bubbles(n - 0.36, 1.1)[: int((n - 0.36) * SR)] * 0.9, 11)
    sheet.warning("dive", mix((double(bloop, 0.17), 0, 0.95), (grow(under, 0.4), 0.36, 0.55)))
    # Jump: its tail winds up and snaps.
    n = 1.0
    sheet.warning("tail", mix(
        (snap_up(n, 230, 480, 620, (1, 0.35, 0.12)), 0, 0.5), (grow(noise(500, 1700, n, 0.03, 1e6, to=1.9), 0.2), 0, 0.2),
    ))
    # Room: the sea draws breath and rears up at one side.
    n = 1.4
    sheet.warning("wave", mix(
        (swelling(fade(water.surf[: int(n * SR)], 0.02, 0.02)), 0, 0.9), (swelling(tone(165, 330, n, 0.04, 1e6, "reed", (4, 0.02))), 0, 0.34),
        (tone(330, 294, 0.3, 0.01, 0.28, "reed"), 0, 0.4),
    ))
    # Room: a bottle filling up, "glug-glug-glug", higher and higher.
    n = 1.84
    glugs = [(blub(330 * 1.14**i, 240 * 1.14**i, 0.2), 0.26 * i, 0.6 + 0.05 * i) for i in range(7)]
    sheet.warning("tide", mix(*glugs, (swelling(water.bubbles(n, 1.3)), 0, 0.5), (swelling(noise(350, 1100, n, 0.05, 1e6, to=2.2)), 0, 0.3))[: int(n * SR)])
    # Room, from the middle: the plug is out, round and down it goes.
    n = 1.2
    drain = tone(720, 230, n, 0.02, 1e6, "soft", (6, 0.05)) * 0.7 + noise(500, 1900, n, 0.03, 1e6, to=0.55) * 0.5
    sheet.warning("undertow", mix((turning(drain, 3, 8), 0, 0.85), (fade(water.gurgle, 0, 0.1), 0.05, 0.4)))
    # Circle: bip-bip, and a bubble is blown up round you.
    n = 1.0
    bip = mix((tone(540, 700, 0.07, 0.003, 0.06, "soft"), 0, 1.0), (water.pops[7], 0, 0.5))
    blown = tone(300, 760, n - 0.32, 0.03, 1e6, "soft", (12, 0.035))
    sheet.warning("prison", mix((double(bip, 0.13), 0, 0.9), (grow(blown, 0.35), 0.32, 0.45), (grow(noise(700, 2000, n - 0.32, 0.03, 1e6), 0.2), 0.32, 0.12)))


def blows(sheet, water):
    # Up it bursts: "SPLOOSH".
    sheet.once("dive-hit", mix(
        (water.splash, 0, 0.7), (water.plunge, 0, 0.8), (tone(260, 620, 0.16, 0.003, 0.15, "soft"), 0, 0.5),
        (tone(420, 110, 0.22, 0.002, 0.19, "soft"), 0.02, 0.8), (fade(speed(water.boom, 1.6), 0, 0.3), 0, 0.5),
    ))
    sheet.once("tail-hit", mix(
        (water.slap, 0, 0.9), (tone(520, 130, 0.16, 0.002, 0.13, "soft"), 0, 0.9), (noise(500, 2600, 0.25, 0.01, 0.2, to=0.5), 0, 0.4),
    ))
    # The wave goes by: it rises, passes and leaves foam.
    n = 1.6
    passing = fade(noise(350, 1700, n, 0.35, 1.1, to=0.7), 0.05, 0.5)
    sheet.once("wave-hit", mix((passing, 0, 0.6), (fade(speed(water.gush, 0.75), 0.05, 0.5), 0.05, 0.8), (tone(300, 130, 0.9, 0.2, 0.7, "soft", (3, 0.03)), 0, 0.35)))
    # In comes the water...
    sheet.once("tide-hit", mix(
        (speed(water.gush, 0.85), 0, 0.8), (water.plunge, 0, 0.6), (tone(200, 440, 0.6, 0.03, 0.55, "soft", (5, 0.03)), 0, 0.5),
    ))
    # ... and out again, with a last slurp.
    slurp = turning(tone(560, 190, 0.7, 0.03, 0.8, "soft", (8, 0.04)), 5, 11)
    sheet.once("ebb", mix((fade(noise(400, 1600, 0.8, 0.05, 0.9, to=0.5), 0.02, 0.2), 0, 0.35), (slurp, 0.15, 0.6), (blub(260, 520, 0.1), 0.86, 0.6)))
    # The whirlpool, as long as it pulls: strokes with air between them.
    strokes = [(fade(noise(380, 1300, 0.34, 0.12, 0.3, to=0.7), 0.02, 0.05), 0.42 * i, 0.7) for i in range(8)]
    hum = [(tone(300, 210, 0.32, 0.1, 0.3, "soft"), 0.42 * i, 0.4) for i in range(8)]
    sheet.once("pull", mix(*strokes, *hum))
    # Sealed in: "bwomp".
    sheet.once("prison-hit", mix(
        (tone(240, 560, 0.12, 0.004, 1e6, "soft"), 0, 0.6), (tone(560, 170, 0.3, 0.004, 0.27, "soft", (15, 0.05)), 0.11, 0.9), (speed(water.pops[10], 0.6), 0.1, 0.7),
    ))
    # An island goes under: a crumble, and it gulps it down.
    sheet.once("sinks", mix(
        (fade(speed(water.boom, 1.0), 0, 0.6), 0, 0.7), (water.plunge, 0.1, 0.7), (tone(330, 110, 0.7, 0.02, 0.65, "soft", (4, 0.04)), 0.05, 0.6),
        (blub(200, 420, 0.12), 0.72, 0.6), (blub(260, 540, 0.1), 0.88, 0.45),
    ))


def rescue(sheet, water):
    # Hurry: a heart in a bubble, higher each time.
    for i, hz in enumerate((440.0, 523.3, 659.3)):
        beat = mix((blub(hz * 0.7, hz * 1.2, 0.09), 0, 0.9), (bell(hz, 0.2, 0.25), 0, 0.5))
        sheet.once(f"hurry-{i + 1}", double(beat, 0.13))
    sheet.once("freed", mix((water.pops[3], 0, 1.0), (water.slap, 0, 0.35), (bell(659.3, 0.4), 0.05, 0.6), (bell(987.8, 0.4), 0.13, 0.55)))


def voices(sheet, water):
    # A new chapter: a big gulp, and it blows its cheeks up.
    gulp = tone(420, 150, 0.22, 0.01, 0.2, "reed"), tone(170, 520, 0.5, 0.05, 1e6, "reed", (7, 0.05))
    sheet.once("chapter", mix((gulp[0], 0, 0.5), (fade(gulp[1], 0.02, 0.04), 0.24, 0.42), (water.bubbles(0.7, 1.2), 0.1, 0.6), (water.splash, 0.72, 0.6), (water.plunge, 0.72, 0.6)))
    # Beaten: it deflates down the drain, one bubble left over.
    down = turning(tone(640, 160, 1.0, 0.02, 1.1, "reed", (6, 0.04)), 5, 9)
    sheet.once("beaten", mix(
        (water.splash, 0, 0.6), (down, 0.05, 0.5), (water.bubbles(1.1, 0.9), 0.1, 0.6), (fade(speed(water.boom, 1.3), 0, 0.5), 1.05, 0.7), (water.plunge, 1.05, 0.7),
        (blub(300, 620, 0.12), 1.6, 0.6), (water.pops[7], 1.72, 0.5),
    ))


def ascendant(sheet, water):
    """Its Ascendant form's own; the rest is the raid's."""
    # Room, and no jump clears it: a wall climbs in steps, and two calm
    # notes over it say there is a way through.
    n = 1.6
    steps = [(fade(swelling(noise(300 + 90 * i, 1200 + 260 * i, 0.4, 0.05, 1e6, to=1.5)), 0.02, 0.05), 0.4 * i, 0.6 + 0.13 * i) for i in range(4)]
    calm = [(bell(hz, 0.45, 0.3), 0.4 * i, 0.4) for i, hz in enumerate((587.3, 440, 587.3, 440))]
    sheet.warning("breaker", mix(*steps, *calm, (swelling(tone(130, 260, n, 0.04, 1e6, "reed", (3, 0.02))), 0, 0.3))[: int(n * SR)])
    # Circle, from below, in a row: gurgle-gurgle, and a kettle under you.
    n = 1.2
    gurgle = mix((speed(water.gurgle, 1.5)[: int(0.12 * SR)], 0, 0.8), (tone(330, 500, 0.1, 0.004, 0.09, "soft"), 0, 0.9))
    kettle = trembling(tone(420, 980, n - 0.34, 0.04, 1e6, "soft", (14, 0.02)) * 0.5 + noise(700, 2000, n - 0.34, 0.03, 1e6, to=1.6) * 0.4, 20)
    sheet.warning("geyser", mix((double(gurgle), 0, 0.95), (grow(kettle, 0.35), 0.34, 0.5)))
    for i, rate in enumerate((0.85, 1.0, 1.18)):
        sheet.once(f"geyser-hit-{i + 1}", mix(
            (speed(water.splash, rate), 0, 0.7), (tone(330 * rate, 900 * rate, 0.22, 0.003, 0.2, "soft"), 0, 0.6), (tone(420 * rate, 140, 0.14, 0.002, 0.12, "soft"), 0, 0.8),
            (fade(noise(700, 2600, 0.3, 0.01, 0.25), 0, 0.1), 0.02, 0.3),
        ))


def make(cut):
    sheet, water = BossSheet("tidelotl"), Water(cut)
    captain(sheet, water)
    warnings(sheet, water)
    blows(sheet, water)
    rescue(sheet, water)
    voices(sheet, water)
    ascendant(sheet, water)
    return sheet
