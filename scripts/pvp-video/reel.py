#!/usr/bin/env python3
"""A match Reel (scripts/pvp-video/README.md): a recorded duel, 2v2 or
free-for-all, cut for a phone held upright, in the game's Instagram look
(scripts/instagram).

    python3 scripts/pvp-video/reel.py pvp-video/duel pvp-video/reel/duel-reel.mp4

The folder holds what the steps before made: the phone master
(record.spec.ts VIEW=phone: phone-30fps.mp4, .json and -camera.json),
frames.json (frames.ts) and audio.wav (audio.spec.ts). Reels are filmed in
the phone view only (owner, 8 Dec); a wide master is refused (it is for the
website's clip, direct.py). The Reel is 1080 x 1920 at the recording's
30 fps: the TUSSLETAILS badge, the score by side and a line for the moment
over a window on the game, then an end card. The sound is the game's own,
levelled to -14 LUFS as social video plays.

The window is the phone's screen held sideways, as a player sees the match
(the game's own follow camera, the HUD without the touch controls), cut
tighter around the fight in play and whole across the safe areas for the
match's cards.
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
from camera import motion  # noqa: E402

# The Instagram look's pieces (fonts, halftone, plates, the badge).
spec = importlib.util.spec_from_file_location("make_reel", HERE.parent / "instagram/make-reel.py")
look = importlib.util.module_from_spec(spec)
spec.loader.exec_module(look)
W, H, INK, WHITE, HOT = look.W, look.H, look.INK, look.WHITE, look.HOT
GOLD = "#ffd84a"
# Each way to play keeps its colour (Poster's --mode-* tokens), and a 2v2's
# teams theirs (the match sheet's --team-0 and --team-1), as in the game.
MODE_COLOUR = {"duel": "#7cc6ff", "teams": "#ff8a73", "ffa": "#f58ae0"}
TEAM_COLOUR = ["#7cc4ff", "#ff8a96"]
SEATS = ["me", "p2", "p3", "p4"]

folder, out = Path(sys.argv[1]), Path(sys.argv[2])
END_SECONDS = 3.5

# Reels are filmed in the phone view only (owner, 8 Dec: "ko còn quay bằng
# desktop nữa"): a wide master is for the website's clip (direct.py).
MASTER = "phone-30fps"
if not (folder / f"{MASTER}.json").exists():
    sys.exit(f"{folder}: no phone master ({MASTER}.json). Reels are filmed in the phone "
             "view only (owner, 8 Dec): record.spec.ts with VIEW=phone. A wide master "
             "is for the website's clip (direct.py), not a Reel.")
meta = json.loads((folder / f"{MASTER}.json").read_text())
# The names filmed over the fighters (record.spec.ts writes them, from
# names.json); NAMES=a,b,c,d overrides, and masters from before keep theirs.
NAMES = (os.environ["NAMES"].split(",") if os.environ.get("NAMES")
         else meta.get("names") or "Mochi,Kairo,Pip,Nova".split(","))
data = json.loads((folder / "frames.json").read_text())
frames, tick, players = data["frames"], data["tick"], data["players"]
RITES = data.get("rites", {})
MODE = data.get("mode", "duel")
PARTIAL = data.get("partial", False)
FPS = meta["fps"]
assert FPS == tick, "one snapshot a frame"
master = folder / f"{MASTER}.mp4"
S = meta["scale"]
# A master recorded FROM part way (record.spec.ts FROM, e.g. only the final
# round): its first frame is this frame of the match. The score, the round
# marks and the rites still read the whole match; the Reel starts here, its
# sound trimmed to match.
OFFSET = round((meta.get("from") or 0) * FPS)
# START=<seconds>: the Reel starts that much later into the master (e.g.
# past the countdown's last number, straight into the fight).
SKIP = round(float(os.environ.get("START", 0)) * FPS)
cv = meta["canvas"]  # the court's canvas, CSS pixels

# The phone's screen inside its safe areas (the controls are hidden; the
# score sits top centre), as wide as the Reel's frame allows.
ins, vp = meta["insets"], meta["viewport"]
SCREEN = (ins["left"] * S, 0, (vp["width"] - ins["right"]) * S, vp["height"] * S)
WIN_W = 1000
# The game camera's view each frame (record.spec.ts writes it): with it
# the window is a tighter crop of the screen that follows the fight
# (owner, 8 Dec: the fighters bigger). Without it, the screen whole.
views_file = folder / f"{MASTER}-camera.json"
VIEWS = json.loads(views_file.read_text()) if views_file.exists() else None
if os.environ.get("WHOLE"):
    VIEWS = None
# TIGHT: the crop's width in CSS pixels while play is on (600 of the
# screen's 832 inside its safe areas: the fighters 1.4 times as big).
TIGHT = float(os.environ.get("TIGHT", 600)) if VIEWS else (SCREEN[2] - SCREEN[0]) / S
WIN_H = round(WIN_W * vp["height"] / TIGHT) // 2 * 2
# The window's height sets where the rest sits: the screen whole sits
# lower so the Reel stays balanced (words between y 200 and 1600).
DY = 70 if not VIEWS else 0
WIN_X, WIN_Y = 40, 560 + DY
# A spectator's master (record.spec.ts SPECTATE=1): nobody is "YOU", the
# words say what happens, not whose side it is. A whole-court one
# (WHOLE_COURT=1) has no camera: the Reel cuts its own windows from it,
# one on the fight or two side by side when the fighters split into two
# fights far apart (owner, 8 Dec: "show cả hai giao tranh song song, ...
# còn 2 tướng đánh nhau thì chuyển về 1 khung").
SPECTATE = bool(meta.get("spectate"))
WHOLE_MASTER = bool(meta.get("whole")) and bool(VIEWS)
# One window that zooms (owner, 9 Dec: "Full screen 4 tướng đập nhau rồi
# zoom vào khi 2 tướng gặp nhau, ... zoom ra ... nếu hai tướng cuối di
# chuyển xa ra"): it holds everyone still standing, the whole court when
# they are spread, closer as they meet. SPLIT=1 instead cuts two windows
# side by side when there are two fights far apart.
SPLIT = WHOLE_MASTER and bool(os.environ.get("SPLIT"))
# No zoom (owner, 9 Dec: "ko nên zoom vô nữa để nguyên full screen"): the
# device's whole screen in play too, the game's own score bar and all, in a
# window of the screen's shape. ZOOM=1 brings back the window that zooms.
ZOOM = WHOLE_MASTER and bool(os.environ.get("ZOOM"))
if WHOLE_MASTER and not SPLIT and not ZOOM:
    _tall = WIN_H  # the zooming window's height, which the layout was set for
    WIN_H = round(WIN_W * vp["height"] / vp["width"]) // 2 * 2
    # A shorter window: the whole block (badge, score, line, window, rites)
    # moves down as far as the rites under it allow: their rows (one a
    # fighter, about 62 px, under the round marks) end above y 1590, clear
    # of Instagram's buttons, and never more than 200 lower.
    rows = len(players)
    DY = max(0, min(200, 1590 - (560 + WIN_H + 120 + 62 * rows)))
    WIN_Y = 560 + DY
if WHOLE_MASTER:
    PANE_H, PANE_GAP = 500, 12
    if SPLIT:
        DY = 0
        WIN_H = 2 * PANE_H + PANE_GAP
        WIN_X, WIN_Y = 40, 548

# The seat filmed as "me" (record.spec.ts swaps it in) and the sides.
me_id = SEATS[meta.get("player") or 0]
side = {p["id"]: p.get("side", i) for i, p in enumerate(players)}
SIDES = sorted(set(side.values()), key=lambda s: (not SPECTATE and s != side[me_id], s))  # mine first
members = {s: [p["id"] for p in players if side[p["id"]] == s] for s in SIDES}


def phone_crops():
    """The crop of the phone's screen each frame (centre x and width, CSS
    pixels), eased: TIGHT wide around the fight in play (the fighters the
    game camera shows near the one it follows), and the safe area's whole
    width for the cards (the Reveal, the round's result with its rites,
    the result), letterboxed in the window. The score at the screen's top
    centre stays inside it always."""
    x0, x1 = ins["left"], vp["width"] - ins["right"]
    full = x1 - x0
    mid = vp["width"] / 2
    hud = (mid - 112, mid + 112)  # the score and clock, about 210 wide
    want = []
    for f, fr in enumerate(frames):
        wide = fr["phase"] in ("briefing", "intermission", "finished") and not fr["beat"]
        v = VIEWS[min(max(f - OFFSET, 0), len(VIEWS) - 1)] if VIEWS else []
        if wide or len(v) < 4:
            want.append((mid, full))
            continue
        vx, _, vw, _ = v
        to_screen = lambda wx: cv["x"] + (wx - vx) / vw * cv["width"]
        follow = mid  # the game camera's own target sits about mid-screen
        xs = [to_screen(p["x"]) for p in fr["players"] if p["hp"] > 0 and not p["out"]]
        near = [x for x in xs if abs(x - follow) < TIGHT / 2 + 120] + [follow]
        want.append(((min(near) + max(near)) / 2, TIGHT))
    # Eased (a critically damped spring), then kept inside the safe area
    # with the score inside.
    out, c, vel, dt, omega = [], list(want[0]), [0.0, 0.0], 1 / FPS, 4.0
    for target in want:
        for j in range(2):
            a = omega * omega * (target[j] - c[j]) - 2 * omega * vel[j]
            vel[j] += a * dt
            c[j] += vel[j] * dt
        w = min(max(c[1], TIGHT), full)
        cx = min(max(c[0], x0 + w / 2, hud[1] - w / 2), x1 - w / 2, hud[0] + w / 2)
        out.append((cx, w))
    return out


# No virtual camera: the game's own follows the player; with the game
# camera's views the crop follows the fight within it.
path = phone_crops()
if os.environ.get("DRY"):
    play = [(cx * S, 0, w * S) for cx, w in path]
    print("\n".join(m for m in motion(play) if not m.startswith("y")))
    sys.exit()


# Words -------------------------------------------------------------------------
name = {p["id"]: NAMES[i].upper() for i, p in enumerate(players)}
fighter = {p["id"]: p["fighter"].upper() for p in players}
# A fighter's colour; in a 2v2, its team's, as the game's HUD shows it.
colour = {p["id"]: TEAM_COLOUR[side[p["id"]]] if MODE == "teams" else p["color"]
          for p in players}
side_colour = {s: colour[members[s][0]] for s in SIDES}
side_name = {s: " & ".join(name[i] for i in members[s]) for s in SIDES}
mine = None if SPECTATE else side[me_id]
others = [s for s in SIDES if s != mine] if not SPECTATE else SIDES[1:]


def scores_at(fr):
    """Round wins by side (mine first). Older frames.json: by player."""
    if fr.get("sides"):
        return tuple(fr["sides"][s] for s in SIDES)
    return tuple(fr["scores"][members[s][0]] for s in SIDES)


history = []  # the score after each round
for fr in frames:
    sc = scores_at(fr)
    if not history or history[-1] != sc:
        history.append(sc)
down_two = any(sc[0] == 0 and max(sc[1:]) == 2 for sc in history)
if SPECTATE:
    # Nobody's side is first: the comeback is the winner's, from 0–2.
    _w = history[-1].index(max(history[-1]))
    down_two = MODE != "ffa" and any(h[_w] == 0 and max(h) == 2 for h in history)


def shown_scores(f):
    """The score as the Reel shows it: it changes when the round's card
    comes up, not during the beat before it."""
    while f > 0 and frames[f]["beat"]:
        f -= 1
    return scores_at(frames[f])


FIRST_TO = 3
INTRO_LINE = {"duel": "1V1 DUEL · FIRST TO 3", "teams": "2V2 TEAMS · FIRST TO 3",
              "ffa": "FREE-FOR-ALL · FIRST TO 3"}[MODE]


def took_round(f):
    """The side that took the round just ended at frame f (its card)."""
    sc = shown_scores(f)
    prev = [h for h in history if sum(h) == sum(sc) - 1]
    if not prev:
        return None
    return next((SIDES[k] for k in range(len(SIDES)) if sc[k] > prev[-1][k]), None)


def verb(s, one, many):
    """A side's verb: MOCHI TAKES, MOCHI & PIP TAKE."""
    return one if len(members[s]) == 1 else many


