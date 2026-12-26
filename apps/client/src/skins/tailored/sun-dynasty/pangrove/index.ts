import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import type { Drape } from "../../drape";
import { holding } from "../../holding";
import { onHoop } from "../../hua-yun/hooked-paw";
import { HIP } from "../../hua-yun/middle-jacket";
import { sash } from "../../hua-yun/sash";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { courtArms } from "../arms";
import { CARNELIAN, TURQUOISE } from "../metal";
import { dateCluster } from "../props/date-cluster";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { guarded } from "../wrist-guard";
import { DATE, INK, LEAF, PAW, STRAW } from "./cloth";
import { frondCrown } from "./frond-crown";

const { front, side } = ARM_POSES.pangrove;
const reaching = courtArms({
  paw: PAW,
  front,
  side,
  sleeve: {
    fabric: STRAW,
    ink: INK,
    ease: [2.6, 3.4, 4],
    cuff: { fabric: LEAF, share: 0.24, line: STRAW.light },
  },
  long: 0.4,
});
const HELD = {
  down: { hoop: [57.6, 147.3], wrist: [65.7, 136.3] },
  left: { hoop: [59.6, 147.2], wrist: [68, 136.4] },
} as const;
const arms = (view: TailorView) =>
  holding(
    guarded(view, reaching(view), LEAF, INK),
    onHoop(view.armsDir, HELD, { fur: PAW }, (k, at) =>
      slungProp("date-cluster", dateCluster(k, at, INK, DATE, 0.82)),
    ),
  );
/** Plaited palm: rows of short strokes, each row shifted by half a stroke. */
const ROWS = 11,
  STROKES = 13;
const plaited = (on: Drape) => {
  const stroke = (row: number, i: number) => {
    const v = 110 + row * 5,
      u = -1 + ((i + (row % 2) / 2) * 2) / STROKES,
      lean = row % 2 ? 1 : -1,
      a = on.spot(Math.max(-1, u), v + 2.2 * lean),
      b = on.spot(Math.min(1, u + 1.7 / STROKES), v - 2.2 * lean);
    return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };
  const all = Array.from({ length: ROWS * STROKES }, (_, i) =>
    stroke(Math.floor(i / STROKES), i % STROKES),
  ).join("");
  return (
    line(all, STRAW.deep, 1.5, 0.75) +
    `<g transform="translate(0 1.4)">${line(all, STRAW.light, 1, 0.75)}</g>`
  );
};
const vest = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: STRAW,
    ink: INK,
    cut: HIP,
    soft: 0.35,
    worn: (_, on) => {
      cloth = on;
      return (
        plaited(on) +
        line(on.level(156), LEAF.deep, 5) +
        line(on.level(155.6), LEAF.base, 3.6) +
        line(on.level(154.6), LEAF.light, 0.9)
      );
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, { cloth: LEAF, from: 136, to: 144, tip: STRAW.base })
  );
};
/**
 * Pangrove "Oasis Keeper": the gardener of the palms in a plaited tunic and a
 * green sash, crowned with young fronds, ripe dates in its paw.
 */
export const PANGROVE: TailoredCostume = {
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...arms(view),
      ...collared(dir, vest(dir), {
        rows: [CARNELIAN, "#fff3d6", TURQUOISE],
        drops: "#ffb52e",
        ink: INK,
      }),
      head: { over: frondCrown(dir) },
    };
  },
};
