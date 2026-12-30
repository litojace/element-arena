"""Stonefleece Vale's air: late sun from the upper left, golden near us and
lilac far off, a blue sky that warms toward the horizon."""
from camera import FAR, GROUND
from paint import Air, Sky

CAMERAS = {"ground": GROUND, "far": FAR}
AIR = {
    "ground": Air(haze="#e6cfc4", near=2.5, far=16.0, least=0.0, most=0.55, lift="#0d0700", warm="#fff2d4"),
    "far": Air(haze="#d3bdd6", near=0.0, far=17.0, least=0.20, most=0.74, lift="#0d0700", warm="#fff0d6", pen=0.6),
}
SKY = {"sky": Sky(colours=("#6ea6de", "#8fbde8", "#bcd6ec", "#f0dfd0", "#ffe7c4"), bottom=330, glow="#ffefc4", glow_at=(250, 40, 420),
          cloud=("#b7aed6", "#efdfe8", "#fffaf0"))}
