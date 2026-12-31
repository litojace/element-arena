"""Candlewax Peaks' air: the last of the sunset, burnt orange along the
horizon and violet above it."""
from camera import FAR, GROUND
from paint import Air, Sky

CAMERAS = {"ground": GROUND, "far": FAR}
LOW_SUN = dict(lift="#0c0408", warm="#fff0dc", sun=(0.16, 0.07, 0.0), shade=(0.03, 0.0, 0.06), rich=1.06, ink=(0.085, 0.040, 0.060))
AIR = {
    "ground": Air(haze="#e0a08c", near=2.8, far=12.0, least=0.0, most=0.42, bloom=0.75, **LOW_SUN),
    "far": Air(haze="#e08a78", near=0.0, far=17.0, least=0.10, most=0.60, pen=0.55, bloom=0.8, **LOW_SUN),
}
SKY = {"sky": Sky(colours=("#3c2766", "#6c3578", "#ae4a78", "#ea6e58", "#ffa550", "#ffd886"), bottom=326, glow="#ffe39a", glow_at=(900, 322, 420),
                  cloud=("#9c4a78", "#f08468", "#ffc890"), veil="#d8708a", stars=130)}