def neutral_line(f):
    """A spectator's line for the moment: what happens, with no side as
    "YOU", and its plate's colour."""
    fr = frames[f]
    sc = shown_scores(f)
    lead = SIDES[sc.index(max(sc))]
    if fr["phase"] == "briefing":
        return INTRO_LINE, MODE_COLOUR[MODE]
    if fr["phase"] == "finished":
        # A reverse sweep: the winner was down 0–2 once.
        k = SIDES.index(lead)
        swept = MODE != "ffa" and any(h[k] == 0 and max(h) == 2 for h in history)
        how = "THE REVERSE SWEEP." if swept else "–".join(map(str, sorted(sc, reverse=True))) + "."
        return f"{side_name[lead]} {verb(lead, 'WINS', 'WIN')}! {how}", HOT
    if fr["phase"] == "intermission":
        took = took_round(f)
        if took is None:  # side 0 is a side, not "none"
            took = lead
        who = side_name[took]
        if MODE == "ffa":
            return f"{who} {verb(took, 'OUTLASTS', 'OUTLAST')} ALL THREE", HOT
        a, b = sorted(sc, reverse=True)
        k = SIDES.index(took)
        if sum(sc) == 1:
            return f"{who} {verb(took, 'DRAWS', 'DRAW')} FIRST BLOOD", HOT
        if a == b == 2:
            return "ALL SQUARE. ONE ROUND LEFT.", HOT
        if a == b:
            return "ALL SQUARE.", HOT
        if sc[k] == 1 and max(sc) == 2:
            return "WAIT. HOLD UP.", HOT
        return f"{who} {verb(took, 'TAKES', 'TAKE')} THE ROUND", HOT
    on = [SIDES[k] for k in range(len(sc)) if sc[k] == FIRST_TO - 1]
    if MODE == "ffa":
        if len(on) == 1:
            return f"MATCH POINT: {side_name[on[0]]}", HOT
        if on:
            return f"MATCH POINT x{len(on)}: " + " · ".join(side_name[s_] for s_ in on), HOT
        return f"ROUND {fr['round']} · LAST ONE STANDING", HOT
    if len(on) == 2:
        return "FINAL ROUND", HOT
    if on:
        return f"MATCH POINT: {side_name[on[0]]}", HOT
    return f"ROUND {fr['round']}", HOT


