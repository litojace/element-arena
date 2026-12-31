"""Pearlwater Shallows when the sun has just gone down behind the bay
(chapter 2, Driftdock in the evening): the last light low from ahead of us,
the rest from a violet sky."""
import trailkit  # noqa: F401
import model
from paint import Air, Sky

LAST_LIGHT_AT = (1660, 500)  # where it went down, in the picture's units

_LATE = dict(lift="#0a0718", warm="#ffe6d6", sun=(0.16, 0.07, 0.0), shade=(0.02, 0.0, 0.09), rich=1.05, ink=(0.085, 0.050, 0.110))
NEAR_AIR = Air(haze="#b98aa6", near=12.0, far=70.0, least=0.03, most=0.42, pen=0.85, **_LATE)
# The far sea is built a tenth as large and as near as it lies.
FAR_AIR = Air(haze="#c98d9a", near=2.5, far=60.0, least=0.10, most=0.50, pen=0.42, **_LATE)
SKY = Sky(colours=("#2f3a78", "#54509a", "#9a6aa6", "#dd8792", "#f9b07c"), bottom=504, glow="#ffcf94", glow_at=(*LAST_LIGHT_AT, 620),
          cloud=("#5d5390", "#b8719c", "#f0a08e"))
SEA = ((0.0, "#e0a596"), (0.06, "#b0839e"), (0.15, "#75699c"), (0.30, "#4f5689"))
DEEP = "#7f6d9a"


def late():
    model.sun(way=(0.06, -0.92, -0.38), energy=0.9, colour="#ffb08a", angle=0.12)
    model.sky("#8f8ad0", 0.95)
