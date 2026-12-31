import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { pleated } from "../../pleats";
import { holding } from "../../holding";
import { slungProp } from "../../../modern-designs";
import { LONG } from "../../hua-yun/middle-jacket";
import { onOpenPalm } from "../../open-palm";
import { sash } from "../../hua-yun/sash";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { courtArms } from "../arms";
import { browStone, circlet } from "../circlet";
import { CARNELIAN, GILT, GOLD, LAPIS, LINEN, TURQUOISE } from "../metal";
import { toyMouse } from "../props/toy-mouse";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { guarded } from "../wrist-guard";
import { BLUE, INK, PAW, PRISM } from "./cloth";

const { front, side } = ARM_POSES.auralynx;
/** Short linen sleeves, their hems in gold. */
const sleeves = courtArms({
  paw: PAW,
  front,
  side,
  long: 0.46,
  sleeve: {
    fabric: LINEN,
    ink: INK,
    ease: [2.6, 4.4, 6],
    cuff: { fabric: GILT, share: 0.24 },
    bow: 3,
  },
});
/** The toy stands on the palm, rolling outward. */
const HELD = {
  down: { palm: [52.6, 146.3], wrist: [67.7, 134.3] },
  left: { palm: [57.1, 143.3], wrist: [70.3, 133.4] },
} as const;
const arms = (view: TailorView) =>
  holding(
    guarded(view, sleeves(view), GILT, INK),
    onOpenPalm(view, HELD, { fur: PAW }, (k, [x, y]) =>
      slungProp("toy-mouse", toyMouse(k, [x, y + 1], INK, x < 100 ? 1 : -1)),
    ),
  );
/** Fine white linen in standing pleats, a blue and gold sash round it. */
const dress = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: LINEN,
    ink: INK,
    cut: LONG,
    foot: 166,
    soft: 0,
    worn: (_, on) => {
      cloth = on;
      return (
        pleated(on, 13, 0.7).relief(140, 170, LINEN.deep, LINEN.light) +
        line(on.level(158.6), LAPIS, 3.4) +
        line(on.level(162), GOLD.base, 1.8) +
        line(on.level(164.6), TURQUOISE, 1.8)
      );
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, { cloth: BLUE, from: 136.4, to: 144.4, tip: GOLD.lit })
  );
};
/** The gem at its brow, and the two hoops in the ear on its left. */
const STONE: Partial<Record<RedesignView, readonly [Pt, number]>> = {
  down: [[100, 67], 1],
  left: [[71, 69], 0.8],
};
const HOOPS: Record<RedesignView, readonly Pt[]> = {
  down: [
    [138, 50],
    [140, 34],
  ],
  left: [
    [131, 48],
    [130, 32],
  ],
  up: [
    [62, 50],
    [60, 34],
  ],
};
/** Through the ear at `[x, y]`, hanging from there. */
const hoop = ([x, y]: Pt) =>
  ring(x, y + 6.4, 6.4, INK, 5.2) +
  ring(x, y + 6.4, 6.4, GOLD.base, 2.9) +
  line(`M${x - 6} ${y + 5}A6.4 6.4 0 0 0 ${x - 1} ${y + 12.4}`, GOLD.lit, 1.1) +
  dot(x, y, 2.4, 2.4, INK);
const ring = (x: number, y: number, r: number, color: string, wide: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${wide}"/>`;
/**
 * Auralynx "Temple Cat": the palace's own cat in pleated white linen, a gem of
 * light on its diadem, two gold hoops in one ear, a gold guard on the wrist and its wooden mouse on wheels.
 */
export const AURALYNX: TailoredCostume = {
  overTail: { hem: [168, 170.8] },
  bareWrists: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      stone = STONE[dir];
    return {
      ...arms(view),
      ...collared(dir, dress(dir), {
        rows: [LAPIS, "#fff3d6", CARNELIAN],
        drops: TURQUOISE,
        ink: INK,
        weight: PRISM,
      }),
      head: {
        over: (k) =>
          circlet(k, dir, { ink: INK, inlay: LAPIS }) +
          (stone ? browStone(stone[0], PRISM, INK, 4.8, stone[1]) : ""),
        leftSide: () => HOOPS[dir].map(hoop).join(""),
      },
    };
  },
};
