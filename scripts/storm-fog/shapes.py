"""The storm clouds the fog is heaped into. 1 is a cloud's half width; x goes
right, y down from its foot, z toward us. A cloud is a few parts that gather,
sway and thin each by itself in the fight, back to front."""
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Puff:
    x: float
    y: float
    r: float
    z: float = 0.0
    flat: float = 1.0  # its height for its width


@dataclass(frozen=True)
class Wisp:
    """Torn off the belly: it drops, then trails off level with the wind."""
    x: float
    y: float
    across: float
    down: float
    thick: float


@dataclass(frozen=True)
class Part:
    name: str
    puffs: tuple
    wisps: tuple = ()


@dataclass(frozen=True)
class Cloud:
    name: str
    seed: int
    parts: tuple = field(default_factory=tuple)


# A: a tall heap: one great tower, its shoulder, and a heavy sagging belly.
HEAP = Cloud("heap", 5, (
    Part("tower", (Puff(-0.15, -0.36, 0.33), Puff(-0.36, -0.22, 0.25), Puff(0.08, -0.25, 0.25), Puff(-0.05, -0.54, 0.17), Puff(-0.27, -0.50, 0.15), Puff(0.17, -0.15, 0.17, 0.14))),
    Part("right", (Puff(0.38, -0.20, 0.27, 0.05), Puff(0.62, -0.11, 0.20, 0.05), Puff(0.81, -0.03, 0.12, 0.05), Puff(0.50, -0.33, 0.14, 0.03))),
    Part("left", (Puff(-0.56, -0.13, 0.22, 0.10), Puff(-0.77, -0.04, 0.14, 0.10), Puff(-0.40, -0.06, 0.20, 0.14), Puff(-0.64, -0.27, 0.12, 0.08))),
    Part("belly", (Puff(-0.45, 0.02, 0.17, 0.12, 0.60), Puff(-0.22, 0.04, 0.24, 0.18, 0.70), Puff(0.06, -0.01, 0.22, 0.16, 0.6), Puff(0.34, 0.03, 0.21, 0.14, 0.60), Puff(0.60, 0.00, 0.15, 0.10, 0.55)),
         (Wisp(-0.34, 0.10, 0.34, 0.13, 0.055), Wisp(0.05, 0.08, 0.26, 0.12, 0.04), Wisp(0.34, 0.10, 0.44, 0.12, 0.055))),
))
# B: a low, wide storm front, its belly blown out into long wisps.
FRONT = Cloud("front", 11, (
    Part("tower", (Puff(-0.28, -0.25, 0.29, 0, 0.78), Puff(0.02, -0.23, 0.27, 0, 0.74), Puff(-0.52, -0.16, 0.2, 0, 0.8), Puff(-0.14, -0.36, 0.17, 0, 0.8), Puff(0.20, -0.17, 0.17, 0.10, 0.8))),
    Part("right", (Puff(0.32, -0.17, 0.26, 0.05, 0.72), Puff(0.58, -0.10, 0.21, 0.05, 0.66), Puff(0.80, -0.04, 0.14, 0.05, 0.6))),
    Part("left", (Puff(-0.62, -0.07, 0.20, 0.10, 0.66), Puff(-0.83, -0.02, 0.12, 0.10, 0.6), Puff(-0.36, -0.05, 0.22, 0.14, 0.62))),
    Part("belly", (Puff(-0.56, 0.01, 0.19, 0.12, 0.45), Puff(-0.28, 0.03, 0.25, 0.18, 0.44), Puff(0.04, 0.0, 0.25, 0.16, 0.46), Puff(0.36, 0.02, 0.24, 0.14, 0.44), Puff(0.64, -0.01, 0.17, 0.10, 0.45)),
         (Wisp(-0.70, 0.04, 0.52, 0.12, 0.04), Wisp(-0.36, 0.07, 0.62, 0.14, 0.05), Wisp(0.08, 0.05, 0.50, 0.10, 0.04), Wisp(0.36, 0.06, 0.66, 0.12, 0.05), Wisp(0.62, -0.02, 0.50, 0.07, 0.035))),
))
CLOUDS = (HEAP, FRONT)
