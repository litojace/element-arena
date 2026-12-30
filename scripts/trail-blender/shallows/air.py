"""Pearlwater Shallows' air: a clear afternoon over the sea, the sun from the
upper left, white clouds low over the water and a pale blue haze."""
from camera import FAR, GROUND
from paint import Air, Sky

CAMERAS = {"ground": GROUND, "far": FAR}
AIR = {
    "ground": Air(haze="#cfe6e2", near=3.0, far=8.5, least=0.0, most=0.42, lift="#060808", warm="#fff6e2",
                  sun=(0.26, 0.20, 0.08), shade=(0.0, 0.02, 0.07), melt=(338, 392)),
    "far": Air(haze="#c6e2e6", near=0.5, far=7.0, least=0.10, most=0.66, lift="#060808", warm="#fff6e2",
               sun=(0.26, 0.20, 0.08), shade=(0.0, 0.02, 0.07), pen=0.6),
}
SKY = {"sky": Sky(colours=("#5fa8e2", "#86c2ec", "#b4dcf0", "#dcedea", "#fdf0d6"), bottom=316, glow="#fff4d2", glow_at=(250, 40, 420),
                  cloud=("#a9bfdd", "#e6eef6", "#fffdf6"))}
