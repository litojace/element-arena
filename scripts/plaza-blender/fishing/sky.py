"""Cotton clouds over the hills. The blue behind them is the painter's (air.py)."""
import plazakit  # noqa: F401
import bpy
import clouds

from .view import EYE, FAR, HY, across

FAR_OFF = 150.0
CLOUDS = ((190, 92, 300), (640, 60, 230), (1010, 104, 330), (1890, 66, 250), (2230, 96, 320))  # column, foot row, width


def build():
    for i, (col, row, wide) in enumerate(CLOUDS):
        clouds.cloud(i + 3, 0, 0, 1.0, 26)
        o = bpy.context.scene.objects[-1]
        k = wide * FAR_OFF / FAR
        o.location, o.scale = (across(col, FAR_OFF), FAR_OFF, EYE + (HY - row) * FAR_OFF / FAR), (k, k, k)
