"""The camp's air: Trail's End's, its cliffs held back in haze behind the faces."""
from dataclasses import replace

from trails_end.air import AIR as VALE, SKY  # noqa: F401

AIR = {"mid": VALE["mid"], "far": replace(VALE["far"], least=0.36)}
SETTLE = {}
