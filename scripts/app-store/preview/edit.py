#!/usr/bin/env python3
"""The App Store app previews' edit (README.md here, "The script").

Cuts the filmed shots (app-preview/raw/<device>/*.mp4) into one timeline
joined by dissolves, lays the words over it with fades
(app-preview/overlays/<device>/*.png), puts the game's own match song
under it, faded out at the end, and encodes to App Store Connect's
specification: H.264 High profile, level 4.0, progressive, 30 fps, about
11 Mbps (two passes), AAC stereo 256 kbps at 48 kHz.

    python3 scripts/app-store/preview/edit.py            # both devices
    DEVICES=ipad python3 scripts/app-store/preview/edit.py

Writes app-preview/<device>/tussletails-preview-<device>.mp4 and prints
the timeline (each shot's start in the preview), for the contact sheet and
the poster frame.
"""
import json
import os
import subprocess
import sys

OUT = os.environ.get("OUT", "app-preview")
FPS = 30
DISSOLVE = 0.35  # a crossfade (xfade "fade"; its "dissolve" is a pixel dither)
FADE = 0.3
MUSIC = "apps/client/src/music/pvp.m4a"
SIZES = {"iphone": (1920, 886), "ipad": (1600, 1200)}

# Each cut: the filmed shot, where in it to start and how long it runs
# (seconds, counting the dissolve into the next). The fights' ultimates are
# cued in shots.ts; the cuts keep them in (comments: when they land here).
CUTS = [
    ("ffa", 0.4, 3.0),  # Zap's ultimate at 0.8 s
    ("duel", 1.0, 6.0),  # Pyranda's Chestnut Storm named at 4.6 s, lands by 5.4 s
    ("teams", 0.4, 2.8),  # two ultimates at 0.6 and 2.2 s
    ("ffa", 4.0, 2.9),  # Frost's and Blaze's at 0.6 and 1.4 s
    ("raid", 1.6, 4.6),  # three ultimates at the boss
    ("spire", 0.4, 2.8),
    ("plaza", 0.2, 2.2),  # the stroll down from the fountain
    ("fitting", 0.2, 4.3),  # Rare, then Epic, Legendary, Mythical each 1.2 s
    ("end", 0.0, 3.2),
]
# The words: which overlay, over which cuts (first, last).
CAPTIONS = [
    ("hook", 0, 0),
    ("duel", 1, 1),
    ("modes", 2, 3),
    ("raid", 4, 4),
    ("spire", 5, 6),
    ("fits", 7, 7),
]


def timeline():
    """Each cut's start and end in the preview."""
    t, spans = 0.0, []
    for i, (_, _, dur) in enumerate(CUTS):
        spans.append((t, t + dur))
        t += dur - (DISSOLVE if i < len(CUTS) - 1 else 0)
    return spans, t


def run(cmd):
    print(" ".join(cmd[:6]), "…", file=sys.stderr)
    subprocess.run(cmd, check=True)


def edit(device):
    width, height = SIZES[device]
    raw, over = f"{OUT}/raw/{device}", f"{OUT}/overlays/{device}"
    spans, total = timeline()
    inputs, chains = [], []
    for i, (shot, start, dur) in enumerate(CUTS):
        if shot == "end":
            inputs += ["-loop", "1", "-framerate", str(FPS), "-t", str(dur), "-i", f"{over}/end.png"]
            chains.append(f"[{i}:v]scale={width}:{height},setsar=1,format=yuv420p,fps={FPS}[c{i}]")
        else:
            inputs += ["-ss", f"{start}", "-t", f"{dur}", "-i", f"{raw}/{shot}.mp4"]
            chains.append(
                f"[{i}:v]scale={width}:{height}:flags=lanczos,setsar=1,format=yuv420p,fps={FPS},setpts=PTS-STARTPTS[c{i}]"
            )
    # Dissolves between the cuts.
    prev = "c0"
    for i in range(1, len(CUTS)):
        offset = spans[i][0]
        chains.append(f"[{prev}][c{i}]xfade=transition=fade:duration={DISSOLVE}:offset={offset:.3f}[x{i}]")
        prev = f"x{i}"
    # The words, each faded in and out over its cuts.
    words = [("wordmark", 0, 0)] + CAPTIONS
    n = len(CUTS)
    for k, (name, first, last) in enumerate(words):
        a = spans[first][0] + (0.15 if first == 0 else DISSOLVE)
        b = spans[last][1] - (DISSOLVE + 0.1)
        inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{total:.3f}", "-i", f"{over}/{name}.png"]
        j = n + k
        chains.append(
            f"[{j}:v]format=rgba,fade=t=in:st={a:.3f}:d={FADE}:alpha=1,fade=t=out:st={b - FADE:.3f}:d={FADE}:alpha=1[o{k}]"
        )
        chains.append(f"[{prev}][o{k}]overlay=0:0:format=auto:eof_action=pass[w{k}]")
        prev = f"w{k}"
    chains.append(f"[{prev}]format=yuv420p,trim=duration={total:.3f}[v]")
    # The match song from its top, faded out over the last two seconds,
    # levelled to about -16 LUFS with its peaks under -1.5 dBTP.
    m = n + len(words)
    inputs += ["-i", MUSIC]
    chains.append(
        f"[{m}:a]atrim=0:{total:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.15,afade=t=out:st={total - 2:.3f}:d=2,"
        f"loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[a]"
    )
    # The first pass encodes the picture only: its graph leaves the song out.
    graph = ";".join(chains)
    picture = ";".join(chains[:-1])
    os.makedirs(f"{OUT}/{device}", exist_ok=True)
    dest = f"{OUT}/{device}/tussletails-preview-{device}.mp4"
    log = f"{OUT}/{device}/x264-2pass"
    video = [
        "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.0",
        "-pix_fmt", "yuv420p", "-r", str(FPS), "-b:v", "11M",
        "-maxrate", "12M", "-bufsize", "12M", "-g", str(FPS * 2),
        "-x264-params", "nal-hrd=vbr", "-passlogfile", log,
    ]
    head = ["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex"]
    run([*head, picture, "-map", "[v]", *video, "-pass", "1", "-an", "-f", "mp4", "/dev/null"])
    run([
        *head, graph, "-map", "[v]", "-map", "[a]", *video, "-pass", "2",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", dest,
    ])
    for ext in ("-0.log", "-0.log.mbtree"):
        if os.path.exists(log + ext):
            os.remove(log + ext)
    with open(f"{OUT}/{device}/timeline.json", "w") as f:
        json.dump(
            {"total": round(total, 3), "cuts": [{"shot": c[0], "from": c[1], "start": round(s, 3), "end": round(e, 3)} for c, (s, e) in zip(CUTS, spans)]},
            f, indent=2,
        )
    print(f"{device}: {dest}, {total:.2f} s")


if __name__ == "__main__":
    for device in os.environ.get("DEVICES", "iphone,ipad").split(","):
        edit(device)
