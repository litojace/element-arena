import { dot, flat, line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { holding } from "../../holding";
import { seam } from "../../folds";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { shirtCollar } from "../props/shirt-collar";
import { FLANNEL, INK, PIPING, WOOL } from "./cloth";
import { nightcap } from "./nightcap";
import { tuckedPillow } from "./pillow";

const { front, side } = ARM_POSES.mossloth;
const LONG = 0.66;
const spot = (x: number, y: number) => dot(x, y, 1.9, 1.9, WOOL.base);
const sleeves = pairOfSleeves(
  {
    fabric: FLANNEL,
    ink: INK,
    ease: [2.8, 3.6, 4.6],
    cuff: { fabric: FLANNEL, share: 0.16, line: PIPING },
    worn: (spots) =>
      spots
        .filter((_, i) => i % 2)
        .map(({ x, y, half, dx, dy }, i) => {
          const by = half * (i % 2 ? 0.45 : -0.4);
          return spot(x - dy * by, y + dx * by);
        })
        .join(""),
  },
  { front: endingAt(front, LONG), near: endingAt(side, LONG) },
);
/** White dots, each row set between the last one's. */
const dots = (on: Drape) =>
  [114, 122, 130, 138, 146, 154]
    .flatMap((v, row) =>
      [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((u) =>
        sewn(
          flat("M-2 0A2 2 0 1 1 2 0A2 2 0 1 1 -2 0Z", WOOL.base),
          on.spot(u + (row % 2 ? 0.15 : 0), v),
        ),
      ),
    )
    .join("");
const button =
  dot(0, 0, 2.7, 2.7, PIPING) +
  dot(0, 0, 1.8, 1.8, WOOL.base) +
  dot(0, 0, 0.6, 0.6, PIPING);
const pajamas = (k: Kit, dir: RedesignView) =>
  seat(k, dir, FLANNEL) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: FLANNEL,
    ink: INK,
    woven: (_, on) => dots(on),
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      return (
        line(on.level(155.4), PIPING, 1.7) +
        (dir === "up"
          ? ""
          : seam(on.down(c, 118, 160), FLANNEL, 1.2) +
            line(
              on
                .down(c + 0.12, 118, 154)
                .map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`)
                .join(""),
              PIPING,
              1.5,
            ) +
            [133, 142, 151].map((v) => sewn(button, on.spot(c, v))).join(""))
      );
    },
  }) +
  shirtCollar(k, dir, FLANNEL);

/**
 * Mossloth "Nap Club Captain": dotted flannel pajamas, a floppy nightcap and
 * the moon pillow it never leaves behind.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, FLANNEL),
      ...holding(sleeves(view), tuckedPillow(view)),
      body: { over: (k) => pajamas(k, dir) },
      flame: { keep: "", over: (k) => nightcap(k, dir) },
    };
  },
};
