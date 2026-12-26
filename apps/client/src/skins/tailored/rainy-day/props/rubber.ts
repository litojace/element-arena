import { mixHex } from "../../../../champion-markings";
import { flat, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import { fabric, type Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * Rubberised cloth: smooth, a little stiff, with one broad soft sheen where
 * the light falls on it. No pattern, and no wet glitter: it is a Rare.
 */
export const rubber = (base: string, deep: string): Fabric =>
  fabric("cotton", base, { light: mixHex(base, "#ffffff", 0.55), deep });

/**
 * The sheen down a garment, soft on both its sides and broader toward the hem.
 * `name` is the garment's own: a coat and its cape can share a layer.
 */
export const sheen = (
  k: Kit,
  name: string,
  on: Drape,
  { light }: Fabric,
  [from, to]: readonly [number, number],
  round = -0.5,
) => {
  const side = (way: 1 | -1): Pt[] =>
    [0, 0.3, 0.65, 1].map((t): Pt => {
      const { x, y } = on.spot(
        round + way * (0.05 + 0.13 * t),
        from + (to - from) * t,
      );
      return [x, y];
    });
  const [a] = side(-1).slice(-1),
    [b] = side(1).slice(-1);
  return flat(
    `${smooth(side(-1), false)}${smooth(side(1).reverse(), false).replace("M", "L")}Z`,
    k.linear(
      `${name}sheen`,
      [a[0] - 1, 140, b[0], 140],
      [
        [0, light, 0],
        [0.45, light, 0.62],
        [1, light, 0],
      ],
    ),
  );
};
