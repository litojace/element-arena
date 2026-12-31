"""Inkwell Gardens' air: a clear violet night, mist low over the far hills,
a crescent moon, and lamps that shine into the dark."""
from camera import FAR, GROUND
from paint import Air, Sky

CAMERAS = {"ground": GROUND, "far": FAR}
NIGHT = dict(lift="#07061a", warm="#f0ecff", sun=(0.06, 0.07, 0.16), shade=(0.02, 0.01, 0.06), rich=1.12, ink=(0.030, 0.018, 0.060), under=0.16)
AIR = {
    "ground": Air(haze="#5a4f9c", near=2.0, far=9.5, least=0.0, most=0.62, bloom=0.85, **NIGHT),
    "far": Air(haze="#7a66b6", near=0.0, far=15.0, least=0.18, most=0.80, pen=0.55, bloom=1.0, **NIGHT),
}
SKY = {"sky": Sky(colours=("#17143f", "#251f60", "#40358a", "#6c57ab", "#b189c6"), bottom=330, glow="#8f86dc", glow_at=(720, 122, 210),
                  cloud=("#3a3180", "#6256ac", "#a598dc"), veil="#8478c8", stars=190)}
