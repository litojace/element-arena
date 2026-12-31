"""What can be checked of a piece without ears: how loud each part is through a
phone's range, how even the bars are, that the tune is the strongest thing at
its own pitch, and what the loop's joint does.

    python3 scripts/story-audio/check_music.py
"""

import numpy as np
from scipy.signal import butter, sosfilt

import score_kit as kit
import score_chapter_1 as score

PHONE = butter(2, [300, 9000], "bandpass", fs=kit.RATE, output="sos")
db = lambda x: 20 * np.log10(np.sqrt((x**2).mean()) + 1e-9)
BAR = int(60 / score.BPM * score.BEATS * kit.RATE)


def bars(x):
    y = sosfilt(PHONE, x.mean(1))
    return [db(y[i * BAR : (i + 1) * BAR]) for i in range(score.BARS)]


for name, parts in (("calm", score.calm()), ("trouble", score.trouble())):
    whole = kit.render(parts, score.BARS, score.BEATS, score.BPM)
    print(f"\n{name}: full range {db(whole):.1f} dB, phone {db(sosfilt(PHONE, whole.mean(1))):.1f} dB")
    print("  bars:", " ".join(f"{b:.0f}" for b in bars(whole)))
    for part in parts:
        one = kit.render([part], score.BARS, score.BEATS, score.BPM)
        print(f"  program {part.program:3} notes {len(part.notes):3}  full {db(one):.1f}  phone {db(sosfilt(PHONE, one.mean(1))):.1f}"
              f"  peak {20 * np.log10(np.abs(one).max()):.1f}")
    step = np.abs(np.diff(whole.mean(1)))
    joint = abs(whole.mean(1)[0] - whole.mean(1)[-1])
    print(f"  joint: {joint / np.percentile(step, 99.9):.2f} of the 99.9% step inside")
    if name == "calm":
        for first, phrase in ((0, score.TUNE), (16, score.AGAIN)):
            heard = []
            for i, notes in enumerate(phrase):
                a = (first + i) * BAR + int(0.08 * kit.RATE)
                x = whole.mean(1)[a : a + int(0.55 * kit.RATE)]
                f = np.fft.rfftfreq(1 << 17, 1 / kit.RATE)
                s = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 17))
                band = (f > 500) & (f < 1030)
                hz = f[band][s[band].argmax()]
                n = round(69 + 12 * np.log2(hz / 440))
                heard.append(kit.pretty_midi.note_number_to_name(n))
            print("  strongest between 500 and 1030 Hz on each bar's first beat:", *heard)
