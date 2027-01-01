"""The square's air: Trail's End's, the far land a little paler."""
from trails_end.air import AIR as VALE
from trails_end.air import SKY  # noqa: F401

AIR = {"mid": VALE["mid"], "asleep": VALE["mid"], "far": VALE["far"], "far_shut": VALE["far"]}
SETTLE = {}
# `asleep` is laid over `mid`: only what is not the same in both.
CHANGED = {"asleep": "mid"}
