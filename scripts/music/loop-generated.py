"""Cuts the songs made with ElevenLabs Music to loop: pvp-funk, pvp-hero,
lobby-stroll, raid-charge and spire-climb (docs/music.md, "The ElevenLabs
songs").

    python3 scripts/music/loop-generated.py <song> <its .mp3> <folder>

writes <folder>/<song>.m4a, the file the game ships, and <song>-joint.wav:
the last 8 s, then the first 8 s, as the encoded file plays them.
"""

import hashlib
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from loop_kit import RATE, ring_over_joint, room_tail


@dataclass
class Cut:
    sha256: str  # the ElevenLabs file it was measured on
    bpm: float
    first_bar: int  # counted from 0, at the file's start
    bars: int
    gain_db: float
    ring: bool = False  # the last bar rings on over the joint


CUTS = {
    # From the band's entry to the last fill: the quiet four-bar intro and
    # the outro are left out. The fill lands on the groove, as it does after
    # each 8 bars inside the song.
    "pvp-funk": Cut(
        "bd9b4fa253ac2e287ee06b321e77a30855910e21ca3acdf87183da3f7a963f18",
        bpm=128,
        first_bar=4,
        bars=88,
        gain_db=-3.3,
    ),
    # The whole song. It has no ending: the chorus stops at bar 120, on the
    # last chord of its round of four, and bar 1 starts the round again.
    "pvp-hero": Cut(
        "7c2a5dc61ddd2d5e54a33872fd94273fa7e667be7b82163ab25338434f9d7bc0",
        bpm=160,
        first_bar=0,
        bars=120,
        gain_db=-5.5,
        ring=True,
    ),
    # Sixteen rounds of its four chords, from the bass's entry to the bar
    # before the ending. The quiet eight-bar intro is left out.
    "lobby-stroll": Cut(
        "ecc69ea53d55d266fd221a0e1fcc6ddfb19f83ab15c8a949649f7b6a385e0ce9",
        bpm=100,
        first_bar=8,
        bars=64,
        gain_db=-2.6,
    ),
    # Twelve phrases of 8 bars, from the first full one to the bar before the
    # last hit. The peak falls back to a lighter phrase, as it does at bar 40.
    "raid-charge": Cut(
        "c81ede5821297912062a0c4a0ee7cf038d1ce53b060a13883cb6efc5928b79be",
        bpm=144,
        first_bar=8,
        bars=96,
        gain_db=-4.5,
    ),
    # The whole song but its last hit. Bar 80 is a one-bar break, so the 97
    # bars still end on the last chord of a round of four.
    "spire-climb": Cut(
        "f0615e459f48cccaf9a17ff6f4feea5316d8fa88a82daf40bba080ed54203ae4",
        bpm=132,
        first_bar=0,
        bars=97,
        gain_db=-4.0,
    ),
}
# The cut sits this long before the downbeat, clear of its attack.
BEFORE_BEAT = 0.006
FADE = 0.005
# An AAC frame. A loop of whole frames has no padding after it, which a
# decoder that skips the file's end trim would play as a gap at the joint.
FRAME = 1024
# Rounding to whole frames may move the beat this much at the joint; past it
# the loop is stretched to fit instead.
GRID_SLIP = 0.002


def decode(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ar", str(RATE), "-ac", "2"]
        + ["-f", "f32le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).astype(float)


def ffmpeg_write(samples, path, *codec):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2"]
        + ["-i", "-", *codec, str(path)],
        input=samples.astype("<f4").tobytes(),
        check=True,
    )


def stretch(loop, length):
    """`loop`, which repeats, over `length` samples: a hair slower or faster
    (at most half a frame in minutes, a tenth of a cent)."""
    spectrum = np.fft.rfft(loop, axis=0)[: length // 2 + 1]
    return np.fft.irfft(spectrum, length, axis=0) * (length / len(loop))


def cut_loop(song, cut):
    bar = 4 * 60 / cut.bpm
    exact = round(cut.bars * bar * RATE)
    whole = round(exact / FRAME) * FRAME
    fits = abs(whole - exact) <= GRID_SLIP * RATE
    length = whole if fits else exact
    fade = int(FADE * RATE)
    down = np.linspace(1, 0, fade)[:, None]
    start = round((cut.first_bar * bar - BEFORE_BEAT) * RATE)
    loop = song[max(start, 0) :][:length].copy()
    if length - len(loop) >= FRAME:
        raise ValueError(f"the song is {length - len(loop)} frames short")
    loop[-fade:] *= down
    if start >= fade:
        # The end runs into what comes just before the start.
        loop[-fade:] += song[start - fade : start] * (1 - down)
    else:
        # The song starts inside its first attack: nothing comes before it,
        # so half a millisecond brings it in from zero.
        attack = int(0.0005 * RATE)
        loop[:attack] *= np.linspace(0, 1, attack)[:, None]
    loop = np.pad(loop, ((0, length - len(loop)), (0, 0)))
    if cut.ring:
        last = round(bar * RATE)
        send = loop[-last:] * np.linspace(0, 1, last)[:, None]
        ring_over_joint(loop, send, room_tail(send, 2.0, 1.6, -9))
    if not fits:
        loop = stretch(loop, whole)
    return loop * 10 ** (cut.gain_db / 20)


def main(name, source, folder):
    cut = CUTS[name]
    found = hashlib.sha256(Path(source).read_bytes()).hexdigest()
    if found != cut.sha256:
        raise SystemExit(f"{source} is not {name}'s source (sha256 {found})")
    out = Path(folder) / f"{name}.m4a"
    loop = cut_loop(decode(source), cut)
    ffmpeg_write(loop, out, "-c:a", "aac", "-b:a", "124k", "-movflags", "+faststart")
    played = decode(str(out))[: len(loop)]
    ffmpeg_write(
        np.concatenate([played[-8 * RATE :], played[: 8 * RATE]]),
        out.with_name(f"{name}-joint.wav"),
    )
    print(
        f"{name}: {len(loop) / RATE:.3f} s,"
        f" step at the joint {abs(loop[0] - loop[-1]).max():.4f},"
        f" peak {abs(loop).max():.3f}"
    )


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in CUTS:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
