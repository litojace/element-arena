"""Pearlwater Shallows by night (chapter 2's last pages, the first of chapter
3): a full moon ahead of us on the left, everything else from a deep blue sky."""
import trailkit  # noqa: F401
import bpy
import model
from paint import Air, Sky

MOON_AT = (1204, 213)  # where it shows, in the picture's units

_NIGHT = dict(lift="#050a20", warm="#eef2ff", sun=(0.05, 0.07, 0.13), shade=(0.0, 0.01, 0.05), rich=0.84, ink=(0.030, 0.035, 0.085))
NEAR_AIR = Air(haze="#31477f", near=13.0, far=70.0, least=0.02, most=0.50, pen=0.85, **_NIGHT)
# The far shore is built a tenth as large and as near as it lies.
FAR_AIR = Air(haze="#2f4478", near=2.5, far=70.0, least=0.08, most=0.42, pen=0.35, **_NIGHT)
SKY = Sky(colours=("#0f1839", "#16234d", "#1f3064", "#2c427b", "#3d5890"), bottom=504, glow="#8fa8dc", glow_at=(*MOON_AT, 330),
          cloud=("#2c3e72", "#4b639c", "#8ea6d6"), veil="#7f97cc", stars=210)
SEA = ((0.0, "#2f456c"), (0.06, "#1d3052"), (0.15, "#13223f"), (0.30, "#0d1830"))
DEEP = "#15264a"
SHINE = "#cfdcff"


def moonlight(fall=0.40, strong=2.6):
    """`fall`: how steeply it comes down (lower, longer shadows)."""
    model.sun(way=(0.30, -0.80, -fall), energy=strong, colour="#d2ddff", angle=0.02)
    bpy.data.objects["sun"].visible_glossy = False  # its road on the water is painted under the moon we see
    model.sky("#6478ac", 0.66)
