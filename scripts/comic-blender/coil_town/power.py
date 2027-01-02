"""Who has the current: the town's west side, its east side, both or none."""
WEST, EAST = frozenset({"west"}), frozenset({"east"})
BOTH, NONE = WEST | EAST, frozenset()
