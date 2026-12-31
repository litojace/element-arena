"""The storm cloud the fog is heaped into. 1 is its half width; x goes
right, y down from its foot, z toward us. A cloud is a heap and, before
it, a belly: each sways by itself in the fight."""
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
    seed: int
    parts: tuple = field(default_factory=tuple)


# A tall heap: one great tower, its shoulder, and a heavy sagging belly.
CLOUD = Cloud(5, (
    Part("heap", (Puff(-0.15, -0.36, 0.33), Puff(-0.36, -0.22, 0.25), Puff(0.08, -0.25, 0.25), Puff(-0.05, -0.54, 0.17), Puff(-0.27, -0.50, 0.15), Puff(0.17, -0.15, 0.17, 0.14),
                  Puff(0.38, -0.20, 0.27, 0.05), Puff(0.62, -0.11, 0.20, 0.05), Puff(0.81, -0.03, 0.12, 0.05), Puff(0.50, -0.33, 0.14, 0.03),
                  Puff(-0.56, -0.13, 0.22, 0.10), Puff(-0.77, -0.04, 0.14, 0.10), Puff(-0.40, -0.06, 0.20, 0.14), Puff(-0.64, -0.27, 0.12, 0.08))),
    Part("belly", (Puff(-0.45, 0.02, 0.17, 0.12, 0.60), Puff(-0.22, 0.04, 0.24, 0.18, 0.70), Puff(0.06, -0.01, 0.22, 0.16, 0.6), Puff(0.34, 0.03, 0.21, 0.14, 0.60), Puff(0.60, 0.00, 0.15, 0.10, 0.55)),
         (Wisp(-0.34, 0.10, 0.34, 0.13, 0.055), Wisp(0.05, 0.08, 0.26, 0.12, 0.04), Wisp(0.34, 0.10, 0.44, 0.12, 0.055))),
))
