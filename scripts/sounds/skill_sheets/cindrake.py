"""Cindrake, a stout magma newt, small but spicy: hot snaps, "fwash"es, lava
blorps and sizzle, thicker and wetter than Pyranda's popcorn fire. Its motif
is a rising fifth, G5 then D6 ("ta-DA")."""
from skill_sheet import Sheet, bell, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import BANGS, BREAKING, FIRE, POPS, SPELLS, SWISHES, WATER

LOW, HIGH = 784.0, 1174.7


def ta_da(level=1.0):
    return mix((bell(LOW, 0.2), 0, level), (bell(HIGH, 0.4), 0.09, level))


def blorp(top, n=0.16):
    """A fat lava bubble: down, then up as it closes."""
    return mix(
        (tone(top, top * 0.45, n * 0.5, 0.004, n, "soft"), 0, 1.0),
        (tone(top * 0.5, top * 1.1, n * 0.6, 0.02, n * 0.5, "soft"), n * 0.45, 0.8),
    )


def make(cut):
    sheet = Sheet("cindrake")
    fire = cut.load(FIRE, 0.5, 6.5)
    bubbles = cut.load(WATER + "loop_bubbles_1.ogg")
    sizzle = lowpass(highpass(fire, 1800), 6500)

    # A hot snap: a dry crack and a spit of sparks.
    for i, rate in enumerate((1.0, 1.14, 0.9)):
        sheet.once(f"snap-{i + 1}", mix(
            (lowpass(speed(cut.load(BREAKING + "bfh1_rock_falling_08.ogg"), 1.2 * rate), 7000), 0, 0.7),
            (tone(900 * rate, 260 * rate, 0.09, 0.002, 0.08, "reed"), 0, 0.5),
            (fade(speed(cut.load(SPELLS + "spell_fire_06.ogg", 0, 0.3), 1.5 * rate), 0, 0.12), 0.01, 0.35),
        ))

    # "FWASH", with the motif on top.
    sheet.once("flare", mix(
        (fade(lowpass(cut.load(SPELLS + "spell_fire_06.ogg", 0, 0.6), 6500), 0, 0.3), 0, 0.85),
        (noise(300, 1800, 0.35, 0.03, 0.28, to=1.8), 0, 0.5),
        (ta_da(), 0.02, 0.34),
    ))
    # The breath itself: one steady roar, half a second long at most.
    roar = lowpass(cut.load(SPELLS + "spell_fire_03.ogg", 0.2, 1.25), 5200)
    sheet.bed("flare-roar", loop(
        mix((even(roar, 0.08, 0.95), 0, 0.8), (noise(260, 1100, len(roar) / SR, 0, 1e6), 0, 0.35)), 0.7, 0.3,
    ))
    for i, rate in enumerate((1.0, 1.18, 1.36)):
        sheet.once(f"flare-puff-{i + 1}", mix(
            (noise(500 * rate, 2600 * rate, 0.09, 0.006, 0.08), 0, 0.6),
            (tone(420 * rate, 640 * rate, 0.07, 0.004, 0.06, "soft"), 0, 0.5),
        ))
    # It sucks shut.
    sheet.once("flare-shut", mix(
        (noise(2600, 5200, 0.14, 0.09, 0.05, to=0.25), 0, 0.6),
        (tone(900, 300, 0.12, 0.02, 0.09, "soft"), 0, 0.35),
    ))

    # "Hup!", up on a rush of hot air.
    sheet.once("leap", mix(
        (tone(300, 1050, 0.24, 0.01, 0.24, "reed"), 0, 0.5),
        (speed(cut.load(SWISHES + "swish-7.wav"), 0.8), 0.02, 0.55),
        (bell(LOW, 0.2), 0.02, 0.3),
    ))
    # "SPLORCH", blorp-blorp, and a sizzle.
    sheet.once("leap-land", mix(
        (speed(cut.load(WATER + "splash_02.ogg"), 0.7), 0, 0.7),
        (speed(cut.load(BANGS + "bang_06.ogg"), 0.75), 0, 0.45),
        (blorp(760), 0.12, 0.55),
        (blorp(980, 0.13), 0.26, 0.42),
        (bell(HIGH, 0.35), 0.03, 0.22),
        (fade(sizzle[: int(0.6 * SR)], 0.1, 0.4), 0.12, 0.5),
        # The slabs of crust it bent up fall back and lie by 0.45 s.
        (lowpass(cut.load(BREAKING + "bfh1_rock_falling_08.ogg"), 5000), 0.32, 1.1),
        (lowpass(speed(cut.load(BREAKING + "bfh1_rock_falling_02.ogg"), 1.1), 4000), 0.4, 1.15),
    ))

    # The ground splits.
    crack = cut.load(BREAKING + "bfh1_rock_breaking_03.ogg")
    sheet.once("cracks-open", mix(
        (lowpass(crack, 6500), 0, 0.8),
        (lowpass(speed(crack, 0.8), 6000), 0.09, 0.6),
        (tone(210, 420, 0.32, 0.05, 0.3, "reed"), 0.02, 0.4),
        (bell(LOW, 0.3), 0.04, 0.2),
    ))
    # Lava simmers in the cracks.
    simmer = mix(
        (even(speed(bubbles, 0.62)[: int(3.4 * SR)], 0.15, 0.7), 0, 0.9),
        (even(sizzle[: int(3.4 * SR)], 0.2, 0.7), 0, 0.3),
    )
    sheet.bed("cracks-simmer", loop(simmer, 2.4, 0.6))
    for i, (top, rate) in enumerate(((620, 1.0), (760, 1.12), (540, 0.9))):
        sheet.once(f"cracks-spit-{i + 1}", mix(
            (blorp(top), 0, 0.75),
            (lowpass(speed(cut.load(BREAKING + "bfh1_rock_falling_07.ogg"), rate), 6000), 0, 0.45),
            (noise(2200, 5200, 0.12, 0.01, 0.1), 0.03, 0.16),
        ))
    # They cool: a last hiss and a tick.
    sheet.once("cracks-cool", mix(
        (fade(sizzle[int(1.0 * SR): int(1.42 * SR)], 0.02, 0.36), 0, 0.6),
        (speed(cut.load(POPS + "pop7.ogg"), 1.5), 0.22, 0.5),
    ))

    # An inhale: all the heat drawn in.
    sheet.once("pillar-inhale", mix(
        (noise(400, 1400, 0.18, 0.15, 0.03, to=2.6), 0, 0.7),
        (tone(260, 784, 0.18, 0.13, 0.1, "reed"), 0, 0.5),
    ))
    # "FWOOOM": it stands, "ta-DA".
    sheet.once("pillar-rise", mix(
        (fade(lowpass(cut.load(SPELLS + "spell_fire_03.ogg", 0.1, 1.2), 6500), 0.01, 0.6), 0, 0.85),
        (speed(cut.load(BANGS + "cannon_02.ogg"), 0.8), 0, 0.5),
        (tone(130, 392, 0.7, 0.2, 0.7, "reed"), 0, 0.4),
        (ta_da(), 0.06, 0.42),
    ))
    # It roars while it burns: low, round, with licks of flame.
    long_roar = mix(
        (even(lowpass(highpass(speed(fire, 0.7), 200), 3800)[: int(4.6 * SR)], 0.12, 0.9), 0, 0.7),
        (noise(220, 900, 4.6, 0, 1e6), 0, 0.42),
    )
    sheet.bed("pillar-roar", loop(long_roar, 3.4, 0.8))
    for i, rate in enumerate((1.0, 1.1, 0.92)):
        sheet.once(f"pillar-thump-{i + 1}", mix(
            (tone(330 * rate, 120 * rate, 0.2, 0.004, 0.18, "reed"), 0, 0.6),
            (fade(speed(cut.load(SPELLS + "spell_fire_05.ogg", 0.4, 0.9), 1.3 * rate), 0.01, 0.2), 0, 0.6),
            (fade(speed(cut.load(BANGS + "bang_06.ogg", 0, 0.4), 0.9 * rate), 0, 0.25), 0, 0.2),
        ))
    # It gutters out.
    sheet.once("pillar-out", mix(
        (fade(lowpass(fire[: int(0.8 * SR)], 4200), 0.02, 0.7), 0, 0.6),
        (noise(1500, 3600, 0.5, 0.03, 0.4, to=0.3), 0, 0.45),
        (tone(392, 196, 0.45, 0.02, 0.4, "soft"), 0, 0.3),
    ))
    return sheet
