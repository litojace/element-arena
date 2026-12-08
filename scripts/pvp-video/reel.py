#!/usr/bin/env python3
"""A match Reel (scripts/pvp-video/README.md): a recorded duel, 2v2 or
free-for-all, cut for a phone held upright, in the game's Instagram look
(scripts/instagram).

    python3 scripts/pvp-video/reel.py pvp-video/duel pvp-video/reel/duel-reel.mp4

The folder holds what the steps before made: the master (record.spec.ts:
phone-30fps.mp4 and .json, VIEW=phone, the way to film Reels; or
wide-30fps.*, VIEW=wide FULLPAGE), frames.json (frames.ts) and audio.wav
(audio.spec.ts). The Reel is 1080 x 1920 at the recording's 30 fps: the
TUSSLETAILS badge, the score by side and a line for the moment over a
window on the game, then an end card. The sound is the game's own,
levelled to -14 LUFS as social video plays.

From the phone master the window is the phone's screen held sideways, as a
player sees the match (its own follow camera, the HUD without the touch
controls), cut to the safe areas. From the wide master it is a square that
follows the fight with the virtual camera (camera.py) and shows the game's
cards whole.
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
# Each way to play keeps its colour (Poster's --mode-* tokens), and a 2v2's
# teams theirs (the match sheet's --team-0 and --team-1), as in the game.
MODE_COLOUR = {"duel": "#7cc6ff", "teams": "#ff8a73", "ffa": "#f58ae0"}
TEAM_COLOUR = ["#7cc4ff", "#ff8a96"]
SEATS = ["me", "p2", "p3", "p4"]

folder, out = Path(sys.argv[1]), Path(sys.argv[2])
NAMES = os.environ.get("NAMES", "Mochi,Kairo,Pip,Nova").split(",")
END_SECONDS = 3.5

PHONE = (folder / "phone-30fps.json").exists()
MASTER = "phone-30fps" if PHONE else "wide-30fps"
meta = json.loads((folder / f"{MASTER}.json").read_text())
data = json.loads((folder / "frames.json").read_text())
frames, tick, players = data["frames"], data["tick"], data["players"]
RITES = data.get("rites", {})
MODE = data.get("mode", "duel")
PARTIAL = data.get("partial", False)
FPS = meta["fps"]
assert FPS == tick, "one snapshot a frame"
master = folder / f"{MASTER}.mp4"
S = meta["scale"]
cv = meta["canvas"]  # the court's canvas, CSS pixels

if PHONE:
    # The phone's screen inside its safe areas (the controls are hidden;
    # the score sits top centre), as wide as the Reel's frame allows.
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
else:
    DY = 0
    # A square under the score, clear of Instagram's own buttons along the
    # bottom and the right edge.
    WIN_W = WIN_H = 972
    WIN_X, WIN_Y = 54, 560
WIN = WIN_W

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
# Four cards (a 2v2, a free-for-all) are wider: whole, on the card's dark.
REVEAL4 = css_box(220, 0, 1380, 640)
BREAK = css_box(290, 0, 1310, 900)
RESULT = css_box(440, 0, 1160, 720)

# The seat filmed as "me" (record.spec.ts swaps it in) and the sides.
me_id = SEATS[meta.get("player") or 0]
side = {p["id"]: p.get("side", i) for i, p in enumerate(players)}
SIDES = sorted(set(side.values()), key=lambda s: s != side[me_id])  # mine first
members = {s: [p["id"] for p in players if side[p["id"]] == s] for s in SIDES}


def alive_me(fr):
    me = next(p for p in fr["players"] if p["id"] == me_id)
    return me["hp"] > 0 and not me["out"]


def following(f):
    fr = frames[f]
    return fr["phase"] == "playing" and not fr["beat"] and alive_me(fr)


first_play = next(i for i, fr in enumerate(frames) if fr["phase"] == "playing")
if not PHONE:
    # The camera: the fighters, the court's canvas as its bounds.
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
        v = VIEWS[min(f, len(VIEWS) - 1)] if VIEWS else []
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


# The phone needs no virtual camera: the game's own follows the player;
# with the game camera's views its crop follows the fight within it.
path = phone_crops() if PHONE else path_with_hold()
if os.environ.get("DRY"):
    if PHONE:
        play = [(cx * S, 0, w * S) for cx, w in path]
        print("\n".join(m for m in motion(play) if not m.startswith("y")))
        sys.exit()
    play = [path[f] for f in range(len(frames)) if following(f)]
    print("\n".join(motion(play)))
    sys.exit()


# Words -------------------------------------------------------------------------
name = {p["id"]: NAMES[i].upper() for i, p in enumerate(players)}
fighter = {p["id"]: p["fighter"].upper() for p in players}
# A fighter's colour; in a 2v2, its team's, as the game's HUD shows it.
colour = {p["id"]: TEAM_COLOUR[side[p["id"]]] if MODE == "teams" else p["color"]
          for p in players}
side_colour = {s: colour[members[s][0]] for s in SIDES}
side_name = {s: " & ".join(name[i] for i in members[s]) for s in SIDES}
mine = side[me_id]
others = [s for s in SIDES if s != mine]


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


def shown_scores(f):
    """The score as the Reel shows it: it changes when the round's card
    comes up, not during the beat before it."""
    while f > 0 and frames[f]["beat"]:
        f -= 1
    return scores_at(frames[f])


FIRST_TO = 3
INTRO_LINE = {"duel": "1V1 DUEL · FIRST TO 3", "teams": "2V2 TEAMS · FIRST TO 3",
              "ffa": "FREE-FOR-ALL · FIRST TO 3"}[MODE]


def line(f):
    """A line for the moment, from the filmed player's side (the game's
    "YOU"), and its plate's colour."""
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
        if max(sc) == FIRST_TO - 1:
            return f"MATCH POINT: {side_name[lead]}", HOT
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
        for k in range(0, len(held), 2):
            y = max(fighter_row(pid, rites, WIN_X + j * half, WIN_X + (j + 1) * half - 12, y)
                    for j, (pid, rites) in enumerate(held[k:k + 2]))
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
                 "Free in your browser, in open beta."):
        d.text((84, y), text, font=look.archivo(38, 600), fill="#d8d8de")
        y += 54
    _, bottom = look.plate(img, 84, y + 60, "PLAY FREE · LINK IN BIO", look.anton(58), GOLD, INK,
                           pad=(40, 20), shadow=((14, 12), HOT))
    d.text((84, bottom + 36), "play.tussletails.com", font=look.archivo(40, 800), fill=WHITE)
    return img


