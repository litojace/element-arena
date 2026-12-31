import { mixHex } from "../../../champion-markings";
import { dot, line, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * Glazed porcelain set in gold: the material every Goldmend's vestment is
 * made of. The glaze is white where it lies thin and pools in the element's
 * color toward an edge; every edge is bound in gold; the light, from above on
 * the viewer's left, lies on it in one hard gloss.
 */
export interface Porcelain {
  /** The body of the ware, and its far side. */
  white: string;
  shade: string;
  /** The colored glaze: thin, and where it pools deep. */
  glaze: string;
  pool: string;
  /** The light in its stones. */
  light: string;
}
type Span = readonly [number, number, number, number];
const GOLD = {
  hot: "#fff6cc",
  light: "#ffdf7e",
  base: "#eab03a",
  deep: "#8f5516",
};
/** Polished gold between two points. */
export const goldFill = (k: Kit, name: string, span: Span) =>
  k.linear(name, span, [
    [0, GOLD.light],
    [0.16, GOLD.hot],
    [0.34, GOLD.base],
    [0.62, mixHex(GOLD.base, GOLD.deep, 0.45)],
    [0.8, GOLD.base],
    [1, mixHex(GOLD.base, GOLD.deep, 0.7)],
  ]);
/** A piece of solid gold. */
export const goldwork = (
  k: Kit,
  name: string,
  d: string,
  span: Span,
  inner = "",
) => k.form(d, goldFill(k, name, span), inner + line(d, GOLD.hot, 1.3, 0.55));
/** A gold wire or band laid along a line: its shade, its body, its light. */
export const goldLine = (d: string, width = 2.4) =>
  line(d, GOLD.deep, width + 1.6) +
  line(d, GOLD.base, width) +
  line(d, GOLD.hot, width * 0.34, 0.95);
/** An ink-edged gold ring or rod along a line. */
export const goldRod = (d: string, ink: string, width = 4) =>
  line(d, ink, width + 3.4) + goldLine(d, width - 1);

interface TileLook {
  span: Span;
  /** Painted on the tile, under its gold edge. */
  inner?: string;
  rim?: number;
  /** Glazed in color all over, not white with a pooled edge. */
  colored?: boolean;
  outline?: string;
}
/** One tile, plate or petal of porcelain, bound in gold. */
export const tile = (
  k: Kit,
  name: string,
  d: string,
  p: Porcelain,
  { span, inner = "", rim = 1.5, colored = false, outline }: TileLook,
) =>
  k.form(
    d,
    k.linear(
      name,
      span,
      colored
        ? [
            [0, mixHex(p.glaze, "#ffffff", 0.5)],
            [0.2, mixHex(p.glaze, "#ffffff", 0.18)],
            [0.55, p.glaze],
            [1, p.pool],
          ]
        : [
            [0, "#ffffff"],
            [0.5, p.white],
            [1, p.shade],
          ],
    ),
    (colored ? "" : line(d, p.glaze, rim * 2 + 5, 0.32)) +
      inner +
      line(d, GOLD.deep, rim * 2 + 1.8) +
      line(
        d,
        k.linear(`${name}rim`, span, [
          [0, GOLD.hot],
          [0.4, GOLD.light],
          [0.75, GOLD.base],
          [1, mixHex(GOLD.base, GOLD.deep, 0.5)],
        ]),
        rim * 2,
      ),
    outline === undefined ? {} : { outline },
  );
/** The hard gloss on a glaze. */
export const gloss = (d: string, width = 2.2, opacity = 0.9) =>
  line(d, "#ffffff", width, opacity);
/** Gold beads. */
export const beads = (at: readonly Pt[], r = 1.7) =>
  at
    .map(
      ([x, y]) =>
        dot(x, y + 0.4, r + 0.7, r + 0.7, GOLD.deep) +
        dot(x, y, r, r, GOLD.base) +
        dot(x - r * 0.3, y - r * 0.35, r * 0.45, r * 0.45, "#ffffff", 0.95),
    )
    .join("");
