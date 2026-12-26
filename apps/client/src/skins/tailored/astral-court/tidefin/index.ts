import { flat, smooth, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { EDGE, INK, VELVET } from "../kit/cloth";
import type { Constellation } from "../kit/constellation";
import { diadem, type Diadem } from "../kit/diadem";
import { corded } from "../kit/trim";
import { velvet } from "../kit/velvet";

const TUNIC = cutTo({ hem: 159, wide: [36, 35] });
/** A wave about to turn over. */
const WAVE: Constellation = {
  dots: [
    [-9, 4, 1.5],
    [-3.6, 1.4, 1.5],
    [1, -4.6, 1.9],
    [6.6, -4.4, 1.5],
    [6, 0.8, 1.4],
  ],
  runs: [[0, 1, 2, 3, 4]],
};
/** Its left front laid over the right one, down to the sash. */
const wrap = (on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir),
    far = dir === "left" ? 0.7 : 1;
  const run = (from: number, to: number, end: number): Pt[] =>
    [0, 0.3, 0.65, 1].map((t) => {
      const { x, y } = on.spot(c + from + (to - from) * t, 107 + (end - 107) * t);
      return [x, y];
    });
  return (
    corded(run(-0.4 * far, 0, 128)) + corded(run(0.42, -0.46 * far, 145), 2.4)
  );
};
/** The sash is of the same velvet, corded along both edges. */
const sash = (k: Kit, on: Drape) =>
  flat(on.band(143, 151), clothFill(k, "sash", VELVET, [70, 140, 132, 152])) +
  flat(on.band(150.4, 153), VELVET.deep, 0.6) +
  corded(on.along(143), 1.6) +
  corded(on.along(151), 1.6);
const DIADEM: Diadem = {
  head: "tidefin",
  brow: 68.6,
  nape: 76,
  crystals: [
    { round: 0, tall: 14, wide: 14, cut: "round" },
    { round: -23, tall: 10.6, wide: 12, cut: "round" },
    { round: 23, tall: 10.6, wide: 12, cut: "round" },
    { round: -44, tall: 8, wide: 10, cut: "round" },
    { round: 44, tall: 8, wide: 10, cut: "round" },
  ],
};
const { front, side, far } = ARM_POSES.tidefin;
/** To the elbow, wide open: a sleeve to reach into water with. */
const sleeves = pairOfSleeves(
  {
    fabric: VELVET,
    ink: INK,
    ease: [2.6, 3.8, 5],
    cuff: { fabric: EDGE, share: 0.1, line: EDGE.light },
  },
  {
    front: endingAt(front, 0.5),
    near: endingAt(side, 0.5),
    far: endingAt(far, 0.5),
  },
);

/** Tidefin "Tidal Astrologer": a wrapped tunic and its sash, a wave on the chest. */
export const TIDEFIN: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          velvet(k, dir, {
            cut: TUNIC,
            edges: smooth(TUNIC.on[dir === "left" ? "side" : "front"].along(159), false),
            sewnOn: (kit, on) => wrap(on, dir) + sash(kit, on),
            sign: { of: WAVE, at: [0.5, 133], size: 0.86 },
          }),
      },
      flame: { keep: "", over: (k) => diadem(k, dir, DIADEM) },
    };
  },
};
