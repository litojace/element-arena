import { mark, type MarkKind } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { alongSpine, flat, group, line, path, smooth, type Pt } from "../kit";
import type { Kit } from "./soft";

/**
 * What props are made of, lit from the upper left like the fur: metal,
 * wood, cloth and fire that read as themselves at battle size.
 */
export type Spine = readonly (readonly [number, number, number])[];
type Span = readonly [number, number, number, number];
export const WARM_LIGHT = "#fff6e2";
export const BRASS = "#e0a63c";

/** Bright band, body color, shade, and the light the shaded edge catches. */
export const metal = (
  k: Kit,
  name: string,
  span: Span,
  color: string,
  shade: string,
) =>
  k.linear(name, span, [
    [0, mixHex(color, WARM_LIGHT, 0.45)],
    [0.22, mixHex(color, WARM_LIGHT, 0.75)],
    [0.42, color],
    [0.82, mixHex(color, shade, 0.5)],
    [1, mixHex(color, WARM_LIGHT, 0.2)],
  ]);

/** Cloth, wood or shell: one soft turn from light to shade. */
export const matte = (
  k: Kit,
  name: string,
  span: Span,
  color: string,
  shade: string,
) =>
  k.linear(name, span, [
    [0, mixHex(color, WARM_LIGHT, 0.4)],
    [0.45, color],
    [1, mixHex(color, shade, 0.45)],
  ]);

/** A line along a spine, `side` of the way out to its left (-1) or right (1). */
export const rail = (spine: Spine, side: number, [from, to] = [0.04, 0.96]) =>
  smooth(
    alongSpine(spine, 9, [from, to]).map(({ x, y, half, dx, dy }): Pt => [
      x - dy * half * side,
      y + dx * half * side,
    ]),
    false,
  );

/** The light and shade that make a ribbon round. */
export const rounded = (spine: Spine, half: number, shade: string, lit = 1) =>
  line(rail(spine, lit * 0.78), shade, half * 0.62, 0.34) +
  line(rail(spine, lit * -0.42), "#ffffff", half * 0.34, 0.6);

/** Fire from its root to its tips: white hot, gold, then ember. */
export const fire = (
  k: Kit,
  name: string,
  [root, tip]: readonly [number, number],
  glow: string,
  ember: string,
) =>
  k.linear(
    name,
    [0, root, 0, tip],
    [
      [0, mixHex(glow, "#ffffff", 0.55)],
      [0.3, glow],
      [0.66, mixHex(glow, ember, 0.6)],
      [1, ember],
    ],
  );

/** A star of four soft points. */
export const star = (x: number, y: number, r: number, fill: string) => {
  const w = +(r * 0.2).toFixed(2);
  return flat(
    `M${x} ${y - r}Q${x + w} ${y - w} ${x + r} ${y}Q${x + w} ${y + w} ${x} ${y + r}Q${x - w} ${y + w} ${x - r} ${y}Q${x - w} ${y - w} ${x} ${y - r}Z`,
    fill,
  );
};

/** A cut crystal: a bright face to the light, a deep one away from it. */
export const crystal = (
  [x, y]: readonly [number, number],
  [w, h]: readonly [number, number],
  [ice, deep]: readonly [string, string],
  turn = 0,
  stroke = 1.8,
  /** Its name for the skins that set it in gold, and its foot. */
  tagged?: { kind: MarkKind; at?: readonly number[] },
) => {
  const waist = +(-h * 0.22).toFixed(2),
    edge = `M0 ${-h}L${w} ${waist}L0 ${h}L${-w} ${waist}Z`;
  return group(
    path(edge, ice, ` stroke-width="${stroke}"`) +
      flat(`M0 ${-h}L0 ${h}L${w} ${waist}Z`, deep, 0.5) +
      flat(`M0 ${h}L${w} ${waist}L0 ${waist * 0.2}Z`, deep, 0.6) +
      flat(
        `M${-w * 0.16} ${-h * 0.72}L${-w * 0.7} ${waist}L${-w * 0.16} ${h * 0.1}Z`,
        "#ffffff",
        0.85,
      ) +
      (tagged
        ? mark(
            path(edge, "none", ` stroke-width="${stroke}"`),
            tagged.kind,
            tagged.at,
          )
        : ""),
    `translate(${x} ${y})${turn ? ` rotate(${turn})` : ""}`,
  );
};

/** A line that winds out from (x, y) to `r`: a snail's shell, a fossil. */
export const spiral = (x: number, y: number, r: number, turns = 2) => {
  const steps = Math.round(turns * 8);
  return smooth(
    Array.from({ length: steps + 1 }, (_, i): Pt => {
      const a = (i * Math.PI) / 4,
        out = (r * (i + 1)) / (steps + 1);
      return [x + Math.cos(a) * out, y + Math.sin(a) * out];
    }),
    false,
  );
};
