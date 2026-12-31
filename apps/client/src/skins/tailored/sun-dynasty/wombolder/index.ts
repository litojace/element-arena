import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { HIP, sideOf } from "../../hua-yun/middle-jacket";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { kilt } from "../kilt";
import { CARNELIAN, GILT, GOLD, LAPIS, TURQUOISE } from "../metal";
import { collared } from "../worn-collar";
import { BLUE, HIDE, INK, MANE } from "./cloth";
import { mane } from "./mane";

/** The lion's forelegs as sleeves, their paws turned back over its own. */
const LENGTH = 0.72;
const { front, side } = ARM_POSES.wombolder;
const sleeves = pairOfSleeves(
  {
    fabric: HIDE,
    ink: INK,
    ease: [2.6, 3.6, 5.4],
    cuff: { fabric: MANE, share: 0.34, line: GOLD.lit },
    crush: 0.4,
  },
  { front: endingAt(front, LENGTH), near: endingAt(side, LENGTH) },
);
/** A broad band of beaten gold round the chest, on two straps. */
const breastBand = (k: Kit, dir: RedesignView) => {
  const on = HIP.on[sideOf(dir)],
    strap = (u: number) => {
      const a = on.spot(u, 110),
        b = on.spot(u * 0.86, 132);
      return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    },
    straps = strap(-0.62) + strap(0.62);
  return (
    line(straps, INK, 8) +
    line(straps, LAPIS, 5) +
    k.form(
      on.band(126, 141),
      clothFill(k, "breast", GILT, [70, 126, 130, 140]),
      flat(on.band(130.6, 136), LAPIS) +
        line(on.level(130.6) + on.level(136), GOLD.deep, 1.2) +
        line(on.level(127.4), GOLD.lit, 1.4),
      { outline: on.level(126) + on.level(141) },
    )
  );
};
const clothes = (dir: RedesignView) => (k: Kit) =>
  breastBand(k, dir) +
  kilt(k, dir, {
    edge: GOLD.base,
    worn: (_, on) => line(on.level(150) + on.level(155), BLUE, 2.4),
    apron: {
      cloth: GILT,
      worn: (on) =>
        line(on.level(149) + on.level(153.6) + on.level(158), BLUE, 2),
    },
  });
/** A gold band round its boulder, a stone set in the middle. */
const BANDS: Record<RedesignView, { run: string; stone?: [number, number] }> = {
  up: { run: "M52 138.6Q100 153 148.6 138.6", stone: [100, 145.4] },
  left: { run: "M109 141Q140 154 174.4 136", stone: [150, 147] },
  down: { run: "M46.4 141.4Q100 156 153.6 141.4" },
};
const banded = (dir: RedesignView): TailoredLayers => {
  const { run, stone } = BANDS[dir];
  return {
    wings: {
      over: () =>
        `<g stroke-linecap="butt">${[
          [INK, 11.4],
          [GOLD.deep, 8.4],
          [GOLD.base, 6.6],
        ]
          .map(
            ([color, wide]) =>
              `<path d="${run}" fill="none" stroke="${color}" stroke-width="${wide}"/>`,
          )
          .join(
            "",
          )}<path d="${run}" fill="none" stroke="${LAPIS}" stroke-width="2.6" stroke-dasharray="5 3"/></g>` +
        (stone
          ? dot(...stone, 8, 8, INK) +
            dot(...stone, 6.4, 6.4, GOLD.base) +
            dot(...stone, 4.4, 4.4, CARNELIAN) +
            dot(stone[0] - 1.4, stone[1] - 1.6, 1.4, 1.2, "#ffffff", 0.9)
          : ""),
    },
  };
};
/**
 * Wombolder "Sphinx Guardian": the watcher at the palace gate in a lion's mane
 * and a gold breast band, its boulder bound in gold as well.
 */
export const WOMBOLDER: TailoredCostume = {
  headdress: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      ...banded(dir),
      ...collared(dir, clothes(dir), {
        rows: [CARNELIAN, "#fff3d6", LAPIS],
        drops: TURQUOISE,
        ink: INK,
      }),
      ...mane(dir),
    };
  },
};
