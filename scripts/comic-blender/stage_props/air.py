"""The props' air: none between them and us but the vale's own light."""
from dataclasses import replace

from trails_end.air import AIR as VALE
from trails_end.air import SKY  # noqa: F401

from .views import WINDOWS

_CLEAR = replace(VALE["mid"], least=0.0, most=0.0)
AIR = {name: _CLEAR for name in WINDOWS} | {
    # Lit from below by the pale ground they stand on.
    "dummy": replace(_CLEAR, lift="#2c2012"),
    "arena_pillar": replace(_CLEAR, lift="#2a1808"),
}
SETTLE = {}
