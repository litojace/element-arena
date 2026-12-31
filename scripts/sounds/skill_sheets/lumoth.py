"""Lumoth, a shy moth that is all glitter and lamplight: soft wings, small
bells. Its motif is a twinkling major third, E6 and G#6."""
import numpy as np

from skill_sheet import Sheet, bell, dice_after, loop, noise, tone
from sound_cut import SR, fade, mix, speed

from .recordings import PAPER, SFX, SWISHES

LOW, HIGH = 1318.5, 1661.2


def flap(n=0.09, bright=1.0):
    """One soft wing beat: air, with a little body."""
    return mix(
        (noise(450 * bright, 1500 * bright, n, 0.02, n * 0.8, to=0.6), 0, 1),
        (tone(300 * bright, 210 * bright, n, 0.015, n * 0.8, "soft"), 0, 0.35),
    )


def at_full(y):
    """A recording as loud as a tone, so a mix's levels mean what they say."""
    return y / np.max(np.abs(y))


def flutter(gaps, rise=0.5):
    """Wing beats `gaps` seconds apart, each louder than the last."""
    at, out = 0.0, []
    for i, gap in enumerate(gaps):
        out.append((flap(0.07, 1 + 0.04 * i), at, rise + (1 - rise) * i / len(gaps)))
        at += gap
    return mix(*out)


