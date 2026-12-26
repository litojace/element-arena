"""Orb Ball on the Plaza: a ball kicked, stopped and put away. A real ball's
dull "pomf": leather and weight, nothing that rings, but for the post and
the goal. No crowd, no whistle (docs/audio/game-sounds.md, "The Plaza")."""
import numpy as np

from skill_sheet import Sheet, bell, noise, tone
from skill_sheets.recordings import WOOD_METAL
from sound_cut import SR, fade, highpass, lowpass, mix, speed

from .match import Drum
from .recordings import KENNEY, PUNCHES


def blow(cut, name, before=0.008, after=0.14, dies=0.035):
    """One blow of a recording: from just before its hardest moment, and dying
    away from there, so what follows in it (a heel, a hand) is no second one."""
    y = cut.load(name)
    top = int(np.argmax(np.abs(y)))
    first = max(0, top - int(before * SR))
    y = y[first: top + int(after * SR)] / np.max(np.abs(y))
    late = np.clip(np.arange(len(y)) - (top - first), 0, None) / SR
    return fade(y * np.exp(-late / dies), 0.002, after * 0.5)


def ball(pitch, n):
    """The ball itself: its weight, and the air in it answering. What a phone
    can play of it is the second."""
    return mix(
        (tone(185 * pitch, 78 * pitch, n, 0.002, n * 0.75, "soft"), 0, 0.75),
        (tone(430 * pitch, 255 * pitch, n * 0.55, 0.002, n * 0.4, "soft"), 0, 0.5),
    )


def kicks(sheet, cut):
    steps = [blow(cut, KENNEY + f"footstep0{n}.ogg", after=0.09) for n in (5, 0, 8)]
    # At your feet: a soft pat of the boot.
    for i, pitch in enumerate((1.3, 1.42, 1.2)):
        sheet.once(f"kick-light-{i + 1}", mix(
            (lowpass(speed(steps[i], 1.05 + 0.08 * i), 2200), 0, 0.7), (ball(pitch, 0.09), 0, 0.6),
        ))
    # A shot: the whole foot through it, the skin's slap and the weight.
    for i, (name, pitch) in enumerate((("hit17", 1.0), ("hit14", 1.07), ("hit23", 0.94))):
        slap = lowpass(highpass(blow(cut, PUNCHES + f"{name}.mp3.flac"), 110), 4200)
        sheet.once(f"kick-hard-{i + 1}", mix((slap, 0, 0.62), (ball(pitch, 0.17), 0.003, 0.95), (steps[i], 0, 0.3)))


def stops(sheet, cut):
    leather = blow(cut, KENNEY + "dropLeather.ogg", 0.02, 0.13)
    # Into a keeper's middle: both hands on it, and it is dead.
    for i, rate in enumerate((1.25, 1.12)):
        book = lowpass(blow(cut, KENNEY + f"bookPlace{(1, 3)[i]}.ogg", after=0.08), 2600)
        sheet.once(f"save-{i + 1}", mix(
            (speed(leather, rate), 0, 0.7), (book, 0.004, 0.6), (ball(0.86 + 0.06 * i, 0.12), 0.004, 0.65),
        ))
    # The post, a hollow pipe: "tonk", and it stops ringing at once.
    pipe = blow(cut, WOOD_METAL + "metal_sheet_05.ogg", after=0.2, dies=0.06)
    for i, hz in enumerate((520, 560)):
        ring = mix((tone(hz, hz, 0.3, 0.001, 0.22), 0, 0.6), (tone(hz * 2.76, hz * 2.76, 0.16, 0.001, 0.1), 0, 0.22))
        sheet.once(f"post-{i + 1}", mix((lowpass(speed(pipe, 0.95 + 0.07 * i), 5000), 0, 0.5), (ring, 0, 0.6), (ball(1.15, 0.09), 0, 0.5)))


def goal(sheet, cut):
    # The net takes it with a soft rush of cord; then three notes up, bright.
    cord = lowpass(highpass(blow(cut, KENNEY + "cloth4.ogg", 0.05, 0.26, dies=0.12), 500), 6000)
    net = mix((cord, 0, 0.5), (noise(1400, 4200, 0.34, 0.03, 0.26, to=0.6), 0.01, 0.3), (ball(0.9, 0.12), 0, 0.35))
    drum = Drum(cut)
    notes = drum.run((880, 0), (1109, 0.075), (1760, 0.15), n=0.5)
    sheet.once("goal", mix((net, 0, 0.75), (notes, 0.09, 0.95), (bell(880, 0.5, 0.15), 0.24, 0.16)))


def make(cut):
    sheet = Sheet("pitch")
    kicks(sheet, cut)
    stops(sheet, cut)
    goal(sheet, cut)
    return sheet
