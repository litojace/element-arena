"""Coilworks' air: a night of storm, blue in the west and gold in the east."""
from camera import FAR, GROUND
from paint import Air, Sky

CAMERAS = {"ground": GROUND, "far": FAR}
STORM = dict(lift="#080a1c", warm="#f2f2ff", sun=(0.06, 0.07, 0.10), shade=(0.0, 0.01, 0.04), rich=1.08, ink=(0.035, 0.032, 0.075), under=0.18)
AIR = {
    "ground": Air(haze="#56609a", near=2.6, far=11.0, least=0.0, most=0.55, bloom=0.95, **STORM),
    "far": Air(haze="#59629c", near=0.0, far=11.0, least=0.10, most=0.72, pen=0.6, bloom=1.1, **STORM),
}
GOLD = Sky(colours=("#23244a", "#37345f", "#5a4a74", "#8d6a78", "#d39a68"), bottom=330, glow="#ffcf7a", glow_at=(2850, 300, 420), cloud=("#33325c", "#6a5a7e", "#c79a7c"), veil="#7a6a94")
BLUE = Sky(colours=("#151d42", "#22305f", "#35498a", "#4f6cb4", "#86a8dc"), bottom=330, glow="#9cc6ff", glow_at=(520, 290, 420), cloud=("#222c58", "#40558e", "#84a4dc"), veil="#5a76c0")
SKY = {"sky": Sky(**{**GOLD.__dict__, "west": (1500, 2300, BLUE)})}