def make(cut):
    sheet = Sheet("lumoth")

    # One small star.
    for i, hz in enumerate((HIGH, LOW * 1.5, LOW)):
        sheet.once(f"glint-{i + 1}", mix(
            (bell(hz, 0.16), 0, 0.7),
            (bell(hz * 1.5, 0.09), 0.025, 0.3),
            (flap(0.05, 1.5), 0, 0.3),
        ))

    # A flap, and five motes, climbing.
    scale = [LOW * r for r in (1, 1.26, 1.5, 2, 2.52)]
    sheet.once("dust-flap", mix(
        (flap(0.14), 0, 0.9),
        (speed(cut.load(SWISHES + "swish-11.wav"), 0.9), 0, 0.35),
        *((bell(hz, 0.18, 0.2), 0.02 + 0.04 * i, 0.42) for i, hz in enumerate(scale)),
    ))

    # The wings snap open on two great eyes: "pwing!"
    sheet.once("eye-pwing", mix(
        (flap(0.05, 1.2), 0, 0.8),
        (tone(620, 1976, 0.11, 0.004, 1e6, "soft"), 0, 0.6),
        (tone(1976, 1661, 0.24, 0.002, 0.2, "soft", (17, 0.03)), 0.1, 0.55),
        (bell(HIGH * 2, 0.2, 0.15), 0.11, 0.2),
        (noise(2500, 6000, 0.22, 0.01, 0.18), 0.1, 0.12),
    ))

    # The wings speed up, and the motif lights.
    sheet.once("kindle-light", mix(
        (flutter((0.09, 0.075, 0.06, 0.05, 0.045)), 0, 0.7),
        (tone(330, 660, 0.36, 0.2, 0.3, "soft"), 0, 0.4),
        (bell(LOW, 0.4), 0.1, 0.55),
        (bell(HIGH, 0.45), 0.2, 0.6),
        # A paper lantern unfolds, and folds away once it is lit.
        (fade(cut.load(SFX + "paper_01.ogg", 0.06, 0.16), 0.01, 0.08), 0, 4),
        (fade(cut.load(SFX + "paper_04.ogg", 0.08, 0.16), 0.01, 0.08), 0.42, 8),
    ))
    # A warm flutter while it is lit: barely there.
    n = 2.6
    t = np.arange(int(n * SR)) / SR
    beat = (0.5 - 0.5 * np.cos(2 * np.pi * 10 * t)) ** 1.6
    warm = mix(
        (noise(420, 1300, n, 0, 1e6) * (0.2 + 0.8 * beat), 0, 0.7),
        (tone(659.3, 659.3, n, 0, 1e6, "soft", (5, 0.004)) * (0.7 + 0.3 * beat), 0, 0.22),
    )
    sheet.bed("kindle-flutter", loop(warm, 2.0, 0.5))
    # It dims: one twinkle, falling.
    sheet.once("kindle-dim", mix(
        (bell(HIGH, 0.2), 0, 0.5),
        (bell(LOW, 0.3), 0.09, 0.45),
        (flap(0.1, 0.8), 0.05, 0.3),
    ))

    # Wings beat faster, towards the light.
    sheet.once("flare-flutter", mix(
        (flutter((0.07, 0.06, 0.055, 0.05, 0.045, 0.04), 0.3), 0, 0.8),
        (tone(440, 988, 0.33, 0.2, 1e6, "soft"), 0, 0.35),
    ))
    # A lamp is lit: a glow opens.
    sheet.once("flare-open", mix(
        (noise(400, 1800, 0.4, 0.03, 0.35, to=1.7), 0, 0.5),
        (tone(330, 659, 0.3, 0.02, 0.28, "reed"), 0, 0.6),
        (bell(LOW, 0.6), 0.02, 0.6),
        (bell(HIGH, 0.6), 0.12, 0.5),
        (tone(659, 659, 0.7, 0.1, 0.6, "soft"), 0.1, 0.4),
    ))
    # The lantern hangs and hums; its paper wings beat slowly, as the picture's
    # do (0.94 s), and small dry moths come to it.
    beat = 0.94
    n = 2 * beat + 0.45
    t = np.arange(int(n * SR)) / SR
    glow = 0.9 + 0.1 * np.cos(2 * np.pi * t / beat)
    lamp = mix(
        (tone(329.6, 329.6, n, 0, 1e6, "soft", (5, 0.003)), 0, 0.45),
        (tone(659.3, 659.3, n, 0, 1e6, "soft"), 0, 0.32),
        (tone(830.6, 830.6, n, 0, 1e6), 0, 0.14),
    ) * glow
    wings = noise(380, 1100, n, 0, 1e6) * (0.5 - 0.5 * np.cos(2 * np.pi * t / beat)) ** 2
    moths = mix(*(
        (flutter((0.045,) * beats, 0.7) * 0.5, at, 1)
        for at, beats in ((0.3, 5), (0.78, 4), (1.2, 6))
    ))
    sheet.bed("flare-lantern", loop(
        mix((lamp, 0, 0.75), (wings, 0, 1.2), (moths, 0, 0.5)), 2 * beat, 0.4,
    ))
    # Its paper tears in a warm bloom, two great wings open with one deep
    # breath, and the scraps drift down. No blast: light, and the motif.
    rip = at_full(cut.load(PAPER + "paper_ripped_-_1.mp3", 0.24, 0.45))
    crush = at_full(cut.load(PAPER + "paper_crushed_-_1.mp3", 0.03, 0.3))
    scraps = at_full(cut.load(PAPER + "paper_sound_-_2.mp3", 0.1, 0.4))
    sheet.once("flare-tear", mix(
        (fade(rip, 0.004, 0.06), 0, 1),
        (fade(speed(crush, 1.1), 0.002, 0.12), 0, 0.6),
        (noise(300, 1300, 0.6, 0.1, 0.6, to=0.6), 0.01, 2),
        (speed(at_full(cut.load(SWISHES + "swish-11.wav")), 0.55), 0.02, 0.5),
        (tone(494, 330, 0.6, 0.02, 0.6, "soft"), 0, 0.45),
        (bell(LOW, 0.7, 0.15), 0.03, 0.25),
        (bell(HIGH, 0.7, 0.15), 0.1, 0.3),
        (fade(speed(scraps, 1.25), 0.03, 0.08), 0.34, 0.3),
        (fade(speed(scraps, 1.6), 0.02, 0.06), 0.5, 0.2),
        *((bell(hz * 2, 0.12, 0.1), 0.34 + 0.08 * i, 0.07) for i, hz in enumerate((HIGH, LOW * 1.5, LOW))),
    ))

    # Wing Dust's moths of powder go up in a puff. (Made last, with dice of
    # its own: its noise is the approved one, whatever the clips before use.)
    dice = dice_after(217413)
    for i, rate in enumerate((1.0, 1.14, 0.9)):
        sheet.once(f"dust-puff-{i + 1}", mix(
            (noise(700 * rate, 2600 * rate, 0.15, 0.03, 0.13, to=0.55, dice=dice), 0, 0.8),
            (tone(430 * rate, 240 * rate, 0.1, 0.02, 0.08, "soft"), 0, 0.3),
            (bell(HIGH * rate, 0.12, 0.2), 0.02, 0.12),
        ))
    return sheet