# The game in the window ----------------------------------------------------------
def letterbox(img, box):
    """A part wider than tall, whole in the square window, on the card's
    own dark above and below."""
    x0, y0, x1, y1 = box
    h = round(WIN * (y1 - y0) / (x1 - x0))
    part = img.resize((WIN, h), Image.LANCZOS, box=box)
    edge = part.crop((0, 0, WIN, 6)).resize((1, 1), Image.BOX).getpixel((0, 0))
    tile = Image.new("RGB", (WIN, WIN), edge)
    tile.paste(part, (0, (WIN - h) // 2))
    return tile


def view(img, f):
    """What of the recording the window shows at frame f, and how."""
    fr = frames[f]
    if PHONE:
        # The phone's screen as a player sees it, its cards and all: the
        # crop that follows the fight, letterboxed when wider than the window.
        cx, w = path[f]
        box = ((cx - w / 2) * S, 0, (cx + w / 2) * S, vp["height"] * S)
        h = min(WIN_H, round(WIN_W * vp["height"] / w))
        part = img.resize((WIN_W, h), Image.LANCZOS, box=box)
        if h == WIN_H:
            return part
        tile = Image.new("RGB", (WIN_W, WIN_H), INK)
        tile.paste(part, (0, (WIN_H - h) // 2))
        return tile
    if fr["phase"] == "briefing":
        if len(players) > 2:
            return letterbox(img, REVEAL4)
        return img.resize((WIN, WIN), Image.LANCZOS, box=CENTRE)
    if fr["phase"] == "finished":
        return img.resize((WIN, WIN), Image.LANCZOS, box=RESULT)
    if fr["phase"] == "intermission":
        return letterbox(img, BREAK)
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
    the rite changes in a few characters. On the phone master it goes under
    the window, over the rites so far (the phone's own break card is in the
    window); on the wide one over the window's foot."""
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
    # Under the phone's short window, in place of the rites so far; over
    # the foot of the wide master's square one.
    # On the phone's short window, always: it would cover the game's card.
    under = bool(picks) and PHONE
    key = (sc, line(f), round(pop, 2), sum(1 for c in first_frame_of.values() if c <= f),
           tuple(held_rites(f)), under)
    if key not in tops:
        top = base.copy()
        scoreboard(top, sc, pop)
        text, fill = line(f)
        look.plate(top, 84, 452 + DY, text, look.anton(48), fill, INK if fill != HOT else WHITE,
                   pad=(22, 8), shadow=((8, 8), (0, 0, 0, 120)))
        rounds_row(top, f)
        if not under:
            rites_row(top, f)
        tops[key] = top
    frame = tops[key].copy()
    frame.paste(view(img, f), (WIN_X, WIN_Y))
    if picks:
        k = tuple(picks)
        if k not in banners:
            banners[k] = rite_banner(picks)
        band = banners[k]
        at = WIN_Y + WIN_H + 84 if under else WIN_Y + WIN_H - band.height
        frame.paste(band, (WIN_X, at), band)
    return frame


def preview(seconds):
    """PREVIEW=s1,s2: the Reel at those seconds from the recording's stills
    (STILLS=1, one a second) and the end card, as PNGs beside the output."""
    base, tops = background(), {}
    for t in seconds:
        img = Image.open(folder / f"{MASTER}-stills" / f"{t:03d}.png").convert("RGB")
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
    # The cover: the last round's blow, as play (the beat), or the middle.
    beats = [f for f in range(len(frames)) if frames[f]["beat"]]
    cover_at = (beats[-1] - 2 if beats else len(frames) // 2)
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
