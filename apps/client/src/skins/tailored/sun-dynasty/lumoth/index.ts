import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dot, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Drape } from "../../drape";
import { holding } from "../../holding";
import { slungProp } from "../../../modern-designs";
import { LONG } from "../../hua-yun/middle-jacket";
import { onOpenPalm } from "../../hua-yun/open-palm";
import { sash } from "../../hua-yun/sash";
import { sleevesPawOut } from "../../paw-out";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { browRun } from "../circlet";
import { headCloth } from "../head-cloth";
import { CARNELIAN, GILT, GOLD, TURQUOISE } from "../metal";
import { handLamp } from "../props/hand-lamp";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { AMBER, FLAME, FLAX, INK, PAW } from "./cloth";

/** Wide linen sleeves, an amber line round each. */
const { front, side } = ARM_POSES.lumoth;
const sleeves = sleevesPawOut(
  {
    fabric: FLAX,
    ink: INK,
    ease: [2.8, 4.8, 7],
    cuff: { fabric: AMBER, share: 0.2, line: GOLD.lit },
    bow: 3,
    crush: 0.6,
  },
  { front, side, long: 0.6 },
);
const HELD = {
  down: { palm: [46, 152], wrist: [61, 140], from: 1 },
  left: { palm: [45, 153], wrist: [64, 139], from: 1 },
} as const;
const arms = (view: TailorView) =>
  holding(
    sleeves(view),
    onOpenPalm(view.armsDir, HELD, PAW, (k, [x, y]) =>
      slungProp("hand-lamp", handLamp(k, [x, y + 1], INK, FLAME)),
    ),
  );
const robe = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: FLAX,
    ink: INK,
    cut: LONG,
    foot: 166,
    worn: (_, on) => {
      cloth = on;
      return (
        line(on.level(156.4), AMBER.base, 4) +
        line(on.level(160.6), TURQUOISE, 1.8) +
        line(on.level(164.2), AMBER.base, 1.8)
      );
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, {
      cloth: AMBER,
      from: 136.4,
      to: 144.4,
      tip: "#fff3d6",
    })
  );
};
/** Beads hung along the hood's gilt edge, over the brow and round behind. */
const BEADS: Record<RedesignView, readonly number[]> = {
  down: [62, 74.6, 87.4, 100, 112.6, 125.4, 138],
  left: [68, 79, 90, 101, 112, 123, 134],
  up: [62, 74.6, 87.4, 100, 112.6, 125.4, 138],
};
const beads = (dir: RedesignView) => {
  const run = browRun(dir, 3);
  const at = (x: number): Pt => {
    const i = Math.max(
        1,
        run.findIndex((q) => q[0] >= x),
      ),
      [a, b] = [run[i - 1], run[i]],
      t = (x - a[0]) / (b[0] - a[0]);
    return [x, a[1] + (b[1] - a[1]) * t];
  };
  return BEADS[dir]
    .map((x, i) => {
      const [, y] = at(x);
      return (
        dot(x, y + 5, 3, 3.4, INK) +
        dot(x, y + 5, 1.9, 2.3, i % 2 ? TURQUOISE : CARNELIAN) +
        dot(x - 0.6, y + 4.2, 0.6, 0.7, "#fff", 0.9)
      );
    })
    .join("");
};
/**
 * Lumoth "Lamp Keeper": the one who lights the palace lamps at dusk, in wide
 * linen with an amber sash and a beaded hood, a small lamp alight on its palm.
 */
export const LUMOTH: TailoredCostume = {
  onShoulders: true,
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      ...collared(dir, robe(dir), {
        rows: [TURQUOISE, "#fff3d6", "#f2952a"],
        drops: CARNELIAN,
        ink: INK,
        weight: FLAME,
      }),
      head: {
        over: (k) =>
          beads(dir) +
          headCloth(k, dir, {
            cloth: FLAX,
            band: GILT,
            ink: INK,
            lift: 3,
            tied: false,
          }),
      },
    };
  },
};
