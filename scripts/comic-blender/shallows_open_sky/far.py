"""The same evening bay with no idol in it, for where the idol stands near us
(shallows-dusk-open)."""
from dataclasses import replace

from shallows_evening.far import BAY
from shallows_sky.bay import build_bay

def build(camera, look_only=False):
    return build_bay(camera, replace(BAY, idol=None, islets=((180, 518, 80, 40, "none"), *BAY.islets[1:])))
