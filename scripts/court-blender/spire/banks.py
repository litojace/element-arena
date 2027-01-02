"""Clouds that hide the feet of what stands round a zone's tower."""
LEVEL, FOOT = -350, -560   # where the clouds' foot lies, and that of what they hide
# Clouds that lie where we want them, x, y, half their width and depth (px) and
# how high. What they hide has to end behind a cloud one SEES: one broad bank
# whose flat top takes the light, a few low lumps on it. Narrow puffs in a row
# shade each other, and what is in the shade is as blue as the sky.
# For a rock: x, y, half the width and depth, all by the rock's own width, and
# how many px it stands above the line where the stone goes out of sight.
COVERS, CLOUD = -240, 122   # that line (drawn px up); a cloud length (px)
PILE = (0.02, 0.42, 1.15, 0.52, 0), (-0.55, 0.34, 0.50, 0.32, 9), (0.52, 0.38, 0.46, 0.30, 6)


def covering(foot, x, y, rx, ry, more):
    """A bank before a thing whose face stands at `foot`: as high as it takes to
    cover it from that line on, however far before it the bank lies."""
    return x, y, rx, ry, (COVERS - LEVEL + (y - ry / 2 - foot) + more) / CLOUD


# The same before a built thing: its walls end in a level line, so the lumps stand
# higher and none as high as the next.
BILLOWS = (0.04, 0.42, 1.15, 0.52, 6), (-0.50, 0.36, 0.42, 0.34, 34), (-0.08, 0.44, 0.34, 0.28, 14), (0.34, 0.38, 0.46, 0.34, 26)


def heaped(x, y, w, pile=PILE):
    """The banks round a rock `w` px wide, most of them in front."""
    return tuple(covering(y, x + w * a, y + w * b, w * rx, w * ry, more) for a, b, rx, ry, more in pile)
