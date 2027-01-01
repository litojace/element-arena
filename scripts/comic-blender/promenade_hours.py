"""Prism Promenade's hours (chapter 5): the midnight its Keeper's Glare holds as
bright as noon, the first real evening, and that night. The colors are the
trail map's (trail-blender/promenade) and the comic's (promenade-palette.ts)."""
from dataclasses import replace

from hour import HORIZON, Hour, airs
from paint import Sky


def _airs(haze, most, **tint):
    """All of glass, stone and rails: the brush keeps its lines straight."""
    return airs(haze, most, wander=0.0, **tint)


_NEAR, _FAR = _airs("#fff1d2", 0.55, lift="#0d0700", warm="#fff6e2", sun=(0.10, 0.07, 0.02), shade=(0.0, 0.01, 0.04), rich=1.10, ink=(0.150, 0.092, 0.070), bloom=1.0)
GLARE = Hour(
    sky=Sky(colours=("#74809f", "#98a4be", "#c0c5d0", "#dfdacd", "#fbf0d4"), bottom=HORIZON + 40, glow="#fffdf2", glow_at=(1980, 430, 720),
            cloud=("#c6cfe0", "#eceae6", "#fffdf4"), veil="#f2f2ee", stars=260),
    near=_NEAR, far=_FAR, fill=("#ece8ea", 0.66),
    # the Keeper's light, down the road from the Atrium's doors: every shade runs toward us
    sun=((0.0, -0.965, -0.262), 5.2, "#fff3dc", 0.07))
# At a front door the Glare comes over the roofs, high and soft.
DOORSTEP = replace(GLARE, near=replace(GLARE.near, sun=(0.05, 0.04, 0.02), warm="#fffaf0"), fill=("#e6e8f4", 0.70), sun=((0.52, 0.55, -0.66), 1.45, "#fff0d8", 0.16))

_NEAR, _FAR = _airs("#cf8f96", 0.46, lift="#0b0512", warm="#fff1ec", sun=(0.12, 0.07, 0.03), shade=(0.02, 0.02, 0.07), rich=1.02, ink=(0.095, 0.050, 0.100), bloom=0.8)
SUNSET = Hour(
    sky=Sky(colours=("#2f3569", "#54467f", "#8a5f94", "#c87a86", "#f39a72", "#ffd58a"), bottom=HORIZON + 30, glow="#ffe0a0", glow_at=(1740, 480, 420),
            cloud=("#8a5f94", "#d98482", "#ffbe90"), veil="#d9857c", stars=130),
    near=_NEAR, far=_FAR, fill=("#9a94e0", 0.62), sun=((0.05, -0.93, -0.36), 2.2, "#ffb480", 0.10))
AFTERGLOW = replace(SUNSET, sky=Sky(colours=("#1c2350", "#343466", "#5d4a80", "#8e6088", "#c87c7e", "#eda878"), bottom=HORIZON + 30, glow="#f2b088", glow_at=(1740, 490, 360),
                                    cloud=("#5a4678", "#9a6a86", "#d99a86"), veil="#8f6488", stars=210))

_NEAR, _FAR = _airs("#4c5590", 0.50, lift="#070a20", warm="#fff0dc", sun=(0.10, 0.06, 0.02), shade=(0.01, 0.01, 0.06), rich=1.0, ink=(0.045, 0.034, 0.085), bloom=0.9)
NIGHT = Hour(
    sky=Sky(colours=("#121a3c", "#18224a", "#222e5c", "#2f3c6e", "#3d4a7c"), bottom=HORIZON + 30, glow="#5a68a8", glow_at=(1814, 316, 420),
            cloud=("#27325f", "#3c487c", "#5c6aa0"), veil="#2c386a", stars=330),
    near=_NEAR, far=_FAR, fill=("#6472c8", 0.24), sun=((-0.45, 0.35, -0.82), 0.34, "#b4c4ff", 0.05), lit=True)  # its lamps are what lights it
