"""Trail's End's air: the Vale's own late sun and sky (trail-blender's
vale/air.py), a touch softer and paler than on the map, so that whoever stands
in front stays the most readable thing."""
import trailkit  # noqa: F401
from paint import Air, Sky

# How far the haze begins and ends: in the near land's units, and in the far
# land's, which is built a tenth as large.
AIR = {
    "mid": Air(haze="#eadccb", near=11.0, far=85.0, least=0.05, most=0.46, lift="#0d0700", warm="#fff2d8", pen=0.85, rich=0.93, sun=(0.28, 0.18, 0.04)),
    "far": Air(haze="#d9c6d8", near=16.0, far=58.0, least=0.30, most=0.78, lift="#0d0700", warm="#fff0d6", pen=0.62, rich=0.98),
    "near": Air(haze="#eadccb", near=50.0, far=90.0, least=0.0, most=0.0, lift="#0d0700", warm="#fff2d8", pen=0.9),
    "hole": Air(haze="#eadccb", near=50.0, far=90.0, least=0.0, most=0.0, lift="#0d0700", warm="#fff2d8", pen=0.8),
    "cumulus": Air(haze="#d9c6d8", near=50.0, far=90.0, least=0.0, most=0.0, lift="#0d0700", warm="#fff0d6", pen=0.0, sea=("#b1a7da", "#e6daef", "#fef9f3")),
}
SKY = Sky(colours=("#6aa3dc", "#8abae7", "#b4d2ec", "#e6dcd8", "#ffe9cc"), bottom=500, glow="#ffefc4", glow_at=(260, 120, 620),
          cloud=("#b9b1d6", "#efe0e8", "#fffaf0"))
# How wide the thrown earth thins out into the road, in the frame's units.
SETTLE = {"hole": 16.0}
UPRIGHT = ("cumulus",)  # clouds that stand facing us: all of one as far
