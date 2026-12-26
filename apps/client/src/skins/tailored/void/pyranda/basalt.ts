import { mixHex } from "../../../../champion-markings";
import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import { plate, type Steel } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The Ashen Warlord's basalt, gray with ash, the last of the fire in it. */
export const BASALT: Steel = {
  deep: "#1b1412",
  base: "#514642",
  light: "#aa9c93",
  edge: "#e9ddd2",
  rune: "#ff8a1e",
  hot: "#ffe2a8",
};
export const INK = "#140a07";
export const ASHCLOTH = fabric("cotton", "#5a4238", {
    light: "#a98d7e",
    deep: "#21130e",
  }),
  BANNER = fabric("cotton", "#8a3318", { light: "#d97a3e", deep: "#3a100a" });
/** Fire long burnt black, alive only along its edge. */
const TONGUE =
  "M0 2Q-11 0 -12 -10Q-12 -18 -6 -23Q-7 -17 -3 -16Q-4 -27 5 -36Q4 -27 9 -22Q14 -16 12 -9Q10 1 0 2Z";
export const blackFlame = (k: Kit, name: string, transform: string) =>
  group(
    k.form(
      TONGUE,
      k.radial(
        name,
        [0, -6, 24],
        [
          [0, BASALT.hot],
          [0.22, BASALT.rune],
          [0.5, "#7a2408"],
          [0.8, "#1e0d08"],
          [1, "#140a07"],
        ],
      ),
      line(TONGUE, BASALT.rune, 3) + line(TONGUE, BASALT.hot, 1),
    ),
    transform,
  );
/** Sparks and flakes of ash that rise from a fire. */
export const embers = (at: readonly Pt[], r = 1.6) =>
  at
    .map(
      ([x, y]) =>
        dot(x, y, r + 1, r + 1, INK) +
        dot(x, y, r, r, BASALT.rune) +
        dot(x, y, r * 0.45, r * 0.45, BASALT.hot),
    )
    .join("");
/**
 * A basalt column, six-sided, seen a little from above: its flat top at
 * (x, y), `half` wide and `tall` down to where it stands.
 */
export const column = (
  k: Kit,
  name: string,
  [x, y]: Pt,
  half: number,
  tall: number,
) => {
  const h = half * 0.42,
    top = `M${x - half} ${y}L${x - half * 0.5} ${y - h}H${x + half * 0.5}L${x + half} ${y}L${x + half * 0.5} ${y + h}H${x - half * 0.5}Z`;
  return (
    plate(
      k,
      name,
      `M${x - half} ${y}L${x - half * 0.5} ${y - h}H${x + half * 0.5}L${x + half} ${y}V${y + tall - h}L${x + half * 0.5} ${y + tall}H${x - half * 0.5}L${x - half} ${y + tall - h}Z`,
      BASALT,
      {
        span: [x - half, y, x + half, y + tall * 0.5],
        rim: 0,
        inner: line(
          `M${x - half * 0.5} ${y + h}V${y + tall}M${x + half * 0.5} ${y + h}V${y + tall}`,
          BASALT.deep,
          1.8,
        ),
      },
    ) +
    flat(top, mixHex(BASALT.base, BASALT.light, 0.7)) +
    line(top, BASALT.light, 1)
  );
};
