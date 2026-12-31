import { dot, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { openFront } from "../../neon-campus/props/open-front";
import { cutTo } from "../../nova-vanguard/kit/cuts";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { silkTassel } from "../kit/tassel";
import { GOLD, INK, LINEN, NIGHT, RED } from "./cloth";

const LONG = 0.56;
const { front, side, far } = ARM_POSES.pangrove;
/** Square and wide at the wrist, as a festival coat's are. */
const sleeves = pairOfSleeves(
  {
    fabric: NIGHT,
    ink: INK,
    ease: [2.8, 4.4, 6.4],
    cuff: { fabric: GOLD, share: 0.14, line: GOLD.light },
    bow: 3.6,
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    ...(far && { far: endingAt(far, LONG) }),
  },
);
const COAT = cutTo({ hem: 155, wide: [34.4, 33.2] });
/** How far each front stands from the middle. */
const OPEN = [
  [104, 0.3],
  [124, 0.22],
  [168, 0.2],
] as const;
const collar = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir);
  const d = ([1, -1] as const)
    .map((way) =>
      smooth(
        OPEN.map(([v, half]): Pt => {
          const wide = (half + 0.08) * (dir === "left" && way < 0 ? 0.62 : 1),
            { x, y } = on.spot(c + way * wide, v);
          return [x, y];
        }),
        false,
      ),
    )
    .join("");
  return (
    line(d, GOLD.deep, 7.6) +
    line(d, GOLD.base, 5.6) +
    line(d, GOLD.light, 1.2, 0.8)
  );
};
/** Rolling waves, one row of arcs above the hem. */
const waves = (on: Drape) => {
  const at = Array.from({ length: 10 }, (_, i) =>
    on.spot(-0.96 + i * 0.2133, 147),
  );
  const d = at
    .slice(1)
    .map(({ x, y }, i) => {
      const { x: px, y: py } = at[i],
        up = 7 * at[i].narrow + 2;
      return `M${px.toFixed(1)} ${py.toFixed(1)}Q${((px + x) / 2).toFixed(1)} ${((py + y) / 2 - up).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
  return line(d, NIGHT.light, 1.8);
};
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: COAT,
    cloth: NIGHT,
    ink: INK,
    woven: (_, on) => waves(on),
    sewnOn: (kit, on) =>
      line(on.level(153.6), GOLD.deep, 5) +
      line(on.level(153.8), GOLD.base, 3.6) +
      (dir === "up"
        ? line(on.level(114, -0.7, 0.7), GOLD.base, 5)
        : openFront(kit, on, dir, { cloth: NIGHT, inside: LINEN, gap: OPEN }) +
          collar(on, dir)),
  });
/** The cord that closes the coat, a lantern's tassel hanging from it. */
const closing = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const [a, x, b] = dir === "left" ? [74, 81, 92] : [89, 100, 111],
    cord = `M${a} 133Q${x} 139 ${b} 133`;
  return (
    line(cord, INK, 4.4) +
    line(cord, RED.base, 2.4) +
    silkTassel(k, "tassel", {
      from: [x, 136],
      to: [x, 142],
      ink: INK,
      silk: RED,
      bound: GOLD.base,
      long: 13,
    }) +
    dot(x, 136, 3.4, 3.4, INK) +
    dot(x, 136, 2.2, 2.2, RED.base)
  );
};

/**
 * Pangrove "Lantern Night": a short festival coat the blue of the evening,
 * bound in gold and closed with a red lantern tassel.
 */
export const PANGROVE: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: { over: (k) => coat(k, dir) + closing(k, dir) },
    };
  },
};
