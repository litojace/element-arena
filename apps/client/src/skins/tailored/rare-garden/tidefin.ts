import { flat, group, line } from "../../../champion-redesign/kit";
import { ARM_POSES } from "../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, sideOf } from "../alma-mexicana/garment";
import { sewn, type Drape } from "../drape";
import { fabric } from "../fabric";
import { seam } from "../folds";
import { cutTo, FRONT } from "../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../pair-of-sleeves";
import { waterLily } from "../sun-dynasty/props/water-lily";
import type { Kit, TailoredCostume } from "../types";
import { petalRing } from "./kit/petal-ring";

const INK = "#4a2a1a",
  ORANGE = "#f2702a",
  SUMI = "#3a2c2c",
  PAD = "#4f9a4a";
const COTTON = fabric("cotton", "#fff6ea", {
    light: "#ffffff",
    deep: "#d8b098",
  }),
  FIN = fabric("cotton", "#ff9a55", { light: "#ffe2c4", deep: "#bf4a1a" });
const COAT = cutTo({ hem: 150, wide: [34, 33] });
const { front, side, far } = ARM_POSES.tidefin;
const LONG = 0.52;
const sleeves = pairOfSleeves(
  {
    fabric: COTTON,
    ink: INK,
    ease: [2.8, 4.6, 6.4],
    cuff: { fabric: FIN, share: 0.2, line: FIN.light },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** A koi's markings: no two alike, never in a row. */
const PATCH = [
  "M-10 -4Q-6 -10 2 -8Q11 -7 10 0Q12 7 3 8Q-3 6 -6 8Q-13 4 -10 -4Z",
  "M-6 -7Q3 -10 7 -3Q9 4 2 8Q-6 10 -8 2Q-9 -3 -6 -7Z",
  "M-4 -3Q0 -6 4 -2Q5 3 0 4Q-5 3 -4 -3Z",
] as const;
const MARKS: Record<
  RedesignView,
  readonly (readonly [u: number, v: number, patch: 0 | 1 | 2, color: string])[]
> = {
  down: [
    [-0.62, 128, 1, ORANGE],
    [0.5, 141, 0, ORANGE],
    [-0.34, 144, 2, SUMI],
  ],
  left: [
    [0.42, 124, 1, ORANGE],
    [-0.2, 142, 0, ORANGE],
    [0.66, 141, 2, SUMI],
  ],
  up: [
    [-0.4, 123, 0, ORANGE],
    [0.52, 137, 1, ORANGE],
    [0.04, 141, 2, SUMI],
  ],
};
const koi = (on: Drape, dir: RedesignView) =>
  MARKS[dir]
    .map(([u, v, patch, color]) =>
      sewn(flat(PATCH[patch], color), on.spot(u, v)),
    )
    .join("");
/** The coat's tail: a fin in two lobes below the hem behind. */
const tail = (k: Kit, dir: RedesignView) =>
  dir === "down"
    ? ""
    : petalRing(k, COAT.on[sideOf(dir)], {
        name: "tail",
        cut: "pointed",
        cloth: FIN,
        ink: INK,
        at: 146,
        count: 2,
        long: 21,
        wide: 17,
        ...(dir === "left" && { open: { at: -0.5, half: 0.6 } }),
      });
const coat = (k: Kit, dir: RedesignView) =>
  tail(k, dir) +
  garment(k, dir, {
    cut: COAT,
    cloth: COTTON,
    ink: INK,
    woven: (_, on) => koi(on, dir),
    sewnOn: (_, on) =>
      line(on.level(148.6), FIN.deep, 5.4, 0.7) +
      line(on.level(148.6), FIN.base, 3.6) +
      (dir === "up" ? "" : seam(on.down(FRONT[dir], 116, 158), COTTON, 1.7)),
  });
const LILY = { lit: "#ffffff", base: "#ffd2dc", deep: "#f48aa6" };
/** A water lily on its pad, where the coat closes. */
const pin = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? ""
    : group(
        flat("M-10.6 1Q-9 -5 0 -5Q9 -5 10.6 1Q8 7 0 7Q-8 7 -10.6 1Z", INK) +
          flat(
            "M-9 1Q-7.6 -3.6 0 -3.6Q7.6 -3.6 9 1Q7 5.4 0 5.4Q-7 5.4 -9 1Z",
            PAD,
          ) +
          waterLily(k, "lily", {
            at: [0, 2.6],
            size: 0.7,
            tones: LILY,
            ink: INK,
          }),
        `translate(${dir === "left" ? 82 : 100} 127)`,
      );

/**
 * Tidefin "Koi Pond": a half-coat patched like a koi, its hem ending in the
 * fish's own tail, closed with a lily from the same pond.
 */
export const TIDEFIN: TailoredCostume = {
  overTail: { hem: [150.4, 155.6], longer: 6, from: 138 },
  dress: (view) => ({
    ...sleeves(view),
    body: { over: (k) => coat(k, view.dir) + pin(k, view.dir) },
  }),
};