def line(f):
    """A line for the moment, from the filmed player's side (the game's
    "YOU"), and its plate's colour."""
    if SPECTATE:
        return neutral_line(f)
    fr = frames[f]
    sc = shown_scores(f)
    a, b = sc[0], max(sc[1:])
    lead = SIDES[sc.index(max(sc))]
    if fr["phase"] == "briefing":
        return INTRO_LINE, MODE_COLOUR[MODE]
    if fr["phase"] == "finished":
        how = "THE REVERSE SWEEP." if a > b and down_two else "–".join(map(str, sorted(sc, reverse=True))) + "."
        return f"{side_name[lead]} WIN{'S' if len(members[lead]) == 1 else ''}! {how}", HOT
    if fr["phase"] == "intermission":
        if MODE == "ffa":
            prev = [h for h in history if sum(h) == sum(sc) - 1]
            took = next((SIDES[k] for k in range(len(SIDES)) if prev and sc[k] > prev[-1][k]), lead)
            return (f"{side_name[took]} OUTLASTS ALL THREE" if took == mine
                    else f"{side_name[took]} TAKES THE ROUND"), HOT
        them = side_name[others[0]]
        ours = "OURS" if MODE == "teams" else "YOURS"
        first = f"{them} STRIKE FIRST" if MODE == "teams" else f"{them} STRIKES FIRST"
        return {
            (1, 0): f"OPENING ROUND: {ours}", (2, 0): "2–0 UP. CLOSE IT OUT.",
            (2, 1): "ONE MORE.", (0, 1): first,
            (0, 2): "DOWN 0–2. IT'S OVER… RIGHT?", (1, 2): "WAIT. HOLD UP.",
            (1, 1): "ALL SQUARE.", (2, 2): "ALL SQUARE. ONE ROUND LEFT.",
        }.get((a, b), f"{a}–{b}"), HOT
    if MODE == "ffa":
        on = [SIDES[k] for k in range(len(sc)) if sc[k] == FIRST_TO - 1]
        if len(on) == 1:
            return f"MATCH POINT: {side_name[on[0]]}", HOT
        if on:
            # Several a round from the win: name them all, not the first.
            return f"MATCH POINT x{len(on)}: " + " · ".join(side_name[s_] for s_ in on), HOT
        return f"ROUND {fr['round']} · LAST ONE STANDING", HOT
    if a == 2 and b == 2:
        return "FINAL ROUND", HOT
    if b == 2:
        return "MUST WIN", HOT
    if a == 2:
        return "MATCH POINT", HOT
    return f"ROUND {fr['round']}", HOT


# The frame around the window --------------------------------------------------
def background():
    img = look.halftone(INK, ink_dots=False)
    look.logo(img, 84, 196 + DY)
    d = ImageDraw.Draw(img, "RGBA")
    # The white clipping the window sits in: ink rim, hard shadow.
    x0, y0, x1, y1 = WIN_X, WIN_Y, WIN_X + WIN_W, WIN_Y + WIN_H
    d.rectangle((x0 - 14 + 16, y0 - 14 + 16, x1 + 13 + 16, y1 + 13 + 16), fill=(0, 0, 0, 120))
    d.rectangle((x0 - 14, y0 - 14, x1 + 13, y1 + 13), fill=WHITE)
    return img


def fitted(texts, size, width, gap):
    """Anton at `size`, smaller until the plates side by side fit `width`."""
    d = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    while size > 30:
        fnt = look.anton(size)
        total = sum(d.textlength(t, font=fnt) + 2 * 24 + size * 0.2 for t in texts)
        if total + gap * (len(texts) - 1) <= width:
            return fnt, size
        size -= 2
    return look.anton(size), size


