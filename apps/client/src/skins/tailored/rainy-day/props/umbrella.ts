import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * A small open umbrella, drawn upright on its shaft from (0, 0), the end of
 * its handle: a domed canopy of five panels seen from a little below, so the
 * dark of its inside shows under the near edge.
 */
export interface Umbrella {
  /** Its panels from the viewer's left, one after the other. */
  panels: readonly [Fabric, Fabric];
  handle: Fabric;
  ink: string;
  radius: number;
}
/** Where the ribs meet its edge, as a share of its radius. */
const RIBS = [-1, -0.64, -0.23, 0.23, 0.64, 1];
const n = (v: number) => +v.toFixed(1);

export const umbrella = (
  k: Kit,
  long: number,
  { panels, handle, ink, radius: r }: Umbrella,
) => {
  const tall = r * 0.82,
    foot = -long + tall * 0.62,
    top = foot - tall;
  /** The edge bows down in the middle, as the near side of a ring does. */
  const edgeAt = (share: number): Pt => [
    n(r * share),
    n(foot + r * 0.13 * (1 - share * share)),
  ];
  /** A rib from the tip down to the edge. */
  const rib = (share: number): Pt[] => {
    const [x, y] = edgeAt(share);
    return [0, 0.3, 0.6, 0.84, 1].map((t): Pt => {
      const turn = (t * Math.PI) / 2;
      return [n(x * Math.sin(turn)), n(top + (y - top) * (1 - Math.cos(turn)))];
    });
  };
  /** Between two ribs the cloth is drawn up. */
  const scallop = (from: number, to: number) => {
    const [ax, ay] = edgeAt(from),
      [bx, by] = edgeAt(to);
    return `Q${n((ax + bx) / 2)} ${n((ay + by) / 2 - r * 0.15)} ${bx} ${by}`;
  };
  const panel = (i: number) =>
    `${smooth(rib(RIBS[i]), false)}${scallop(RIBS[i], RIBS[i + 1])}${smooth([...rib(RIBS[i + 1])].reverse(), false).replace(/^M\S+ \S+?(?=C)/, "")}Z`;
  const shape = `${smooth(rib(-1), false)}${RIBS.slice(1)
    .map((to, i) => scallop(RIBS[i], to))
    .join(
      "",
    )}${smooth([...rib(1)].reverse(), false).replace(/^M\S+ \S+?(?=C)/, "")}Z`;
  const fills = panels.map((cloth, i) =>
    k.linear(
      `panel${i}`,
      [-r, top, r * 0.9, foot],
      [
        [0, cloth.light],
        [0.42, cloth.base],
        [1, cloth.deep],
      ],
    ),
  );
  const inside = `M${-r} ${foot}Q0 ${n(foot + r * 0.44)} ${r} ${foot}Q0 ${n(foot - r * 0.5)} ${-r} ${foot}Z`;
  const crook = `M0 ${n(foot)}V-3.4Q0 3.6 4.6 3.6Q9 3.6 9 -1`;
  return (
    path(inside, panels[0].deep, ' stroke-width="2"') +
    flat(inside, ink, 0.45) +
    // The shaft, and its crook below the paw.
    line(crook, ink, 5.4) +
    line(crook, handle.base, 2.8) +
    line(`M-.7 ${n(foot + 6)}V-4`, handle.light, 0.9, 0.9) +
    k.form(
      shape,
      fills[0],
      RIBS.slice(1)
        .map((_, i) => (i % 2 ? flat(panel(i), fills[1]) : ""))
        .join("") +
        RIBS.slice(1, -1)
          .map((share) =>
            line(smooth(rib(share), false), panels[0].deep, 1.2, 0.7),
          )
          .join("") +
        // Light from above, on the shoulder of the dome.
        flat(
          `M${n(-r * 0.7)} ${n(top + tall * 0.6)}Q${n(-r * 0.52)} ${n(top + tall * 0.2)} ${n(-r * 0.12)} ${n(top + tall * 0.1)}Q${n(-r * 0.38)} ${n(top + tall * 0.34)} ${n(-r * 0.5)} ${n(top + tall * 0.7)}Z`,
          "#ffffff",
          0.4,
        ),
    ) +
    line(`M0 ${n(top + 1)}V${n(top - 5)}`, ink, 5) +
    line(`M0 ${n(top + 1)}V${n(top - 4.6)}`, handle.base, 2.4) +
    dot(0, n(top + 0.6), 3.2, 1.8, panels[0].deep)
  );
};
