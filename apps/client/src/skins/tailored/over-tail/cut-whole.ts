import type { Kit } from "../types";

/**
 * Cut as one picture: each piece cut by itself would leave a hair of the lower
 * ones along the cut.
 */
export const cutWhole = (k: Kit, art: string, to: string) =>
  k.cut(`<g opacity=".999">${art}</g>`, to);