def scoreboard(img, sc, pop):
    """The sides and their round wins: MOCHI 0 – 0 KAIRO in a duel, the two
    teams in a 2v2 (each in its team's colour), the four fighters each with
    their wins in a free-for-all. Under them, the fighters, the filmed
    player's side marked YOU."""
    y, x0 = 300 + DY, 84
    if MODE == "ffa":
        texts = [f"{side_name[s]} {sc[k]}" for k, s in enumerate(SIDES)]
        fnt, size = fitted(texts, 54, W - 2 * x0, 14)
        x = x0
        for k, s in enumerate(SIDES):
            grow = 1 + 0.18 * pop if sc[k] != history[0][k] and pop and sc[k] == max(sc) else 1
            x, bottom = look.plate(img, x, y, texts[k], look.anton(round(size * grow)) if grow > 1 else fnt,
                                   side_colour[s], INK, pad=(18, 8),
                                   shadow=((8, 8), HOT if s == mine else (0, 0, 0, 120)))
            x += 14
        if SPECTATE:
            all_ = " · ".join(fighter[members[s][0]] for s in SIDES)
            look.chip(img, x0 + 8, bottom + 16, all_, look.archivo(24), INK, WHITE)
            return
        cx, _ = look.chip(img, x0 + 8, bottom + 16, f"YOU: {fighter[me_id]}", look.archivo(24), HOT, WHITE)
        rest_ = " · ".join(fighter[members[s][0]] for s in others)
        look.chip(img, cx + 8, bottom + 16, f"VS {rest_}", look.archivo(24), INK, WHITE)
        return
    left, right = side_name[SIDES[0]], side_name[SIDES[1]]
    a, b = sc
    fnt, size = fitted([left, f"{a} – {b}", right], 62, W - 2 * x0, 18)
    x, bottom = look.plate(img, x0, y, left, fnt, side_colour[SIDES[0]], INK,
                           pad=(24, 8), shadow=((8, 8), (0, 0, 0, 120)))
    big = round(size * (1 + 0.18 * pop))
    lift = (big - size) // 2
    x, _ = look.plate(img, x + 18, y - lift, f"{a} – {b}", look.anton(big), WHITE, INK,
                      pad=(24, 8), shadow=((8, 8), HOT))
    look.plate(img, x + 18 + lift, y, right, fnt, side_colour[SIDES[1]], INK,
               pad=(24, 8), shadow=((8, 8), (0, 0, 0, 120)))
    ours = " + ".join(fighter[i] for i in members[SIDES[0]])
    theirs = " + ".join(fighter[i] for i in members[SIDES[1]])
    cx, _ = look.chip(img, 92, bottom + 16, ours, look.archivo(24), WHITE, INK)
    if not SPECTATE:
        cx, _ = look.chip(img, cx + 8, bottom + 16, "YOUR TEAM" if MODE == "teams" else "YOU",
                          look.archivo(24), HOT, WHITE)
    look.chip(img, cx + 8, bottom + 16, f"VS {theirs}", look.archivo(24), INK, WHITE)


# A duel or a 2v2 is best of five; a free-for-all is first to three of four
# (up to nine rounds).
MARKS = 9 if MODE == "ffa" else 5


def rounds_row(img, f):
    """A mark under the window for each round, in its winner's colour."""
    d = ImageDraw.Draw(img)
    won, prev = [], history[0]
    for sc in history[1:]:
        if f >= first_frame_of.get(sc, len(frames)):
            k = next(k for k in range(len(sc)) if sc[k] > prev[k])
            won.append(SIDES[k])
        prev = sc
    step = 74 if MARKS == 5 else 64
    x, y = WIN_X, WIN_Y + WIN_H + 40
    for k in range(MARKS):
        fill = side_colour[won[k]] if k < len(won) else "#2a2a33"
        d.rectangle((x + k * step, y, x + k * step + step - 12, y + 14), fill=fill)
    look.chip(img, x + MARKS * step + 12, y - 12, "FIRST TO 3" if MODE == "ffa" else "BEST OF 5",
              look.archivo(22), INK, "#8a8a96")


def held_rites(f):
    """Every rite each fighter holds at frame f: the filmed player's first,
    then its team-mate, then the rest by seat."""
    # Changed when the round's card comes up, as the score, not during
    # the beat before it (the bots pick the moment the round ends).
    while f > 0 and frames[f]["beat"]:
        f -= 1
    held = {p["id"]: p["rites"] for p in frames[f]["players"]}
    order = sorted(held, key=lambda i: (i != me_id, side[i] != mine, SEATS.index(i)))
    return [(pid, tuple(held[pid])) for pid in order]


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
    fnt, label, right = look.anton(30), look.anton(30), WIN_X + WIN_W
    y = WIN_Y + WIN_H + 84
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

    # Four fighters: two to a line (the four would run off the Reel), each
    # flowing in its half. Two: the k-th rites of both share a column when
    # the columns fit the window's width; otherwise each row flows on its own.
    pairs = len(held) > 2
    columns = [max((slot(r[k]) for _, r in held if k < len(r)), default=0)
               for k in range(max(len(r) for _, r in held))]
    half = WIN_W // 2

    def fighter_row(pid, rites, left, right, y):
        pad = (round(14 + (widest - widths[pid]) / 2), 4)
        _, t, _, b = d.textbbox((0, 0), name[pid], font=fnt)
        x, _ = look.plate(img, left, y + (ICON - (b - t + 8)) // 2, name[pid], fnt,
                          colour[pid], INK, pad=pad)
        start = x = x + 16
        aligned = not pairs and start + sum(columns) <= right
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
        return y + ICON + 12

    if pairs:
        # Four fighters: a line each, the rites' icons only (what each
        # changes is in the break's banner), so a long match's rites stay
        # on the Reel (owner, 8 Dec: checked frame by frame).
        small = 64
        for pid, rites in held:
            pad = (round(14 + (widest - widths[pid]) / 2), 4)
            _, t, _, b = d.textbbox((0, 0), name[pid], font=fnt)
            x, _ = look.plate(img, WIN_X, y + (small - (b - t + 8)) // 2, name[pid], fnt,
                              colour[pid], INK, pad=pad)
            x += 16
            for rid in rites:
                icon = rite_icon(rid)
                if icon is not None:
                    icon = icon.resize((small, small), Image.LANCZOS)
                    img.paste(icon, (int(x), y), icon)
                x += small + 8
            y += small + 10
    else:
        for pid, rites in held:
            y = fighter_row(pid, rites, WIN_X, right, y)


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
    pitch = {"duel": ("1V1 DUELS.", "EVERY ROUND COUNTS."),
             "teams": ("2V2 TEAMS.", "BETTER TOGETHER."),
             "ffa": ("FREE-FOR-ALL.", "LAST ONE STANDING.")}[MODE]
    for text in (("DOWN 0–2?", "NEVER OUT.") if down_two and not PARTIAL else pitch):
        size = 170 if len(text) < 11 else 120
        while d.textlength(text, font=look.anton(size)) > W - 2 * 84:
            size -= 4
        d.text((84, y), text, font=look.anton(size), fill=INK)
        y += 170
    y = 1260
    roster = data.get("roster", {"fighters": 18, "elements": 9})
    kind = "duels" if MODE == "duel" else "battles"
    for text in (f"Real-time creature {kind}: {roster['fighters']} fighters, {roster['elements']} elements.",
                 "Free in your browser, no download."):
        d.text((84, y), text, font=look.archivo(38, 600), fill="#d8d8de")
        y += 54
    _, bottom = look.plate(img, 84, y + 60, "PLAY FREE · LINK IN BIO", look.anton(58), GOLD, INK,
                           pad=(40, 20), shadow=((14, 12), HOT))
    d.text((84, bottom + 36), "play.tussletails.com", font=look.archivo(40, 800), fill=WHITE)
    return img


