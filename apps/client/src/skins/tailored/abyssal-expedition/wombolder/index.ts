import { dot, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { holding } from "../../holding";
import { inked } from "../../neon-campus/props/inked";
import { openFront } from "../../neon-campus/props/open-front";
import { sleevesPawOut } from "../../paw-out";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { BRASS } from "../props/metal";
import { neckRing } from "../props/neck-ring";
import { CANVAS, INK, LEATHER, ROPE } from "./cloth";
import { heldDrill } from "./hand-drill";
import { roundHelmet } from "./round-helmet";

const { front, side } = ARM_POSES.wombolder;
const sleeves = sleevesPawOut(
  {
    fabric: CANVAS,
    ink: INK,
    ease: [2.8, 3.4, 3.6],
    cuff: { fabric: LEATHER, share: 0.22, line: LEATHER.light },
  },
  { front, side, long: 0.56 },
);
/** A rope for a belt, twisted, its knot and two ends in front. */
const ropeBelt = (d: string) =>
  line(d, INK, 7.4) +
  line(d, ROPE.base, 4.6) +
  `<path d="${d}" fill="none" stroke="${ROPE.deep}" stroke-width="4.6" stroke-dasharray="1.1 2.8" opacity=".7"/>`;
const knot =
  line("M-1 2Q-4 7 -3 12M1 2Q5 6 4.6 10", INK, 5) +
  line("M-1 2Q-4 7 -3 12M1 2Q5 6 4.6 10", ROPE.base, 2.8) +
  inked(
    path("M-5 -3Q0 -6 5 -3Q6 2 3 4Q0 5 -3 4Q-6 2 -5 -3Z", ROPE.base),
    INK,
    1.8,
  ) +
  line("M-2.6 -2Q0 1 2.6 2.4", ROPE.deep, 1.3);
/** A shell from the trench, kept in the waistcoat's pocket. */
const pocket =
  inked(
    path("M0 -2Q-6 -4 -5.4 -9Q0 -14 5.4 -9Q6 -4 0 -2Z", "#ffd9c2"),
    INK,
    1.6,
  ) +
  line("M0 -3L-2.6 -9.6M0 -3V-11M0 -3L2.6 -9.6", "#d98a72", 1) +
  inked(path("M-7 -4H7V5Q0 8 -7 5Z", LEATHER.base), LEATHER.deep) +
  line("M-6 -1.8H6", LEATHER.light, 1);
const clothes = (k: Kit, dir: RedesignView) =>
  seat(k, dir, CANVAS) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: LEATHER,
    ink: INK,
    backSeam: true,
    sewnOn: (kit, on) =>
      openFront(kit, on, dir, {
        cloth: LEATHER,
        inside: CANVAS,
        gap: [
          [106, 0.34],
          [128, 0.24],
          [150, 0.18],
          [162, 0.24],
        ],
        edge: LEATHER.light,
      }) +
      (dir === "up"
        ? ""
        : sewn(pocket, on.spot(dir === "left" ? 0.24 : 0.62, 142)) +
          [128, 137]
            .map((v) =>
              sewn(
                dot(0, 0, 2.4, 2.4, INK) + dot(0, 0, 1.5, 1.5, BRASS.base),
                on.spot(frontOf(dir), v),
              ),
            )
            .join("")) +
      ropeBelt(on.level(152)) +
      (dir === "up" ? "" : sewn(knot, on.spot(frontOf(dir), 152))),
  }) +
  neckRing(k, dir, BRASS, INK);

/**
 * Wombolder "Trench Miner": it digs the sea floor by hand, in a leather
 * waistcoat and a round brass helmet pushed up, the lamp behind its window.
 */
export const WOMBOLDER: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, CANVAS),
      ...holding(sleeves(view), heldDrill(view)),
      body: { over: (k) => clothes(k, dir) },
      flame: { keep: "", over: (k) => roundHelmet(k, dir) },
    };
  },
};
