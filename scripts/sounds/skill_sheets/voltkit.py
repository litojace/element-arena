"""Voltkit, a sugar glider full of static: bright chirps, sparks and thunder.
Its motif is a rising fourth, E6 then A6 ("bip-bip")."""
from skill_sheet import Sheet, bell, even, loop, noise, tone
from sound_cut import fade, highpass, lowpass, mix, shift, speed

from .recordings import (
    BANGS, BREAKING, ELECTRICITY, EXPLOSIONS, POPS, SPARKS, SWISHES,
    THUNDER, WIND,
)

LOW, HIGH = 1318.5, 1760.0


def bips(level=1.0):
    return mix((bell(LOW, 0.16), 0, level), (bell(HIGH, 0.3), 0.075, level))


def make(cut):
    sheet = Sheet("voltkit")
    spark = highpass(cut.load(SPARKS + "spark.wav", 0.125), 700)
    zaps = lowpass(cut.load(SPARKS + "continuousspark.wav", 0.02), 8000)
    crackle = lowpass(highpass(cut.load(ELECTRICITY + "recharge.wav", 0.2, 5.2), 1500), 7500)

    # A small "tsip!": a chirp down with a spark on its nose.
    for i, (top, rate) in enumerate(((2900, 1.0), (3150, 1.12), (2700, 0.92))):
        sheet.once(f"dart-{i + 1}", mix(
            (tone(top, 1050, 0.085, 0.002, 0.08, "soft"), 0, 0.55),
            (lowpass(speed(spark, rate), 7000), 0.002, 0.8),
            (cut.load(POPS + "pop4.ogg"), 0, 0.35),
        ))

    # "TZEW": a bolt torn off, low enough to have a body.
    sheet.once("lance", mix(
        (tone(2300, 330, 0.24, 0.002, 0.2, "square"), 0, 0.42),
        (tone(1150, 165, 0.24, 0.002, 0.2, "reed"), 0, 0.3),
        (lowpass(cut.load(ELECTRICITY + "teleport_1.wav", 0, 0.34), 8000), 0, 0.75),
        (speed(cut.load(SWISHES + "swish-10.wav"), 0.8), 0.01, 0.35),
    ))
    # It strikes: "bip-bip!", the paralysis locking on.
    for i, zap in enumerate((speed(zaps, 1.0), speed(zaps, 1.2))):
        sheet.once(f"lance-hit-{i + 1}", mix(
            (bips(), 0.01, 0.6),
            (fade(zap, 0, 0.12), 0, 0.5),
            (shift(cut.load(BREAKING + "bfh1_hit_05.ogg"), 4), 0, 0.35),
        ))

    # The rod: metal in the ground, and the current jumps on.
    clink = cut.load(BREAKING + "bfh1_metal_hit_03.ogg")
    sheet.once("rod-plant", mix(
        (speed(clink, 1.35), 0, 0.8),
        (bell(LOW, 0.4), 0.02, 0.22),
        (fade(speed(zaps, 0.9), 0, 0.1), 0.07, 0.4),
        (tone(140, 420, 0.3, 0.08, 0.2, "reed"), 0.08, 0.35),
    ))
    # While it stands: a humming wire, with little sparks running along it.
    hum = sum(a * tone(110 * k, 110 * k, 2.4, 0, 1e6, "sine", (5, 0.002))
              for k, a in ((1, 0.5), (3, 0.5), (4, 0.4), (5, 0.25), (8, 0.12)))
    wire = mix((hum, 0, 0.45), (even(crackle[: len(hum)], 0.2, 0.6), 0, 0.55))
    sheet.bed("rod-hum", loop(wire, 1.6, 0.5))
    # Each jolt along the line.
    for i, rate in enumerate((1.0, 1.15, 0.88)):
        sheet.once(f"rod-zap-{i + 1}", mix(
            (fade(speed(zaps, rate), 0, 0.08), 0, 0.7),
            (tone(1500 * rate, 420 * rate, 0.12, 0.002, 0.1, "square"), 0, 0.35),
            (speed(spark, rate), 0.05, 0.4),
        ))
    # The current runs out.
    down = cut.load(ELECTRICITY + "powerdown.wav", 0.35, 1.3)
    sheet.once("rod-out", mix(
        (fade(lowpass(speed(down, 1.9), 5000), 0.02, 0.3), 0, 0.6),
        (tone(620, 130, 0.42, 0.01, 0.35, "reed"), 0, 0.35),
    ))

    # "Pop!" and up: a shove of static, wings open.
    air = cut.load(WIND, 0.3, 3.6)
    sheet.once("glide-pop", mix(
        (speed(cut.load(POPS + "pop1.ogg"), 0.75), 0, 1.0),
        (cut.load(ELECTRICITY + "groundhit.wav"), 0, 0.45),
        (tone(620, 1500, 0.32, 0.03, 0.3, "soft"), 0.05, 0.22),
        (noise(500, 2200, 0.42, 0.12, 0.28, to=1.9), 0.04, 0.35),
        (bips(), 0.2, 0.2),
    ))
    # Aloft: soft air under the wings, a shimmer of static.
    aloft = speed(air, 1.9)[: int(1.65 * 44100)]
    shimmer = lowpass(highpass(crackle[: len(aloft)], 3000), 5000)
    sheet.bed("glide-air", loop(
        mix((even(aloft), 0, 1.0), (noise(900, 2600, 1.65, 0, 1e6), 0, 0.12), (even(shimmer), 0, 0.12)),
        1.2, 0.4,
    ))
    # Wings fold: the air lets go, down a step.
    sheet.once("glide-fold", mix(
        (noise(2400, 5200, 0.24, 0.05, 0.16, to=0.35), 0, 0.5),
        (tone(1180, 560, 0.2, 0.01, 0.16, "soft"), 0.02, 0.35),
        (fade(speed(spark, 1.3), 0, 0.05), 0.12, 0.3),
    ))

    # The storm is called: static climbs until the hair stands up.
    up = cut.load(ELECTRICITY + "powerup.wav", 0.0, 0.5)
    sheet.once("storm-call", mix(
        (fade(up, 0.05, 0.06), 0, 0.5),
        (tone(190, 1318, 0.44, 0.3, 0.5, "reed", (28, 0.03)), 0, 0.4),
        (fade(crackle[: int(0.44 * 44100)], 0.36, 0.04), 0, 0.45),
    ))
    # The sky opens: the motif, and a far crack.
    thunder = cut.load(THUNDER, 22.0, 29.5)
    sheet.once("storm-open", mix(
        (fade(highpass(cut.load(EXPLOSIONS + "explosion1_0.ogg", 0, 1.2), 200), 0, 0.7), 0, 0.7),
        (fade(thunder[: int(1.0 * 44100)], 0, 0.6), 0, 0.5),
        (bell(LOW, 0.4), 0.03, 0.3),
        (bell(HIGH, 0.7), 0.13, 0.32),
    ))
    # Over the court: thunder that never quite stops, and rain on the wires.
    roll = highpass(thunder[int(1.6 * 44100): int(5.0 * 44100)], 160)
    sheet.bed("storm-roll", loop(
        mix((even(roll, 0.35, 0.9), 0, 1.0), (even(crackle[: len(roll)], 0.3, 0.6), 0, 0.1)),
        2.6, 0.7,
    ))
    # Four bolts, each a little bigger than the last.
    cracks = ["bang_06.ogg", "bang_01.ogg", "bang_09.ogg", "bang_06.ogg"]
    for i, name in enumerate(cracks):
        rate = (1.12, 1.0, 1.08, 0.86)[i]
        sheet.once(f"bolt-{i + 1}", mix(
            (speed(cut.load(BANGS + name), rate), 0.012, 0.9),
            (fade(speed(zaps, 1.2 - i * 0.08), 0, 0.08), 0, 0.5),
            (tone(3000, 240, 0.13, 0.001, 0.1, "square"), 0, 0.3),
            (fade(thunder[int(0.2 * 44100): int((0.8 + i * 0.12) * 44100)], 0.02, 0.4), 0.04, 0.4),
            (bell(HIGH if i % 2 else LOW, 0.35), 0.03, 0.16),
        ))
    # It rolls away.
    away = lowpass(highpass(cut.load(THUNDER, 26.5, 29.0), 180), 2400)
    sheet.once("storm-away", mix((fade(away[: int(1.3 * 44100)], 0.12, 1.0), 0, 1.0)))
    # The lance drops its point into the floor and stands, 0.06 s on; at 0.3 s
    # it splits down its length and the charge runs out.
    for i, rate in enumerate((1.0, 1.1)):
        sheet.once(f"lance-stand-{i + 1}", mix(
            (fade(speed(spark, rate), 0, 0.05), 0, 0.16),
            (shift(cut.load(BREAKING + "bfh1_hit_05.ogg"), 2 + i), 0.06, 0.75),
            (fade(speed(clink, 1.7 * rate), 0, 0.12), 0.06, 0.4),
            (speed(spark, 0.85 * rate), 0.3, 0.7),
            (fade(speed(zaps, 1.3 * rate), 0.01, 0.12), 0.32, 0.42),
        ))
    return sheet