# The game in the window ----------------------------------------------------------
def view(img, f):
    """What of the recording the window shows at frame f, and how."""
    if WHOLE_MASTER:
        return view_whole(img, f)
    # The phone's screen as a player sees it, its cards and all: the crop
    # that follows the fight, letterboxed when wider than the window.
    cx, w = path[f]
    box = ((cx - w / 2) * S, 0, (cx + w / 2) * S, vp["height"] * S)
    h = min(WIN_H, round(WIN_W * vp["height"] / w))
    part = img.resize((WIN_W, h), Image.LANCZOS, box=box)
    if h == WIN_H:
        return part
    tile = Image.new("RGB", (WIN_W, WIN_H), INK)
    tile.paste(part, (0, (WIN_H - h) // 2))
    return tile


# The whole court's windows (a WHOLE_MASTER) ------------------------------------
# The court as the master shows it: the game camera's one view, fixed.
if WHOLE_MASTER:
    VX, VY, VW, VH = VIEWS[0]
    # The phone's score bar covers the court's top: windows stay below it.
    TOP = VY + 40 * VH / cv["height"]


def to_px(wx, wy):
    """A court point, in the master's pixels."""
    return ((cv["x"] + (wx - VX) / VW * cv["width"]) * S,
            (cv["y"] + (wy - VY) / VH * cv["height"]) * S)


SINGLE = WIN_W / WIN_H if WHOLE_MASTER else 1.0  # a single window's shape
PANE = WIN_W / PANE_H if WHOLE_MASTER else 2.0  # each of two windows'
MARGIN_X, MARGIN_UP, MARGIN_DOWN = 150, 170, 110  # round a fight, court px
SINGLE_MAX = 820  # wider than this, one window would show them too small
# Never closer than this (owner, 9 Dec: the last two "zoom tầm 1.5-1.7 thôi
# cho ko bị dí sát"): at most 1.6 Reel pixels to a court pixel (the whole
# court shows at about 0.65). ZOOM_MAX changes it.
MAX_ZOOM = float(os.environ.get("ZOOM_MAX", 1.6))
MIN_W = WIN_W / MAX_ZOOM


def fit(points, shape):
    """The window (centre x, centre y, width, height, court px) round these
    fighters, of the given shape where the court allows: never past the
    court's edges, and wider than the shape (letterboxed) rather than
    cutting a fighter out."""
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    x0, x1 = min(xs) - MARGIN_X, max(xs) + MARGIN_X
    y0, y1 = min(ys) - MARGIN_UP, max(ys) + MARGIN_DOWN
    w = max(x1 - x0, (y1 - y0) * shape, MIN_W)
    h = w / shape
    max_h = VY + VH - TOP
    if h > max_h:
        h = max_h
    w = min(w, VW)
    cx = min(max((x0 + x1) / 2, VX + w / 2), VX + VW - w / 2)
    cy = min(max((y0 + y1) / 2, TOP + h / 2), VY + VH - h / 2)
    return [cx, cy, w, h]


GAIN = 1.35  # two windows when their fighters show this much bigger


def zoom(rect, w, h):
    """How big the court shows in a w x h window on this rect."""
    return min(w / rect[2], h / rect[3])


def spread(group):
    xs, ys = [p[0] for p in group], [p[1] for p in group]
    return max(max(xs) - min(xs), (max(ys) - min(ys)) * SINGLE)


def halves(ids):
    """The fighters split in two groups, the closest pairing first."""
    ids = list(ids)
    if len(ids) == 2:  # two far apart, a window each until they meet
        return [([ids[0]], [ids[1]])]
    if len(ids) == 4:
        a = ids[0]
        options = [([a, b], [c for c in ids[1:] if c != b]) for b in ids[1:]]
    else:  # three
        options = [([x for x in ids if x != lone], [lone]) for lone in ids]
    return options


def plan_whole():
    """What the window shows each frame: ("screen",) for the cards,
    ("one", rect) on the whole fight, or ("two", top, bottom) on two fights
    far apart; rects eased (a critically damped spring) and the layout held
    a moment before it changes, so the windows don't flicker."""
    plan, layout, held, want_for = [], None, 0, 0
    groups = None
    fell = {}  # fighter -> the frame it fell, kept in frame a moment after
    rects, vel = [], []
    omega, dt = 2.6, 1 / FPS  # an unhurried zoom
    for f, fr in enumerate(frames):
        play = fr["phase"] == "playing"
        if not play:
            plan.append(("screen",))
            layout, rects = None, []
            fell.clear()
            continue
        at = {p["id"]: (p["x"], p["y"]) for p in fr["players"]}
        standing = [p["id"] for p in fr["players"] if p["hp"] > 0 and not p["out"]]
        for p in fr["players"]:
            if p["id"] not in standing:
                fell.setdefault(p["id"], f)
        shown = standing + [i for i, g in fell.items() if f - g < 40 and i not in standing]
        if not shown:
            shown = list(at)
        # The layout wanted: two windows when one would have to stand too far
        # back for everyone standing.
        want = "one"
        best = None
        if len(standing) >= 2:
            # Two windows only where they show the fighters clearly bigger
            # than one window round everyone would (a fight in each half of
            # the court, not a pair at its top and bottom).
            one = zoom(fit([at[i] for i in standing], SINGLE), WIN_W, WIN_H)
            options = halves(standing)
            score = lambda o: min(zoom(fit([at[i] for i in g], PANE), WIN_W, PANE_H) for g in o)
            best = max(options, key=score)
            if groups and sorted(map(sorted, groups)) in [sorted(map(sorted, o)) for o in options] and \
                    score(groups) >= score(best) * 0.8:
                best = groups  # keep the same pairs while they still hold
            if SPLIT and score(best) >= GAIN * one:
                want = "two"
            else:
                best = None
        want_for = want_for + 1 if want != layout else 0
        if layout is None or (want != layout and (
                (want_for >= 18 and held >= 45) or (want == "one" and len(standing) <= 2 and want_for >= 8))):
            layout, held = want, 0
            rects = []
        held += 1
        if layout == "two":
            if best is None:
                options = halves(standing) if len(standing) >= 2 else [(standing, standing)]
                best = min(options, key=lambda o: max(spread([at[i] for i in g]) for g in o))
            # The same group stays in the same window: the top keeps most
            # of its fighters, else the higher group goes on top.
            a, b = list(best[0]), list(best[1])
            if groups and layout == "two":
                if len(set(b) & set(groups[0])) > len(set(a) & set(groups[0])):
                    a, b = b, a
            elif sum(at[i][1] for i in b) / len(b) < sum(at[i][1] for i in a) / len(a):
                a, b = b, a
            groups = (a, b)
            keep = lambda g: [at[i] for i in g] + [at[i] for i in shown if i not in standing and
                                                   min(abs(at[i][0] - at[j][0]) + abs(at[i][1] - at[j][1]) for j in g) < 300]
            targets = [fit(keep(a), PANE), fit(keep(b), PANE)]
        else:
            groups = None
            targets = [fit([at[i] for i in shown], SINGLE)]
        if len(rects) != len(targets):
            rects = [list(t) for t in targets]
            vel = [[0.0] * 4 for _ in targets]
        for r, v, t in zip(rects, vel, targets):
            for j in range(4):
                acc = omega * omega * (t[j] - r[j]) - 2 * omega * v[j]
                v[j] += acc * dt
                r[j] += v[j] * dt
        plan.append(("two", *[tuple(r) for r in rects]) if layout == "two" else ("one", tuple(rects[0])))
    return plan


plan = plan_whole() if WHOLE_MASTER else None

# The last two, a little closer (owner, 10 Dec: "góc quay camera lúc chỉ còn
# 2 tướng cuối ... nên zoom nhẹ vô chứ để xa quá cũng khó tập trung"). The
# whole screen as LAST2 is off, until only two fighters stand in a round
# that began with more (in a 2v2, two in all, not two a side): then the
# window eases in on them, with room round them and their names, at most
# LAST2_MAX times the whole screen. It eases back out to the whole screen
# just before the round's card, so "... TAKES THE ROUND" shows whole.
LAST2 = WHOLE_MASTER and not ZOOM and not SPLIT and bool(os.environ.get("LAST2"))
LAST2_MAX = float(os.environ.get("LAST2_MAX", 1.6))
# A duel follows its two fighters' distance (owner, 14 Dec: "Reel 1v1 chắc
# cho camera quay zoom vô cận xíu nhỉ. Ko nhiều như trong game thật. Lúc hai
# tướng đi xa nhau thì zoom ra lúc xáp vô nhau xáp lá cà thì zoom vô"): the
# same window, on by default for a duel (DUEL_ZOOM=0 turns it off), out to the
# whole screen when they are far apart, in as they meet, never past DUEL_MAX.
# The game's own camera on a phone held sideways shows about 614 of the
# court's height where this whole screen shows 996 (a Pro Max, 956 x 440:
# its world view 1333 x 614), so fighters stand about 1.62 times as big in
# the game; 1.45 stays under it (owner, 14 Dec: "Ok duyệt zoom 1.45").
# It eases slower than LAST2 (a spring
# settling in about 1.2 s) and looks 1 s ahead, as the distance changes all
# round long.
DUEL = WHOLE_MASTER and not ZOOM and not SPLIT and MODE == "duel" and os.environ.get("DUEL_ZOOM", "1") != "0"
DUEL_MAX = float(os.environ.get("DUEL_MAX", 1.45))
if DUEL:
    LAST2 = True


def plan_last2():
    """The crop of the master each frame (centre x, centre y, width,
    height, master px), eased by a critically damped spring that settles in
    about 0.7 s, so the frame never jumps."""
    mw, mh = vp["width"] * S, vp["height"] * S
    whole = [mw / 2, mh / 2, mw, mh]
    shape = mw / mh
    sx = cv["width"] / VW * S  # master px to a court px
    targets, fell, began = [], {}, 0
    for f, fr in enumerate(frames):
        if fr["phase"] != "playing":
            targets.append(whole)
            fell.clear()
            began = 0
            continue
        standing = [p for p in fr["players"] if p["hp"] > 0 and not p["out"]]
        began = began or len(fr["players"])
        for p in fr["players"]:
            if p not in standing:
                fell.setdefault(p["id"], f)
        duel = DUEL and began == 2
        if (began <= 2 and not duel) or len(standing) > 2:
            targets.append(whole)
            continue
        # The two still standing, and a fighter that just fell, a moment.
        keep = standing + [p for p in fr["players"] if p not in standing and f - fell[p["id"]] < 40]
        # Where they are and where they will be over the next 0.5 s (a blink,
        # a swap, a dash), so the window is already wide enough when they go.
        ids = {p["id"] for p in keep}
        ahead = round((1.0 if duel else 0.5) * FPS)
        pts = [to_px(p["x"], p["y"]) for g in range(f, min(f + ahead, len(frames)))
               if frames[g]["phase"] == "playing" for p in frames[g]["players"] if p["id"] in ids]
        x0 = min(x for x, _ in pts) - MARGIN_X * sx
        x1 = max(x for x, _ in pts) + MARGIN_X * sx
        y0 = min(y for _, y in pts) - MARGIN_UP * sx
        y1 = max(y for _, y in pts) + MARGIN_DOWN * sx
        w = max(x1 - x0, (y1 - y0) * shape, mw / (DUEL_MAX if duel else LAST2_MAX))
        w = min(w, mw)
        h = w / shape
        cx = min(max((x0 + x1) / 2, w / 2), mw - w / 2)
        cy = min(max((y0 + y1) / 2, h / 2), mh - h / 2)
        targets.append([cx, cy, w, h])
    # A stretch of two left too short for a calm zoom in and out (under
    # LAST2_MIN seconds before the card) stays on the whole screen: a quick
    # pulse in and out would be the jumpy camera the owner turned down.
    least = round(float(os.environ.get("LAST2_MIN", 2.2)) * FPS)
    f = 0
    while f < len(frames):
        if targets[f] is whole:
            f += 1
            continue
        g = f
        while g < len(frames) and targets[g] is not whole:
            g += 1
        if g - f < least:
            for k in range(f, g):
                targets[k] = whole
        f = g
    # Out to the whole screen before each card: the last 0.7 s of play.
    lead = round((1.2 if DUEL else 0.7) * FPS)  # the slower duel spring needs longer to reach whole
    for f in range(len(frames)):
        if frames[f]["phase"] != "playing":
            for g in range(max(0, f - lead), f):
                if frames[g]["phase"] == "playing":
                    targets[g] = whole
    rect, vel, out = list(whole), [0.0] * 4, []
    omega, dt = (4.0 if DUEL else 7.0), 1 / FPS
    for t in targets:
        for j in range(4):
            acc = omega * omega * (t[j] - rect[j]) - 2 * omega * vel[j]
            vel[j] += acc * dt
            rect[j] += vel[j] * dt
        # Keep the crop's shape and inside the frame however the spring moves.
        w = min(rect[2], mw)
        h = w / shape
        cx = min(max(rect[0], w / 2), mw - w / 2)
        cy = min(max(rect[1], h / 2), mh - h / 2)
        out.append((cx, cy, w, h))
    return out


last2 = plan_last2() if LAST2 else None
if LAST2 and os.environ.get("DRY_LAST2"):
    # How close it goes, how fast it moves, and whether a fighter standing
    # (its body, 40 court px round its centre) ever leaves the window.
    mw = vp["width"] * S
    sx = cv["width"] / VW * S
    worst, cut, steps = 1.0, 0, []
    for f, (r, fr) in enumerate(zip(last2, frames)):
        worst = max(worst, mw / r[2])
        if f:
            steps.append(max(abs(a - b) for a, b in zip(r, last2[f - 1])) / S)
        if fr["phase"] != "playing" or r[2] >= mw - 1:
            continue
        for p in fr["players"]:
            if p["hp"] > 0 and not p["out"]:
                x, y = to_px(p["x"], p["y"])
                m = 40 * sx  # no margin needed where the window meets the screen's edge
                l, t = r[0] - r[2] / 2, r[1] - r[3] / 2
                rr, b = r[0] + r[2] / 2, r[1] + r[3] / 2
                mh = vp["height"] * S
                if not ((l + (m if l > 1 else 0)) <= x <= (rr - (m if rr < mw - 1 else 0)) and
                        (t + (m if t > 1 else 0)) <= y <= (b - (m if b < mh - 1 else 0))):
                    cut += 1
                    if os.environ.get("DRY_LAST2") == "2":
                        print(f, round(f / FPS, 1), p["id"], round(x), round(y), [round(v) for v in r], round(mw / r[2], 2))
    zoomed = sum(1 for r in last2 if r[2] < mw - 1)
    print(f"closest {worst:.2f}x the whole screen; {zoomed} frames closer than whole; "
          f"largest step {max(steps):.1f} css px a frame; fighter-frames outside the window: {cut}")
    sys.exit()


def pane(img, rect, w, h):
    """A window of w x h on this court rect, letterboxed where the rect is
    wider than the window's shape."""
    cx, cy, rw, rh = rect
    x0, y0 = to_px(cx - rw / 2, cy - rh / 2)
    x1, y1 = to_px(cx + rw / 2, cy + rh / 2)
    shape = rw / rh
    if shape <= w / h + 1e-3:
        return img.resize((w, h), Image.LANCZOS, box=(x0, y0, x1, y1))
    ph = round(w / shape)
    tile = Image.new("RGB", (w, h), INK)
    tile.paste(img.resize((w, ph), Image.LANCZOS, box=(x0, y0, x1, y1)), (0, (h - ph) // 2))
    return tile


FADE = 8  # frames a change of layout crossfades over
_fade = {"kind": None, "last": None, "from": None, "at": 0}


def view_whole(img, f):
    """The window at frame f from a whole-court master, crossfading for a
    moment when the layout changes (the cards, one window, two)."""
    if LAST2:
        cx, cy, w, h = last2[min(f, len(last2) - 1)]
        return img.resize((WIN_W, WIN_H), Image.LANCZOS, box=(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2))
    if not ZOOM and not SPLIT:
        # The whole screen, edge to edge (the court runs under the side
        # insets, where nothing else is drawn).
        return img.resize((WIN_W, WIN_H), Image.LANCZOS)
    tile = layout_tile(img, f)
    kind = plan[min(f, len(plan) - 1)][0]
    if _fade["kind"] is not None and kind != _fade["kind"]:
        _fade["from"], _fade["at"] = _fade["last"], f
    _fade["kind"] = kind
    out = tile
    if _fade["from"] is not None and f - _fade["at"] < FADE:
        out = Image.blend(_fade["from"], tile, (f - _fade["at"] + 1) / FADE)
    _fade["last"] = out
    return out


def layout_tile(img, f):
    """The window at frame f from a whole-court master: the phone's screen
    for the cards, else one window or two."""
    step = plan[min(f, len(plan) - 1)]
    if step[0] == "screen":
        box = (ins["left"] * S, 0, (vp["width"] - ins["right"]) * S, vp["height"] * S)
        h = round(WIN_W * (box[3] - box[1]) / (box[2] - box[0]))
        tile = Image.new("RGB", (WIN_W, WIN_H), INK)
        tile.paste(img.resize((WIN_W, h), Image.LANCZOS, box=box), (0, (WIN_H - h) // 2))
        return tile
    if step[0] == "one":
        return pane(img, step[1], WIN_W, WIN_H)
    tile = Image.new("RGB", (WIN_W, WIN_H), WHITE)
    tile.paste(pane(img, step[1], WIN_W, PANE_H), (0, 0))
    tile.paste(pane(img, step[2], WIN_W, PANE_H), (0, PANE_H + PANE_GAP))
    return tile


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
    # Once the player has picked (it waits RITE_DELAY, the bots pick at once).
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
    """The break's rites: whose, its name in the game's gold (a major one
    marked) and what it does. Two picks (a duel) say it in full over the
    window's foot; four (a 2v2, a free-for-all) take a line each, with what
    the rite changes in a few characters. It goes under the window, over
    the rites so far (the phone's own break card is in the window)."""
    rows = sorted(picks, key=lambda x: (x[0] != me_id, side[x[0]] != mine, SEATS.index(x[0])))
    full = len(rows) <= 2
    fnt_text = look.archivo(27, 600)
    blocks = []
    for pid, rid in rows:
        rite = RITES.get(rid, {"name": rid, "text": "", "tier": "minor", "short": ""})
        blocks.append((pid, rite, wrap(rite["text"], fnt_text, WIN_W - 80) if full else []))
    height = 64 + sum(74 + 36 * len(lines) for *_, lines in blocks) + 2
    band = Image.new("RGBA", (WIN_W, height), (13, 13, 15, 228))
    d = ImageDraw.Draw(band)
    d.rectangle((0, 0, WIN_W, 5), fill=GOLD)
    look.chip(band, 36, 18, "RITES PICKED", look.archivo(22), GOLD, INK, pad=(12, 6))
    y = 64
    for pid, rite, lines in blocks:
        x, _ = look.plate(band, 36, y, name[pid], look.anton(36), colour[pid], INK, pad=(16, 4))
        x, _ = look.plate(band, x + 14, y, rite["name"].upper(), look.anton(36), GOLD, INK, pad=(16, 4))
        if rite["tier"] == "major":
            x, _ = look.chip(band, x + 14, y + 8, "MAJOR", look.archivo(20), HOT, WHITE, pad=(10, 6))
        if not full and rite.get("short"):
            l, t, r, b = d.textbbox((0, 0), rite["short"], font=look.anton(32))
            d.text((x + 20 - l, y + 6 - t + (44 - (b - t)) / 2), rite["short"], font=look.anton(32),
                   fill=HOT if rite["tier"] == "major" else WHITE)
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
    sc = shown_scores(f)
    since = f - first_frame_of[sc]
    pop = max(0.0, 1 - since / 8) if since < 8 and any(sc) else 0.0
    picks = rite_picks(f)
    # Under the window, in place of the rites so far.
    # On the phone's short window, always: it would cover the game's card.
    under = bool(picks)
    key = (sc, line(f), round(pop, 2), sum(1 for c in first_frame_of.values() if c <= f),
           tuple(held_rites(f)), under)
    if key not in tops:
        top = base.copy()
        scoreboard(top, sc, pop)
        text, fill = line(f)
        look.plate(top, 84, 452 + DY, text, look.anton(48), fill, INK if fill != HOT else WHITE,
                   pad=(22, 8), shadow=((8, 8), (0, 0, 0, 120)))
        rounds_row(top, f)
        if not under and not SPLIT:  # no room under two windows
            rites_row(top, f)
        tops[key] = top
    frame = tops[key].copy()
    frame.paste(view(img, f), (WIN_X, WIN_Y))
    if picks:
        k = tuple(picks)
        if k not in banners:
            banners[k] = rite_banner(picks)
        band = banners[k]
        at = WIN_Y + WIN_H + 84 if under and not SPLIT else WIN_Y + WIN_H - band.height
        frame.paste(band, (WIN_X, at), band)
    return frame


def preview(seconds):
    """PREVIEW=s1,s2: the Reel at those seconds from the recording's stills
    (STILLS=1, one a second) and the end card, as PNGs beside the output."""
    base, tops = background(), {}
    for t in seconds:
        img = Image.open(folder / f"{MASTER}-stills" / f"{t:03d}.png").convert("RGB")
        compose(img, OFFSET + t * FPS, base, tops).save(out.with_name(f"{out.stem}-{t:03d}.png"))
    end_card().save(out.with_name(f"{out.stem}-end.png"))


def levelled(audio, seconds):
    """The sound's filter: padded to the Reel's length, faded out over the
    end card, raised to -14 LUFS (what Instagram plays at) and its peaks
    held under -1.5 dBTP by a limiter. Measured first: loudnorm in one pass
    guesses as it goes and misses both, and in two it falls back to that
    when the peaks would go over."""
    # The sound may start part way too (audio.spec.ts FROM): trim the rest.
    sound = folder / "audio.json"
    start = (OFFSET + SKIP) / FPS - (json.loads(sound.read_text())["from"] if sound.exists() else 0)
    chain = (f"atrim=start={start:.3f},asetpts=PTS-STARTPTS,apad,atrim=0:{seconds:.3f},"
             f"afade=t=out:st={seconds - 2:.2f}:d=2")
    # 4x oversampled so the limiter sees the peaks between samples, with
    # room under -1.5 for what the AAC encoder adds.
    # LIMIT: the limiter's ceiling (0.708, -3 dBFS); a long Reel whose AAC
    # encode still peaks over -1 dBFS takes a lower one.
    ceiling = float(os.environ.get("LIMIT", 0.708))
    limit = f"aresample=192000,alimiter=limit={ceiling}:attack=1:release=60:level=disabled,aresample=48000"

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
    seconds = (len(frames) - OFFSET - SKIP + round(END_SECONDS * FPS)) / FPS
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
    total = len(frames) - OFFSET - SKIP + round(END_SECONDS * FPS)
    seconds = total / FPS
    audio = folder / "audio.wav"
    cover_only = bool(os.environ.get("COVER_ONLY"))
    enc = None if cover_only else subprocess.Popen(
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
    # The cover: half a second before the last round's deciding blow (the
    # first frame of its beat), so the Reel's score and the game's HUD in it
    # agree and the winner isn't given away; or the middle. COVER=<seconds>
    # on the master's timeline picks another moment; COVER_ONLY=1 makes just
    # the cover, without the video.
    beats = {f for f in range(len(frames)) if frames[f]["beat"]}
    if "COVER" in os.environ:
        cover_at = round(float(os.environ["COVER"]) * FPS)
    elif beats:
        cover_at = max(beats)
        while cover_at - 1 in beats:
            cover_at -= 1
        cover_at = max(OFFSET + SKIP, cover_at - FPS // 2)
    else:
        cover_at = (OFFSET + len(frames)) // 2
    pops = {}
    for f in range(OFFSET, len(frames)):
        raw = dec.stdout.read(size)
        if len(raw) < size:
            break
        if f < OFFSET + SKIP:
            continue
        frame = compose(Image.frombytes("RGB", (MW, MH), raw), f, base, tops)
        if f == cover_at:
            frame.save(out.with_name(out.stem + "-cover.jpg"), quality=92)
            if cover_only:
                dec.terminate()
                print(f"{out.stem}-cover.jpg: frame {f}")
                return
        if cover_only:
            continue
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
