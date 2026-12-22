"""Lumoth, a shy moth that is all glitter and lamplight: soft wings, small
bells. Its motif is a twinkling major third, E6 and G#6."""
import numpy as np

from skill_sheet import Sheet, bell, loop, noise, tone
from sound_cut import SR, fade, lowpass, mix, speed

from .recordings import BANGS, SWISHES

LOW, HIGH = 1318.5, 1661.2


def flap(n=0.09, bright=1.0):
    """One soft wing beat: air, with a little body."""
    return mix(
        (noise(450 * bright, 1500 * bright, n, 0.02, n * 0.8, to=0.6), 0, 1),
        (tone(300 * bright, 210 * bright, n, 0.015, n * 0.8, "soft"), 0, 0.35),
    )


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
    # It hums and pulses, drawing them in.
    n = 1.7
    t = np.arange(int(n * SR)) / SR
    pulse = 0.55 + 0.45 * (0.5 - 0.5 * np.cos(2 * np.pi * 5 * t))
    lamp = mix(
        (tone(329.6, 329.6, n, 0, 1e6, "reed", (5, 0.004)), 0, 0.4),
        (tone(659.3, 659.3, n, 0, 1e6, "soft"), 0, 0.35),
        (tone(830.6, 830.6, n, 0, 1e6, "soft"), 0, 0.2),
        (tone(LOW, LOW, n, 0, 1e6), 0, 0.08),
    ) * pulse
    sheet.bed("flare-hum", loop(lamp, 1.2, 0.4))
    # The bloom: bright, with the motif, and dust settling.
    sheet.once("flare-bloom", mix(
        (lowpass(cut.load(BANGS + "bang_04.ogg"), 3500), 0, 0.6),
        (tone(988, 330, 0.25, 0.002, 0.22, "reed"), 0, 0.5),
        (bell(LOW, 0.7), 0, 0.5),
        (bell(HIGH, 0.7), 0.06, 0.55),
        (bell(LOW * 1.5, 0.6), 0.12, 0.35),
        (fade(noise(2200, 6500, 0.5, 0.01, 0.4), 0, 0.2), 0, 0.2),
        *((bell(hz * 2, 0.12, 0.1), 0.3 + 0.07 * i, 0.13) for i, hz in enumerate((HIGH, LOW * 1.5, LOW))),
    ))
    return sheet
