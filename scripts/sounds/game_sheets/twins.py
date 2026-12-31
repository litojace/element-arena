"""The Storm Twins, Fizz (high) and Crackle (low): static, sparks and wires.

Their warnings have the shapes every boss's share (warning_shapes.py). What
is Fizz's sits a fifth over what is Crackle's."""
from skill_sheet import bell, noise, tone
from skill_sheets.recordings import BANGS, SPARKS, SWISHES
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .boss_sheet import BossSheet
from .recordings import BOOM, SHORTS
from .warning_shapes import double, falling, grow, pulses, snap_up, tolling, trembling

FIZZ, CRACKLE = 660.0, 440.0


class Static:
    """What the Twins are made of."""

    def __init__(self, cut):
        self.spark = lowpass(highpass(cut.load(SPARKS + "spark.wav", 0.125), 500), 7000)
        self.zaps = lowpass(highpass(cut.load(SPARKS + "continuousspark.wav", 0.02), 400), 7000)
        self.crackle = lowpass(highpass(cut.load(SHORTS + "crackleelectricityloop.wav"), 400), 6500)
        self.jump = lowpass(cut.load(SHORTS + "teleport_1.wav", 0, 0.5), 7000)
        self.down = lowpass(cut.load(SHORTS + "powerdown.wav", 0, 0.9), 6000)
        self.up = lowpass(cut.load(SHORTS + "powerup.wav", 0, 0.9), 6000)
        self.swish = cut.load(SWISHES + "swish-10.wav")
        self.bang = cut.load(BANGS + "bang_07.ogg", 0, 0.8)
        self.boom = highpass(cut.load(BOOM, 0, 1.2), 90)

    def tick(self, rate=1.0, hz=900):
        """One spark with a little body, "tsk"."""
        return mix((fade(speed(self.spark, rate)[: int(0.07 * SR)], 0, 0.04), 0, 0.9), (tone(hz, hz * 0.6, 0.05, 0.002, 0.045, "soft"), 0, 0.6))


def warnings(sheet, static):
    # Lane: a wire between them, buzzing in quicker and quicker strokes.
    n = 1.15
    stroke = lambda k: tone(190 + 150 * k, 210 + 170 * k, 0.075, 0.006, 0.07, "square")
    sheet.warning("beam", mix(
        (pulses(stroke, n, 0.2, 0.06), 0, 0.5), (pulses(lambda k: static.tick(1 + 0.5 * k), n, 0.2, 0.06), 0, 0.4),
        (grow(tone(230, 480, n, 0.03, 1e6, "reed"), 0.3), 0, 0.1),
    ))
    # Lane twice: both rev up, one after the other, "vrr-VRR".
    n = 1.35
    revs = []
    for i, at in enumerate((0.0, 0.42, 0.78, 1.06)):
        hz, long = (CRACKLE if i % 2 else FIZZ) * 0.5, (0.36, 0.3, 0.24, 0.27)[i]
        revs += [
            (fade(tone(hz * 0.8, hz * 1.7, long, 0.02, 1e6, "reed", (31, 0.05)), 0.01, 0.04), at, 0.45 + 0.13 * i),
            (fade(noise(600, 1800, long, 0.03, 1e6, to=1.6), 0.02, 0.04), at, 0.16 + 0.04 * i),
        ]
    sheet.warning("rush", mix(*revs))
    # Circle, from above: tsk-tsk, and it sings louder over your head.
    n = 1.3
    knock = mix((static.tick(0.8, 520), 0, 1.0), (tone(520, 330, 0.08, 0.002, 0.07, "soft"), 0, 0.7))
    sheet.warning("chain", mix(
        (double(knock), 0, 0.9), (falling(n - 0.36, 1900, 760, (22, 0.03)), 0.36, 0.26),
        (pulses(lambda k: static.tick(1.3), n - 0.42, 0.2, 0.09, 0.3), 0.42, 0.3),
    ))
    # Circle, from below: tsk-tsk, and the floor hums and shakes.
    n = 1.2
    hum = trembling(tone(240, 300, n - 0.34, 0.03, 1e6, "square") * 0.5 + noise(500, 1600, n - 0.34, 0.03, 1e6) * 0.35, 13)
    sheet.warning("field", mix((double(speed(knock, 0.75)), 0, 0.9), (grow(hum, 0.45), 0.34, 0.5)))
    # Jump: the air charges up and snaps.
    sheet.warning("clap", mix(
        (snap_up(n, 220, 520, 700, (1, 0, 0.33, 0, 0.15)), 0, 0.42), (grow(noise(900, 2600, n, 0.05, 1e6, to=1.7), 0.15), 0, 0.22),
    ))


