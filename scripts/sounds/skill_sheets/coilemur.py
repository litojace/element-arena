"""Coilemur, a ring-tailed lemur whose tail is an electromagnet. Lower and
heavier than Voltkit's chirps: a magnetic hum, metal clanks, a "zhoop"
pulling back. Its motif is a falling fourth, A5 then E5, buzzed."""
import numpy as np

from skill_sheet import Sheet, even, loop, tone
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .recordings import BREAKING, BUZZ, ELECTRICITY, POPS, SFX, SPARKS, SWISHES, WOOD_METAL

HIGH, LOW = 880.0, 659.3


def buzz(hz, n):
    """A short square buzz, softened."""
    return lowpass(tone(hz, hz, n, 0.006, n, "square", (30, 0.012)), 5000)


def motif(level=1.0):
    return mix((buzz(HIGH, 0.12), 0, level), (buzz(LOW, 0.24), 0.11, level))


def zhoop(top, bottom, n):
    """Something pulled in: a slide down with its own echo."""
    return mix(
        (tone(top, bottom, n, 0.01, n * 1.2, "reed", (45, 0.03)), 0, 0.8),
        (tone(top * 0.5, bottom * 0.5, n, 0.01, n * 1.2, "square"), 0.015, 0.35),
    )


def coil(hz, n):
    """A magnet's hum: low harmonics a phone can still play, beating slowly."""
    t = np.arange(int(n * SR)) / SR
    parts = ((2, 0.4), (3, 0.6), (4, 0.5), (6, 0.3), (8, 0.14))
    y = sum(a * np.sin(2 * np.pi * hz * k * t + 0.6 * np.sin(2 * np.pi * 2.5 * t)) for k, a in parts)
    return y / np.max(np.abs(y))


