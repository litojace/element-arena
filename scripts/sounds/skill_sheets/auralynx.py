"""Auralynx, a crystal lynx that guards a temple and punishes careless
attacks: struck crystal and a gong. Its motif is a gong's fifth, C5 and G5."""
import numpy as np

from skill_sheet import Sheet, loop, tone
from sound_cut import SR, fade, lowpass, mix, speed

from .recordings import BREAKING, ICE, SFX, SPELLS, SWISHES

LOW, HIGH = 523.3, 784.0


def crystal(hz, n=0.5):
    """Struck crystal: a note, and the bright one a free bar adds."""
    return mix(
        (tone(hz, hz, n, 0.002, n * 0.9), 0, 1),
        (tone(hz * 2.76, hz * 2.75, n * 0.6, 0.002, n * 0.4), 0, 0.4),
        (tone(hz * 5.4, hz * 5.38, 0.08, 0.001, 0.06), 0, 0.15),
    )


def make(cut):
    sheet = Sheet("auralynx")
    pane = cut.load(SFX + "glass_02.ogg")

    # A knuckle on glass.
    for i, rate in enumerate((1.0, 1.12, 0.9)):
        sheet.once(f"jab-{i + 1}", mix(
            (fade(speed(pane, rate), 0, 0.15), 0, 0.6),
            (tone(900 * rate, 520 * rate, 0.07, 0.002, 0.06, "reed"), 0, 0.5),
        ))

    # A shard struck loose; it rings thinner as it flies.
    sheet.once("shard-fling", mix(
        (cut.load(SFX + "glass_01.ogg"), 0, 0.6),
        (speed(cut.load(SWISHES + "swish-4.wav"), 1.15), 0, 0.5),
        (tone(1568, 2093, 0.32, 0.003, 0.26), 0.01, 0.45),
        (tone(3136, 4186, 0.2, 0.003, 0.15), 0.01, 0.12),
    ))

    # The prism breaks, and its colours ring out: the fifth, high up.
    for i, (n, rate) in enumerate(((2, 0.85), (5, 0.92))):
        sheet.once(f"shard-break-{i + 1}", mix(
            (lowpass(speed(cut.load(BREAKING + f"bfh1_glass_breaking_0{n}.ogg"), rate), 6500), 0, 0.7),
            (crystal(LOW * 2, 0.3), 0.02, 0.3),
            (crystal(HIGH * 2, 0.3), 0.08, 0.25),
        ))

    # Thud and crack together; 0.2 s on the paw itself breaks up, shards
    # tinkling down.
    paw_breaks = lowpass(speed(cut.load(BREAKING + "bfh1_glass_breaking_05.ogg"), 0.9), 6500)
    sheet.once("paw-smash", mix(
        (lowpass(cut.load(BREAKING + "bfh1_hit_01.ogg"), 4000), 0, 0.8),
        (cut.load(BREAKING + "bfh1_glass_breaking_03.ogg"), 0, 0.5),
        (tone(420, 130, 0.16, 0.002, 0.14, "reed"), 0, 0.6),
        (cut.load(BREAKING + "bfh1_glass_falling_02.ogg"), 0.08, 0.3),
        (paw_breaks, 0.2, 0.85),
    ))

    # A vault, then "shing": the facets are up.
    sheet.once("guard-shing", mix(
        (speed(cut.load(SWISHES + "swish-9.wav", 0.02), 0.95), 0, 0.5),
        (fade(cut.load(SPELLS + "blade_02.ogg"), 0.01, 0.1), 0.03, 0.35),
        (crystal(LOW, 0.45), 0.04, 0.5),
        (crystal(HIGH, 0.5), 0.12, 0.5),
    ))
    # A calm hum of glass for as long as it guards.
    n = 2.2
    t = np.arange(int(n * SR)) / SR
    calm = mix(
        (tone(LOW, LOW, n, 0, 1e6, "soft", (0.9, 0.002)), 0, 0.5),
        (tone(HIGH, HIGH, n, 0, 1e6, "soft", (1.2, 0.002)), 0, 0.4),
        (tone(1568, 1568, n, 0, 1e6), 0, 0.1),
    ) * (0.8 + 0.2 * np.sin(2 * np.pi * 2.5 * t))
    sheet.bed("guard-hum", loop(calm, 1.6, 0.4))
    # A blow turned aside: the fifth answers.
    for i, rate in enumerate((1.0, 1.06)):
        sheet.once(f"guard-ring-{i + 1}", mix(
            (speed(pane, 1.2 * rate), 0, 0.4),
            (crystal(HIGH * rate, 0.4), 0, 0.7),
            (crystal(HIGH * 1.5 * rate, 0.25), 0.03, 0.3),
        ))
    # It folds with a click.
    sheet.once("guard-fold", mix(
        (cut.load(SFX + "switch_01.ogg"), 0, 0.6),
        (crystal(HIGH, 0.12), 0, 0.3),
        (crystal(LOW, 0.3), 0.06, 0.4),
    ))

    # Crystals creak up out of the floor.
    creak = cut.load(ICE + "LedasLuzta33.ogg", 0.05, 0.45)
    sheet.once("cage-rise", mix(
        (fade(creak[: int(0.38 * SR)], 0.1, 0.04), 0, 0.5),
        (tone(330, 780, 0.38, 0.2, 1e6, "soft", (17, 0.02)), 0, 0.5),
    ))
    # The gong, and the ring snaps shut.
    sheet.once("cage-gong", mix(
        (cut.load(SFX + "gong_01.ogg"), 0, 0.8),
        (cut.load(SFX + "gong_02.ogg"), 0, 0.4),
        (cut.load(BREAKING + "bfh1_glass_hit_01.ogg"), 0, 0.35),
        (crystal(LOW, 1.1), 0, 0.5),
        (crystal(HIGH, 1.0), 0.14, 0.5),
    ))
    # The cage rings, low, all the while.
    n = 3.0
    t = np.arange(int(n * SR)) / SR
    ring = mix(
        (tone(LOW / 1.5, LOW / 1.5, n, 0, 1e6, "reed", (1.0, 0.002)), 0, 0.4),
        (tone(LOW, LOW, n, 0, 1e6, "soft", (1.4, 0.003)), 0, 0.45),
        (tone(LOW * 1.006, LOW * 1.006, n, 0, 1e6), 0, 0.3),
        (tone(HIGH * 2, HIGH * 2, n, 0, 1e6, "sine", (3, 0.004)), 0, 0.08),
    ) * (0.78 + 0.22 * np.sin(2 * np.pi * 1.5 * t))
    sheet.bed("cage-ring", loop(ring, 2.0, 0.6))
    # It breaks into shards.
    sheet.once("cage-break", mix(
        (cut.load(BREAKING + "bfh1_glass_breaking_01.ogg"), 0, 0.6),
        (cut.load(BREAKING + "bfh1_glass_falling_01.ogg"), 0.07, 0.4),
        (crystal(HIGH, 0.25), 0, 0.3),
        (crystal(LOW, 0.3), 0.08, 0.3),
    ))
    return sheet
