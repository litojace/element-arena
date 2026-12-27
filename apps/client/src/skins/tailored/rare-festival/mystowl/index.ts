import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN } from "../../alma-mexicana/garment";
import type { Drape } from "../../drape";
import { openFront } from "../../neon-campus/props/open-front";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { BLACK, INK, LAWN, PLUM } from "./cloth";
import { mortarboard } from "./mortarboard";

const SLEEVES = {
  cloth: BLACK,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) => line(hem, PLUM.deep, 7) + line(hem, PLUM.base, 5),
} as const;
/** How far each front stands from the middle, down to the hem. */
const OPEN = [
  [104, 0.24],
  [122, 0.22],
  [146, 0.28],
  [174, 0.36],
] as const;
/** The plum band sewn down each front. */
const bands = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir);
  const run = ([1, -1] as const)
    .map((way) =>
      smooth(
        OPEN.map(([v, half]): Pt => {
          const u =
              c + way * (half * (dir === "left" && way < 0 ? 0.62 : 1) + 0.1),
            { x, y } = on.spot(Math.max(-0.98, u), v);
          return [x, y];
        }),
        false,
      ),
    )
    .join("");
  return (
    line(run, PLUM.deep, 7.4) +
    line(run, PLUM.base, 5.4) +
    line(run, PLUM.light, 1, 0.6)
  );
};
const gown = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: BLACK,
    ink: INK,
    backSeam: true,
    sewnOn: (kit, on) =>
      dir === "up"
        ? // The hood's plum lining, a deep V down the back.
          line(on.level(116, -0.8, 0.8), PLUM.base, 5)
        : openFront(kit, on, dir, {
            cloth: BLACK,
            inside: LAWN,
            gap: OPEN,
          }) + bands(on, dir),
  });

/**
 * Mystowl "Scholar": an academic gown worn open, a plum band down each front,
 * and the square cap of graduation day.
 */
export const MYSTOWL: TailoredCostume = {
  dress: ({ dir }) => ({
    wings: { over: wingCaps(dir, SLEEVES) },
    body: { over: (k) => gown(k, dir) },
    flame: { keep: "", over: (k) => mortarboard(k, dir) },
  }),
};
