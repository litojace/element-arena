import sys
import librosa, numpy as np
from sound_cut import SR, Cutter, fade, mix, speed, straighten, tuned
from struck_bar import bar, room, C5
cut = Cutter(sys.argv[1], sys.argv[2])
C4 = C5 / 2
rng = np.random.default_rng(0)
struck = room(bar(C5, rng), rng); struck /= np.abs(struck).max()
held = librosa.effects.time_stretch(cut.load("ghostly_humming.ogg", 5.85, 7.03), rate=0.36)
v = tuned(straighten(held, C4), C4); v /= np.abs(v).max()
voice = fade(v, 0.25, 1.1)
print("voice s", len(voice)/SR, "bar s", len(struck)/SR)
for tag, lv in (("a", 0.45), ("b", 0.7)):
    cut.save("keeper-note-" + tag, mix((fade(struck, 0, 0.35), 0.0, 1.0), (voice, 0.03, lv)))
