import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { stitches } from "../../folds";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { BLUE, CREAM, INK, ORANGE } from "./cloth";
import { kiteTail } from "./kite-tail";

const LONG = 0.5;
const { front, side, far } = ARM_POSES.voltkit;
const sleeves = pairOfSleeves(
  {
    fabric: BLUE,
    ink: INK,
    ease: [2.8, 3.8, 4.4],
    cuff: { fabric: CREAM, share: 0.26, line: BLUE.deep },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
const PULLOVER = cutTo({ hem: 154, wide: [32.6, 31.6] });
const HEM = 152,
  CROSS = 129;
/** Cut like a kite: four panels that meet where its two sticks would cross. */
const panels = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir);
  const at = (u: number, v: number): Pt => {
    const { x, y } = on.spot(Math.max(-1, Math.min(1, c + u)), v);
    return [x, y];
  };
  const wide = 0.66;
  const quarter = (way: 1 | -1, tip: number, color: string) =>
    flat(
      `M${[at(0, CROSS), at(way * wide, CROSS), at(0, tip)].map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`,
      color,
    );
  const straight = (run: Pt[]) =>
    `M${run.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}`;
  const edges = [
    straight([
      at(0, 104),
      at(-wide, CROSS),
      at(0, HEM),
      at(wide, CROSS),
      at(0, 104),
    ]),
    straight([at(0, 104), at(0, HEM)]),
    straight([at(-wide, CROSS), at(0, CROSS), at(wide, CROSS)]),
  ].join("");
  return (
    quarter(-1, 104, CREAM.base) +
    quarter(1, 104, BLUE.base) +
    quarter(-1, HEM, BLUE.base) +
    quarter(1, HEM, CREAM.base) +
    line(edges, ORANGE.deep, 1.5) +
    stitches(edges, "#ffffff", 0.7, 2)
  );
};
const pullover = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: PULLOVER,
    cloth: ORANGE,
    ink: INK,
    folds: [
      [-0.8, 134, 6],
      [0.8, 130, 6],
    ],
    woven: (_, on) => panels(on, dir),
    sewnOn: (_, on) =>
      line(on.level(153), BLUE.deep, 6.6) + line(on.level(153.4), BLUE.base, 5),
  });

/**
 * Voltkit "Kite Runner": a pullover sewn of kite panels, and the kite's own
 * tail for a scarf.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [154, 159.4], longer: 7, level: true, rides: 5 },
  ownCrest: true,
  takesOff: ["scarf"],
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => pullover(k, dir) + kiteTail(k, dir) },
    };
  },
};
