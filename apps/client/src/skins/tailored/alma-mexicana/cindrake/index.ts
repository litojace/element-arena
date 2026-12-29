import {
  bars,
  dot,
  group,
  line,
  mirrored,
  path,
  smooth,
  type Pt,
  type SpinePoint,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves, RAISED } from "../../pair-of-sleeves";
import { ringEdges } from "../../props/tilted-ring";
import { seatOf, trousersOf } from "../../trousers";
import type { TailoredCostume, TailoredLayers } from "../../types";
import { ASIDE, stickInPaw } from "../held";
import { breastplate, brush, wings } from "./carving";
import { AQUA, INK, ORANGE, PINK, TEAL, WHITE, WOOD, YELLOW } from "./paint";

/** Carved shoulder pieces, ringed and dotted: they end above the bracers. */
const SHORT = 0.42;
const { front, left, side, far } = ARM_POSES.cindrake;
const rings = (spots: readonly SpinePoint[]) =>
  line(bars([spots[5]], 0.4), PINK, 3.4) +
  [3, 7]
    .flatMap((i) => {
      const { x, y, dx, dy, half } = spots[i];
      return [-0.4, 0.2].map((o) =>
        dot(x - dy * half * o, y + dx * half * o, 1.2, 1.2, YELLOW),
      );
    })
    .join("");
const sleeves = pairOfSleeves(
  {
    fabric: TEAL,
    ink: INK,
    ease: [2.8, 3.4, 4.4],
    crush: 0,
    worn: rings,
    cuff: {
      fabric: { ...TEAL, base: ORANGE, light: "#ffd08a", deep: "#a3430a" },
      share: 0.2,
      line: YELLOW,
    },
  },
  {
    front: endingAt(front, 0.36),
    left: endingAt(left, 0.36),
    near: endingAt(side, SHORT),
    far: endingAt(far, SHORT),
    raised: {
      front: endingAt(RAISED.front, 0.44),
      near: endingAt(RAISED.near, 0.44),
    },
  },
);
/** A painted band round the brow, under the flame. */
const browBand = (dir: RedesignView) => {
  const edges = ringEdges(
      { head: "cindrake", brow: 73, nape: 79, tall: 7.4, thick: 1 },
      dir,
    ),
    // Its ends keep to the head, inside its outline.
    at = (t: number) =>
      edges(t).map(([x, y]): Pt => [100 + (x - 100) * 0.965, y]),
    run = (t: number) => smooth(at(t), false);
  const dots = (t: number, color: string, r: number) =>
    at(t)
      .slice(1, -1)
      .map(([x, y]) => dot(x, y, r, r, color))
      .join("");
  return (
    path(
      `${run(0)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
      TEAL.base,
    ) +
    line(smooth(at(0.2).slice(1, -1), false), YELLOW, 1.4) +
    line(smooth(at(0.82).slice(1, -1), false), PINK, 1.4) +
    dots(0.5, WHITE, 2) +
    dots(0.5, PINK, 0.9)
  );
};
/** Dots up a horn, as it stands on the viewer's right from the front. */
const HORN_DOTS =
  dot(131, 74.6, 2, 2, AQUA) +
  dot(140, 69, 2, 2, YELLOW) +
  dot(146.4, 60, 1.8, 1.8, PINK) +
  dot(150.4, 51.4, 1.5, 1.5, AQUA);
const horns = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        earFar: { over: () => group(HORN_DOTS, "translate(-36 -9)") },
        ears: { over: () => group(HORN_DOTS, "translate(-17 -8)") },
      }
    : { earFar: { over: () => HORN_DOTS + mirrored(HORN_DOTS) } };
/** Its own paw under this skin's tint. */
const PAW = {
  fur: { lit: "#bfdad7", mid: "#c79dc0", deep: "#d065ad", ink: INK },
};
const held = stickInPaw("brush", PAW, brush, {
  // Its sleeves are short: the arm shows up to them.
  down: { ...ASIDE.down, wrist: [71.8, 124.2] },
  left: { ...ASIDE.left, wrist: [75.8, 126] },
  up: { ...ASIDE.up, wrist: [128, 124.2] },
});

/**
 * Cindrake "Alebrije": one of the painted beasts of copal wood come to life,
 * its own brush in the paw.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [156.6, 162.2], longer: 4, rides: 3 },
  dress: (view) => {
    const { dir } = view;
    return {
      ...holding(sleeves(view), held(view)),
      ...horns(dir),
      wings: { keep: "", over: (k) => wings(k, dir) },
      ...trousersOf(dir, WOOD),
      body: { over: (k) => seatOf(k, dir, WOOD) + breastplate(k, dir) },
      head: { over: () => browBand(dir) },
    };
  },
};
