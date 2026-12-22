import { mixHex } from "../../champion-markings";
import { alongSpine, line, smooth, type Pt } from "../kit";
import type { Kit } from "./soft";

/**
 * What props are made of, lit from the upper left like the fur: metal,
 * wood, cloth and fire that read as themselves at battle size.
 */
export type Spine = readonly (readonly [number, number, number])[];
type Span = readonly [number, number, number, number];
const WARM_LIGHT = "#fff6e2";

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
