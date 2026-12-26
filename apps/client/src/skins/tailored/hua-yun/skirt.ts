import { flat, line } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { drape, type Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { fading } from "../folds";
import { pleated } from "../pleats";
import type { Kit } from "../types";
import { sideOf, type Side } from "./middle-jacket";

/**
 * A horse-face skirt (mamianqun): a flat panel in front and one behind, fine
 * pleats at both sides, a woven band round the hem.
 */
export interface HorseFaceSkirt {
  cloth: Fabric;
  /** The woven band over the hem, and the lines that edge it. */
  band: string;
  edge: string;
  /** Woven or sewn on the flat panel. */
  worn?: (on: Drape, dir: RedesignView) => string;
}
/** To the feet, a little wide at the hem. */
export const SKIRT: { cut: Record<Side, string>; on: Record<Side, Drape> } = {
  cut: {
    front: "M74 140H126L134.4 166.6Q117 174.4 100 174.4Q83 174.4 65.6 166.6Z",
    side: "M77 140H125L132.6 166.6Q117 174.4 101 174.4Q85 174.4 69.4 166.6Z",
  },
  on: {
    front: drape([
      [140, 74, 126, 5],
      [167, 65.6, 134.4, 7.4],
    ]),
    side: drape([
      [140, 77, 125, 5],
      [167, 69.4, 132.6, 7.4],
    ]),
  },
};
/** Where the flat panel is: in the middle, and turned away in profile. */
const PANEL: Record<RedesignView, readonly [left: number, right: number]> = {
  down: [-0.36, 0.36],
  left: [-0.86, -0.24],
  up: [-0.36, 0.36],
};
export const horseFaceSkirt = (
  k: Kit,
  dir: RedesignView,
  { cloth, band, edge, worn }: HorseFaceSkirt,
) => {
  const side = sideOf(dir),
    on = SKIRT.on[side],
    folds = pleated(on, 11, 1),
    [from, to] = PANEL[dir],
    fill = clothFill(k, "skirt", cloth, [70, 150, 131, 160]);
  return k.form(
    SKIRT.cut[side],
    fill,
    folds.relief(138, 168, cloth.deep, cloth.light) +
      `<path d="${on.band(136, 172, from, to)}" fill="${fill}"/>` +
      flat(on.band(160, 165, -1, 1), band, 0.9) +
      line(on.level(159.8) + on.level(165.2), edge, 1.1) +
      [from, to]
        .map((u) => {
          const [a, , b] = on.down(u, 136, 172, 3);
          return line(`M${a.join(" ")}L${b.join(" ")}`, cloth.deep, 1.3, 0.8);
        })
        .join("") +
      (worn?.(on, dir) ?? "") +
      // The jacket's shade on it.
      flat(on.band(136, 151.6), cloth.deep, 0.4) +
      fading(k, "skirtfar", on.down(1, 138, 172), 13, cloth.deep, 0.55, true),
  );
};