def blows(sheet, static):
    # The beam: strokes with air between them, so a hit is heard through it.
    burn = [(fade(speed(static.crackle, 0.9 + 0.07 * (i % 3))[: int(0.15 * SR)], 0.01, 0.07), 0.24 * i, 0.8) for i in range(10)]
    hum = [(tone(220, 210, 0.16, 0.01, 0.15, "square"), 0.24 * i, 0.3) for i in range(10)]
    sheet.once("beam", mix(*burn, *hum))
    sheet.once("rush-hit", mix(
        *[(speed(static.swish, rate), at, 0.9) for rate, at in ((0.8, 0), (1.05, 0.05))],
        (tone(720, 200, 0.4, 0.005, 0.38, "reed", (31, 0.04)), 0, 0.35), (tone(480, 140, 0.4, 0.005, 0.38, "reed", (27, 0.04)), 0.04, 0.35),
    ))
    # It jumps from one to the next: "ZAP-zap-zap".
    for i, rate in enumerate((1.0, 1.12)):
        sheet.once(f"chain-hit-{i + 1}", mix(
            (speed(static.jump, rate), 0, 0.7), (tone(1500 * rate, 260, 0.2, 0.002, 0.18, "square"), 0, 0.4),
            *[(speed(static.zaps, rate * (1 + 0.15 * k))[: int(0.12 * SR)], 0.11 * k, 0.7 - 0.18 * k) for k in range(3)],
        ))
    # The field lies down with a fizz, and is quiet from then on.
    sheet.once("field-hit", mix(
        (fade(static.crackle[: int(0.4 * SR)], 0, 0.3), 0, 0.8), (tone(520, 170, 0.24, 0.003, 0.2, "square"), 0, 0.35), (static.tick(0.7, 500), 0, 0.8),
    ))
    sheet.once("clap-hit", mix(
        (static.bang, 0, 0.8), (fade(speed(static.boom, 1.5), 0, 0.5), 0, 0.8), (tone(620, 100, 0.24, 0.002, 0.2, "soft"), 0, 0.8),
        (fade(speed(static.zaps, 0.9), 0, 0.1), 0.02, 0.4),
    ))


def marks(sheet, static):
    """Your own: + steps up, − steps down, and both together are home."""
    pip = lambda hz, n=0.2: mix((tone(hz, hz, n, 0.003, n, "square"), 0, 0.4), (bell(hz, n + 0.1), 0, 0.7))
    sheet.once("plus", mix((static.tick(1.2), 0, 0.5), (pip(523.3), 0.03, 0.8), (pip(784.0), 0.16, 0.9), (pip(1046.5, 0.3), 0.29, 1.0)))
    sheet.once("minus", mix((static.tick(0.7, 600), 0, 0.5), (pip(523.3), 0.03, 0.9), (pip(392.0), 0.16, 0.95), (pip(261.6, 0.32), 0.29, 1.0)))
    sheet.once("settled", mix((bell(523.3, 0.5), 0, 0.7), (bell(784.0, 0.5), 0.05, 0.6), (bell(1046.5, 0.45), 0.1, 0.5)))


