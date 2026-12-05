#!/usr/bin/env python3
"""The duel Reel (scripts/pvp-video/README.md): a recorded duel, cut for a
phone held upright, in the game's Instagram look (scripts/instagram).

    python3 scripts/pvp-video/reel.py pvp-video/duel pvp-video/reel/duel-reel.mp4

The folder holds what the steps before made: wide-30fps.mp4 and .json
(record.spec.ts, FULLPAGE, the player in seat "me"), frames.json
(frames.ts) and audio.wav (audio.spec.ts). The Reel is 1080 x 1920 at the
recording's 30 fps: the TUSSLETAILS badge, the score and a line for the
moment over a square window on the game; the window follows the fight with
the virtual camera (camera.py) and shows the game's own cards whole (the
versus card, the countdown, the round's result with its rite cards, the
match's result). Then an end card. The sound is the game's own, levelled to
-14 LUFS as social video plays.
"""
import importlib.util
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from camera import Camera, motion  # noqa: E402

# The Instagram look's pieces (fonts, halftone, plates, the badge).
spec = importlib.util.spec_from_file_location("make_reel", HERE.parent / "instagram/make-reel.py")
look = importlib.util.module_from_spec(spec)
spec.loader.exec_module(look)
W, H, INK, WHITE, HOT = look.W, look.H, look.INK, look.WHITE, look.HOT
GOLD = "#ffd84a"

folder, out = Path(sys.argv[1]), Path(sys.argv[2])
NAMES = os.environ.get("NAMES", "Mochi,Kairo").split(",")
END_SECONDS = 3.5
# The window on the game: a square under the score, clear of Instagram's
# own buttons along the bottom and the right edge.
WIN, WIN_X, WIN_Y = 972, 54, 560

meta = json.loads((folder / "wide-30fps.json").read_text())
data = json.loads((folder / "frames.json").read_text())
frames, tick, players = data["frames"], data["tick"], data["players"]
RITES = data.get("rites", {})
FPS = meta["fps"]
assert FPS == tick, "one snapshot a frame"
master = folder / "wide-30fps.mp4"
S = meta["scale"]
cv = meta["canvas"]  # the court's canvas, CSS pixels

# World (the 1600 x 900 court, its back wall above) to master pixels: the
# desktop camera fits the court's width, at the canvas's foot.
ZOOM = cv["width"] / 1600


def to_px(x, y):
    return ((cv["x"] + x * ZOOM) * S,
            (cv["y"] + cv["height"] - (900 - y) * ZOOM) * S)


def css_box(x0, y0, x1, y1):
    return (x0 * S, y0 * S, x1 * S, y1 * S)


def square(cx, cy, side):
    return css_box(cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2)


# The game's cards, where the 1600 x 900 page lays them out: the versus
# card and the countdown in the middle, the round's result with its four
# rite cards across (1000 wide), the match's result under its heading.
CENTRE = square(794, 455, 640)
BREAK = css_box(290, 0, 1310, 900)
RESULT = css_box(440, 0, 1160, 720)


def alive_me(fr):
    me = next(p for p in fr["players"] if p["id"] == "me")
    return me["hp"] > 0 and not me["out"]


def following(f):
    fr = frames[f]
    return fr["phase"] == "playing" and not fr["beat"] and alive_me(fr)


# The camera: both fighters (a duel), the court's canvas as its bounds.
first_play = next(i for i, fr in enumerate(frames) if fr["phase"] == "playing")
camera = Camera(frames, tick, FPS, len(frames), to_px,
                css_box(cv["x"], cv["y"], cv["x"] + cv["width"], cv["y"] + cv["height"]),
                1.0, WIN * 1.03, before=first_play, margin=160, ult_margin=220)


