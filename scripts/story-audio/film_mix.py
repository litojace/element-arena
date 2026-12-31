"""A sample's soundtracks, one for each side its film compares.

    python3 scripts/story-audio/film_mix.py <sample> <film> <music> <out>

<sample> is a module of data (direction_ch1, direction_turns): CLIPS, what the
film shows, and SIDES, how each side sounds; a side without `pages` is the game
as it is. <film> holds scripts/comic-clip's clips and logs (LOG=1), <music> the
score's loops. A side's sound is mixed at the game's own bus gains. Writes
<side>.wav, cut.json (how the picture is cut) and facts.json (what starts and
stops, when, and how loud).
"""
import importlib
import json
import sys
from pathlib import Path

import numpy as np
import soundfile

import library
import measure
from mix_kit import LEVEL, RATE, Mix, average, decoded, facts, run, shifted, sound, steps
from score_chapter_1 import BARS, BEATS, BPM

BAR = 60 / BPM * BEATS
#: Between two comics (s), and after the last.
GAP, AFTER = 1.6, 1.8


def timed(clips, film):
    """Where each comic's piece sits in the film, and when its pages open."""
    cut, opens, at = [], {}, 0.0
    for clip in clips:
        log = json.load(open(next(film.glob(f"{clip['comic']}-en-*.json"))))
        page = {}
        for o in log["opened"]:
            page.setdefault(o["page"], o["at"])
        start = page[clip["first"]]
        end = page[clip["last"]] + clip["for_s"] if clip["for_s"] else log["seconds"]
        for name, t in page.items():
            if start <= t < end:
                opens[clip["comic"], name] = at + t - start
        cut.append(dict(comic=clip["comic"], at=at, start=start, seconds=end - start,
                        before=clip.get("before"), bar=clip.get("bar"), heard=log["heard"]))
        at += end - start + GAP
    return cut, opens, at - GAP + AFTER


def today(cut, opens, total, film):
    """The clip's own sound, rendered by the game's code in Chromium, and its
    song, which a clip leaves out, laid in as music/song-cue.ts plays it."""
    out = Mix(total)
    for c in cut:
        x = decoded(next(film.glob(f"{c['comic']}-en-*.mp4")))[int(c["start"] * RATE) :]
        out.lay(run(x, min(c["seconds"], len(x) / RATE), 0, 0.3), c["at"], out.over)
        for h in c["heard"]:
            t = h["at"] / 1000 - c["start"]
            if -0.1 < t < c["seconds"]:
                out.say(c["at"] + max(0, t), "sound", h["sound"])
        if c["comic"] == "ch1.opening":
            krump, end = opens["ch1.opening", "burst"] + 0.3, c["at"] + c["seconds"]
            song = decoded(sound("pvp.m4a"))[9 * RATE :] * 0.363 * 0.9 * measure.SONG
            out.lay(run(song, end - krump, 0.4, 1.0), krump, out.under)
            out.say(krump, "music on", "pvp, from 9.0 s")
            out.say(end, "music off", "pvp")
    return out


def comic(out, pages, opens, end, music):
    """One comic of a direction: its pages' places, music and sounds."""
    songs, places = [], []
    for page, plan in pages.items():
        at = opens[page]
        if "place_ends" in plan and places:
            places[-1]["until"] = at + plan["place_ends"] / 1000
        if "place" in plan:
            late = plan.get("place_from", 0) / 1000
            places.append(dict(name=plan["place"], at=at + late, until=None, rise=0.3 if late else 1.0))
            if "place_ends" in plan:
                places[-1]["until"] = at + plan["place_ends"] / 1000
        if "music_ends" in plan:
            songs[-1].update(until=at + plan["music_ends"] / 1000, fall=0.05)
        if "music" in plan:
            name, after, bar = plan["music"]
            start = at + after / 1000
            if songs and songs[-1]["until"] is None:
                # Over at the next bar line, never before it.
                line = songs[-1]["at"]
                start = line + np.ceil((start - line) / BAR) * BAR
                songs[-1]["until"] = start
            songs.append(dict(name=name, at=start, until=None, bar=bar, fall=0.6))
        for ms, name, origin, (last, last_ms) in plan.get("library", []):
            borrowed(out, name, at + ms / 1000, origin, opens[last] + last_ms / 1000)
        for ms, file, how, semitones in plan.get("sounds", []):
            one(out, file, at + ms / 1000, how, semitones)
    for s in songs:
        until = end if s["until"] is None else s["until"]
        x = np.roll(music[s["name"]], -int(s["bar"] * BAR * RATE), 0)
        out.lay(run(x, until - s["at"], 0.03, s["fall"]), s["at"], out.under)
        out.say(s["at"], "music on", f"{s['name']}, from bar {s['bar'] + 1}")
        out.say(until, "music off", s["name"])
    for p in places:
        until = end if p["until"] is None else p["until"]
        x = decoded(sound(p["name"]))
        x *= 10 ** ((LEVEL["place"] - np.median(steps(x))) / 20)
        out.lay(run(x[RATE:], until - p["at"], p["rise"], 0.12), p["at"], out.under)
        out.say(p["at"], "place on", p["name"])
        out.say(until, "place off", p["name"])


def one(out, file, at, how, semitones):
    x = shifted(decoded(sound(file)), semitones)
    x *= 10 ** ((LEVEL[how] - steps(x).max()) / 20)
    level = steps(x)
    loud = np.nonzero(level > level.max() - 26)[0][-1] / 20
    out.lay(x, at, out.over)
    out.duck(at, loud if how in ("plot", "note") else 0.12, how)
    out.say(at, how, file)


def borrowed(out, name, at, origin, until):
    """A stretch of the films' library, stopped dead."""
    x, speed = library.theme(name)
    x = x[int(origin / speed * RATE) :]
    out.lay(run(x, min(until - at, len(x) / RATE), 0.01, 0.05), at, out.under)
    out.say(at, "library on", f"{name}, from {origin} s")
    out.say(until, "library off", name)


def loops(folder):
    music = {}
    for name in ("calm", "trouble"):
        x, _ = soundfile.read(folder / f"chapter-1-{name}.wav")
        assert abs(len(x) / RATE - BARS * BAR) < 0.01
        music[name] = x * 10 ** ((LEVEL[name] - average(x)) / 20)
    return music


def main(sample, film, songs, out):
    sample, film, out = importlib.import_module(sample), Path(film), Path(out)
    cut, opens, total = timed(sample.CLIPS, film)
    music, told = loops(Path(songs)), {}
    out.mkdir(parents=True, exist_ok=True)
    for side in sample.SIDES:
        if side["pages"] is None:
            mix = today(cut, opens, total, film)
        else:
            mix = Mix(total)
            for c in cut:
                here = {p: t for (name, p), t in opens.items() if name == c["comic"]}
                comic(mix, side["pages"][c["comic"]], here, c["at"] + c["seconds"], music)
        x = mix.sound()
        soundfile.write(out / f"{side['name']}.wav", x, RATE, subtype="FLOAT")
        told[side["name"]] = facts(x, sorted(mix.log))
    for c in cut:
        del c["heard"]
    json.dump(dict(cut=cut, total=total, sides=[{k: s[k] for k in ("name", "label", "note")} for s in sample.SIDES],
                   opens=[(c, p, round(t, 2)) for (c, p), t in opens.items()]), open(out / "cut.json", "w"))
    json.dump(told, open(out / "facts.json", "w"), indent=1)


if __name__ == "__main__":
    main(*sys.argv[1:])
