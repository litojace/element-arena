import {
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { fadedOut, outOfBodice } from "../../armhole";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import {
  endingAt,
  pairOfSleeves,
  type SleevedArm,
} from "../../pair-of-sleeves";
import { raisedArm, type SleeveCut } from "../../sleeve";
import type {
  Kit,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../../types";
import { GOLD, INK, RED, SHADE, WHITE } from "./cloth";
import { shoulderRed } from "./robe";

/**
 * The áo tấc's sleeves, as long as the robe itself: from paws folded on the
 * belly they hang like two open bags, which no sleeve sewn along an arm
 * (sleeve.ts) can do. A raised arm wears an ordinary wide one.
 */
interface Bag {
  shape: string;
  /** Its ink line, open at the shoulder. */
  outline: string;
  /** Where that line runs out into the robe. */
  ends: readonly (readonly Pt[])[];
  /** Down its open end, by the paw. */
  mouth: readonly Pt[];
  folds: readonly (readonly Pt[])[];
  /** What stays of the arm: the paw out of the open end. */
  paw: string;
}
/** The one on the viewer's right from the front. */
const FRONT: Bag = {
  shape:
    "M118 110Q142 112 151 128Q158 143 156.6 161Q143 168.6 126.6 164Q124 152 117.4 141Q124 130 118 110Z",
  outline:
    "M118 110Q142 112 151 128Q158 143 156.6 161Q143 168.6 126.6 164Q124 152 117.4 141",
  ends: [
    [
      [116.6, 139.8],
      [117.4, 141],
      [119.6, 137.4],
      [121, 133.4],
      [121.4, 129],
    ],
  ],
  mouth: [
    [117.4, 141],
    [122.6, 151],
    [126.6, 164],
  ],
  folds: [
    [
      [130, 139],
      [136, 151],
      [138, 170],
    ],
    [
      [144, 137],
      [148, 150],
      [149, 169],
    ],
  ],
  paw: "M90 138H126V180H90Z",
};
/** The near one in profile. */
const NEAR: Bag = {
  shape:
    "M103 110H122Q129 126 129.4 142Q130.4 154 127 163Q113 169 97.6 163.6Q97.6 151 93.4 140Q104 136 103 110Z",
  outline: "M128.6 135Q131 153 127 163Q113 169 97.6 163.6Q97.6 151 93.4 140",
  ends: [
    [
      [128.8, 136.4],
      [128.6, 135],
      [127.8, 131],
      [126.6, 127],
    ],
    [
      [92.8, 139],
      [93.4, 140],
      [97.6, 137.6],
      [100.4, 134.4],
      [102, 130.6],
    ],
  ],
  mouth: [
    [93.4, 140],
    [96.8, 151],
    [97.6, 163.6],
  ],
  folds: [
    [
      [106, 140],
      [109, 152],
      [109, 171],
    ],
    [
      [119, 136],
      [121, 150],
      [120, 170],
    ],
  ],
  paw: "M60 137H100V180H60Z",
};
/** The far one, past the chest: its open end and the paw in it. */
const FAR: Bag = {
  shape: "M88 122Q70 126 64.4 137.6Q63.6 150 57 161.6Q68 167 88 164Z",
  outline: "M88 122Q70 126 64.4 137.6Q63.6 150 57 161.6Q68 167 88 164",
  ends: [],
  mouth: [
    [64.4, 137.6],
    [62.6, 150],
    [57, 161.6],
  ],
  folds: [],
  paw: "M40 130H70V180H40Z",
};
/** From behind, past the robe that covers its root. */
const BEHIND: Bag = {
  shape: "M120 110Q144 112 153 128Q161 144 160.4 161Q146 168 124 165Z",
  outline: "M120 110Q144 112 153 128Q161 144 160.4 161Q146 168 124 165",
  ends: [],
  mouth: [],
  folds: [
    [
      [150, 134],
      [154, 148],
      [154, 170],
    ],
  ],
  paw: "M0 0Z",
};
/** The white one worn under it, and the gold edge round the open end. */
const openEnd = (mouth: readonly Pt[]) => {
  if (!mouth.length) return "";
  const d = smooth(mouth, false);
  return (
    line(d, RED.deep, 12, 0.5) +
    line(d, GOLD.base, 9.6) +
    line(d, GOLD.light, 5.2, 0.5) +
    line(d, WHITE.base, 3.6)
  );
};
const bag = (k: Kit, name: string, dir: RedesignView, cut: Bag) =>
  k.form(
    cut.shape,
    clothFill(
      k,
      name,
      RED,
      dir === "left" ? [96, 134, 130, 146] : [120, 130, 156, 146],
    ),
    cut.folds
      .map((points, i) =>
        fold(k, `${name}${i}`, points, 7, RED, { depth: 0.75 }),
      )
      .join("") +
      (dir === "down" ? shoulderRed(k) : "") +
      openEnd(cut.mouth) +
      headShade(k, RED, SHADE),
    { outline: "" },
  );
const inked = ({ outline, ends }: Bag) =>
  line(outline, INK, 2.1) + ends.map((run) => fadedOut(run, INK)).join("");
const worn = (name: string, dir: RedesignView, cut: Bag): TailoredLayer => ({
  keep: cut.paw,
  over: (k) => bag(k, name, dir, cut) + inked(cut),
});
/** The other of a pair: mirrored whole. */
const other = ({ keep, over }: TailoredLayer): TailoredLayer => ({
  keep: keep?.replace("M90 138H126V180H90Z", "M110 138H74V180H110Z"),
  over: (k) => mirrored(over!(k)),
});
const folded = (dir: RedesignView): TailoredLayers => {
  if (dir === "left")
    return {
      armR: {
        keep: NEAR.paw,
        over: (k) =>
          outOfBodice(k, "near", bag(k, "near", dir, NEAR), (t) => [
            112,
            122 + t * 42,
          ]) + inked(NEAR),
      },
      armL: worn("far", dir, FAR),
    };
  const cut = dir === "up" ? BEHIND : FRONT,
    right = worn("r", dir, cut);
  return { armR: right, armL: other(worn("l", dir, cut)) };
};

/** Its raised arm is the build's, half again as long (sunbara.ts, `size`). */
const RAISED_SIZE = 1.12;
const longer = (arm: SleevedArm, [x, y]: Pt): SleevedArm => ({
  ...arm,
  spine: arm.spine.map(([px, py, half]) => [
    x + (px - x) * RAISED_SIZE,
    y + (py - y) * RAISED_SIZE,
    half * RAISED_SIZE,
  ]),
});
const WIDE: SleeveCut = {
  fabric: RED,
  ink: INK,
  ease: [2.6, 5.4, 12],
  bow: 4,
  cuff: { fabric: GOLD, share: 0.12, line: WHITE.base },
  crush: 0.5,
};
const SHOULDER: Record<"front" | "side", Pt> = {
  front: [134, 124],
  side: [109, 127],
};
const front = longer(raisedArm(SHOULDER.front, 0, 1, 4), SHOULDER.front),
  near = longer(raisedArm(SHOULDER.side, 38), SHOULDER.side);
const raised = pairOfSleeves(WIDE, {
  front,
  near,
  raised: { front: endingAt(front, 0.7), near: endingAt(near, 0.7) },
});
export const sleeves = (view: TailorView): TailoredLayers =>
  view.arms === "raised" ? raised(view) : folded(view.dir);