# From the Atrium's terrace, over the lit roof: starlight, no moon in sight.
TERRACE = replace(NIGHT, near=replace(NIGHT.near, warm="#f2eeff", sun=(0.05, 0.05, 0.11), shade=(0.01, 0.01, 0.05)), sky=replace(NIGHT.sky, bottom=HORIZON, glow="#38447e", glow_at=(1800, 470, 700), stars=420), fill=("#5c70c8", 0.24), sun=((0.80, 0.32, -0.50), 0.70, "#c4d0ff", 0.05))
# Under the Shade's vines: the Glare stays outside, and that evening hardly counts.
SHADE = replace(GLARE, near=replace(GLARE.near, most=0.12, lift="#0b100c", warm="#fbf8ea", sun=(0.08, 0.07, 0.0), shade=(0.01, 0.03, 0.05), bloom=0.4),
                fill=("#c2cfd8", 0.95), sun=((-0.42, -0.78, -0.46), 2.2, "#fff0c4", 0.08))
SHADE_DUSK = replace(AFTERGLOW, sky=replace(AFTERGLOW.sky, colours=("#0d1334", "#141b46", "#20235a", "#362f6c", "#56407a", "#74507e"), glow_at=(1500, 540, 420), glow="#8f5f86", veil="#4a3c70", stars=380),
                     near=replace(NIGHT.near, most=0.12), fill=("#7f7cc8", 0.30), sun=((-0.3, -0.85, -0.42), 0.35, "#f0a0a0", 0.2), lit=True)
# Inside the Atrium: the window's own light down the hall, dusk in the corners.
ATRIUM = replace(NIGHT, sky=replace(NIGHT.sky, stars=420), near=replace(NIGHT.near, haze="#6a4a64", most=0.30, warm="#fff2e4", sun=(0.09, 0.06, 0.01), shade=(0.02, 0.0, 0.01), ink=(0.110, 0.060, 0.080), bloom=0.7),
                 fill=("#d6d8d2", 0.80), sun=((0.0, -0.94, -0.34), 3.4, "#ffefd0", 0.12))
ATRIUM_DOOR = replace(ATRIUM, near=replace(ATRIUM.near, most=0.0), fill=("#c8a890", 0.6), sun=((0.45, 0.75, -0.45), 1.8, "#ffd9a4", 0.2))
# At the Atrium's own doors the Glare comes out of the gap between them.
DOORS = replace(GLARE, near=replace(GLARE.near, most=0.0, sun=(0.06, 0.05, 0.02), warm="#fffaf0"), fill=("#f0eee8", 0.86), sun=((0.0, -0.93, -0.36), 1.6, "#fff3dc", 0.10))
# Looking east on that evening: night comes up over the Atrium, the last gold falls on it from behind us.
EAST_DUSK = replace(SUNSET, sky=replace(SUNSET.sky, colours=("#1a2150", "#2f3268", "#5a4684", "#8f5e90", "#cf8088", "#eba585"), glow_at=(1800, 520, 700), glow="#f0a48e", stars=260),
                    near=replace(SUNSET.near, most=0.25), fill=("#9088d8", 0.50), sun=((-0.22, 0.92, -0.32), 1.7, "#ffb27c", 0.08))
# The Lancer's Court: the Glare comes low out of the northeast, from the Atrium.
COURT = replace(GLARE, sky=replace(GLARE.sky, glow_at=(2455, 430, 820)), near=replace(GLARE.near, sun=(0.05, 0.04, 0.02), warm="#fffaf0"), fill=("#e4e6f0", 0.80), sun=((-0.36, -0.86, -0.36), 3.1, "#fff6e6", 0.07))
# The Mirror Garden: the Glare stands high ahead of us, off to the right.
GARDEN = replace(GLARE, sky=replace(GLARE.sky, glow_at=(2860, 360, 760)), near=replace(GLARE.near, sun=(0.06, 0.05, 0.02), warm="#fffaf0"), fill=("#e6eaf2", 0.84), sun=((-0.58, -0.56, -0.60), 3.2, "#fff6e4", 0.06))
# The Dojo lies west of it all: the same light, over its fence.
DOJO = replace(GARDEN, sky=replace(GARDEN.sky, glow_at=(2650, 360, 760)))
# At its gate the light is a wall behind the piers: only what comes round them falls on this side,
# and every shadow runs out from the gate's own middle.
GARDEN_GATE = replace(GARDEN, sky=replace(GARDEN.sky, glow_at=(2290, 330, 620)), fill=("#dfe4f0", 0.86), sun=((-0.165, -0.961, -0.22), 9.0, "#fff6e4", 0.10))
