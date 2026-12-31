import { flat, group } from "../../../../champion-redesign/kit";
import { plate, rivets } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { bract, brush, THORN } from "./thorn";

/**
 * A thistle for a helm: a cap of scales, each with its thorn, the ones by the
 * brow over the ones above, and the flower's brush for a plume. Its own ears
 * come out through it.
 */
const CAP = {
  down: "M54 95Q50 72 64 58Q80 46 100 46Q120 46 136 58Q150 72 146 95L138 91Q134 80 120 77Q100 73 80 77Q66 80 62 91Z",
  left: "M58 88Q60 64 76 53Q98 42 122 52Q143 64 144 90Q143 106 148 114Q138 121 126 119Q119 108 113 96Q105 84 92 81Q74 78 58 88Z",
  up: "M54 92Q50 70 64 57Q80 46 100 46Q120 46 136 57Q150 70 146 92Q146 106 141 112Q120 121 100 121Q80 121 59 112Q54 106 54 92Z",
};
const RIM = {
  down: "M52 97Q50 86 56 80Q78 68.6 100 68.6Q122 68.6 144 80Q150 86 148 97L140 92Q136 81 121 78Q100 74 79 78Q64 81 60 92Z",
  left: "M56 91Q55 82 60 77Q78 70 96 73.6Q112 77 119 88Q126 101 135 112Q141 114 148 112L149 118Q137 124 125 121Q117 109 111 97Q104 86 91 83Q74 80 56 91Z",
  up: "M57 105Q100 121 143 105L142 114Q121 123 100 123Q79 123 58 114Z",
};
/** A scale of it: where, its turn, its size. */
type Scale = readonly [x: number, y: number, turn: number, size: number];
const row = (
  xs: readonly number[],
  y: number,
  { size = 1, drop = 0.007, turn = 0.72, center = 100 } = {},
): Scale[] =>
  xs.map((x) => {
    const out = x - center;
    return [x, +(y + out * out * drop).toFixed(1), out * turn, size];
  });
/** From the top row down: each lies over the one before. */
const SCALES: Record<TailorView["dir"], readonly Scale[]> = {
  down: [
    ...row([80, 93, 107, 120], 57, { size: 0.95, drop: 0.012 }),
    ...row([71, 85.5, 100, 114.5, 129], 66),
    ...row([62, 77, 92, 108, 123, 138], 75, { size: 0.9 }),
  ],
  left: [
    ...row([82, 95, 108, 121], 56, { size: 0.95, center: 101, drop: 0.012 }),
    ...row([74, 88, 102, 117, 131], 65, { center: 101, drop: 0.012 }),
    ...row([66, 80, 95, 135], 75, { center: 100, size: 0.92, drop: 0.006 }),
    [140, 100, 64, 0.95],
    [128, 104, 44, 0.9],
  ],
  up: [
    ...row([80, 93, 107, 120], 57, { size: 0.95, drop: 0.012 }),
    ...row([70, 85, 100, 115, 130], 69),
    ...row([62, 77, 92, 108, 123, 138], 84, { drop: 0.004, turn: 0.6 }),
    ...row([70, 85, 100, 115, 130], 99, { drop: 0.002, turn: 0.5 }),
  ],
};
const PLUME = {
  down: "translate(100 53)",
  left: "translate(102 53) rotate(6)",
  up: "translate(100 53)",
};
/** Fuller at each stage. */
const BRUSH = [
  { root: 15, half: 23, tall: 32, count: 12 },
  { root: 17, half: 28, tall: 36, count: 14 },
  { root: 19, half: 34, tall: 40, count: 16 },
] as const;
const STUDS = {
  down: [
    [66, 78.6],
    [83, 73.4],
    [100, 71.6],
    [117, 73.4],
    [134, 78.6],
  ],
  left: [
    [64, 80.6],
    [80, 77],
    [97, 78.6],
    [142, 117],
  ],
  up: [
    [70, 112],
    [90, 116.4],
    [110, 116.4],
    [130, 112],
  ],
} as const;
const SHADE = {
  down: "M62 92Q64 82 78 78Q100 73 122 78Q136 82 138 92Q124 83 100 83Q76 83 62 92Z",
  left: "M56 90Q76 76 98 83Q108 88 114 100L111 102Q100 89 84 86Q68 84 56 94Z",
};
export const headgear = ({ dir, stage }: TailorView): TailoredLayers => {
  const plume = (k: Kit) =>
    group(brush(k, "plume", BRUSH[stage - 1]!), PLUME[dir]);
  return {
    head: {
      ...(dir === "up" && { keep: "" }),
      over: (k) =>
        plume(k) +
        (dir === "up" ? "" : flat(SHADE[dir], THORN.deep, 0.4)) +
        plate(k, "cap", CAP[dir], THORN, { span: [64, 52, 138, 108] }) +
        SCALES[dir]
          .map(([x, y, turn, size], i) =>
            group(
              bract(k, `scale${i}`),
              `translate(${x} ${y}) rotate(${turn.toFixed(1)}) scale(${size})`,
            ),
          )
          .join("") +
        plate(k, "rim", RIM[dir], THORN, {
          span: [58, 72, 142, 96],
          rim: 1.4,
        }) +
        rivets(THORN, STUDS[dir], 1.6),
    },
    flame: { keep: "" },
  };
};
