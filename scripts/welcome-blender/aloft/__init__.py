"""What the ship flies through: the sky, the sea of cloud and the small
clouds near us. Each has a module with its `WINDOW` and `painted(layer)`;
one that Blender renders has `CAMERA` and `lay()` as well."""
from . import puffs, sea, sky

MODULES = {"sky": sky, "sea": sea, "clouds": puffs}
RENDERED = {name: m for name, m in MODULES.items() if hasattr(m, "lay")}
