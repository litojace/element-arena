import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import type { Kit, TailoredCostume } from "../../types";
import { VELVET } from "../kit/cloth";
import { constellation, type Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { bound } from "../kit/trim";

const ROUND = cutTo({ hem: 160, wide: [39, 37] }).on;
/** From one shoulder, across the chest and under the other arm. */
const DRAPE: Record<"front" | "side", { shape: string; edge: string }> = {
  front: {
    shape:
      "M102 106Q113 105 118 108Q124 112 126 120.6Q131 142 139 160Q120 166 100 166Q80 166 61 160Q68 146 70.4 131Q92 125 102 106Z",
    edge: "M139 160Q120 166 100 166Q80 166 61 160M70.4 131Q92 125 102 106",
  },
  side: {
    shape:
      "M94 106H112Q119 112 123 120.6Q131 142 138.4 160Q120 166 101 166Q82 166 64.4 160Q71 146 73.6 132Q88 124 94 106Z",
    edge: "M138.4 160Q120 166 101 166Q82 166 64.4 160M73.6 132Q88 124 94 106",
  },
};
/** Long folds that all come down from the shoulder it hangs on. */
const FALLS: readonly (readonly Pt[])[] = [
  [
    [109, 112],
    [98, 136],
    [80, 166],
  ],
  [
    [113, 114],
    [109, 140],
    [104, 170],
  ],
  [
    [118, 116],
    [121, 140],
    [126, 168],
  ],
];
/** A range: a high peak, a lower one, and a river from the pass. */
const RANGE: Constellation = {
  dots: [
    [-14, 5, 1.4],
    [-6.4, -6.4, 2.3],
    [-1, 0.4, 1.3],
    [4.4, -2.2, 1.7],
    [12.4, 4, 1.4],
    [0.8, 7, 1.2],
  ],
  runs: [
    [0, 1, 2, 3, 4],
    [2, 5],
  ],
};
const DIADEM: Diadem = {
  head: "terradon",
  brow: 68,
  nape: 76,
  crystals: [
    { round: 0, tall: 11, wide: 15, cut: "block" },
    { round: -27, tall: 8.4, wide: 13, cut: "block" },
    { round: 27, tall: 8.4, wide: 13, cut: "block" },
  ],
};
const drapery = (k: Kit, dir: RedesignView) => {
  const side = dir === "left" ? "side" : "front",
    { shape, edge } = DRAPE[side],
    on: Drape = ROUND[side];
  const worn = k.form(
    shape,
    clothFill(k, "drape", VELVET, [64, 122, 136, 150]),
    FALLS.map((run, i) =>
      fold(k, `d${i}`, run, 8, VELVET, { depth: 0.75, crease: 1.1 }),
    ).join("") +
      headShade(k, VELVET, [108, 126]) +
      bound(edge) +
      (dir === "up"
        ? ""
        : constellation(on, RANGE, [dir === "left" ? -0.3 : 0.06, 147], 1.1)),
  );
  // From behind it hangs from the same shoulder, on the other side.
  return dir === "up"
    ? `<g transform="translate(200 0) scale(-1 1)">${worn}</g>`
    : worn;
};
/** Its loose end, thrown over that shoulder and down the shell. */
const END = {
  left: "M108 108Q124 107 131 117Q139 131 141 150Q133 154 124 152.6Q123 132 108 119Z",
  up: "M75 108Q78 99 87 98.6Q96 99 98 107Q99 130 97 152Q86 156.6 74 152Q73 130 75 108Z",
} as const;
const HEM = {
  left: "M141 150Q133 154 124 152.6",
  up: "M97 152Q86 156.6 74 152",
} as const;
const CREASE = {
  left: "M120 112Q131 126 132.6 150",
  up: "M88 106Q88 130 85.6 152",
} as const;
const looseEnd = (k: Kit, dir: "left" | "up") =>
  k.form(
    END[dir],
    clothFill(
      k,
      "end",
      VELVET,
      dir === "up" ? [74, 118, 98, 140] : [112, 116, 140, 140],
    ),
    line(CREASE[dir], VELVET.deep, 2.4, 0.6) +
      line(CREASE[dir], VELVET.light, 1, 0.35) +
      headShade(k, VELVET, [108, 122]) +
      bound(HEM[dir]),
  );

/** Terradon "World Atlas": a great drape from one shoulder, a range sewn on it. */
export const TERRADON: TailoredCostume = {
  ownCrest: true,
  dress: ({ dir }) => ({
    body: { over: (k) => drapery(k, dir) },
    ...(dir !== "down" && { wings: { over: (k: Kit) => looseEnd(k, dir) } }),
    // Over what grows on its head, which stands behind the brow.
    flame: { over: (k) => diadem(k, dir, DIADEM) },
  }),
};
