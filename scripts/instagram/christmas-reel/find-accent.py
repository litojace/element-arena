"""Where in the song a film can start so that an accent falls on each of its
moments: python3 find-accent.py <music.wav> <seconds long> <moment> [...]"""
import sys
import wave

import numpy as np

HOP = 480  # 10 ms
with wave.open(sys.argv[1]) as w:
    rate = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    x = x.reshape(-1, w.getnchannels()).mean(1) / 32768
length, moments = float(sys.argv[2]), [float(a) for a in sys.argv[3:]]
win = np.hanning(2048)
n = (len(x) - 2048) // HOP
frames = np.stack([x[i * HOP : i * HOP + 2048] * win for i in range(n)])
spec = np.log1p(200 * np.abs(np.fft.rfft(frames, axis=1)))
flux = np.maximum(0, np.diff(spec, axis=0)).sum(1)
local = np.convolve(flux, np.ones(100) / 100, "same")
onset = np.maximum(0, flux - local) / (local + 1e-6)
rms = np.sqrt((frames**2).mean(1))
sec = lambda s: int(round(s * rate / HOP))
peak = lambda i: onset[max(0, i - 3) : i + 4].max()
print("RMS each 2 s:", [round(float(rms[sec(s) : sec(s + 2)].mean()), 3) for s in range(0, int(n * HOP / rate) - 2, 2)])
top = [i for i in np.argsort(-onset)[:400] if onset[i] == onset[max(0, i - 15) : i + 16].max()]
print("strongest onsets:", sorted((round(i * HOP / rate, 2), round(float(onset[i]), 2)) for i in top[:36]))
starts = range(0, sec(n * HOP / rate - length))
best = sorted(starts, key=lambda s: -sum(peak(s + sec(m)) * (2 if k == 0 else 1) for k, m in enumerate(moments)))
shown = []
for s in best:
    if all(abs(s - o) > 20 for o in shown):
        shown.append(s)
        print(f"start {s * HOP / rate:.2f}:", [round(float(peak(s + sec(m))), 2) for m in moments])
    if len(shown) == 10:
        break
