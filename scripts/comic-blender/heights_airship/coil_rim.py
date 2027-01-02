"""The near side of the coil of rope on the deck (cargo.py's `coil`), as the
deck's picture shows it, in units of its frame (3600 x 900): over who lies
down in the coil (heights-coil-rim, by pictures.py's TRACED)."""

# Along the near turn's top, where you see down into the coil, left to right.
INTO_THE_COIL = [
    (1583.0, 682.0), (1592.5, 684.8), (1610.0, 688.2), (1630.0, 691.2), (1650.0, 693.2), (1675.0, 694.8),
    (1700.0, 695.2), (1725.0, 695.2), (1755.0, 695.0), (1780.0, 694.0), (1802.5, 692.2), (1822.5, 689.8),
    (1837.5, 686.8), (1850.0, 683.5), (1854.0, 680.5),
]
# Round its outside, back to the left.
OUTSIDE = [
    (1865.0, 678.0), (1876.0, 682.5), (1878.0, 700.0), (1876.2, 725.0), (1865.0, 738.0), (1830.0, 751.2),
    (1787.5, 761.2), (1737.5, 767.5), (1687.5, 769.0), (1637.5, 765.8), (1600.0, 758.0), (1572.5, 746.2),
    (1563.0, 735.0), (1562.5, 702.5), (1564.5, 682.0), (1571.2, 678.0),
]
NEAR_SIDE = INTO_THE_COIL + OUTSIDE
