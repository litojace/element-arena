"""The Roots' one hour (the finale): under the ground it is always the same
dark, warm earth with a little of the night's blue in it. The comic draws the
lights people carry live; what is painted only turns its lit side to them."""
from hour import HORIZON, Hour, airs
from paint import Sky

_NEAR, _FAR = airs("#4c4248", 0.42, lift="#16100f", warm="#fff8ec", sun=(0.05, 0.03, 0.0), shade=(0.0, 0.0, 0.015), rich=0.98, ink=(0.085, 0.045, 0.060), bloom=0.5)
DARK = Hour(
    sky=Sky(colours=("#120d16", "#1a131c", "#221922"), bottom=HORIZON, glow="#2a1f28", glow_at=(1800, 500, 500), cloud=("#1a131c", "#221922", "#2a1f28"), veil="#1a131c", stars=0),
    near=_NEAR, far=_FAR, fill=("#cdc6c0", 1.02), sun=((0.42, 0.72, -0.40), 1.15, "#fff0da", 0.3), lit=True)
