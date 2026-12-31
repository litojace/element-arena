import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { inMalletPaw } from "../../stars-stripes/props/mallet-paw";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { star } from "../../stars-stripes/props/star";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { neckOf } from "../props/shirt-collar";
import { CORD, HORN, INK, LINING, MITT, NAVY, SLACKS, STAR } from "./cloth";
import { telescope } from "./telescope";

const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(
  {
    fabric: NAVY,
    ink: INK,
    ease: [2.8, 3.6, 4],
    cuff: { fabric: NAVY, share: 0.2, line: LINING.base },
  },
  {
    front: endingAt(hold!, 0.63),
    left: endingAt(front, 0.7),
    near: endingAt(holdSide!, 0.7),
  },
);
/** A horn toggle through its loops of cord. */
const toggle =
  line("M-12 0Q-6 -3 0 0Q6 3 12 0", INK, 4.4) +
  line("M-12 0Q-6 -3 0 0Q6 3 12 0", CORD, 2.4) +
  dot(-12, 0, 2.2, 2.2, CORD) +
  dot(12, 0, 2.2, 2.2, CORD) +
  line("M-3.6 -1.6L3.6 1.6", INK, 6.4) +
  line("M-3.6 -1.6L3.6 1.6", HORN, 3.8) +
  line("M-3 -2.2L1 -.6", "#ffe9c0", 1.1);
/** A constellation of our own round the hem: stars, and thread between them. */
const SKY: readonly (readonly [u: number, v: number, size: number])[] = [
  [-0.72, 156, 2.4],
  [-0.52, 148, 3.4],
  [-0.31, 156, 2.4],
  [0.31, 155, 2.4],
  [0.52, 146, 3.4],
  [0.72, 154, 2.4],
];
const constellation = (on: Drape, dir: RedesignView) => {
  const seen = SKY.filter(([u]) => dir !== "left" || u > 0),
    at = seen.map(([u, v]): Pt => {
      const { x, y } = on.spot(u, v);
      return [x, y];
    });
  const thread = at
    .slice(1)
    .map(([x, y], i) => `M${at[i].join(" ")}L${x} ${y}`)
    .filter((_, i) => dir === "up" || dir === "left" || i !== 2)
    .join("");
  return (
    `<path d="${thread}" fill="none" stroke="${CORD}" stroke-width="1.1" stroke-dasharray="2.4 1.6"/>` +
    seen
      .map(([u, v, size]) => sewn(flat(star(size), STAR), on.spot(u, v)))
      .join("")
  );
};
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: NAVY,
    ink: INK,
    backSeam: true,
    sewnOn: (_, on) =>
      line(on.level(162.4), NAVY.light, 1.1, 0.6) +
      constellation(on, dir) +
      (dir === "up"
        ? ""
        : seam(on.down(frontOf(dir), 116, 168), NAVY, 1.8) +
          [130, 141, 152]
            .map((v) => sewn(toggle, on.spot(frontOf(dir), v), 0.94))
            .join("")),
  });
/** The hood, thrown back: round the neck in front, a deep fold behind. */
const hood = (k: Kit, dir: RedesignView) => {
  if (dir === "up")
    return k.form(
      "M69 108Q100 116 131 108Q136 122 121 133Q108 142 100 142Q92 142 79 133Q64 122 69 108Z",
      clothFill(k, "hood", NAVY, [70, 110, 130, 140]),
      flat("M66 104H134V113Q100 126 66 113Z", LINING.deep) +
        flat("M66 102H134V110Q100 122.4 66 110Z", LINING.base) +
        line("M100 120V142", NAVY.deep, 1.4) +
        line("M75 122Q86 134 100 136Q114 134 125 122", NAVY.light, 1.1, 0.6),
    );
  const x = neckOf(dir);
  const lobe = (way: 1 | -1) => {
    const s = way * (dir === "left" && way < 0 ? 0.6 : 1);
    const at = (dx: number, y: number) => `${(x + s * dx).toFixed(1)} ${y}`;
    return (
      k.form(
        `M${at(1, 124)}Q${at(3, 113)} ${at(16, 107)}L${at(32, 108)}Q${at(35, 118)} ${at(24, 125)}Q${at(12, 130)} ${at(1, 124)}Z`,
        clothFill(k, way < 0 ? "hoodl" : "hoodr", NAVY, [
          x - 30,
          108,
          x + 32,
          128,
        ]),
        flat(
          `M${at(-1, 125)}Q${at(3, 111)} ${at(16, 104)}L${at(26, 104)}Q${at(12, 112)} ${at(7, 126)}Z`,
          LINING.base,
        ),
      ) +
      line(
        smooth(
          [
            [x + s * 9, 126],
            [x + s * 14, 115],
            [x + s * 25, 108],
          ],
          false,
        ),
        NAVY.deep,
        1.2,
      )
    );
  };
  return (
    lobe(-1) +
    lobe(1) +
    group(
      path("M-3 -2.4H3V2.4H-3Z", HORN, ' stroke-width="1.6"'),
      `translate(${x} 122)`,
    )
  );
};

/**
 * Astrabun "Stargazer": out on the roof in a duffle coat with a constellation
 * sewn round its hem, the club's brass telescope over its shoulder.
 */
export const ASTRABUN: TailoredCostume = {
  ownCrest: true,
  heldOff: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...trousersOf(dir, SLACKS),
      ...worn,
      armR: inMalletPaw(view, worn.armR, MITT, telescope),
      body: { over: (k) => coat(k, dir) + hood(k, dir) },
    };
  },
};