def voices(sheet, static):
    for name, rate, hz in (("fizz", 1.25, FIZZ), ("crackle", 0.85, CRACKLE)):
        # Down it goes: "beeeooow", and the light is out.
        sheet.once(f"{name}-falls", mix(
            (fade(speed(static.down, rate), 0, 0.2), 0, 0.6), (tone(hz * 1.4, hz * 0.35, 0.6, 0.01, 0.6, "reed", (9, 0.04)), 0, 0.45),
            (static.tick(0.7 * rate, hz), 0.58, 0.7),
        ))
        sheet.once(f"{name}-up", mix(
            (fade(speed(static.up, rate), 0, 0.2), 0, 0.6), (tone(hz * 0.5, hz * 1.5, 0.45, 0.01, 1e6, "reed", (9, 0.04)), 0, 0.4),
            (static.tick(rate, hz * 1.5), 0.45, 0.9),
        ))
    # Its last seconds down: a clock that climbs.
    for i, hz in enumerate((523.3, 587.3, 698.5)):
        sheet.once(f"clock-{i + 1}", mix((static.tick(1.1, hz * 1.5), 0, 0.8), (bell(hz, 0.22), 0.004, 0.8)))
    laugh = [(tone(hz * (1.25 - 0.05 * i), hz, 0.1, 0.005, 0.09, "reed"), 0.13 * i, 0.5) for i, hz in enumerate((660, 440, 700, 470, 740))]
    sheet.once("chapter", mix(*laugh, (fade(static.crackle, 0.02, 0.2), 0.62, 0.7), (static.bang[: int(0.4 * SR)], 0.66, 0.45)))
    sheet.once("beaten", mix(
        (fade(speed(static.down, 1.2), 0, 0.2), 0, 0.6), (tone(900, 220, 0.6, 0.01, 0.6, "reed", (9, 0.04)), 0, 0.4),
        (fade(speed(static.down, 0.85), 0, 0.2), 0.3, 0.6), (tone(600, 130, 0.75, 0.01, 0.75, "reed", (7, 0.04)), 0.3, 0.4),
        *[(static.tick(1.1 - 0.1 * i), 1.0 + (0.14 + 0.03 * i) * i, 0.8 - 0.12 * i) for i in range(4)],
        (fade(speed(static.boom, 1.3), 0, 0.5), 1.0, 0.6),
    ))


def ascendant(sheet, static):
    """Their Ascendant form's own; the rest is the raid's."""
    # The last seconds of a Mirror Charge: both notes in turn, quicker.
    n = 2.0
    note = lambda k: mix((tone(FIZZ * (0.8 + 0.4 * k), FIZZ * (0.7 + 0.4 * k), 0.07, 0.003, 0.06, "square"), 0, 0.4), (static.tick(1 + 0.4 * k), 0, 0.6), (tone(CRACKLE, CRACKLE * 0.8, 0.07, 0.003, 0.06, "soft"), 0.045, 0.7))
    sheet.warning("mirror", mix((pulses(note, n, 0.36, 0.1), 0, 0.9))[: int(n * SR)])
    # Circle, from below: a twin about to burst, get away from it.
    n = 1.47
    whine = trembling(tone(330, 990, n - 0.36, 0.03, 1e6, "square") * 0.4 + noise(700, 2400, n - 0.36, 0.03, 1e6, to=1.5) * 0.35, 24)
    knock = mix((static.tick(0.6, 420), 0, 1.0), (tone(420, 300, 0.09, 0.002, 0.08, "square"), 0, 0.5))
    sheet.warning("overload", mix((double(knock, 0.17), 0, 0.95), (grow(whine, 0.3), 0.36, 0.5)))
    # Together: a warm toll, closer and closer to a chord, over a thick hum.
    n = 2.9
    toll = mix((bell(293.7, 0.85, 0.4), 0, 1.0), (bell(440, 0.7, 0.3), 0.004, 0.6), (static.tick(0.7, 500), 0, 0.5))
    sheet.warning("short", mix((tolling(toll, n, 0.725), 0, 0.8), (grow(tone(147, 220, n, 0.05, 1e6, "square"), 0.2), 0, 0.12))[: int(n * SR)])
    # Shared or not, it goes off: a thick "ZZZAP".
    sheet.once("short-hit", mix(
        (fade(static.crackle[: int(0.5 * SR)], 0, 0.3), 0, 0.8), (tone(760, 120, 0.34, 0.002, 0.3, "square"), 0, 0.45), (fade(speed(static.boom, 1.5), 0, 0.5), 0, 0.7), (bell(440, 0.6, 0.3), 0.05, 0.4),
    ))


def make(cut):
    sheet, static = BossSheet("twins"), Static(cut)
    warnings(sheet, static)
    blows(sheet, static)
    marks(sheet, static)
    voices(sheet, static)
    ascendant(sheet, static)
    return sheet
