import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import type { Fabric } from "../../fabric";
import { fold, seam } from "../../folds";
import type { Kit } from "../../types";

/** The back of a raincoat made for a tail: a pleat or a lined vent, a tab. */
export interface CoatBack {
  cloth: Fabric;
  /** Where the pleat or the vent starts, and the hem. */
  from: number;
  hem: number;
  /** The fold the lifted hem pulls up in the cloth. */
  pull: readonly Pt[];
}
const down = (on: Drape, u: number, a: number, b: number) =>
  smooth(on.down(u, a, b), false);

/** The seam down the back, opening into a box pleat: room without a slit. */
export const pleatedBack = (
  k: Kit,
  on: Drape,
  { cloth, from, hem, pull }: CoatBack,
) =>
  seam(on.down(0, 112, from), cloth, 1.1) +
  [-0.13, 0.13]
    .map(
      (u) =>
        line(down(on, u, from, hem + 5), cloth.deep, 3, 0.3) +
        line(down(on, u, from, hem + 5), cloth.deep, 1.2, 0.85) +
        `<g transform="translate(${u < 0 ? -1.2 : 1.2} 0)">${line(down(on, u, from, hem + 5), cloth.light, 0.9, 0.6)}</g>`,
    )
    .join("") +
  fold(k, "pull", pull, 5, cloth, { depth: 0.55 });

/** The same seam open in a vent, its lining showing between the two edges. */
export const linedVent = (
  k: Kit,
  on: Drape,
  { cloth, from, pull }: CoatBack,
  lining: Fabric,
  /** The vent, as it is seen. */
  shape: string,
) =>
  seam(on.down(0, 112, from), cloth, 1.1) +
  flat(shape, lining.base) +
  k.cut(line(shape, lining.deep, 5, 0.6), shape) +
  line(shape, cloth.deep, 1.2, 0.9) +
  fold(k, "pull", pull, 5, cloth, { depth: 0.55 });

/** The half belt across the back that holds the fullness, buttoned at its ends. */
export const halfBelt = (
  on: Drape,
  { cloth }: Pick<CoatBack, "cloth">,
  [top, bottom, half]: readonly [number, number, number],
  button: string,
  at: readonly number[] = [-half * 0.8, half * 0.8],
) =>
  line(on.level(bottom + 1.4, -half, half), cloth.deep, 2.6, 0.4) +
  flat(on.band(top, bottom, -half, half), cloth.base) +
  line(on.band(top, bottom, -half, half), cloth.deep, 1.3, 0.9) +
  (line(on.level(top + 1.4, -half, half), cloth.light, 1.1, 0.8) +
    line(on.level(bottom - 0.8, -half, half), cloth.deep, 1.2, 0.5)) +
  at.map((u) => sewn(button, on.spot(u, (top + bottom) / 2))).join("");
