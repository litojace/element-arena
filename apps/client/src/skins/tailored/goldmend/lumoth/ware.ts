import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";
import type { Porcelain } from "../../vestment/porcelain";
import type { Mitt } from "../../vestment/held";

/** Lumen Relic: white ware under a leaf-green glaze, lit warm from inside. */
export const WARE: Porcelain = {
  white: "#fbfff8",
  shade: "#cbe4d4",
  glaze: "#63cfa1",
  pool: "#1f7a5c",
  light: "#fff3b0",
};
export const INK = "#1f4a3e";
/** Its paw in this skin (goldmend-art.ts), for the one that holds. */
export const MITT: Mitt = {
  fur: { lit: "#f7fefa", mid: "#dbfbec", deep: "#aad1c2", ink: "#1d5a49" },
};
export const WAX = fabric("silk", "#fff6df", {
    light: "#ffffff",
    deep: "#c7a86e",
  }),
  LEAF = fabric("silk", "#57c096", { light: "#d2ffe6", deep: "#155a45" });

/** A flame on its wick at (0, 0), 20 tall. */
export const flame = (k: Kit, name: string) =>
  dot(0, -6, 9, 10, "#ffe58a", 0.3) +
  line(
    "M0 -20Q7 -8 5 -2.4Q3 1.6 0 1.6Q-3 1.6 -5 -2.4Q-5.8 -8 0 -20Z",
    "#a8541a",
    2.4,
  ) +
  flat(
    "M0 -20Q7 -8 5 -2.4Q3 1.6 0 1.6Q-3 1.6 -5 -2.4Q-5.8 -8 0 -20Z",
    k.radial(
      name,
      [0, -2, 15],
      [
        [0, "#ffffff"],
        [0.4, "#fff09c"],
        [1, "#ffab3d"],
      ],
    ),
  );
/** A wax candle burning, its foot on (0, 0), `tall` without its flame. */
export const candle = (
  k: Kit,
  name: string,
  transform: string,
  tall: number,
  half = 4.6,
) =>
  group(
    group(flame(k, `${name}f`), `translate(0 ${-tall - 2}) scale(.72)`) +
      k.form(
        `M${-half} 2V${-tall + 1}Q${-half} ${-tall - 2} 0 ${-tall - 2}Q${half} ${-tall - 2} ${half} ${-tall + 1}V2Z`,
        k.linear(
          name,
          [-half, 0, half, 0],
          [
            [0, "#fffdf2"],
            [0.5, WAX.base],
            [1, "#dcc08a"],
          ],
        ),
        // A run of wax down its side.
        flat(
          `M${half * 0.1} ${-tall - 2}H${half * 1.2}V${-tall * 0.36}Q${half * 0.7} ${-tall * 0.16} ${half * 0.4} ${-tall * 0.44}Q${half * 0.3} ${-tall * 0.7} ${half * 0.1} ${-tall * 0.72}Z`,
          "#ffffff",
          0.9,
        ),
      ),
    transform,
  );
