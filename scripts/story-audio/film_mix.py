"""The sample's two soundtracks on one film: A as the game plays it today, B as
direction_ch1.py says, by the council's mix rules.

    python3 scripts/story-audio/film_mix.py <film folder> <music folder> <out folder>

The film folder holds scripts/comic-clip's clips and logs (LOG=1). A's sound is
the clip's own, rendered by the game's code in Chromium, and its song, which a
clip leaves out, laid in as music/song-cue.ts plays it. B is mixed here at the
same bus gains. Writes A.wav, B.wav, cut.json (how the picture is cut) and
facts.json (what starts and stops, when, and how loud).
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile
from scipy.signal import butter, resample_poly, sosfilt

import measure
from direction_ch1 import PAGES
from score_chapter_1 import BARS, BEATS, BPM

RATE = 48000
PHONE = butter(2, [300, 9000], "bandpass", fs=RATE, output="sos")
BAR = 60 / BPM * BEATS
#: Loudest 50 ms of each kind of sound as it leaves the game, phone range, dB
#: (docs/story-audio/direction.md, "The mix"); a place's median, and the music's
#: average power, which for a plucked tune says more than its median.
LEVEL = dict(plot=-34, note=-30, hit=-29, effect=-36, place=-42, calm=-40, trouble=-42)
#: What each does to the music and the place: dB down, seconds ahead, back.
DUCK = dict(plot=(24, 0.2, 1.5), note=(24, 0.2, 1.5), hit=(8, 0.05, 1.0), effect=(4, 0.06, 0.5))
#: The fight between the two comics is left out: black this long (s).
GAP = 1.6
#: The film stops as this page has been read (s after it opens).
LAST = ("ch1.planA", "coming-with-me", 5.2)

db = lambda x: 20 * np.log10(np.maximum(x, 1e-7))


def decoded(path, channels=2):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", str(channels), "-ar",
                          str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).astype(float)


def steps(x):
    y = sosfilt(PHONE, x.mean(1) if x.ndim > 1 else x)
    n = len(y) // 2400
    return db(np.sqrt((y[: n * 2400].reshape(n, 2400) ** 2).mean(1)))


def average(x):
    return float(db(np.sqrt((10 ** (steps(x) / 10)).mean())))


def sound(name):
    return next(measure.ROOT.rglob(name))


class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * RATE)
        self.under, self.over = np.zeros((self.n, 2)), np.zeros((self.n, 2))
        self.gain = np.ones(self.n)
        self.log = []

    def lay(self, x, at, bus):
        a = int(at * RATE)
        x = x[: max(0, self.n - a)]
        bus[a : a + len(x)] += x

    def duck(self, at, long, how):
        down, ahead, back = DUCK[how]
        low = 10 ** (-down / 20)
        t = np.arange(self.n) / RATE
        curve = np.interp(t, [at - ahead, at, at + long, at + long + back], [1, low, low, 1])
        self.gain = np.minimum(self.gain, curve)

    def say(self, at, what, name):
        self.log.append((round(at, 2), what, name))


def run(x, a, b, rise, fall):
    """x from now, for b - a seconds, faded in and out."""
    n = int((b - a + fall) * RATE)
    x = np.resize(x, (n, 2)).copy()
    env = np.interp(np.arange(n) / RATE, [0, rise, b - a, b - a + fall], [0, 1, 1, 0])
    return x * env[:, None]


def direction(opens, stops, total, music):
    """B: PAGES played on the film's clock."""
    out = Mix(total)
    songs, places = [], []  # (what, from, until, bar, bar line)
    for (comic, page), at in opens.items():
        plan = PAGES[comic][page]
        if "place" in plan:
            places.append([plan["place"], at, None])
        if "place_ends" in plan:
            places[-1][2] = at + plan["place_ends"] / 1000
        if "music" in plan:
            name, after, bar = plan["music"]
            start = at + after / 1000
            if songs and songs[-1][2] is None:
                # Over at the next bar line, never before it.
                line = songs[-1][4]
                start = line + np.ceil((start - line) / BAR) * BAR
                songs[-1][2] = start
            songs.append([name, start, None, bar, start])
        for ms, file, how, semitones in plan.get("sounds", []):
            x = decoded(sound(file))
            if semitones:
                ratio = 2 ** (semitones / 12)
                where = np.arange(0, len(x) - 1, ratio)
                x = np.stack([np.interp(where, np.arange(len(x)), c) for c in x.T], 1)
            x *= 10 ** ((LEVEL[how] - steps(x).max()) / 20)
            t = at + ms / 1000
            out.lay(x, t, out.over)
            loud = np.nonzero(steps(x) > steps(x).max() - 26)[0][-1] / 20
            out.duck(t, loud if how in ("plot", "note") else 0.12, how)
            out.say(t, how, file)
        # The comic is over: its music gives way to the fight.
        if (comic, page) in stops:
            stop = stops[comic, page]
            for s in songs + places:
                s[2] = stop if s[2] is None else s[2]
    for name, a, b, bar, _ in songs:
        whole = music[name]
        from_bar = np.roll(whole, -int(bar * BAR * RATE), 0)
        x = run(from_bar, a, b, 0.03, 0.6)
        out.lay(x, a, out.under)
        out.say(a, "music on", f"{name}, from bar {bar + 1}")
        out.say(b, "music off", name)
    for name, a, b in places:
        x = decoded(sound(name))
        x *= 10 ** ((LEVEL["place"] - np.median(steps(x))) / 20)
        out.lay(run(x[RATE:], a, b, 1.0, 0.12), a, out.under)
        out.say(a, "place on", name)
        out.say(b, "place off", name)
    return out.under * out.gain[:, None] + out.over, sorted(out.log)


