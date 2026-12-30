"""Dozy Heights' air: a peach and violet evening with a crescent moon, over a
sea of cloud that glows where the sun still finds it."""
from camera import FAR, GROUND
from paint import Air, Sky

CAMERAS = {"ground": GROUND, "far": FAR}
EVENING = dict(lift="#0c0512", warm="#fff3e8", sun=(0.26, 0.15, 0.03), shade=(0.02, 0.01, 0.07), rich=1.10, ink=(0.115, 0.060, 0.120),
               sea=("#9a7cc4", "#e2aec6", "#ffe6c4"), bloom=0.55)
AIR = {
    "ground": Air(haze="#e6b0bc", near=2.4, far=10.5, least=0.0, most=0.46, melt=(318, 372), **EVENING),
    "far": Air(haze="#eab6b8", near=0.0, far=15.0, least=0.10, most=0.50, pen=0.55, **EVENING),
}
SKY = {"sky": Sky(colours=("#5a4a9c", "#8264b0", "#bd80b6", "#ec9fa8", "#ffc796", "#ffdca6"), bottom=316, glow="#ffe9b8", glow_at=(260, 250, 330),
                  cloud=("#a47cbc", "#eeb0bc", "#ffe4c0"), veil="#ffc9b4", stars=46)}
