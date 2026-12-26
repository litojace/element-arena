import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { pheasantPlume } from "../../props/pheasant-plume";
import {
  bothSides,
  browJewel,
  cap,
  gilded,
  giltCloud,
  helmetLotus,
  jeweledArch,
  pompom,
} from "../../props/war-helmet";
import type { Kit } from "../../types";

/**
 * The general's helmet on Shadopus' tall head. The face stays open from the
 * brow down, its own mask and glowing eyes whole; the crystals of the arch are
 * the pink of the rings on its skin.
 */
const GLOW = "#ff8fd8";
/** The viewer's right half of the arch, from the brow to the cheek's volute. */
const ARCH_HALF = [
  [116, 61.4, 5],
  [131, 67, 5],
  [139.6, 78, 4.8],
  [142.6, 91, 4.4],
  [144, 101.4, 3.8],
  [150, 106.6, 3.2],
  [155.4, 102.4, 2.6],
  [152.6, 97.6, 1.8],
] as const;
const ARCH = [
  ...[...ARCH_HALF]
    .reverse()
    .map(([x, y, half]) => [200 - x, y, half] as const),
  [100, 60, 5] as const,
  ...ARCH_HALF,
];
const ARCH_SIDE = [
  [56.6, 74.6, 2.6],
  [60, 69.4, 4],
  [68, 65, 4.8],
  [82, 62.6, 5],
  [98, 67, 5],
  [108, 78, 4.8],
  [111, 91, 4.4],
  [112, 101.4, 3.8],
  [118, 106.6, 3.2],
  [123.4, 102.4, 2.6],
  [120.6, 97.6, 1.8],
] as const;

/** Each ball: where its spring starts, where it stands. The viewer's right of a pair. */
const BALLS: readonly (readonly [Pt, Pt])[] = [
  [
    [112, 44],
    [116, 27],
  ],
  [
    [128, 50],
    [136.6, 38.6],
  ],
  [
    [138, 60],
    [149.6, 54.6],
  ],
];
const BALLS_SIDE: readonly (readonly [Pt, Pt])[] = [
  [
    [66, 56],
    [56.6, 48],
  ],
  [
    [80, 46],
    [76, 31],
  ],
  [
    [98, 42],
    [99, 25],
  ],
  [
    [118, 44],
    [124, 29],
  ],
  [
    [134, 54],
    [145, 44],
  ],
];
const PLUME: readonly Pt[] = [
  [125, 44],
  [134, 26],
  [148, 16],
  [164, 15],
  [175, 24],
  [180, 37],
];
/** Side on, both arcs stay inside the picture's frame (picture-frame.spec.ts). */
const PLUME_NEAR: readonly Pt[] = [
  [112, 42],
  [122.4, 26],
  [138, 19.4],
  [154, 19.6],
  [166, 28.6],
  [171, 42.6],
];
const PLUME_FAR: readonly Pt[] = [
  [104, 42],
  [109.4, 26],
  [122, 15.4],
  [139, 11.6],
  [154, 17.6],
  [162, 29.6],
];

const front = (k: Kit) =>
  bothSides((s) => pheasantPlume(k, `plume${s}`, PLUME)) +
  pompom(k, "top", [100, 40], [100, 20], 6) +
  bothSides((s) =>
    BALLS.map(([a, b], i) => pompom(k, `ball${s}${i}`, a, b)).join(""),
  ) +
  cap(
    k,
    "M57 84Q53.6 74 60 58.6Q70.4 35.4 100 35.4Q129.6 35.4 140 58.6Q146.4 74 143 84L133 80Q124 64 100 63Q76 64 67 80Z",
    "M100 36V60M83 38.6Q76 48 74 64M117 38.6Q124 48 126 64",
    [
      [66, 74],
      [80, 61],
      [100, 57],
      [120, 61],
      [134, 74],
    ],
    bothSides(() => giltCloud(GLOW, [117, 49], 24, 0.86)),
  ) +
  jeweledArch(k, ARCH, GLOW, { count: 15, reach: [0.15, 0.85] }) +
  browJewel(k, GLOW, [100, 68]) +
  helmetLotus(k, [100, 58], 1.12);

const side = (k: Kit) =>
  pheasantPlume(k, "far", PLUME_FAR) +
  BALLS_SIDE.map(([a, b], i) => pompom(k, `ball${i}`, a, b)).join("") +
  cap(
    k,
    "M57.6 73Q61 64 69 53.6Q84 37 104 35.4Q134 38.6 143.4 61Q148.6 80 143.4 101Q128 108 111 104L110 88L104 74Q92 64 78 64.6Q66 65.6 57.6 73Z",
    "M104 36Q98 46 97 62M121 40Q126 66 121 104M136 52Q141 74 133 104",
    [
      [144, 97],
      [128, 102],
      [112, 100],
    ],
    giltCloud(GLOW, [104, 56], 14, 1) + giltCloud(GLOW, [126, 72], 6, 0.8),
  ) +
  gilded("M112 103.6Q128 107.4 143 100.6") +
  jeweledArch(k, ARCH_SIDE, GLOW, { count: 9, reach: [0.1, 0.74] }) +
  helmetLotus(k, [73, 56], 1.02, 0.86) +
  pheasantPlume(k, "near", PLUME_NEAR);

const back = (k: Kit) =>
  bothSides((s) => pheasantPlume(k, `plume${s}`, PLUME)) +
  pompom(k, "top", [100, 40], [100, 20], 6) +
  bothSides((s) =>
    BALLS.map(([a, b], i) => pompom(k, `ball${s}${i}`, a, b)).join(""),
  ) +
  cap(
    k,
    "M57 107Q53 76 60 58.6Q70.4 35.4 100 35.4Q129.6 35.4 140 58.6Q147 76 143 107Q100 121 57 107Z",
    "M100 36V112M80 40Q70 66 74 109M120 40Q130 66 126 109",
    [
      [57, 104],
      [100, 115],
      [143, 104],
    ],
    bothSides(() => giltCloud(GLOW, [104, 74], 0, 1.4)) +
      helmetLotus(k, [100, 80], 1.2),
  ) +
  gilded("M57.2 106.6Q100 120.6 142.8 106.6", 3.6);

export const helmet: Record<RedesignView, (k: Kit) => string> = {
  down: front,
  left: side,
  up: back,
};
