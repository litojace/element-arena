import type { CharacterId } from "@arena/shared";
import {
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/**
 * A little umbrella worn as a hat: its canopy rests on the crown of the head
 * on a band, a hand's breadth wider than the skull all round.
 */
export interface UmbrellaHat {
  head: CharacterId;
  panels: readonly [Fabric, Fabric];
  knob: Fabric;
  /** The height of its edge at the sides, how far past the head, how tall. */
  y: number;
  reach: number;
  tall: number;
}
/** Its near ribs, round it from -1 to 1. */
const RIBS: Record<RedesignView, readonly number[]> = {
  down: [-1, -0.66, -0.24, 0.24, 0.66, 1],
  left: [-1, -0.56, -0.1, 0.36, 0.76, 1],
  up: [-1, -0.66, -0.24, 0.24, 0.66, 1],
};
const n = (v: number) => +v.toFixed(1);
const joined = (points: readonly Pt[]) =>
  smooth(points, false).replace(/^M\S+ \S+?(?=C)/, "");

export const umbrellaHat = (
  k: Kit,
  dir: RedesignView,
  { head, panels, knob, y, reach, tall }: UmbrellaHat,
) => {
  const [a, b] = sides(head, dir, y),
    middle = (a! + b!) / 2,
    half = (b! - a!) / 2 + reach,
    top = y - tall;
  const edgeAt = (u: number): Pt => [
    n(middle + half * u),
    n(y + 6 * (1 - u * u)),
  ];
  const rib = (u: number): Pt[] => {
    const [x, foot] = edgeAt(u);
    return [0, 0.3, 0.6, 0.84, 1].map((t): Pt => {
      const turn = (t * Math.PI) / 2;
      return [
        n(middle + (x - middle) * Math.sin(turn)),
        n(top + (foot - top) * (1 - Math.cos(turn))),
      ];
    });
  };
  const ribs = RIBS[dir];
  const scallop = (from: number, to: number) => {
    const [ax, ay] = edgeAt(from),
      [bx, by] = edgeAt(to);
    return `Q${n((ax + bx) / 2)} ${n((ay + by) / 2 - 5)} ${bx} ${by}`;
  };
  const panel = (i: number) =>
    `${smooth(rib(ribs[i]), false)}${scallop(ribs[i], ribs[i + 1])}${joined([...rib(ribs[i + 1])].reverse())}Z`;
  const shape = `${smooth(rib(-1), false)}${ribs
    .slice(1)
    .map((to, i) => scallop(ribs[i], to))
    .join("")}${joined([...rib(1)].reverse())}Z`;
  const fills = panels.map((cloth, i) =>
    k.linear(
      `panel${i}`,
      [middle - half, top, middle + half * 0.9, y + 4],
      [
        [0, cloth.light],
        [0.42, cloth.base],
        [1, cloth.deep],
      ],
    ),
  );
  const under = `M${n(middle - half)} ${y}Q${n(middle)} ${n(y + 15)} ${n(middle + half)} ${y}Q${n(middle)} ${n(y - 8)} ${n(middle - half)} ${y}Z`;
  return `<g data-hat="worn">${
    // The dark of its inside, under the near edge.
    path(under, panels[0].deep, ' stroke-width="1.8"') +
    k.form(
      shape,
      fills[0],
      ribs
        .slice(1)
        .map((_, i) => (i % 2 ? flat(panel(i), fills[1]) : ""))
        .join("") +
        ribs
          .slice(1, -1)
          .map((u) => line(smooth(rib(u), false), panels[0].deep, 1.2, 0.7))
          .join("") +
        line(smooth(rib(-0.72).slice(1, 4), false), "#ffffff", 4.4, 0.45),
    ) +
    dot(middle, top - 1.4, 4.4, 3.8, panels[0].deep) +
    dot(middle, top - 1.8, 3.2, 2.7, knob.base) +
    dot(middle - 1, top - 2.6, 1.1, 0.8, knob.light)
  }</g>`;
};
