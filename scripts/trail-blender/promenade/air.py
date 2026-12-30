"""Prism Promenade's air: before, the Glare's noon with the night kept out
west of the arch; after, a rosy dusk with the first stars."""
from camera import FAR, GROUND
from paint import Air, Sky

CAMERAS = {"ground": GROUND, "far": FAR}
NIGHT_LEFT = (0.36, 0.38, 0.70)
DUSK = dict(lift="#0b0512", warm="#fff4f0", sun=(0.12, 0.07, 0.03), shade=(0.02, 0.02, 0.07), rich=1.0, ink=(0.075, 0.040, 0.085), under=0.18)
NOON = dict(lift="#0d0700", warm="#fff6e2", rich=1.06)
AIR = {
    "ground": Air(haze="#b98aa8", near=2.6, far=12.0, least=0.0, most=0.46, bloom=0.85, **DUSK),
    "far": Air(haze="#c48aa4", near=0.0, far=17.0, least=0.12, most=0.66, pen=0.55, **DUSK),
    "ground-before": Air(haze="#f2ead2", near=2.6, far=13.0, least=0.0, most=0.50, bloom=0.50, west=(330, 1560, NIGHT_LEFT), **NOON),
    "far-before": Air(haze="#d6dcec", near=0.0, far=17.0, least=0.18, most=0.76, pen=0.55, west=(330, 1330, NIGHT_LEFT), **NOON),
}
NIGHT = Sky(colours=("#121a3c", "#1e2a58", "#3d4a7c", "#7a6a96", "#c89a94"), bottom=330, glow="#e6b49a", glow_at=(980, 300, 260),
            cloud=("#4a5088", "#7078a8", "#a0a4c8"), veil="#5a6496", stars=700)
SKY = {
    "sky": Sky(colours=("#22285c", "#3f3a78", "#7a5594", "#c57a90", "#f6a276", "#ffd08a"), bottom=326, glow="#ffd894", glow_at=(330, 316, 260),
               cloud=("#a8648e", "#ee907e", "#ffc09a"), veil="#d08a9c", stars=170),
    "sky-before": Sky(colours=("#7f9ed0", "#9db8de", "#c4d4e6", "#f0ead6", "#fff5d8"), bottom=326, glow="#fffbe6", glow_at=(1800, 330, 300),
                      cloud=("#c2c6dc", "#f0ecec", "#fffdf6"), west=(330, 1330, NIGHT)),
}
