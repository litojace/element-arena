"""Tidefin, an axolotl duelist, the fastest one here: squirts, splashes and
bubbles. Its motif is two quick bubbles rising ("bloop-bloop")."""
from skill_sheet import Sheet, even, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import POPS, SWISHES, WATER


def bubble(hz, n=0.09):
    """A round bubble: a sine that slides up as it closes."""
    return tone(hz * 0.62, hz * 1.35, n, 0.006, n, "sine")


def bloops(level=1.0):
    return mix((bubble(700, 0.1), 0, level), (bubble(1050, 0.11), 0.1, level))


def make(cut):
    sheet = Sheet("tidefin")
    pours = cut.load(WATER + "loop_water_01.ogg")
    river = cut.load(WATER + "loop_water_02.ogg")
    gurgle = cut.load(WATER + "loop_bubbles_02.ogg")

    # A quick squirt.
    for i, rate in enumerate((1.0, 1.13, 0.9)):
        sheet.once(f"needle-{i + 1}", mix(
            (tone(1500 * rate, 620 * rate, 0.07, 0.002, 0.06, "soft"), 0, 0.5),
            (fade(speed(lowpass(cut.load(WATER + "splash_09.ogg"), 6500), 1.2 * rate), 0, 0.05), 0, 0.7),
            (bubble(900 * rate, 0.05), 0.02, 0.4),
        ))

    # A slurp latches on.
    sheet.once("siphon-slurp", mix(
        (lowpass(cut.load(WATER + "slime_09.ogg", 0.08), 6000), 0, 0.7),
        (tone(300, 980, 0.3, 0.12, 0.22, "reed", (17, 0.05)), 0, 0.42),
        (bloops(), 0.2, 0.4),
    ))
    # A straw at the bottom of the glass, for as long as it drinks.
    straw = mix(
        (even(speed(gurgle, 1.25)[: int(2.6 * SR)], 0.12, 0.8), 0, 0.9),
        (tone(340, 340, 2.6, 0, 1e6, "soft", (11, 0.09)), 0, 0.05),
    )
    sheet.bed("siphon-gurgle", loop(highpass(straw, 300), 1.8, 0.5))
    # A bubble up the line at each drain, a step higher each time.
    for i, hz in enumerate((620, 700, 790, 890, 1000, 1120)):
        sheet.once(f"siphon-sip-{i + 1}", mix(
            (bubble(hz, 0.1), 0, 0.8),
            (bubble(hz * 1.5, 0.05), 0.05, 0.3),
        ))
    # A wet pop: it lets go.
    sheet.once("siphon-off", mix(
        (speed(cut.load(POPS + "pop1.ogg"), 0.95), 0, 0.8),
        (fade(cut.load(WATER + "splash_10.ogg"), 0, 0.1), 0.01, 0.4),
        (tone(900, 420, 0.12, 0.004, 0.1, "soft"), 0.02, 0.3),
    ))

    # A swoosh of spray, as long as the dash.
    sheet.once("dash", mix(
        (fade(lowpass(cut.load(WATER + "splash_05.ogg", 0, 0.45), 7000), 0, 0.25), 0, 0.75),
        (speed(cut.load(SWISHES + "swish-9.wav"), 0.85), 0, 0.5),
        (tone(420, 1250, 0.24, 0.05, 0.2, "soft"), 0, 0.3),
        (bubble(1250, 0.07), 0.2, 0.3),
    ))
    # Straight through somebody: a slap of water.
    for i, rate in enumerate((1.0, 1.15)):
        sheet.once(f"dash-slap-{i + 1}", mix(
            (speed(cut.load(WATER + "splash_12.ogg", 0.04, 0.4), rate), 0, 0.8),
            (tone(520 * rate, 170 * rate, 0.13, 0.003, 0.11, "reed"), 0, 0.5),
        ))

    # "Bloop-bloop": there are two of it.
    sheet.once("double-out", mix(
        (cut.load(POPS + "pop3.ogg"), 0, 0.5),
        (bloops(), 0.01, 0.8),
        (speed(cut.load(SWISHES + "swish-9.wav"), 1.2), 0.2, 0.3),
    ))
    # The double bobs there: small bubbles, far between.
    bob = even(lowpass(speed(gurgle, 0.9), 3000)[: int(3.4 * SR)], 0.3, 0.5)
    sheet.bed("double-bob", loop(bob, 2.4, 0.6))
    # It bursts, slumps, and 0.2 s on drops back into its puddle.
    drops_in = lowpass(cut.load(WATER + "splash_13.ogg", 0.02, 0.4), 5000)
    sheet.once("double-pop", mix(
        (cut.load(POPS + "pop5.ogg"), 0, 0.8),
        (fade(cut.load(WATER + "splash_14.ogg", 0, 0.3), 0, 0.15), 0.01, 0.45),
        (bubble(560, 0.09), 0.03, 0.35),
        (fade(drops_in, 0.004, 0.2), 0.17, 1.0),
    ))

    # The sea pulls back.
    sheet.once("wave-swell", mix(
        (fade(lowpass(river[: int(0.4 * SR)], 3600), 0.3, 0.05), 0, 0.7),
        (tone(150, 520, 0.38, 0.3, 0.2, "reed", (7, 0.04)), 0, 0.5),
    ))
    # It comes down: "bloop-bloop" inside the crash.
    crash = lowpass(speed(cut.load(WATER + "splash_04.ogg"), 0.75), 6500)
    sheet.once("wave-crash", mix(
        (crash, 0, 0.8),
        (fade(speed(cut.load(WATER + "splash_07.ogg"), 0.8)[: int(1.2 * SR)], 0, 0.6), 0.03, 0.5),
        (tone(330, 90, 0.4, 0.005, 0.35, "reed"), 0, 0.5),
        (bloops(), 0.1, 0.4),
    ))
    # Two walls of water rolling over the court.
    rolling = mix(
        (even(lowpass(river, 4200)[: int(4.4 * SR)], 0.2, 0.9), 0, 0.8),
        (noise(240, 800, 4.4, 0, 1e6), 0, 0.3),
    )
    sheet.bed("wave-roll", loop(rolling, 3.2, 0.8))
    for i, rate in enumerate((1.0, 0.86)):
        sheet.once(f"wave-slap-{i + 1}", mix(
            (speed(cut.load(WATER + "splash_11.ogg", 0.1, 0.8), 0.95 * rate), 0, 0.8),
            (tone(420 * rate, 130 * rate, 0.2, 0.003, 0.18, "reed"), 0, 0.5),
        ))
    # It drains away, a bubble or two left.
    sheet.once("wave-drain", mix(
        (fade(lowpass(speed(pours, 0.85)[: int(0.9 * SR)], 4000), 0.05, 0.75), 0, 0.7),
        (bubble(640), 0.3, 0.35),
        (bubble(520), 0.52, 0.25),
    ))
    return sheet
