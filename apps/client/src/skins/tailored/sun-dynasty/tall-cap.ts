import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../fabric";
import type { Kit } from "../types";
import { browRun } from "./circlet";

/**
 * A tall court cap of stiffened cloth: it closes round the brow, covers the
 * whole crown of the head and rises straight to a rounded flat top, a band of
 * metal along its foot.
 */
export interface TallCap {
  cloth: Fabric;
  band: Fabric;
  ink: string;
  /** Its place on another head than a round one. */
  fit?: CapFit;
  /** Sewn on, in the picture's own places. */
  worn?: (k: Kit, dir: RedesignView) => string;
}
export interface CapFit {
  /** From its foot at the left, over the top, to its foot at the right. */
  shape: Record<RedesignView, string>;
  /** The line of its foot, a little past both ends. */
  foot: (dir: RedesignView) => readonly Pt[];
}
/** From the brow at the left, over the top, to the brow at the right. */
const ROUND_HEAD: CapFit = {
  foot: (dir) => browRun(dir),
  shape: {
    down: "M56.4 76.6C57 58 66 38 71 23Q73 16.6 80 15.6Q100 12.4 120 15.6Q127 16.6 129 23C134 38 143 58 143.6 76.6",
    left: "M56 71.8C59 54 72 37 83 23.6Q87 17.4 94 17.2Q114 16.4 130 23Q136.6 26 138 33C141 49 146 66 145 84.4",
    up: "M56.4 76.6C57 58 66 38 71 23Q73 16.6 80 15.6Q100 12.4 120 15.6Q127 16.6 129 23C134 38 143 58 143.6 76.6",
  },
};
export const tallCap = (
  k: Kit,
  dir: RedesignView,
  { cloth, band, ink, fit = ROUND_HEAD, worn }: TallCap,
) => {
  const run = fit.foot(dir),
    side = fit.shape[dir],
    foot = smooth(run, false),
    // Down past the brow, then cut along it.
    whole = `${side}V130H40Z`,
    above = `${foot}V-20H50Z`;
  return (
    k.cut(
      k.form(
        whole,
        clothFill(k, "tallcap", cloth, [62, 20, 140, 60]),
        (worn?.(k, dir) ?? "") +
          flat(
            whole,
            k.radial(
              "caplight",
              [84, 30, 74],
              [
                [0, "#ffffff", 0.3],
                [0.4, "#ffffff", 0],
                [0.62, cloth.deep, 0],
                [1, cloth.deep, 0.6],
              ],
            ),
          ) +
          `<g transform="translate(0 -5.4)">${line(foot, cloth.deep, 6, 0.55)}</g>`,
      ),
      above,
    ) +
    k.cut(line(foot, ink, 10.8), `${side}V130H40Z`) +
    k.cut(
      line(foot, band.deep, 8) +
        `<g transform="translate(0 -.9)">${line(foot, band.base, 6)}</g>` +
        `<g transform="translate(0 -2.8)">${line(foot, band.light, 1.3, 0.95)}</g>`,
      `${side}V130H40Z`,
    ) +
    // The outline goes on down the band's two ends.
    k.cut(
      path(side, "none", ""),
      `${smooth(
        run.map(([x, y]): Pt => [x, y + 5.4]),
        false,
      )}V-20H50Z`,
    )
  );
};
