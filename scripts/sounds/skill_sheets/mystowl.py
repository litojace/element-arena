"""Mystowl, a little owl with a third eye: hoots, eerie held tones and a
"shhh". Its motif is two hoots, the second lower, C5 to B♭4."""
import numpy as np

from skill_sheet import Sheet, loop, noise, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import CREATURES, EARTH, GHOST, SFX, SPELLS, SWISHES, WOOD_METAL

LOW, HIGH = 466.2, 523.3


def hoot(hz, n=0.2):
    """"Hoo": a round note with breath in it."""
    return mix(
        (tone(hz * 0.92, hz, n * 0.35, 0.03, 1e6, "soft"), 0, 0.85),
        (tone(hz, hz * 0.96, n * 0.75, 0.01, n * 0.6, "soft"), n * 0.33, 1),
        (noise(hz * 1.4, hz * 3, n, 0.03, n * 0.8), 0, 0.14),
    )


def wing(rate=1.0):
    """A big soft wing."""
    return mix(
        (noise(380 * rate, 1200 * rate, 0.17, 0.05, 0.12, to=0.6), 0, 0.9),
        (tone(290 * rate, 190 * rate, 0.15, 0.04, 0.11, "soft"), 0, 0.4),
    )


def make(cut):
    sheet = Sheet("mystowl")

    # A ripple in the air.
    for i, rate in enumerate((1.0, 1.1, 0.92)):
        sheet.once(f"dart-{i + 1}", mix(
            (tone(1050 * rate, 1400 * rate, 0.15, 0.005, 0.13, "soft", (19, 0.07)), 0, 0.8),
            (tone(525 * rate, 700 * rate, 0.1, 0.004, 0.08, "soft"), 0, 0.35),
        ))

    # The eye blinks open; an eerie fifth, bending away.
    sheet.once("ray-stare", mix(
        (cut.load(SFX + "switch_01.ogg"), 0, 0.45),
        (tone(1200, 900, 0.05, 0.002, 0.04, "reed"), 0, 0.5),
        (tone(880, 700, 0.5, 0.012, 0.45, "soft", (6.5, 0.025)), 0.015, 0.7),
        (tone(1318, 1049, 0.45, 0.012, 0.4, "soft", (6.5, 0.025)), 0.015, 0.4),
    ))

    # A push of air, then "shhh", closing to quiet.
    sheet.once("hush-shh", mix(
        (tone(420, 170, 0.14, 0.003, 0.12, "reed"), 0, 0.7),
        (fade(cut.load(CREATURES + "breath.ogg", 0.03), 0.005, 0.2), 0, 0.5),
        (noise(1500, 5000, 0.5, 0.05, 0.42, to=0.5), 0.05, 0.6),
        (hoot(LOW, 0.16), 0.02, 0.3),
    ))

    # Two flaps fold shut.
    sheet.once("cloak-fold", mix(
        (wing(1.15), 0, 0.9),
        (wing(0.95), 0.13, 1),
        (fade(cut.load(SFX + "glass_02.ogg"), 0, 0.2), 0.25, 0.2),
        (tone(587, 587, 0.35, 0.02, 0.3, "soft"), 0.22, 0.4),
        (tone(880, 880, 0.35, 0.02, 0.3, "soft"), 0.24, 0.25),
    ))
    # Behind the wings: a glassy, breathing hum.
    n = 3.2
    t = np.arange(int(n * SR)) / SR
    hum = mix(
        (tone(587, 587, n, 0, 1e6, "soft", (0.8, 0.004)), 0, 0.5),
        (tone(591, 591, n, 0, 1e6), 0, 0.35),
        (tone(880, 880, n, 0, 1e6, "sine", (1.25, 0.004)), 0, 0.25),
        (noise(700, 1900, n, 0, 1e6), 0, 0.1),
    ) * (0.8 + 0.2 * np.sin(2 * np.pi * 1.25 * t))
    sheet.bed("cloak-hum", loop(hum, 2.4, 0.6))
    # A blow stopped by feathers.
    for i, rate in enumerate((1.0, 1.1)):
        sheet.once(f"cloak-tap-{i + 1}", mix(
            (lowpass(cut.load(WOOD_METAL + "wood_hit_05.ogg", 0.05), 2500), 0, 0.5),
            (tone(880 * rate, 860 * rate, 0.2, 0.003, 0.17, "soft"), 0, 0.6),
            (wing(1.3), 0, 0.4),
        ))
    # One flap opens it.
    sheet.once("cloak-open", mix(
        (wing(1.25), 0, 0.9),
        (speed(cut.load(SWISHES + "swish-7.wav", 0.02), 0.8), 0, 0.25),
        (tone(587, 784, 0.16, 0.02, 0.14, "soft"), 0.02, 0.3),
    ))

    # A breath in.
    air = cut.load(GHOST, 0.9, 1.6)
    sheet.once("maze-breath", mix(
        (fade(speed(air, 1.4)[: int(0.2 * SR)], 0.12, 0.015), 0, 0.7),
        (tone(260, 460, 0.2, 0.12, 1e6, "soft"), 0, 0.4),
    ))
    # Two hoots, and two chords swirling apart until the maze shuts (0.37 s
    # after the cast).
    n = 0.37
    t = np.arange(int(n * SR)) / SR
    swirl = np.clip((n - t) / 0.05, 0, 1)
    sheet.once("maze-hoots", mix(
        (hoot(HIGH, 0.15), 0, 1),
        (hoot(LOW, 0.2), 0.15, 1),
        (tone(587, 880, n, 0.05, 1e6, "soft", (4, 0.05)) * swirl, 0, 0.3),
        (tone(740, 494, n, 0.05, 1e6, "soft", (5, 0.05)) * swirl, 0, 0.3),
        (noise(900, 2600, n, 0.08, 1e6, to=0.6) * swirl, 0, 0.16),
    ))
    # They snap together: which way was up?
    sheet.once("maze-snap", mix(
        (cut.load(WOOD_METAL + "wood_hit_03.ogg"), 0, 0.5),
        (tone(520, 200, 0.14, 0.002, 0.12, "reed"), 0, 0.7),
        (tone(988, 622, 0.55, 0.004, 0.48, "soft", (7, 0.09)), 0.02, 0.5),
        (tone(622, 740, 0.5, 0.004, 0.42, "soft", (6, 0.08)), 0.02, 0.4),
    ))
    # The walls slide back into the floor, stone on stone, and shut flush with
    # it 0.32 s after the maze ends, as they do in the picture (FLUSH in
    # ultimate-fx/mind-maze.ts).
    slide = 0.32
    n = slide + 0.02
    rub = speed(cut.load(SFX + "door_01.ogg", 1.08, 1.4), 0.8)
    earth = speed(cut.load(EARTH, 0.57, 1.0), 0.9)
    sheet.once("maze-walls", mix(
        (fade(lowpass(rub, 2600)[: int(n * SR)], 0.025, 0.06), 0, 1),
        (fade(highpass(earth, 200)[: int(n * SR)], 0.025, 0.06), 0, 0.6),
        (fade(cut.load(SPELLS + "stones_03.ogg", 0.09, 0.4), 0.06, 0.12), 0.02, 0.16),
        (tone(290, 130, 0.16, 0.004, 0.13, "soft"), slide, 0.5),
        (noise(250, 800, 0.05, 0.003, 0.04), slide, 0.12),
    ))
    return sheet