def facts(x, log=()):
    level = steps(x)
    return dict(phone_average=round(average(x), 1), phone_median=round(float(np.median(level)), 1), phone_loudest=round(float(level.max()), 1),
                peak=round(float(db(np.abs(x).max())), 1), log=log)


def main(film, songs, out):
    film, songs, out = Path(film), Path(songs), Path(out)
    logs = {c: json.load(open(next(film.glob(f"{c}-en-*.json")))) for c in PAGES}
    offset, opens, cut, stops = 0.0, {}, [], {}
    for comic, log in logs.items():
        length = log["seconds"]
        for o in log["opened"]:
            if o["page"] in PAGES[comic]:
                opens[comic, o["page"]] = offset + o["at"]
            if (comic, o["page"]) == LAST[:2]:
                length = o["at"] + LAST[2]
        last = [k for k in opens if k[0] == comic][-1]
        stops[last] = offset + length
        cut.append(dict(comic=comic, at=offset, seconds=length))
        offset += length + GAP
    total = offset - GAP + 1.2
    music = {}
    for name in ("calm", "trouble"):
        x, _ = soundfile.read(songs / f"chapter-1-{name}.wav")
        assert abs(len(x) / RATE - BARS * BAR) < 0.01
        music[name] = x * 10 ** ((LEVEL[name] - average(x)) / 20)

    a = Mix(total)
    for c in cut:
        x = decoded(next(film.glob(f"{c['comic']}-en-*.mp4")))
        a.lay(run(x, 0, min(c["seconds"], len(x) / RATE), 0, 0.3), c["at"], a.over)
    krump = opens["ch1.opening", "burst"] + 0.3
    end = cut[0]["at"] + cut[0]["seconds"]
    song = decoded(sound("pvp.m4a"))[9 * RATE :] * 0.363 * 0.9 * measure.SONG
    song = run(song, krump, end, 0.4, 1.0)
    a.lay(song, krump, a.under)
    a.say(krump, "music on", "pvp, from 9.0 s")
    a.say(end, "music off", "pvp")
    for c in cut:
        for h in logs[c["comic"]]["heard"]:
            if h["at"] / 1000 < c["seconds"]:
                a.say(c["at"] + max(0, h["at"]) / 1000, "sound", h["sound"])
    x = a.under + a.over
    y, log = direction(opens, stops, total, music)
    out.mkdir(parents=True, exist_ok=True)
    for name, mix in (("A", x), ("B", y)):
        soundfile.write(out / f"{name}.wav", mix, RATE, subtype="FLOAT")
    json.dump(dict(cut=cut, total=total, opens=[(c, p, round(t, 2)) for (c, p), t in opens.items()]),
              open(out / "cut.json", "w"))
    json.dump(dict(A=facts(x, sorted(a.log)), B=facts(y, log)), open(out / "facts.json", "w"), indent=1)


if __name__ == "__main__":
    main(*sys.argv[1:])