def rest(f):
    """Where the camera waits while it does not follow: the middle, under
    the cards and countdowns. None while it follows the fight, and during
    the beat after a knockout, which path_with_hold() holds still."""
    if frames[f]["phase"] == "playing":
        return None
    # As wide as it goes, over the court's middle: where a round starts, so
    # the countdown shows it and the camera has no edge to bump against.
    x0, y0, x1, y1 = camera.bounds
    return camera.clamp((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0)


def path_with_hold():
    """The camera's path, held still from the knockout until the round's
    card: the blow stays where it landed, and when the player is the one
    knocked out, the camera does not wander after the survivor."""
    path = camera.path(rest)
    for f in range(1, len(frames)):
        if frames[f]["phase"] == "playing" and not following(f):
            path[f] = path[f - 1]
    return path


path = path_with_hold()
if os.environ.get("DRY"):
    play = [path[f] for f in range(len(frames)) if following(f)]
    print("\n".join(motion(play)))
    sys.exit()


# Words -------------------------------------------------------------------------
me_id, them_id = "me", next(p["id"] for p in players if p["id"] != "me")
name = {p["id"]: NAMES[i].upper() for i, p in enumerate(players)}
colour = {p["id"]: p["color"] for p in players}
history = []  # the score after each round
for fr in frames:
    s = (fr["scores"][me_id], fr["scores"][them_id])
    if not history or history[-1] != s:
        history.append(s)
down_two = (0, 2) in history


def shown_scores(f):
    """The score as the Reel shows it: it changes when the round's card
    comes up, not during the beat before it."""
    while f > 0 and frames[f]["beat"]:
        f -= 1
    fr = frames[f]
    return fr["scores"][me_id], fr["scores"][them_id]


def line(f):
    """A line for the moment, from the player's side ("YOU" in the game)."""
    fr = frames[f]
    a, b = shown_scores(f)
    them = name[them_id]
    if fr["phase"] == "briefing":
        return "1V1 DUEL · FIRST TO 3"
    if fr["phase"] == "finished":
        winner = name[me_id] if a > b else them
        how = "THE REVERSE SWEEP." if a > b and down_two else f"{max(a, b)}–{min(a, b)}."
        return f"{winner} WINS! {how}"
    if fr["phase"] == "intermission":
        return {
            (1, 0): "OPENING ROUND: YOURS", (2, 0): "2–0 UP. CLOSE IT OUT.",
            (2, 1): "ONE MORE.", (0, 1): f"{them} STRIKES FIRST",
            (0, 2): "DOWN 0–2. IT'S OVER… RIGHT?", (1, 2): "WAIT. HOLD UP.",
            (1, 1): "ALL SQUARE.", (2, 2): "ALL SQUARE. ONE ROUND LEFT.",
        }.get((a, b), f"{a}–{b}")
    if a == 2 and b == 2:
        return "FINAL ROUND"
    if b == 2:
        return "MUST WIN"
    if a == 2:
        return "MATCH POINT"
    return f"ROUND {fr['round']}"


# The frame around the window --------------------------------------------------
def background():
    img = look.halftone(INK, ink_dots=False)
    look.logo(img, 84, 196)
    d = ImageDraw.Draw(img, "RGBA")
    # The white clipping the window sits in: ink rim, hard shadow.
    x0, y0, x1, y1 = WIN_X, WIN_Y, WIN_X + WIN, WIN_Y + WIN
    d.rectangle((x0 - 14 + 16, y0 - 14 + 16, x1 + 13 + 16, y1 + 13 + 16), fill=(0, 0, 0, 120))
    d.rectangle((x0 - 14, y0 - 14, x1 + 13, y1 + 13), fill=WHITE)
    return img


def scoreboard(img, a, b, pop):
    """MOCHI 0 – 0 KAIRO, each name on its fighter's colour."""
    y = 300
    x, bottom = look.plate(img, 84, y, name[me_id], look.anton(62), colour[me_id], INK,
                           pad=(24, 8), shadow=((8, 8), (0, 0, 0, 120)))
    size = round(62 * (1 + 0.18 * pop))
    fnt = look.anton(size)
    lift = (size - 62) // 2
    x, _ = look.plate(img, x + 18, y - lift, f"{a} – {b}", fnt, WHITE, INK,
                      pad=(24, 8), shadow=((8, 8), HOT))
    look.plate(img, x + 18 + lift, y, name[them_id], look.anton(62), colour[them_id], INK,
               pad=(24, 8), shadow=((8, 8), (0, 0, 0, 120)))
    # Under each name, its fighter (the game's), the player's marked YOU.
    cx, _ = look.chip(img, 92, bottom + 16, players[0]["fighter"].upper(), look.archivo(24), WHITE, INK)
    cx, _ = look.chip(img, cx + 8, bottom + 16, "YOU", look.archivo(24), HOT, WHITE)
    look.chip(img, cx + 8, bottom + 16, f"VS {players[1]['fighter'].upper()}", look.archivo(24), INK, WHITE)


def rounds_row(img, f):
    """Five marks under the window, one a round, in its winner's colour."""
    d = ImageDraw.Draw(img)
    won, prev = [], (0, 0)
    for s in history:
        if s == prev:
            continue
        if f >= first_frame_of[s]:
            won.append(me_id if s[0] > prev[0] else them_id)
        prev = s
    x, y = WIN_X, WIN_Y + WIN + 40
    for k in range(5):
        fill = colour[won[k]] if k < len(won) else "#2a2a33"
        d.rectangle((x + k * 74, y, x + k * 74 + 62, y + 14), fill=fill)
    look.chip(img, x + 5 * 74 + 12, y - 12, "BEST OF 5", look.archivo(22), INK, "#8a8a96")


def held_rites(f):
    """Every rite each fighter holds at frame f, the viewer's fighter first."""
    held = {p["id"]: p["rites"] for p in frames[f]["players"]}
    return [(pid, tuple(held[pid])) for pid in sorted(held, key=lambda i: i != me_id)]


ICON = 78  # a rite icon's side in the row, its badge included


def rite_icon(rid):
    """The game's own rite icon (rite-icons.spec.ts), lifted off the black
    and white it was shot on: alpha from how much the two differ."""
    if rid not in rite_icons:
        base = folder / "rite-icons" / rid
        try:
            black = np.asarray(Image.open(f"{base}.black.png").convert("RGB"), float)
            white = np.asarray(Image.open(f"{base}.white.png").convert("RGB"), float)
        except FileNotFoundError:
            rite_icons[rid] = None
            return None
        alpha = np.clip(255 - (white - black).mean(axis=2), 0, 255)
        colour = np.clip(black * 255 / np.maximum(alpha, 1)[..., None], 0, 255)
        rgba = np.dstack([colour, alpha]).astype(np.uint8)
        rite_icons[rid] = Image.fromarray(rgba, "RGBA").resize((ICON, ICON), Image.LANCZOS)
    return rite_icons[rid]


rite_icons = {}


def rites_row(img, f):
    """Under the round marks, all match long: each rite a fighter holds so
    far as the game's rite cards draw it (the icon of the skill it changes,
    a badge for the kind of change) and what it changes in a few characters
    ("5s › 6.5s", "+20%"), so a viewer always knows what each one carries.
    The break's banner says each pick in words."""
    held = held_rites(f)
    if not any(r for _, r in held):
        return
    d = ImageDraw.Draw(img)
    fnt, label, right = look.anton(30), look.anton(30), WIN_X + WIN
    y = WIN_Y + WIN + 84
    look.chip(img, WIN_X, y, "RITES SO FAR", look.archivo(22), GOLD, INK, pad=(12, 6))
    y += 48
    # Both names one width, so the rites start in one column.
    widths = {pid: d.textlength(name[pid], font=fnt) for pid, _ in held}
    widest = max(widths.values())

    def short(rid):
        rite = RITES.get(rid, {"name": rid, "tier": "minor", "short": ""})
        return rite, rite.get("short") or rite["name"].upper()

    def slot(rid):
        return ICON + 8 + d.textlength(short(rid)[1], font=label) + 20

    # The k-th rites of both fighters share a column when the columns fit
    # the window's width; otherwise each row flows on its own.
    columns = [max((slot(r[k]) for _, r in held if k < len(r)), default=0)
               for k in range(max(len(r) for _, r in held))]
    for pid, rites in held:
        pad = (round(14 + (widest - widths[pid]) / 2), 4)
        _, t, _, b = d.textbbox((0, 0), name[pid], font=fnt)
        x, _ = look.plate(img, WIN_X, y + (ICON - (b - t + 8)) // 2, name[pid], fnt,
                          colour[pid], INK, pad=pad)
        start = x = x + 16
        aligned = start + sum(columns) <= right
        for k, rid in enumerate(rites):
            rite, text = short(rid)
            w = columns[k] if aligned else slot(rid)
            if x + slot(rid) > right and x > start:
                x, y = start, y + ICON + 10
            icon = rite_icon(rid)
            if icon is not None:
                img.paste(icon, (int(x), y), icon)
            l, t, r, b = d.textbbox((0, 0), text, font=label)
            ink = HOT if rite["tier"] == "major" else WHITE
            d.text((x + ICON + 8 - l, y + (ICON - (b - t)) / 2 - t), text, font=label, fill=ink)
            x += w
        y += ICON + 12


first_frame_of = {}
for f in range(len(frames)):
    s = shown_scores(f)
    first_frame_of.setdefault(s, f)


def end_card():
    """Gold slab, the badge, the line and where to play (make-reel.py's)."""
    img = look.halftone(INK, ink_dots=False)
    d = ImageDraw.Draw(img, "RGBA")
    d.polygon([(0, 0), (W, 0), (W, 1060), (0, 1160)], fill=GOLD)
    d.polygon([(0, 1170), (W, 1070), (W, 1084), (0, 1184)], fill=WHITE)
    look.logo(img, 84, 300, size=70, text_size=54)
    y = 470
    for text in (("DOWN 0–2?", "NEVER OUT.") if down_two else ("1V1 DUELS.", "EVERY ROUND COUNTS.")):
        d.text((84, y), text, font=look.anton(170 if len(text) < 11 else 120), fill=INK)
        y += 170
    y = 1260
    for text in ("Real-time creature duels: 18 fighters, 9 elements.",
                 "Free in your browser, in open beta."):
        d.text((84, y), text, font=look.archivo(38, 600), fill="#d8d8de")
        y += 54
    _, bottom = look.plate(img, 84, y + 60, "PLAY FREE · LINK IN BIO", look.anton(58), GOLD, INK,
                           pad=(40, 20), shadow=((14, 12), HOT))
    d.text((84, bottom + 36), "play.tussletails.com", font=look.archivo(40, 800), fill=WHITE)
    return img


# The game in the window ----------------------------------------------------------
def view(img, f):
    """What of the recording the window shows at frame f, and how."""
    fr = frames[f]
    if fr["phase"] == "briefing":
        return img.resize((WIN, WIN), Image.LANCZOS, box=CENTRE)
    if fr["phase"] == "finished":
        return img.resize((WIN, WIN), Image.LANCZOS, box=RESULT)
    if fr["phase"] == "intermission":
        # Wider than tall: whole, on the card's own dark above and below.
        x0, y0, x1, y1 = BREAK
        h = round(WIN * (y1 - y0) / (x1 - x0))
        part = img.resize((WIN, h), Image.LANCZOS, box=BREAK)
        edge = part.crop((0, 0, WIN, 6)).resize((1, 1), Image.BOX).getpixel((0, 0))
        tile = Image.new("RGB", (WIN, WIN), edge)
        tile.paste(part, (0, (WIN - h) // 2))
        return tile
    cx, cy, w = path[f]
    return img.resize((WIN, WIN), Image.LANCZOS, box=(cx - w / 2, cy - w / 2, cx + w / 2, cy + w / 2))


# The rites each side took in a break: the game shows them small on its
# cards (1000 px across a 1600 page), so the Reel says them again, large,
# from the player's pick until the next round starts.
last_play, newest = [], {}
seen_play = -1
for f, fr in enumerate(frames):
    if fr["phase"] == "playing" and not fr["beat"]:
        seen_play = f
    last_play.append(seen_play)
picked_at = {}  # (player, rite) -> frame
for f, fr in enumerate(frames):
    for p in fr["players"]:
        for r in p["rites"]:
            picked_at.setdefault((p["id"], r), f)


def rite_picks(f):
    """[(player id, rite id)] taken in this break, once the player has
    picked, while the break and the countdown last."""
    fr = frames[f]
    if fr["phase"] not in ("intermission", "countdown"):
        return None
    picks = []
    for p in fr["players"]:
        new = [r for r in p["rites"] if picked_at[(p["id"], r)] > last_play[f]]
        if new:
            picks.append((p["id"], new[-1]))
    return picks if any(pid == me_id for pid, _ in picks) else None


def wrap(text, fnt, width):
    d = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    lines, line_ = [], ""
    for word in text.split():
        trial = f"{line_} {word}".strip()
        if d.textlength(trial, font=fnt) > width and line_:
            lines.append(line_)
            line_ = word
        else:
            line_ = trial
    return lines + [line_]


def rite_banner(picks):
    """The break's rites over the foot of the window: whose, its name in
    the game's gold (a major one marked) and what it does."""
    rows = sorted(picks, key=lambda x: x[0] != me_id)
    fnt_text = look.archivo(27, 600)
    blocks = []
    for pid, rid in rows:
        rite = RITES.get(rid, {"name": rid, "text": "", "tier": "minor"})
        blocks.append((pid, rite, wrap(rite["text"], fnt_text, WIN - 80)))
    height = 64 + sum(74 + 36 * len(lines) for *_, lines in blocks) + 2
    band = Image.new("RGBA", (WIN, height), (13, 13, 15, 228))
    d = ImageDraw.Draw(band)
    d.rectangle((0, 0, WIN, 5), fill=GOLD)
    look.chip(band, 36, 18, "RITES PICKED", look.archivo(22), GOLD, INK, pad=(12, 6))
    y = 64
    for pid, rite, lines in blocks:
        x, _ = look.plate(band, 36, y, name[pid], look.anton(36), colour[pid], INK, pad=(16, 4))
        x, _ = look.plate(band, x + 14, y, rite["name"].upper(), look.anton(36), GOLD, INK, pad=(16, 4))
        if rite["tier"] == "major":
            look.chip(band, x + 14, y + 8, "MAJOR", look.archivo(20), HOT, WHITE, pad=(10, 6))
        y += 60
        for text in lines:
            d.text((40, y), text, font=fnt_text, fill=WHITE)
            y += 36
        y += 14
    return band


banners = {}


def compose(img, f, base, tops):
    """Reel frame f: the frame around the window (cached while its words
    stay), the game's picture in it."""
    a, b = shown_scores(f)
    since = f - first_frame_of[(a, b)]
    pop = max(0.0, 1 - since / 8) if since < 8 and (a, b) != (0, 0) else 0.0
    key = (a, b, line(f), round(pop, 2), sum(1 for c in first_frame_of.values() if c <= f),
           tuple(held_rites(f)))
    if key not in tops:
        top = base.copy()
        scoreboard(top, a, b, pop)
        look.plate(top, 84, 452, line(f), look.anton(48), HOT, WHITE, pad=(22, 8),
                   shadow=((8, 8), (0, 0, 0, 120)))
        rounds_row(top, f)
        rites_row(top, f)
        tops[key] = top
    frame = tops[key].copy()
    frame.paste(view(img, f), (WIN_X, WIN_Y))
    picks = rite_picks(f)
    if picks:
        k = tuple(picks)
        if k not in banners:
            banners[k] = rite_banner(picks)
        band = banners[k]
        frame.paste(band, (WIN_X, WIN_Y + WIN - band.height), band)
    return frame


def preview(seconds):
    """PREVIEW=s1,s2: the Reel at those seconds from the recording's stills
    (STILLS=1, one a second) and the end card, as PNGs beside the output."""
    base, tops = background(), {}
    for t in seconds:
        img = Image.open(folder / f"wide-{FPS}fps-stills" / f"{t:03d}.png").convert("RGB")
        compose(img, t * FPS, base, tops).save(out.with_name(f"{out.stem}-{t:03d}.png"))
    end_card().save(out.with_name(f"{out.stem}-end.png"))


def levelled(audio, seconds):
    """The sound's filter: padded to the Reel's length, faded out over the
    end card, raised to -14 LUFS (what Instagram plays at) and its peaks
    held under -1.5 dBTP by a limiter. Measured first: loudnorm in one pass
    guesses as it goes and misses both, and in two it falls back to that
    when the peaks would go over."""
    chain = f"apad,atrim=0:{seconds:.3f},afade=t=out:st={seconds - 2:.2f}:d=2"
    # 4x oversampled so the limiter sees the peaks between samples, with
    # room under -1.5 for what the AAC encoder adds.
    limit = "aresample=192000,alimiter=limit=0.708:attack=1:release=60:level=disabled,aresample=48000"

    def loudness(gain):
        log = subprocess.run(
            ["ffmpeg", "-hide_banner", "-nostats", "-i", str(audio), "-af",
             f"{chain},volume={gain:.2f}dB,{limit},ebur128", "-f", "null", "-"],
            capture_output=True, text=True, check=True).stderr
        return float(log[log.rindex("I:"):].split()[1])

    gain = 0.0
    for _ in range(4):  # the limiter takes some back: raise again
        miss = -14 - loudness(gain)
        if abs(miss) < 0.2:
            break
        gain += miss
    return f"{chain},volume={gain:.2f}dB,{limit}"


def remux():
    """MUX=1: the Reel's sound again, its picture kept."""
    seconds = (len(frames) + round(END_SECONDS * FPS)) / FPS
    tmp = out.with_name(out.stem + "-sound.mp4")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(out), "-i", str(folder / "audio.wav"),
         "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", levelled(folder / "audio.wav", seconds),
         "-c:a", "aac", "-b:a", "192k", "-t", f"{seconds:.3f}", "-movflags", "+faststart", str(tmp)],
        check=True)
    tmp.replace(out)


def main():
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height", "-of", "csv=p=0", str(master)],
        capture_output=True, text=True, check=True).stdout.strip().split(",")
    MW, MH = int(probe[0]), int(probe[1])
    out.parent.mkdir(parents=True, exist_ok=True)
    base = background()
    total = len(frames) + round(END_SECONDS * FPS)
    seconds = total / FPS
    audio = folder / "audio.wav"
    enc = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-framerate", str(FPS), "-i", "-",
         *(["-i", str(audio), "-af", levelled(audio, seconds),
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000"] if audio.exists() else []),
         "-t", f"{seconds:.3f}", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
         "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", str(out)],
        stdin=subprocess.PIPE)
    dec = subprocess.Popen(
        ["ffmpeg", "-loglevel", "error", "-i", str(master), "-f", "rawvideo",
         "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    size = MW * MH * 3
    tops = {}
    last = None
    cover_at = next((f for f in range(len(frames)) if frames[f]["beat"] and frames[f]["round"] == 5),
                    len(frames) // 2) + 4
    pops = {}
    for f in range(len(frames)):
        raw = dec.stdout.read(size)
        if len(raw) < size:
            break
        frame = compose(Image.frombytes("RGB", (MW, MH), raw), f, base, tops)
        if f == cover_at:
            frame.save(out.with_name(out.stem + "-cover.jpg"), quality=92)
        enc.stdin.write(frame.tobytes())
        last = frame
        if f % 300 == 0:
            print(f"frame {f}/{total}", flush=True)
    dec.terminate()
    end = end_card()
    fade = 8
    for k in range(round(END_SECONDS * FPS)):
        frame = Image.blend(last, end, min(1.0, (k + 1) / fade)) if k < fade else end
        enc.stdin.write(frame.tobytes())
    enc.stdin.close()
    enc.wait()
    print(f"{out}: {total} frames, {seconds:.1f} s")


if __name__ == "__main__":
    if os.environ.get("MUX"):
        remux()
    elif os.environ.get("PREVIEW"):
        out.parent.mkdir(parents=True, exist_ok=True)
        preview([int(t) for t in os.environ["PREVIEW"].split(",")])
    else:
        main()
