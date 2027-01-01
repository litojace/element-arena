"""Cumulus laid by hand in a sea of clouds (fogsea.lay's `banks`)."""

# The fog's room ends a little above this (cloud lengths): a bank that is
# higher comes out cut flat, a pale blob without form.
HIGHEST = 1.26
# A heap's round heads: across and deep (of half its size), how wide, how high.
HEADS = ((0.00, 0.10, 0.56, 1.00), (-0.42, 0.00, 0.44, 0.80), (0.40, -0.05, 0.46, 0.86), (-0.74, -0.18, 0.32, 0.56), (0.74, -0.20, 0.34, 0.60),
         (-0.20, -0.48, 0.34, 0.62), (0.22, -0.52, 0.32, 0.56), (0.16, 0.52, 0.34, 0.80), (-0.24, 0.50, 0.32, 0.72))


def heap(x, y, wide, deep, tall):
    """One cumulus as a heap of round heads, the highest in its middle."""
    return tuple((x + a * wide, y + b * deep, r * wide * 1.15, r * deep * 1.5, min(tall, HIGHEST) * up) for a, b, r, up in HEADS)


def heaps(banks):
    return tuple(head for bank in banks for head in heap(*bank))
