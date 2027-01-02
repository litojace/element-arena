import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  goggle,
  type Cup,
} from "../../../../champion-redesign/plush/voltkit-goggles";
import type { Fabric } from "../../fabric";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { softGlow } from "./soft-glow";

/** Two round lenses pushed up on the brow, on a strap round the head. */
export interface RoundGoggles {
  ring: Parameters<typeof ringEdges>[0];
  /** How much of the head's width the strap keeps, and round which middle. */
  keeps: Record<"front" | "side", readonly [middle: number, share: number]>;
  strap: Fabric;
  rim: { lit: string; mid: string; deep: string };
  /** The glass, dark above and light below; its light is the soft glow. */
  glass: readonly [above: string, below: string];
  ink: string;
  /** The lenses' height, how far each is from the middle, and their size. */
  y: number;
  apart: number;
  size: number;
  /** In profile: the near lens as drawn, or two cups that stand off the brow. */
  side: string | { near: Cup; far: Cup };
}
const lens = (
  k: Kit,
  name: string,
  { rim, glass, ink }: Pick<RoundGoggles, "rim" | "glass" | "ink">,
) =>
  dot(0, 0, 11, 10.4, ink) +
  dot(
    0,
    0,
    9.2,
    8.6,
    k.linear(
      `${name}r`,
      [-8, -8, 8, 8],
      [
        [0, rim.lit],
        [0.5, rim.mid],
        [1, rim.deep],
      ],
    ),
  ) +
  dot(0, 0, 6.9, 6.4, ink) +
  dot(
    0,
    0,
    5.9,
    5.4,
    k.linear(
      name,
      [0, -6, 0, 6],
      [
        [0, glass[0]],
        [1, glass[1]],
      ],
    ),
  ) +
  line("M-3.4 1L.6 -3.6M-.6 2.4L2.6 -1.4", "#ffffff", 1.5, 0.9);
export const roundGoggles = (
  k: Kit,
  dir: RedesignView,
  goggles: RoundGoggles,
) => {
  const { ring, keeps, strap, glass, ink, y, apart, size, side } = goggles;
  const edges = ringEdges(ring, dir),
    [middle, share] = keeps[dir === "left" ? "side" : "front"];
  const at = (t: number) =>
    edges(t).map(([px, py]): Pt => [middle + (px - middle) * share, py]);
  const band =
    path(
      `${smooth(at(0), false)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
      strap.base,
    ) + line(smooth(at(0.3).slice(1, -1), false), strap.light, 1.2, 0.8);
  if (dir === "up") return band;
  const lit = (name: string, placed: string) =>
    group(
      softGlow(k, name, glass[1], [0, 0, 17]) + lens(k, name, goggles),
      placed,
    );
  if (dir === "left") {
    if (typeof side === "string") return band + lit("gl", side);
    const colors = { dark: ink, glow: glass[1], accent: glass[0] };
    const { at, out } = side.near;
    return (
      goggle(k, colors, "gf", side.far) +
      band +
      softGlow(k, "gl", glass[1], [at[0] + out[0], at[1] + out[1], 17]) +
      goggle(k, colors, "gl", side.near)
    );
  }
  const bridge = `M94 ${y - 1.6}Q100 ${y - 4.6} 106 ${y - 1.6}`;
  return (
    band +
    line(bridge, ink, 5) +
    line(bridge, strap.base, 2.6) +
    lit("gl", `translate(${100 - apart} ${y}) scale(${size})`) +
    lit("gr", `translate(${100 + apart} ${y}) scale(${size})`)
  );
};
