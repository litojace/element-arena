import {
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import type { Kit } from "../../types";

/**
 * An umbrella's canopy, on a shaft or on a head: a dome of five panels seen
 * from a little below, so the dark of its inside shows under the near edge.
 */
export interface Canopy {
  /** The middle of its edge, and half as wide and as tall as it is. */
  at: Pt;
  half: number;
  tall: number;
  /** How far the near edge hangs in the middle, and is drawn up in a scallop. */
  bow: number;
  scallop: number;
  /** Its panels from the viewer's left, one after the other. */
  panels: readonly [Fabric, Fabric];
  /** The near ribs, round it from -1 to 1; the ends are its sides. */
  ribs?: readonly number[];
  /** How far down its inside is seen. */
  inside: number;
}
const RIBS = [-1, -0.64, -0.23, 0.23, 0.64, 1];
const n = (v: number) => +v.toFixed(1);
/** A curve that goes on from where the last piece ended. */
const onward = (points: readonly Pt[]) =>
  smooth(points, false).replace(/^M\S+ \S+?(?=C)/, "");

export const canopy = (
  k: Kit,
  {
    at: [cx, foot],
    half,
    tall,
    bow,
    scallop,
    panels,
    ribs = RIBS,
    inside,
  }: Canopy,
) => {
  const top = foot - tall;
  const edgeAt = (u: number): Pt => [
    n(cx + half * u),
    n(foot + bow * (1 - u * u)),
  ];
  /** From the tip down to the edge. */
  const rib = (u: number): Pt[] => {
    const [x, y] = edgeAt(u);
    return [0, 0.3, 0.6, 0.84, 1].map((t): Pt => {
      const turn = (t * Math.PI) / 2;
      return [
        n(cx + (x - cx) * Math.sin(turn)),
        n(top + (y - top) * (1 - Math.cos(turn))),
      ];
    });
  };
  /** Between two ribs the cloth is drawn up. */
  const drawnUp = (from: number, to: number) => {
    const [ax, ay] = edgeAt(from),
      [bx, by] = edgeAt(to);
    return `Q${n((ax + bx) / 2)} ${n((ay + by) / 2 - scallop)} ${bx} ${by}`;
  };
  const back = (u: number) => onward([...rib(u)].reverse());
  const between = ribs.slice(1).map((to, i) => [ribs[i], to] as const);
  const shape = `${smooth(rib(-1), false)}${between.map(([a, b]) => drawnUp(a, b)).join("")}${back(1)}Z`;
  const fills = panels.map((cloth, i) =>
    k.linear(
      `panel${i}`,
      [n(cx - half), n(top), n(cx + half * 0.9), n(foot)],
      [
        [0, cloth.light],
        [0.42, cloth.base],
        [1, cloth.deep],
      ],
    ),
  );
  const [dark] = panels,
    [left, right] = [n(cx - half), n(cx + half)];
  const under = `M${left} ${n(foot)}Q${n(cx)} ${n(foot + inside)} ${right} ${n(foot)}Q${n(cx)} ${n(foot - tall * 0.5)} ${left} ${n(foot)}Z`;
  return (
    path(under, dark.deep, ' stroke-width="1.9"') +
    k.form(
      shape,
      fills[0],
      between
        .map(([a, b], i) =>
          i % 2
            ? flat(
                `${smooth(rib(a), false)}${drawnUp(a, b)}${back(b)}Z`,
                fills[1],
              )
            : "",
        )
        .join("") +
        ribs
          .slice(1, -1)
          .map((u) => line(smooth(rib(u), false), dark.deep, 1.2, 0.7))
          .join("") +
        // Light from above, on the shoulder of the dome.
        line(smooth(rib(-0.74).slice(1, 4), false), "#ffffff", 4.4, 0.45),
    )
  );
};
