import { line, path } from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";

/** Real fleece: a ball of it (a pompom, an earmuff), and an edge of it. */
const n = (v: number) => +v.toFixed(1);
export interface Ball {
  at: readonly [x: number, y: number];
  r: number;
  cloth: Fabric;
  ink: string;
  /** How wide it is seen, beside how tall: below 1 for one seen from its edge. */
  narrow?: number;
}
/** A ball's edge: soft tufts, no spikes. */
const tufted = (x: number, y: number, rx: number, ry: number, tufts = 11) => {
  const at = (i: number) => {
    const a = (i / tufts) * Math.PI * 2 - 0.4;
    return [n(x + Math.cos(a) * rx), n(y + Math.sin(a) * ry)] as const;
  };
  const r = n((Math.PI * (rx + ry)) / 2 / tufts);
  return `M${at(0).join(" ")}${Array.from({ length: tufts }, (_, i) => `A${r} ${r} 0 0 1 ${at(i + 1).join(" ")}`).join("")}Z`;
};
export const fluffBall = (
  k: Kit,
  name: string,
  { at: [x, y], r, cloth, ink, narrow = 1 }: Ball,
) => {
  const rx = r * narrow;
  /** Short curls of the pile, each at its place on the ball. */
  const curls = (places: readonly (readonly [number, number])[]) =>
    places
      .map(
        ([u, v]) =>
          `M${n(x + u * rx - 0.2 * rx)} ${n(y + v * r)}q${n(rx * 0.2)} ${n(r * 0.22)} ${n(rx * 0.42)} ${n(-r * 0.02)}`,
      )
      .join("");
  return (
    path(
      tufted(x, y, rx, r),
      k.radial(
        name,
        [n(x - rx * 0.35), n(y - r * 0.4), n(r * 1.7)],
        [
          [0, cloth.light],
          [0.45, cloth.base],
          [1, cloth.deep],
        ],
      ),
      ` stroke="${ink}" stroke-width="2"`,
    ) +
    line(
      curls([
        [0.36, -0.3],
        [-0.1, 0.12],
        [0.52, 0.3],
        [-0.56, 0.3],
        [0.06, 0.62],
      ]),
      cloth.deep,
      1.3,
      0.7,
    ) +
    line(
      curls([
        [-0.44, -0.5],
        [-0.62, -0.12],
        [0, -0.62],
      ]),
      cloth.light,
      1.5,
      0.95,
    )
  );
};
/** A thick edge of fleece along a line: its tufts stand out of it side by side. */
export const fleeceEdge = (
  d: string,
  cloth: Fabric,
  ink: string,
  wide: number,
) => {
  const beads = (color: string, width: number, gap: number, extra = "") =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" stroke-dasharray=".1 ${n(gap)}"${extra}/>`;
  const gap = wide * 0.66;
  return (
    line(d, ink, wide * 0.8 + 3.8) +
    beads(ink, wide + 3.6, gap) +
    beads(cloth.base, wide, gap) +
    line(d, cloth.base, wide * 0.8) +
    `<g transform="translate(.7 ${n(wide * 0.24)})">${beads(cloth.deep, wide * 0.24, gap, ' opacity=".75"')}</g>` +
    `<g transform="translate(-.4 ${n(-wide * 0.2)})">${beads(cloth.light, wide * 0.3, gap)}</g>`
  );
};
/** The pile of a fleece laid flat: short soft curls in rows, by their places. */
export const pile = (
  places: readonly (readonly [x: number, y: number])[],
  { deep, light }: Fabric,
) => {
  const curls = places
    .map(([x, y]) => `M${n(x - 2)} ${n(y)}q2 2.4 4.2 -.2`)
    .join("");
  return (
    line(curls, deep, 1.3, 0.5) +
    `<g transform="translate(-.6 -1.7)">${line(curls, light, 1.2, 0.9)}</g>`
  );
};
