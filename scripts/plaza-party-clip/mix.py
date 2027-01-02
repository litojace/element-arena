"""Puts the film together (README.md): the three phones one over the other, and
the sound of whichever one the words name, made of what that page asked its
AudioManager for (window.__sounds), at the game's own levels.

    python3 scripts/plaza-party-clip/mix.py <CLIP_OUT> <out.mp4>
"""
import glob
import json
import re
import subprocess
import sys
from functools import cache

import numpy as np

RATE = 48000
CLIENT = "apps/client/src/"


def number(path, pattern):
    """A level as the game's code has it now."""
    found = re.search(pattern, open(CLIENT + path).read(), re.S)
    if not found:
        raise SystemExit(f"mix.py: no {pattern!r} in {path}")
    return float(found[1])


# The song and the notes as a new player's phone plays them: each recording's
# own gain, the sliders where they start, and how a held song fades.
SONG = CLIENT + "music/lobby.m4a"
SONG_GAIN = (
    number("music-files.ts", r"lobby: \{[^}]*gain: ([\d.]+)")
    * number("audio.ts", r"MUSIC_DEFAULT = ([\d.]+)") ** 2
)
EFFECTS = (
    number("audio.ts", r"\"arena-effects\"\) \?\? ([\d.]+)")
    * number("audio.ts", r"SFX_GAIN = ([\d.]+)")
)
DOWN = number("audio.ts", r"held \? ([\d.]+) : MUSIC_BACK")
BACK = number("audio.ts", r"MUSIC_BACK[^}]*notes: ([\d.]+)")
# One loudness for the whole film, so a phone's speaker carries it: what is
# loud beside what stays as in the game. No peak may pass LOUDEST (-1 dB).
LOUDER = 3.2
LOUDEST = 10 ** (-1 / 20)

PLAN = json.load(open("scripts/plaza-party-clip/scenes.json"))
SCENES = [(s["from"], s["hear"]) for s in PLAN["scenes"]]


def decoded(path):
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.float32)


@cache
def recording(sound):
    """A sound's file, and its gain as the game plays it."""
    for path in glob.glob(CLIENT + "sounds/files/*.ts"):
        found = re.search(rf'"{sound}": \{{[^}}]*gain: ([\d.]+)', open(path).read())
        if found:
            return decoded(f"{CLIENT}sounds/{sound}.m4a"), float(found[1]) * EFFECTS
    raise SystemExit(f"mix.py: no gain for {sound} in {CLIENT}sounds/files")


def heard(sounds, seconds):
    """What one phone plays over the film."""
    n = int(seconds * RATE)
    # The song, and its level as holdMusic moves it (setTargetAtTime).
    song = np.resize(decoded(SONG), n).astype(np.float64)
    level = np.ones(n)
    holders, value, since, target, tau = set(), 1.0, 0, 1.0, BACK
    changes = [(0, None)] + [(max(0, int(s["at"] * RATE)), s) for s in sounds if "held" in s]
    for i, (at, s) in enumerate(changes):
        end = changes[i + 1][0] if i + 1 < len(changes) else n
        if s:
            (holders.add if s["held"] else holders.discard)(s.get("by", "story"))
            target, tau = (0.0, DOWN) if holders else (1.0, BACK)
        t = np.arange(max(0, min(end, n) - at)) / RATE
        level[at : at + len(t)] = target + (value - target) * np.exp(-t / tau)
        if len(t):
            value = level[at + len(t) - 1]
    out = song * level * SONG_GAIN
    for s in sounds:
        if "sound" not in s or s["at"] < 0:
            continue
        note, gain = recording(s["sound"])
        at = int(s["at"] * RATE)
        x = np.arange(0, len(note) - 1, s["rate"])
        played = np.interp(x, np.arange(len(note)), note) * gain * s["volume"]
        played = played[: max(0, n - at)]
        out[at : at + len(played)] += played
    return out


def main(folder, to):
    film = json.load(open(f"{folder}/sounds.json"))
    seconds, marks = film["frames"] / 30, film["marks"]
    phones = {who: heard(s, seconds) for who, s in film["sounds"].items()}
    starts = [marks[m] if m else 0 for m, _ in SCENES] + [seconds]
    mix = np.zeros(int(seconds * RATE))
    for (_, who), a, b in zip(SCENES, starts, starts[1:]):
        # A short cross-fade from one phone to the next.
        t = np.arange(len(mix)) / RATE
        mix += phones[who] * np.clip((t - a) / 0.15 + 0.5, 0, 1) ** (a > 0) * (
            np.clip((b - t) / 0.15 + 0.5, 0, 1) if b < seconds else 1
        )
    mix *= LOUDER
    peak = float(np.abs(mix).max())
    print(f"peak {20 * np.log10(peak):.1f} dB")
    if peak > LOUDEST:
        raise SystemExit(f"mix.py: the peak passes -1 dB at LOUDER = {LOUDER}: lower it")
    pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes()
    open(f"{folder}/heard.pcm", "wb").write(pcm)

    # Each phone 1080 wide, under its bar (words.mjs draws the bars).
    subprocess.run(["node", "scripts/plaza-party-clip/words.mjs", folder], check=True)
    W, H, BAR, TOP = 1080, 608, 44, 92
    graph = [f"color=c=0x0d0d0f:s={W}x{TOP + 3 * (H + BAR)}:r=30:d={seconds}[v0]"]
    inputs = []
    for i, who in enumerate(PLAN["phones"]):
        inputs += ["-framerate", "30", "-i", f"{folder}/{who}/%04d.jpg"]
        graph.append(f"[{i}:v]scale={W}:{H}:flags=lanczos[p{i}]")
        graph.append(f"[v{i}][p{i}]overlay=0:{TOP + BAR + i * (H + BAR)}[v{i + 1}]")
    for i, (a, b) in enumerate(zip(starts, starts[1:])):
        inputs += ["-i", f"{folder}/words/{i}.png"]
        graph.append(f"[v{i + 3}][{i + 3}:v]overlay=0:0:enable='between(t,{a},{b - 0.001})'[v{i + 4}]")
    sound = 3 + len(SCENES)
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", *inputs]
        + ["-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", f"{folder}/heard.pcm"]
        + ["-filter_complex", ";".join(graph), "-map", f"[v{sound}]", "-map", f"{sound}:a"]
        + ["-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k"]
        + ["-movflags", "+faststart", "-shortest", to],
        check=True,
    )


main(*sys.argv[1:])