def make(cut):
    sheet = Sheet("coilemur")
    zaps = lowpass(cut.load(SPARKS + "continuousspark.wav", 0.02), 6500)
    crackle = lowpass(highpass(cut.load(ELECTRICITY + "recharge.wav", 0.2, 5.6), 1200), 5200)
    clank = cut.load(WOOD_METAL + "metal_hit_03.ogg")
    sheet_metal = cut.load(WOOD_METAL + "metal_sheet_03.ogg")

    # A buzzy swipe.
    for i, rate in enumerate((1.0, 1.12, 0.9)):
        sheet.once(f"swipe-{i + 1}", highpass(mix(
            (speed(cut.load(SWISHES + "swish-5.wav"), 1.15 * rate), 0, 0.6),
            (fade(buzz(430 * rate, 0.1), 0, 0.05), 0.01, 0.5),
            (speed(clank, 1.7 * rate), 0.02, 0.25),
        ), 300))

    # The coil winds tight.
    sheet.once("lash-wind", mix(
        (tone(180, 640, 0.27, 0.2, 0.15, "square", (24, 0.03)), 0, 0.4),
        (fade(crackle[: int(0.27 * SR)], 0.2, 0.03), 0, 0.4),
    ))
    # A tail crack, and out it goes.
    sheet.once("lash", mix(
        (cut.load(BREAKING + "bfh1_hit_05.ogg"), 0, 0.5),
        (fade(zaps, 0, 0.12), 0, 0.5),
        (speed(cut.load(SWISHES + "swish-10.wav"), 0.7), 0, 0.5),
        (tone(520, 210, 0.24, 0.004, 0.2, "square"), 0, 0.45),
    ))
    # Caught: "zhoop", all the way back.
    sheet.once("lash-pull", mix(
        (speed(clank, 1.1), 0, 0.55),
        (zhoop(1150, 230, 0.34), 0.03, 0.7),
        (motif(), 0.05, 0.22),
    ))

    # "Clank": it bites.
    sheet.once("clamp-on", mix(
        (clank, 0, 0.9),
        (speed(cut.load(WOOD_METAL + "metal_slam_01.ogg", 0.04), 1.25), 0, 0.5),
        (buzz(LOW, 0.16), 0.04, 0.35),
    ))
    # It ticks: a tense hum on whoever wears it.
    fuse = mix(
        (coil(165, 1.6), 0, 0.5),
        (even(crackle[: int(1.6 * SR)], 0.05, 0.4), 0, 0.5),
    )
    beat = 0.55 + 0.45 * np.sin(2 * np.pi * 10 * np.arange(len(fuse)) / SR)
    sheet.bed("clamp-fuse", loop(fuse * beat, 1.0, 0.4))
    # "POK!"
    sheet.once("clamp-blow", mix(
        (speed(cut.load(ELECTRICITY + "groundhit.wav"), 0.8), 0, 0.5),
        (speed(cut.load(POPS + "pop2.ogg"), 0.6), 0, 0.8),
        (tone(760, 130, 0.22, 0.002, 0.2, "square"), 0, 0.5),
        (fade(speed(zaps, 0.8), 0, 0.15), 0.02, 0.5),
        (buzz(HIGH, 0.1), 0.02, 0.2),
        # The two clips are thrown wide, and land.
        (speed(clank, 1.8), 0.26, 1.5),
        (speed(clank, 2.1), 0.31, 1.1),
    ))

    # A hook of current is thrown.
    sheet.once("wire-hook", mix(
        (tone(240, 880, 0.26, 0.18, 0.2, "reed", (35, 0.04)), 0, 0.5),
        (fade(crackle[int(0.5 * SR): int(0.76 * SR)], 0.15, 0.03), 0, 0.4),
    ))
    # Zap, and the motif: legs charged, wire out.
    sheet.once("wire-on", mix(
        (fade(zaps, 0, 0.1), 0, 0.6),
        (motif(), 0.02, 0.55),
        (speed(cut.load(WOOD_METAL + "metal_spring_02.ogg"), 0.9), 0, 0.4),
    ))
    # A thin wire, pulled tight.
    taut = mix(
        (coil(220, 2.6), 0, 0.35),
        (even(lowpass(speed(cut.load(BUZZ, 0.05, 0.98), 0.35), 4200)[: int(2.6 * SR)], 0.1, 0.8), 0, 0.6),
    )
    sheet.bed("wire-taut", loop(taut, 1.8, 0.5))
    for i, rate in enumerate((1.0, 1.13, 0.88)):
        sheet.once(f"wire-jolt-{i + 1}", highpass(mix(
            (fade(speed(zaps, 0.85 * rate), 0, 0.08), 0, 0.55),
            (buzz(440 * rate, 0.08), 0, 0.5),
        ), 350))
    # Too far: "zhoop", hauled back.
    sheet.once("wire-yank", mix(
        (cut.load(BREAKING + "bfh1_hit_05.ogg"), 0, 0.4),
        (zhoop(1400, 300, 0.26), 0, 0.7),
        (fade(zaps, 0, 0.1), 0.12, 0.45),
    ))
    # It twangs off.
    sheet.once("wire-off", mix(
        (speed(cut.load(WOOD_METAL + "metal_spring_01.ogg"), 0.8), 0, 0.5),
        (tone(660, 250, 0.3, 0.003, 0.25, "reed", (14, 0.05)), 0, 0.5),
    ))

    # A switch as big as a door, and the hum comes up with the motif.
    sheet.once("magnet-on", mix(
        (cut.load(WOOD_METAL + "metal_slam_01.ogg", 0.04), 0, 0.8),
        (fade(coil(110, 1.1), 0.12, 0.6), 0.04, 0.65),
        (motif(), 0.1, 0.4),
        (zhoop(900, 160, 0.5), 0.1, 0.35),
    ))
    hum = mix(
        (coil(110, 2.8), 0, 0.9),
        (even(crackle[int(1 * SR): int(3.8 * SR)], 0.2, 0.6), 0, 0.2),
    )
    sheet.bed("magnet-hum", loop(hum, 2.0, 0.6))
    # Each pull: "zhoom", and loose metal jumps.
    for i, rate in enumerate((1.0, 1.1, 0.9)):
        sheet.once(f"magnet-pull-{i + 1}", mix(
            (zhoop(620 * rate, 190 * rate, 0.24), 0, 0.7),
            (speed(sheet_metal, 1.1 * rate), 0.02, 0.45),
        ))
    # The power goes: the scrap lets go and lands together 0.25 s later, with
    # one small hop, and the magnet sinks into the floor.
    nuts = [cut.load(BREAKING + f"bfh1_metal_falling_0{i}.ogg", 0.01) for i in (2, 4, 3)]
    sinking = fade(lowpass(speed(cut.load(SFX + "door_02.ogg", 0.5, 0.77), 0.8), 2200), 0.06, 0.12)
    down = cut.load(ELECTRICITY + "powerdown.wav", 0.35, 1.5)
    sheet.once("magnet-off", mix(
        (fade(lowpass(speed(down, 1.4), 4000), 0.02, 0.4), 0, 0.5),
        (tone(330, 90, 0.6, 0.01, 0.55, "reed"), 0, 0.5),
        (speed(nuts[0], 1.15)[: int(0.5 * SR)], 0.24, 0.75),
        (nuts[1], 0.27, 0.45),
        (speed(nuts[2], 1.1), 0.38, 0.3),
        (sinking, 0.33, 0.35),
        (speed(clank, 0.8), 0.6, 0.15),
    ))
    return sheet
